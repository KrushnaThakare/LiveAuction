package com.cricketauction.service;

import com.cricketauction.dto.PlayerRequest;
import com.cricketauction.dto.PlayerResponse;
import com.cricketauction.dto.TopSoldPlayerResponse;
import com.cricketauction.entity.Player;
import com.cricketauction.entity.Team;
import com.cricketauction.entity.Tournament;
import com.cricketauction.exception.AuctionException;
import com.cricketauction.exception.ResourceNotFoundException;
import com.cricketauction.entity.AuctionSession;
import com.cricketauction.repository.AuctionSessionRepository;
import com.cricketauction.repository.PlayerRepository;
import com.cricketauction.repository.TeamRepository;
import com.cricketauction.util.ExcelParserUtil;
import com.cricketauction.util.GoogleDriveUtil;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.data.domain.PageRequest;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;
import java.util.LinkedHashMap;
import java.util.Map;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;

@Service
@Transactional
public class PlayerService {
    private static final Logger log = LoggerFactory.getLogger(PlayerService.class);
    private static final ObjectMapper OBJECT_MAPPER = new ObjectMapper();

    private final PlayerRepository  playerRepository;
    private final AuctionSessionRepository auctionSessionRepository;
    private final TournamentService tournamentService;
    private final TeamRepository    teamRepository;
    private final AuditLogService   auditLogService;
    private final ExcelParserUtil   excelParserUtil;
    private final GoogleDriveUtil   googleDriveUtil;
    private final CricHeroesStatsService cricHeroesStatsService;
    private final PlayerRoleService playerRoleService;

    public PlayerService(PlayerRepository playerRepository,
                         AuctionSessionRepository auctionSessionRepository,
                         TournamentService tournamentService,
                         TeamRepository teamRepository,
                         AuditLogService auditLogService,
                         ExcelParserUtil excelParserUtil,
                         GoogleDriveUtil googleDriveUtil,
                         CricHeroesStatsService cricHeroesStatsService,
                         PlayerRoleService playerRoleService) {
        this.playerRepository  = playerRepository;
        this.auctionSessionRepository = auctionSessionRepository;
        this.tournamentService = tournamentService;
        this.teamRepository    = teamRepository;
        this.auditLogService   = auditLogService;
        this.excelParserUtil   = excelParserUtil;
        this.googleDriveUtil   = googleDriveUtil;
        this.cricHeroesStatsService = cricHeroesStatsService;
        this.playerRoleService = playerRoleService;
    }

    public List<PlayerResponse> uploadPlayers(Long tournamentId, MultipartFile file) throws IOException {
        Tournament tournament = tournamentService.findById(tournamentId);
        List<Player> players = excelParserUtil.parsePlayersFromExcel(file, tournament);
        players = playerRepository.saveAll(players);
        return players.stream().map(this::mapToResponse).toList();
    }

    public int repairRolesFromExtraData(Long tournamentId) {
        Tournament tournament = tournamentService.findById(tournamentId);
        List<Player> players = playerRepository.findByTournamentId(tournamentId);
        int updated = 0;
        for (Player player : players) {
            LinkedHashMap<String, String> extras = excelParserUtil.mutableExtrasCopy(parseExtraData(player.getExtraData()));
            if (extras.isEmpty()) continue;
            String rawRole = excelParserUtil.extractRoleFromExtras(extras);
            if (rawRole == null || rawRole.isBlank()) continue;
            String resolved;
            try {
                resolved = playerRoleService.resolveRole(tournament, rawRole);
            } catch (AuctionException ignored) {
                continue;
            }
            boolean roleChanged = !resolved.equals(player.getRole());
            String nextExtraJson = writeExtraData(extras);
            boolean extrasChanged = !java.util.Objects.equals(nextExtraJson, player.getExtraData());
            if (!roleChanged && !extrasChanged) continue;
            player.setRole(resolved);
            player.setExtraData(nextExtraJson);
            playerRepository.save(player);
            if (roleChanged) updated++;
        }
        return updated;
    }

    public PlayerResponse createPlayer(Long tournamentId, PlayerRequest request) {
        Tournament tournament = tournamentService.findById(tournamentId);
        Player player = Player.builder()
                .name(request.getName())
                .role(playerRoleService.resolveRole(tournament, request.getRole()))
                .basePrice(request.getBasePrice())
                .currentBid(0.0)
                .imageUrl(request.getImageUrl() != null ? googleDriveUtil.convertToDirectLink(request.getImageUrl()) : null)
                .cricheroesProfileUrl(ExcelParserUtil.normalizeCricHeroesProfileUrl(request.getCricheroesProfileUrl()))
                .cricheroesPlayerId(ExcelParserUtil.extractCricHeroesPlayerId(request.getCricheroesProfileUrl()))
                .status(Player.PlayerStatus.AVAILABLE)
                .retained(Boolean.TRUE.equals(request.getRetained()))
                .tournament(tournament)
                .build();
        applyManualStats(player, request);
        applyRetainedAssignment(player, request.getTeamId());
        player = playerRepository.save(player);
        auditLogService.record("PLAYER_CREATED", "Player", player.getId(), tournamentId,
                player.getName() + (Boolean.TRUE.equals(player.getRetained()) ? " (retained)" : ""));
        return mapToResponse(player);
    }

    @Transactional(readOnly = true)
    public List<PlayerResponse> getPlayersByTournament(Long tournamentId) {
        return playerRepository.findByTournamentId(tournamentId).stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<PlayerResponse> getPlayersByStatus(Long tournamentId, Player.PlayerStatus status) {
        return playerRepository.findByTournamentIdAndStatus(tournamentId, status).stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public PlayerResponse getPlayerById(Long id) {
        Player player = findById(id);
        return mapToResponse(player);
    }

    public PlayerResponse updatePlayerImageUrl(Long id, String imageUrl) {
        Player player = findById(id);
        player.setImageUrl(imageUrl);
        player.setCutoutImageUrl(null);
        player = playerRepository.save(player);
        return mapToResponse(player);
    }

    public PlayerResponse updatePlayerCutoutUrl(Long id, String cutoutImageUrl) {
        Player player = findById(id);
        player.setCutoutImageUrl(cutoutImageUrl);
        player = playerRepository.save(player);
        return mapToResponse(player);
    }

    /**
     * An empty cutout URL (unlike null, "not built yet") records that this photo should stay framed.
     * The cutout file is kept because a cloned tournament may share it.
     */
    public PlayerResponse useFramedPhoto(Long id) {
        return updatePlayerCutoutUrl(id, "");
    }

    public PlayerResponse updatePlayer(Long id, com.cricketauction.dto.PlayerRequest request) {
        Player player = findById(id);
        Tournament tournament = player.getTournament();
        player.setName(request.getName());
        player.setRole(playerRoleService.resolveRole(tournament, request.getRole()));
        player.setBasePrice(request.getBasePrice());
        if (request.getImageUrl() != null) {
            String nextUrl = googleDriveUtil.convertToDirectLink(request.getImageUrl());
            if (!nextUrl.equals(player.getImageUrl())) {
                player.setCutoutImageUrl(null);
            }
            player.setImageUrl(nextUrl);
        }
        player.setCricheroesProfileUrl(ExcelParserUtil.normalizeCricHeroesProfileUrl(request.getCricheroesProfileUrl()));
        player.setCricheroesPlayerId(ExcelParserUtil.extractCricHeroesPlayerId(request.getCricheroesProfileUrl()));
        applyManualStats(player, request);
        if (request.getRetained() != null) {
            clearRetainedBudget(player);
            player.setRetained(Boolean.TRUE.equals(request.getRetained()));
            applyRetainedAssignment(player, request.getTeamId());
        }
        player = playerRepository.save(player);
        auditLogService.record("PLAYER_UPDATED", "Player", player.getId(),
                player.getTournament() != null ? player.getTournament().getId() : null, player.getName());
        return mapToResponse(player);
    }

    public PlayerResponse fetchCricHeroesStats(Long playerId) {
        Player player = findById(playerId);
        try {
            cricHeroesStatsService.fetchAndApply(player);
            player = playerRepository.save(player);
            auditLogService.record("CRICHEROES_STATS_UPDATED", "Player", player.getId(),
                    player.getTournament() != null ? player.getTournament().getId() : null,
                    "Stats refreshed for Player #" + player.getId() + " " + player.getName());
            return mapToResponse(player);
        } catch (IOException e) {
            if (cricHeroesStatsService.isTimeout(e)) {
                log.warn("CricHeroes stats fetch timed out. playerId={} url={}", player.getId(), player.getCricheroesProfileUrl());
                throw new AuctionException("CricHeroes is not reachable from backend right now. Please retry later or fetch stats outside live auction.");
            }
            if (e instanceof CricHeroesStatsService.CricHeroesBlockedException) {
                log.warn("CricHeroes blocked backend stats fetch. playerId={} tournamentId={} url={}",
                        player.getId(),
                        player.getTournament() != null ? player.getTournament().getId() : null,
                        player.getCricheroesProfileUrl());
                throw new AuctionException(e.getMessage());
            }
            log.warn("CricHeroes stats fetch failed. playerId={} url={} error={}",
                    player.getId(), player.getCricheroesProfileUrl(), e.getMessage());
            throw new AuctionException("Failed to fetch CricHeroes stats: " + e.getMessage());
        } catch (IllegalStateException e) {
            throw new AuctionException("Failed to fetch CricHeroes stats: " + e.getMessage());
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new AuctionException("CricHeroes stats fetch was interrupted");
        }
    }

    public int cleanInvalidCricHeroesProfiles(Long tournamentId) {
        List<Player> players = playerRepository.findByTournamentId(tournamentId);
        int cleaned = 0;
        for (Player player : players) {
            String normalized = ExcelParserUtil.normalizeCricHeroesProfileUrl(player.getCricheroesProfileUrl());
            Long normalizedId = ExcelParserUtil.extractCricHeroesPlayerId(normalized);
            boolean changed = (player.getCricheroesProfileUrl() != null && normalized == null)
                    || (normalized != null && !normalized.equals(player.getCricheroesProfileUrl()))
                    || (normalizedId != null && !normalizedId.equals(player.getCricheroesPlayerId()))
                    || (normalizedId == null && player.getCricheroesPlayerId() != null);
            if (changed) {
                player.setCricheroesProfileUrl(normalized);
                player.setCricheroesPlayerId(normalizedId);
                cleaned += 1;
            }
        }
        if (cleaned > 0) {
            playerRepository.saveAll(players);
            auditLogService.record("CRICHEROES_URLS_CLEANED", "Tournament", tournamentId, tournamentId,
                    "Cleaned invalid CricHeroes profile URLs for " + cleaned + " player(s)");
        }
        return cleaned;
    }


    public void deletePlayer(Long id) {
        Player player = findById(id);
        String name = player.getName();
        Long tournamentId = player.getTournament() != null ? player.getTournament().getId() : null;

        if (tournamentId != null && player.getStatus() == Player.PlayerStatus.IN_AUCTION) {
            auctionSessionRepository
                    .findByTournamentIdAndStatus(tournamentId, AuctionSession.AuctionStatus.ACTIVE)
                    .filter(s -> s.getCurrentPlayer() != null && id.equals(s.getCurrentPlayer().getId()))
                    .ifPresent(s -> {
                        throw new AuctionException(
                                "This player is in a live auction. Stop or finish the lot before deleting.");
                    });
        }

        auctionSessionRepository.nullifyCurrentPlayerFromSessions(id);
        clearRetainedBudget(player);
        playerRepository.delete(player);
        auditLogService.record("PLAYER_DELETED", "Player", id, tournamentId, name);
    }

    public int deleteAllPlayers(Long tournamentId) {
        tournamentService.findById(tournamentId);
        if (auctionSessionRepository
                .findByTournamentIdAndStatus(tournamentId, AuctionSession.AuctionStatus.ACTIVE)
                .isPresent()) {
            throw new AuctionException("Stop the live auction before removing all players");
        }
        List<Player> all = playerRepository.findByTournamentId(tournamentId);
        for (Player player : all) {
            clearRetainedBudget(player);
        }
        auctionSessionRepository.nullifyForeignKeysForTournament(tournamentId);
        int count = all.size();
        playerRepository.deleteByTournamentId(tournamentId);
        auditLogService.record("PLAYERS_DELETED_ALL", "Tournament", tournamentId, tournamentId,
                "Removed all " + count + " player(s)");
        return count;
    }

    public Player findById(Long id) {
        return playerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Player", id));
    }

    public PlayerResponse mapToResponse(Player player) {
        return PlayerResponse.builder()
                .id(player.getId())
                .name(player.getName())
                .role(player.getRole())
                .basePrice(player.getBasePrice())
                .currentBid(player.getCurrentBid())
                .imageUrl(player.getImageUrl())
                .cutoutImageUrl(player.getCutoutImageUrl())
                .cricheroesProfileUrl(player.getCricheroesProfileUrl())
                .cricheroesPlayerId(player.getCricheroesPlayerId())
                .statsMatches(player.getStatsMatches())
                .statsRuns(player.getStatsRuns())
                .statsStrikeRate(player.getStatsStrikeRate())
                .statsWickets(player.getStatsWickets())
                .statsEconomy(player.getStatsEconomy())
                .statsAverage(player.getStatsAverage())
                .statsLastUpdatedAt(player.getStatsLastUpdatedAt() != null ? player.getStatsLastUpdatedAt().toString() : null)
                .retained(Boolean.TRUE.equals(player.getRetained()))
                .status(player.getStatus())
                .tournamentId(player.getTournament() != null ? player.getTournament().getId() : null)
                .teamId(player.getTeam() != null ? player.getTeam().getId() : null)
                .teamName(player.getTeam() != null ? player.getTeam().getName() : null)
                .extraData(parseExtraData(player.getExtraData()))
                .whatsappNotifyStatus(player.getWhatsappNotifyStatus())
                .whatsappNotifyError(player.getWhatsappNotifyError())
                .whatsappSentAt(player.getWhatsappSentAt() != null ? player.getWhatsappSentAt().toString() : null)
                .build();
    }

    private Map<String, String> parseExtraData(String raw) {
        if (raw == null || raw.isBlank()) return Map.of();
        try {
            Map<String, String> parsed = OBJECT_MAPPER.readValue(raw, new TypeReference<LinkedHashMap<String, String>>() {});
            return parsed != null ? parsed : Map.of();
        } catch (Exception e) {
            log.warn("Could not parse player extraData JSON");
            return Map.of();
        }
    }

    private String writeExtraData(Map<String, String> extras) {
        if (extras == null || extras.isEmpty()) return null;
        try {
            return OBJECT_MAPPER.writeValueAsString(extras);
        } catch (Exception e) {
            log.warn("Could not serialize player extraData JSON");
            return null;
        }
    }

    private void applyRetainedAssignment(Player player, Long teamId) {
        if (!Boolean.TRUE.equals(player.getRetained())) return;
        if (teamId == null) {
            player.setTeam(null);
            player.setStatus(Player.PlayerStatus.AVAILABLE);
            player.setCurrentBid(0.0);
            return;
        }
        Team team = teamRepository.findById(teamId)
                .orElseThrow(() -> new ResourceNotFoundException("Team", teamId));
        if (!team.getTournament().getId().equals(player.getTournament().getId())) {
            throw new IllegalArgumentException("Selected retained team does not belong to this tournament");
        }
        double amount = player.getBasePrice() == null ? 0.0 : player.getBasePrice();
        if (team.getRemainingBudget() < amount) {
            throw new IllegalArgumentException("Team '" + team.getName() + "' does not have enough remaining budget");
        }
        team.setRemainingBudget(team.getRemainingBudget() - amount);
        teamRepository.save(team);
        player.setTeam(team);
        player.setStatus(Player.PlayerStatus.SOLD);
        player.setCurrentBid(amount);
    }

    private void clearRetainedBudget(Player player) {
        if (!Boolean.TRUE.equals(player.getRetained()) || player.getTeam() == null) return;
        Team team = player.getTeam();
        team.setRemainingBudget(team.getRemainingBudget() + (player.getCurrentBid() == null ? 0.0 : player.getCurrentBid()));
        teamRepository.save(team);
        player.setTeam(null);
        player.setStatus(Player.PlayerStatus.AVAILABLE);
        player.setCurrentBid(0.0);
    }

    private void applyManualStats(Player player, PlayerRequest request) {
        boolean changed = false;
        if (request.getStatsMatches() != null) {
            player.setStatsMatches(request.getStatsMatches());
            changed = true;
        }
        if (request.getStatsRuns() != null) {
            player.setStatsRuns(request.getStatsRuns());
            changed = true;
        }
        if (request.getStatsStrikeRate() != null) {
            player.setStatsStrikeRate(request.getStatsStrikeRate());
            changed = true;
        }
        if (request.getStatsWickets() != null) {
            player.setStatsWickets(request.getStatsWickets());
            changed = true;
        }
        if (request.getStatsEconomy() != null) {
            player.setStatsEconomy(request.getStatsEconomy());
            changed = true;
        }
        if (request.getStatsAverage() != null) {
            player.setStatsAverage(request.getStatsAverage());
            changed = true;
        }
        if (changed) {
            player.setStatsLastUpdatedAt(LocalDateTime.now());
        }
    }

    private String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    @Transactional(readOnly = true)
    public List<TopSoldPlayerResponse> getTopSoldPlayers(Long tournamentId, int limit) {
        int safeLimit = Math.max(1, Math.min(5, limit));
        tournamentService.findById(tournamentId);
        List<Player> players = playerRepository.findTopSoldByPrice(
                tournamentId, Player.PlayerStatus.SOLD, PageRequest.of(0, safeLimit));
        List<TopSoldPlayerResponse> result = new java.util.ArrayList<>();
        int rank = 1;
        for (Player player : players) {
            Team team = player.getTeam();
            result.add(TopSoldPlayerResponse.builder()
                    .rank(rank++)
                    .playerId(player.getId())
                    .playerName(player.getName())
                    .imageUrl(player.getImageUrl())
                    .soldPrice(player.getCurrentBid())
                    .teamName(team != null ? team.getName() : null)
                    .teamLogoUrl(team != null ? team.getLogoUrl() : null)
                    .build());
        }
        return result;
    }

    public Map<String, Long> auctionPoolCounts(Long tournamentId) {
        Map<String, Long> counts = new LinkedHashMap<>();
        counts.put("sold", playerRepository.countByTournamentIdAndStatus(tournamentId, Player.PlayerStatus.SOLD));
        counts.put("unsold", playerRepository.countByTournamentIdAndStatus(tournamentId, Player.PlayerStatus.UNSOLD));
        counts.put("available", playerRepository.countByTournamentIdAndStatus(tournamentId, Player.PlayerStatus.AVAILABLE));
        return counts;
    }
}

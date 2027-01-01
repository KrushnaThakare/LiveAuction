package com.cricketauction.service;

import com.cricketauction.dto.TournamentRequest;
import com.cricketauction.dto.TournamentResponse;
import com.cricketauction.entity.BidRule;
import com.cricketauction.entity.Player;
import com.cricketauction.entity.Team;
import com.cricketauction.entity.Tournament;
import com.cricketauction.exception.ResourceNotFoundException;
import com.cricketauction.repository.AuctionSessionRepository;
import com.cricketauction.repository.BidRuleRepository;
import com.cricketauction.repository.FormFieldRepository;
import com.cricketauction.repository.FormSectionRepository;
import com.cricketauction.repository.PlayerRegistrationRepository;
import com.cricketauction.repository.PlayerRepository;
import com.cricketauction.repository.TeamRepository;
import com.cricketauction.repository.TournamentRepository;
import com.cricketauction.entity.AppUser;
import com.cricketauction.util.TournamentAccessUtil;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;

@Service
@Transactional
public class TournamentService {

    private final TournamentRepository    tournamentRepository;
    private final AuctionSessionRepository auctionSessionRepository;
    private final PlayerRegistrationRepository playerRegistrationRepository;
    private final BidRuleRepository bidRuleRepository;
    private final FormFieldRepository formFieldRepository;
    private final FormSectionRepository formSectionRepository;
    private final PlayerRepository playerRepository;
    private final TeamRepository teamRepository;
    private final AuditLogService auditLogService;
    private final PlayerRoleService playerRoleService;
    private final AppUserService appUserService;

    public TournamentService(TournamentRepository tournamentRepository,
                             AuctionSessionRepository auctionSessionRepository,
                             PlayerRegistrationRepository playerRegistrationRepository,
                             BidRuleRepository bidRuleRepository,
                             FormFieldRepository formFieldRepository,
                             FormSectionRepository formSectionRepository,
                             PlayerRepository playerRepository,
                             TeamRepository teamRepository,
                             AuditLogService auditLogService,
                             PlayerRoleService playerRoleService,
                             AppUserService appUserService) {
        this.tournamentRepository    = tournamentRepository;
        this.auctionSessionRepository = auctionSessionRepository;
        this.playerRegistrationRepository = playerRegistrationRepository;
        this.bidRuleRepository = bidRuleRepository;
        this.formFieldRepository = formFieldRepository;
        this.formSectionRepository = formSectionRepository;
        this.playerRepository = playerRepository;
        this.teamRepository = teamRepository;
        this.auditLogService = auditLogService;
        this.playerRoleService = playerRoleService;
        this.appUserService = appUserService;
    }

    public TournamentResponse createTournament(TournamentRequest request) {
        if (tournamentRepository.existsByName(request.getName())) {
            throw new IllegalArgumentException(
                    "Tournament with name '" + request.getName() + "' already exists");
        }
        Tournament tournament = Tournament.builder()
                .name(request.getName())
                .auctionDisplayName(blankToNull(request.getAuctionDisplayName()))
                .sport(normalizeSport(request.getSport()))
                .playerRolesConfig(playerRoleService.toConfigJson(request.getPlayerRoles(), normalizeSport(request.getSport())))
                .description(request.getDescription())
                .logoUrl(request.getLogoUrl())
                .build();
        return mapToResponse(tournamentRepository.save(tournament));
    }

    @Transactional(readOnly = true)
    public List<TournamentResponse> getAllTournaments() {
        List<TournamentResponse> all = tournamentRepository.findAll().stream().map(this::mapToResponse).toList();
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getPrincipal())) {
            return all;
        }
        AppUser user;
        try {
            user = appUserService.currentUserFromAuth(auth.getName());
        } catch (RuntimeException e) {
            return all;
        }
        if (user.getRole() == AppUser.UserRole.SUPER_ADMIN) return all;
        Set<Long> allowed = TournamentAccessUtil.allowedIdSet(user);
        if (allowed == null) return all;
        return all.stream().filter(t -> allowed.contains(t.getId())).toList();
    }

    @Transactional(readOnly = true)
    public TournamentResponse getTournamentById(Long id) {
        return mapToResponse(findById(id));
    }

    public TournamentResponse updateTournament(Long id, TournamentRequest request) {
        Tournament t = findById(id);
        t.setName(request.getName());
        t.setAuctionDisplayName(blankToNull(request.getAuctionDisplayName()));
        t.setSport(normalizeSport(request.getSport()));
        if (request.getPlayerRoles() != null) {
            t.setPlayerRolesConfig(playerRoleService.toConfigJson(request.getPlayerRoles(), t.getSport()));
        } else if (t.getPlayerRolesConfig() == null || t.getPlayerRolesConfig().isBlank()) {
            t.setPlayerRolesConfig(playerRoleService.toConfigJson(null, t.getSport()));
        }
        t.setDescription(request.getDescription());
        if (request.getLogoUrl() != null && !request.getLogoUrl().isBlank()) {
            t.setLogoUrl(request.getLogoUrl().trim());
        }
        if (request.getMaxSquadSize() != null) t.setMaxSquadSize(squadSizeOrDefault(request.getMaxSquadSize()));
        return mapToResponse(tournamentRepository.save(t));
    }

    public TournamentResponse cloneTournament(Long sourceId, String requestedName) {
        Tournament src = findById(sourceId);
        String newName = resolveCloneName(src.getName(), requestedName);

        Tournament cloned = Tournament.builder()
                .name(newName)
                .auctionDisplayName(src.getAuctionDisplayName())
                .sport(src.getSport())
                .playerRolesConfig(src.getPlayerRolesConfig())
                .description(src.getDescription())
                .logoUrl(src.getLogoUrl())
                .maxSquadSize(src.getMaxSquadSize())
                .overlayEnabled(src.getOverlayEnabled())
                .overlayTheme(src.getOverlayTheme())
                .overlayShowTeamBudget(src.getOverlayShowTeamBudget())
                .overlayShowTeamList(src.getOverlayShowTeamList())
                .overlayShowTicker(src.getOverlayShowTicker())
                .publicViewShowTeams(src.getPublicViewShowTeams())
                .publicViewShowSold(src.getPublicViewShowSold())
                .publicViewShowUnsold(src.getPublicViewShowUnsold())
                .publicViewShowRemaining(src.getPublicViewShowRemaining())
                .overlayAudienceBackgroundUrl(src.getOverlayAudienceBackgroundUrl())
                .overlayAudienceSponsorImageUrl(src.getOverlayAudienceSponsorImageUrl())
                .overlayAudienceSponsorName(src.getOverlayAudienceSponsorName())
                .overlayMainScalePercent(src.getOverlayMainScalePercent())
                .overlayDisplayFont(src.getOverlayDisplayFont())
                .overlayMainLayout(src.getOverlayMainLayout())
                .overlayMainShowFields(src.getOverlayMainShowFields())
                .overlayShowTeamMaxBid(src.getOverlayShowTeamMaxBid())
                .overlayShowPlayerStatsIntro(src.getOverlayShowPlayerStatsIntro())
                .overlayPlayerStatsIntroMs(src.getOverlayPlayerStatsIntroMs())
                .overlayShowMainPlayerIntro(src.getOverlayShowMainPlayerIntro())
                .overlayMainPlayerIntroMs(src.getOverlayMainPlayerIntroMs())
                .overlayMainIntroConfig(src.getOverlayMainIntroConfig())
                .overlayShowCinematicIntro(src.getOverlayShowCinematicIntro())
                .overlayCinematicIntroLive(src.getOverlayCinematicIntroLive())
                .overlayShowPlayerTransition(src.getOverlayShowPlayerTransition())
                .overlayShowBidPop(src.getOverlayShowBidPop())
                .overlayShowSquadFormation(src.getOverlayShowSquadFormation())
                .overlayShowAudienceGavel(src.getOverlayShowAudienceGavel())
                .overlayAudienceDetailFields(src.getOverlayAudienceDetailFields())
                .overlayMainDetailFields(src.getOverlayMainDetailFields())
                .overlayShowRecordBreak(src.getOverlayShowRecordBreak())
                .overlayCountdownSeconds(src.getOverlayCountdownSeconds())
                .overlayMainVerdictStampMs(src.getOverlayMainVerdictStampMs())
                .overlayMainRibbonSoldPulse(src.getOverlayMainRibbonSoldPulse())
                .overlayMainRibbonSoldLabel(src.getOverlayMainRibbonSoldLabel())
                .overlayShowIdleMainLogo(src.getOverlayShowIdleMainLogo())
                .overlayAudienceTextColor(src.getOverlayAudienceTextColor())
                .overlayAudienceAccentColor(src.getOverlayAudienceAccentColor())
                .overlayAudienceBidColor(src.getOverlayAudienceBidColor())
                .overlayAudienceMutedColor(src.getOverlayAudienceMutedColor())
                .overlayAudienceNameBlockBg(src.getOverlayAudienceNameBlockBg())
                .overlayAudienceNameBlockAccent(src.getOverlayAudienceNameBlockAccent())
                .overlayAudienceFontZones(src.getOverlayAudienceFontZones())
                .overlayMainFontZones(src.getOverlayMainFontZones())
                .overlayAudienceLayout(src.getOverlayAudienceLayout())
                .overlayAudiencePlayerCutout(src.getOverlayAudiencePlayerCutout())
                .build();
        cloned = tournamentRepository.save(cloned);

        List<BidRule> rules = bidRuleRepository.findByTournamentIdOrderByPositionAscMinAmountAsc(sourceId);
        for (BidRule r : rules) {
            bidRuleRepository.save(BidRule.builder()
                    .tournament(cloned)
                    .minAmount(r.getMinAmount())
                    .maxAmount(r.getMaxAmount())
                    .incrementAmount(r.getIncrementAmount())
                    .position(r.getPosition())
                    .build());
        }

        java.util.Map<Long, Team> teamMap = new java.util.HashMap<>();
        for (Team srcTeam : teamRepository.findByTournamentId(sourceId)) {
            Team clonedTeam = teamRepository.save(Team.builder()
                    .name(srcTeam.getName())
                    .logoUrl(srcTeam.getLogoUrl())
                    .budget(srcTeam.getBudget())
                    .remainingBudget(srcTeam.getBudget())
                    .tournament(cloned)
                    .build());
            teamMap.put(srcTeam.getId(), clonedTeam);
        }

        for (Player srcPlayer : playerRepository.findByTournamentId(sourceId)) {
            boolean retained = Boolean.TRUE.equals(srcPlayer.getRetained())
                    && srcPlayer.getTeam() != null
                    && teamMap.containsKey(srcPlayer.getTeam().getId());
            Team assignedTeam = retained ? teamMap.get(srcPlayer.getTeam().getId()) : null;
            double basePrice = srcPlayer.getBasePrice() != null ? srcPlayer.getBasePrice() : 0.0;
            if (assignedTeam != null) {
                assignedTeam.setRemainingBudget(Math.max(0.0, assignedTeam.getRemainingBudget() - basePrice));
                teamRepository.save(assignedTeam);
            }
            playerRepository.save(Player.builder()
                    .name(srcPlayer.getName())
                    .role(srcPlayer.getRole())
                    .basePrice(basePrice)
                    .currentBid(retained ? basePrice : 0.0)
                    .imageUrl(srcPlayer.getImageUrl())
                    .cutoutImageUrl(srcPlayer.getCutoutImageUrl())
                    .cricheroesProfileUrl(srcPlayer.getCricheroesProfileUrl())
                    .cricheroesPlayerId(srcPlayer.getCricheroesPlayerId())
                    .statsMatches(srcPlayer.getStatsMatches())
                    .statsRuns(srcPlayer.getStatsRuns())
                    .statsStrikeRate(srcPlayer.getStatsStrikeRate())
                    .statsWickets(srcPlayer.getStatsWickets())
                    .statsEconomy(srcPlayer.getStatsEconomy())
                    .statsAverage(srcPlayer.getStatsAverage())
                    .statsLastUpdatedAt(srcPlayer.getStatsLastUpdatedAt())
                    .retained(retained)
                    .status(retained ? Player.PlayerStatus.SOLD : Player.PlayerStatus.AVAILABLE)
                    .tournament(cloned)
                    .team(assignedTeam)
                    .extraData(srcPlayer.getExtraData())
                    .build());
        }

        auditLogService.record("TOURNAMENT_CLONED", "Tournament", cloned.getId(), cloned.getId(),
                "Cloned from tournament #" + sourceId + " (" + src.getName() + ")");
        return mapToResponse(cloned);
    }

    private String resolveCloneName(String sourceName, String requestedName) {
        if (requestedName != null && !requestedName.isBlank()) {
            String trimmed = requestedName.trim();
            if (tournamentRepository.existsByName(trimmed)) {
                throw new IllegalArgumentException("Tournament with name '" + trimmed + "' already exists");
            }
            return trimmed;
        }
        String candidate = sourceName + " (Copy)";
        int suffix = 2;
        while (tournamentRepository.existsByName(candidate)) {
            candidate = sourceName + " (Copy " + suffix + ")";
            suffix += 1;
        }
        return candidate;
    }

    public void deleteTournament(Long id) {
        Tournament tournament = findById(id);

        /*
         * Delete tournament-owned rows in FK-safe order. Relying only on
         * Tournament's cascade misses tables like bid_rules and registrations,
         * and auction_sessions also references players/teams.
         */
        auctionSessionRepository.deleteByTournamentId(id);
        playerRegistrationRepository.deleteByTournamentId(id);
        bidRuleRepository.deleteByTournamentId(id);
        formFieldRepository.deleteByTournamentId(id);
        formSectionRepository.deleteByTournamentId(id);
        playerRepository.deleteByTournamentId(id);
        teamRepository.deleteByTournamentId(id);

        tournamentRepository.flush();
        tournamentRepository.delete(tournament);
        auditLogService.record("TOURNAMENT_DELETED", "Tournament", id, id, tournament.getName());
    }

    public Tournament saveTournament(Tournament tournament) {
        return tournamentRepository.save(tournament);
    }

    public Tournament findById(Long id) {
        return tournamentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Tournament", id));
    }

    private TournamentResponse mapToResponse(Tournament t) {
        long sold   = t.getPlayers().stream().filter(p -> p.getStatus() == Player.PlayerStatus.SOLD).count();
        long unsold = t.getPlayers().stream().filter(p -> p.getStatus() == Player.PlayerStatus.UNSOLD).count();
        return TournamentResponse.builder()
                .id(t.getId())
                .name(t.getName())
                .auctionDisplayName(t.getAuctionDisplayName())
                .sport(t.getSport() == null ? "CRICKET" : t.getSport())
                .playerRoles(playerRoleService.getRoles(t))
                .description(t.getDescription())
                .totalPlayers(t.getPlayers().size())
                .totalTeams(t.getTeams().size())
                .soldPlayers((int) sold)
                .unsoldPlayers((int) unsold)
                .createdAt(t.getCreatedAt())
                .logoUrl(t.getLogoUrl())
                .bannerUrl(t.getBannerUrl())
                .registrationEnabled(t.getRegistrationEnabled())
                .registrationMessage(t.getRegistrationMessage())
                .registrationRedirectLink(t.getRegistrationRedirectLink())
                .maxSquadSize(squadSizeOrDefault(t.getMaxSquadSize()))
                .build();
    }

    private static int squadSizeOrDefault(Integer value) {
        if (value == null) return 15;
        return Math.max(5, Math.min(30, value));
    }

    private String normalizeSport(String sport) {
        return sport == null || sport.isBlank() ? "CRICKET" : sport.trim().toUpperCase();
    }

    private String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}

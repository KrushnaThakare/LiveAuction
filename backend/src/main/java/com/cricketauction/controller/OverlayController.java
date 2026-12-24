package com.cricketauction.controller;

import com.cricketauction.dto.ApiResponse;
import com.cricketauction.dto.AuctionStateResponse;
import com.cricketauction.dto.BroadcastSettingsDto;
import com.cricketauction.dto.TeamResponse;
import com.cricketauction.dto.TopSoldPlayerResponse;
import com.cricketauction.service.AuctionService;
import com.cricketauction.service.TopSoldCacheService;
import com.cricketauction.entity.Tournament;
import com.cricketauction.exception.AuctionException;
import com.cricketauction.service.TeamService;
import com.cricketauction.service.TournamentService;
import com.cricketauction.service.PlayerRoleService;
import com.cricketauction.service.PlayerService;
import com.cricketauction.util.OverlayDetailFieldsUtil;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Collections;

@RestController
@RequestMapping("/api/overlay")
public class OverlayController {
    private final AuctionService auctionService;
    private final TeamService teamService;
    private final TournamentService tournamentService;
    private final PlayerRoleService playerRoleService;
    private final TopSoldCacheService topSoldCacheService;
    private final PlayerService playerService;

    public OverlayController(AuctionService auctionService, TeamService teamService, TournamentService tournamentService, PlayerRoleService playerRoleService, TopSoldCacheService topSoldCacheService, PlayerService playerService) {
        this.auctionService = auctionService;
        this.teamService = teamService;
        this.tournamentService = tournamentService;
        this.playerRoleService = playerRoleService;
        this.topSoldCacheService = topSoldCacheService;
        this.playerService = playerService;
    }

    @GetMapping("/{tournamentId}/snapshot")
    public ResponseEntity<ApiResponse<Map<String, Object>>> snapshot(
            @PathVariable Long tournamentId,
            @RequestParam(value = "token", required = false) String token,
            @RequestParam(value = "includePlayers", defaultValue = "false") boolean includePlayers,
            @RequestParam(value = "studio", defaultValue = "false") boolean studio) {
        Tournament t = tournamentService.findById(tournamentId);
        validateOverlayAccess(t, token, studio);
        AuctionStateResponse auction = auctionService.getAuctionState(tournamentId);
        List<TeamResponse> teams = includePlayers
                ? teamService.getTeamsByTournament(tournamentId)
                : teamService.getTeamSummariesByTournament(tournamentId);
        Map<String, Object> payload = new HashMap<>();
        payload.put("auction", auction);
        payload.put("teams", teams);
        payload.put("playerPool", playerService.auctionPoolCounts(tournamentId));
        return ResponseEntity.ok(ApiResponse.success(payload));
    }

    @GetMapping("/{tournamentId}/top-sold")
    public ResponseEntity<ApiResponse<List<TopSoldPlayerResponse>>> topSold(
            @PathVariable Long tournamentId,
            @RequestParam(value = "token", required = false) String token,
            @RequestParam(value = "limit", defaultValue = "5") int limit) {
        Tournament t = tournamentService.findById(tournamentId);
        validateOverlayAccess(t, token, true);
        List<TopSoldPlayerResponse> players = topSoldCacheService.getOrRefresh(tournamentId);
        return ResponseEntity.ok(ApiResponse.success(players != null ? players : Collections.emptyList()));
    }

    @GetMapping("/{tournamentId}/config")
    public ResponseEntity<ApiResponse<BroadcastSettingsDto>> config(@PathVariable Long tournamentId, @RequestParam(value = "token", required = false) String token) {
        Tournament t = tournamentService.findById(tournamentId);
        if (Boolean.TRUE.equals(t.getOverlayEnabled())) {
            validateOverlayAccess(t, token, false);
        }
        return ResponseEntity.ok(ApiResponse.success(mapConfig(t)));
    }

    private BroadcastSettingsDto mapConfig(Tournament t) {
        return BroadcastSettingsDto.builder()
                .overlayEnabled(t.getOverlayEnabled())
                .overlayTheme(t.getOverlayTheme())
                .overlayShowTeamBudget(t.getOverlayShowTeamBudget())
                .overlayShowTeamList(t.getOverlayShowTeamList())
                .overlayShowTicker(t.getOverlayShowTicker())
                .publicViewShowTeams(t.getPublicViewShowTeams())
                .publicViewShowSold(t.getPublicViewShowSold())
                .publicViewShowUnsold(t.getPublicViewShowUnsold())
                .publicViewShowRemaining(t.getPublicViewShowRemaining())
                .overlayAudienceBackgroundUrl(t.getOverlayAudienceBackgroundUrl())
                .overlayAudienceSponsorImageUrl(t.getOverlayAudienceSponsorImageUrl())
                .overlayAudienceSponsorName(t.getOverlayAudienceSponsorName())
                .overlayMainScalePercent(t.getOverlayMainScalePercent() != null ? t.getOverlayMainScalePercent() : 94)
                .overlayDisplayFont(t.getOverlayDisplayFont() != null ? t.getOverlayDisplayFont() : "sport")
                .overlayMainLayout(t.getOverlayMainLayout() != null ? t.getOverlayMainLayout() : "classic")
                .overlayMainShowFields(t.getOverlayMainShowFields())
                .overlayShowTeamMaxBid(t.getOverlayShowTeamMaxBid() != null ? t.getOverlayShowTeamMaxBid() : true)
                .overlayShowPlayerStatsIntro(t.getOverlayShowPlayerStatsIntro())
                .overlayPlayerStatsIntroMs(t.getOverlayPlayerStatsIntroMs())
                .overlayShowMainPlayerIntro(t.getOverlayShowMainPlayerIntro() != null ? t.getOverlayShowMainPlayerIntro() : true)
                .overlayMainPlayerIntroMs(t.getOverlayMainPlayerIntroMs() != null ? t.getOverlayMainPlayerIntroMs() : 4500)
                .overlayMainIntroConfig(t.getOverlayMainIntroConfig() != null
                        ? t.getOverlayMainIntroConfig()
                        : com.cricketauction.util.OverlayIntroConfigUtil.defaultConfigJson())
                .overlayShowCinematicIntro(t.getOverlayShowCinematicIntro())
                .overlayCinematicIntroLive(t.getOverlayCinematicIntroLive())
                .overlayShowPlayerTransition(t.getOverlayShowPlayerTransition())
                .overlayShowBidPop(t.getOverlayShowBidPop())
                .overlayShowSquadFormation(t.getOverlayShowSquadFormation())
                .overlayShowAudienceGavel(t.getOverlayShowAudienceGavel() != null ? t.getOverlayShowAudienceGavel() : true)
                .maxSquadSize(squadSizeOrDefault(t.getMaxSquadSize()))
                .tokenEnabled(t.getOverlaySecretToken() != null && !t.getOverlaySecretToken().isBlank())
                .tournamentName(t.getName())
                .auctionDisplayName(t.getAuctionDisplayName())
                .logoUrl(t.getLogoUrl())
                .sport(t.getSport() == null ? "CRICKET" : t.getSport())
                .playerRoles(playerRoleService.getRoles(t))
                .overlayAudienceDetailFields(OverlayDetailFieldsUtil.parse(t.getOverlayAudienceDetailFields()))
                .overlayMainDetailFields(OverlayDetailFieldsUtil.parse(t.getOverlayMainDetailFields()))
                .overlayShowRecordBreak(t.getOverlayShowRecordBreak())
                .overlayCountdownSeconds(countdownSecondsOrDefault(t.getOverlayCountdownSeconds()))
                .overlayMainVerdictStampMs(t.getOverlayMainVerdictStampMs() != null ? t.getOverlayMainVerdictStampMs() : 5000)
                .overlayMainRibbonSoldPulse(t.getOverlayMainRibbonSoldPulse() != null ? t.getOverlayMainRibbonSoldPulse() : true)
                .overlayMainRibbonSoldLabel(t.getOverlayMainRibbonSoldLabel() != null ? t.getOverlayMainRibbonSoldLabel() : true)
                .overlayShowIdleMainLogo(t.getOverlayShowIdleMainLogo() != null ? t.getOverlayShowIdleMainLogo() : true)
                .overlayAudienceTextColor(t.getOverlayAudienceTextColor())
                .overlayAudienceAccentColor(t.getOverlayAudienceAccentColor())
                .overlayAudienceBidColor(t.getOverlayAudienceBidColor())
                .overlayAudienceMutedColor(t.getOverlayAudienceMutedColor())
                .overlayAudienceNameBlockBg(t.getOverlayAudienceNameBlockBg())
                .overlayAudienceNameBlockAccent(t.getOverlayAudienceNameBlockAccent())
                .overlayAudienceFontZones(t.getOverlayAudienceFontZones())
                .overlayMainFontZones(t.getOverlayMainFontZones())
                .overlayAudienceLayout(t.getOverlayAudienceLayout() != null ? t.getOverlayAudienceLayout() : "classic")
                .overlayAudiencePlayerCutout(t.getOverlayAudiencePlayerCutout() != null ? t.getOverlayAudiencePlayerCutout() : true)
                .build();
    }

    private void validateOverlayAccess(Tournament t, String token, boolean studio) {
        if (!studio && !Boolean.TRUE.equals(t.getOverlayEnabled())) {
            throw new AuctionException("Broadcast currently disabled by Admin");
        }
        String secret = t.getOverlaySecretToken();
        if (secret != null && !secret.isBlank() && (token == null || !secret.equals(token))) {
            throw new AuctionException("Invalid overlay token");
        }
    }

    private static int squadSizeOrDefault(Integer value) {
        if (value == null) return 15;
        return Math.max(5, Math.min(30, value));
    }

    private static int countdownSecondsOrDefault(Integer value) {
        if (value == null) return 5;
        if (value <= 7) return 5;
        if (value <= 12) return 10;
        return 15;
    }
}


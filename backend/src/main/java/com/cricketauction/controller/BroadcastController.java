package com.cricketauction.controller;

import com.cricketauction.dto.ApiResponse;
import com.cricketauction.dto.BroadcastSettingsDto;
import com.cricketauction.entity.Tournament;
import com.cricketauction.service.FileStorageService;
import com.cricketauction.service.OverlayAudienceSignalService;
import com.cricketauction.service.OverlayPushService;
import com.cricketauction.service.TournamentService;
import com.cricketauction.service.WhatsAppNotifyService;
import com.cricketauction.util.OverlayDetailFieldsUtil;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/tournaments/{tournamentId}/broadcast")
public class BroadcastController {
    private final TournamentService tournamentService;
    private final OverlayPushService overlayPushService;
    private final WhatsAppNotifyService whatsAppNotifyService;
    private final OverlayAudienceSignalService overlayAudienceSignalService;
    private final FileStorageService fileStorage;

    public BroadcastController(TournamentService tournamentService,
                               OverlayPushService overlayPushService,
                               WhatsAppNotifyService whatsAppNotifyService,
                               OverlayAudienceSignalService overlayAudienceSignalService,
                               FileStorageService fileStorage) {
        this.tournamentService = tournamentService;
        this.overlayPushService = overlayPushService;
        this.whatsAppNotifyService = whatsAppNotifyService;
        this.overlayAudienceSignalService = overlayAudienceSignalService;
        this.fileStorage = fileStorage;
    }

    @GetMapping("/settings")
    public ResponseEntity<ApiResponse<BroadcastSettingsDto>> get(@PathVariable Long tournamentId) {
        Tournament t = tournamentService.findById(tournamentId);
        return ResponseEntity.ok(ApiResponse.success(map(t, false)));
    }

    @PutMapping("/settings")
    public ResponseEntity<ApiResponse<BroadcastSettingsDto>> put(@PathVariable Long tournamentId, @RequestBody BroadcastSettingsDto d) {
        Tournament t = tournamentService.findById(tournamentId);
        boolean wasEnabled = Boolean.TRUE.equals(t.getOverlayEnabled());
        if (d.getOverlayEnabled() != null) t.setOverlayEnabled(d.getOverlayEnabled());
        if (d.getOverlayTheme() != null) t.setOverlayTheme(d.getOverlayTheme());
        if (d.getOverlayShowTeamBudget() != null) t.setOverlayShowTeamBudget(d.getOverlayShowTeamBudget());
        if (d.getOverlayShowTeamList() != null) t.setOverlayShowTeamList(d.getOverlayShowTeamList());
        if (d.getOverlayShowTicker() != null) t.setOverlayShowTicker(d.getOverlayShowTicker());
        if (d.getPublicViewShowTeams() != null) t.setPublicViewShowTeams(d.getPublicViewShowTeams());
        if (d.getPublicViewShowSold() != null) t.setPublicViewShowSold(d.getPublicViewShowSold());
        if (d.getPublicViewShowUnsold() != null) t.setPublicViewShowUnsold(d.getPublicViewShowUnsold());
        if (d.getPublicViewShowRemaining() != null) t.setPublicViewShowRemaining(d.getPublicViewShowRemaining());
        if (d.getOverlayAudienceBackgroundUrl() != null) {
            t.setOverlayAudienceBackgroundUrl(d.getOverlayAudienceBackgroundUrl().isBlank() ? null : d.getOverlayAudienceBackgroundUrl().trim());
        }
        if (d.getOverlayAudienceSponsorImageUrl() != null) {
            t.setOverlayAudienceSponsorImageUrl(d.getOverlayAudienceSponsorImageUrl().isBlank() ? null : d.getOverlayAudienceSponsorImageUrl().trim());
        }
        if (d.getOverlayAudienceSponsorName() != null) {
            t.setOverlayAudienceSponsorName(d.getOverlayAudienceSponsorName().isBlank() ? null : d.getOverlayAudienceSponsorName().trim());
        }
        if (d.getOverlayMainScalePercent() != null) {
            t.setOverlayMainScalePercent(Math.max(80, Math.min(100, d.getOverlayMainScalePercent())));
        }
        if (d.getOverlayDisplayFont() != null && !d.getOverlayDisplayFont().isBlank()) {
            t.setOverlayDisplayFont(d.getOverlayDisplayFont().trim().toLowerCase());
        }
        if (d.getOverlayMainLayout() != null && !d.getOverlayMainLayout().isBlank()) {
            t.setOverlayMainLayout(d.getOverlayMainLayout().trim());
        }
        if (d.getOverlayMainShowFields() != null) t.setOverlayMainShowFields(d.getOverlayMainShowFields());
        if (d.getOverlayShowTeamMaxBid() != null) t.setOverlayShowTeamMaxBid(d.getOverlayShowTeamMaxBid());
        if (d.getOverlayShowPlayerStatsIntro() != null) t.setOverlayShowPlayerStatsIntro(d.getOverlayShowPlayerStatsIntro());
        if (d.getOverlayPlayerStatsIntroMs() != null) {
            t.setOverlayPlayerStatsIntroMs(Math.max(1000, Math.min(15000, d.getOverlayPlayerStatsIntroMs())));
        }
        if (d.getOverlayShowMainPlayerIntro() != null) t.setOverlayShowMainPlayerIntro(d.getOverlayShowMainPlayerIntro());
        if (d.getOverlayMainPlayerIntroMs() != null) {
            t.setOverlayMainPlayerIntroMs(Math.max(1500, Math.min(12000, d.getOverlayMainPlayerIntroMs())));
        }
        if (d.getOverlayMainIntroConfig() != null) {
            t.setOverlayMainIntroConfig(com.cricketauction.util.OverlayIntroConfigUtil.normalize(d.getOverlayMainIntroConfig()));
        }
        if (d.getOverlayShowCinematicIntro() != null) t.setOverlayShowCinematicIntro(d.getOverlayShowCinematicIntro());
        if (d.getOverlayCinematicIntroLive() != null) t.setOverlayCinematicIntroLive(d.getOverlayCinematicIntroLive());
        if (d.getOverlayShowPlayerTransition() != null) t.setOverlayShowPlayerTransition(d.getOverlayShowPlayerTransition());
        if (d.getOverlayShowBidPop() != null) t.setOverlayShowBidPop(d.getOverlayShowBidPop());
        if (d.getOverlayShowSquadFormation() != null) t.setOverlayShowSquadFormation(d.getOverlayShowSquadFormation());
        if (d.getOverlayShowAudienceGavel() != null) t.setOverlayShowAudienceGavel(d.getOverlayShowAudienceGavel());
        if (d.getMaxSquadSize() != null) t.setMaxSquadSize(squadSizeOrDefault(d.getMaxSquadSize()));
        if (d.getWhatsappAutoEnabled() != null) t.setWhatsappAutoEnabled(d.getWhatsappAutoEnabled());
        if (Boolean.FALSE.equals(d.getTokenEnabled())) t.setOverlaySecretToken(null);
        if (d.getOverlaySecretToken() != null) t.setOverlaySecretToken(d.getOverlaySecretToken().isBlank() ? null : d.getOverlaySecretToken());
        if (d.getOverlayAudienceDetailFields() != null) {
            t.setOverlayAudienceDetailFields(OverlayDetailFieldsUtil.serialize(d.getOverlayAudienceDetailFields()));
        }
        if (d.getOverlayMainDetailFields() != null) {
            t.setOverlayMainDetailFields(OverlayDetailFieldsUtil.serialize(d.getOverlayMainDetailFields()));
        }
        if (d.getOverlayShowRecordBreak() != null) t.setOverlayShowRecordBreak(d.getOverlayShowRecordBreak());
        if (d.getOverlayCountdownSeconds() != null) {
            t.setOverlayCountdownSeconds(countdownSecondsOrDefault(d.getOverlayCountdownSeconds()));
        }
        if (d.getOverlayMainVerdictStampMs() != null) {
            t.setOverlayMainVerdictStampMs(Math.max(2000, Math.min(15000, d.getOverlayMainVerdictStampMs())));
        }
        if (d.getOverlayMainRibbonSoldPulse() != null) t.setOverlayMainRibbonSoldPulse(d.getOverlayMainRibbonSoldPulse());
        if (d.getOverlayMainRibbonSoldLabel() != null) t.setOverlayMainRibbonSoldLabel(d.getOverlayMainRibbonSoldLabel());
        if (d.getOverlayShowIdleMainLogo() != null) t.setOverlayShowIdleMainLogo(d.getOverlayShowIdleMainLogo());
        if (d.getOverlayAudienceTextColor() != null) {
            t.setOverlayAudienceTextColor(d.getOverlayAudienceTextColor().isBlank() ? null : d.getOverlayAudienceTextColor().trim());
        }
        if (d.getOverlayAudienceAccentColor() != null) {
            t.setOverlayAudienceAccentColor(d.getOverlayAudienceAccentColor().isBlank() ? null : d.getOverlayAudienceAccentColor().trim());
        }
        if (d.getOverlayAudienceBidColor() != null) {
            t.setOverlayAudienceBidColor(d.getOverlayAudienceBidColor().isBlank() ? null : d.getOverlayAudienceBidColor().trim());
        }
        if (d.getOverlayAudienceMutedColor() != null) {
            t.setOverlayAudienceMutedColor(d.getOverlayAudienceMutedColor().isBlank() ? null : d.getOverlayAudienceMutedColor().trim());
        }
        if (d.getOverlayAudienceNameBlockBg() != null) {
            t.setOverlayAudienceNameBlockBg(d.getOverlayAudienceNameBlockBg().isBlank() ? null : d.getOverlayAudienceNameBlockBg().trim());
        }
        if (d.getOverlayAudienceNameBlockAccent() != null) {
            t.setOverlayAudienceNameBlockAccent(d.getOverlayAudienceNameBlockAccent().isBlank() ? null : d.getOverlayAudienceNameBlockAccent().trim());
        }
        if (d.getOverlayAudienceFontZones() != null) {
            t.setOverlayAudienceFontZones(d.getOverlayAudienceFontZones().isBlank() ? null : d.getOverlayAudienceFontZones().trim());
        }
        if (d.getOverlayMainFontZones() != null) {
            t.setOverlayMainFontZones(d.getOverlayMainFontZones().isBlank() ? null : d.getOverlayMainFontZones().trim());
        }
        if (d.getOverlayAudienceLayout() != null && !d.getOverlayAudienceLayout().isBlank()) {
            t.setOverlayAudienceLayout(d.getOverlayAudienceLayout().trim());
        }
        if (d.getOverlayAudiencePlayerCutout() != null) {
            t.setOverlayAudiencePlayerCutout(d.getOverlayAudiencePlayerCutout());
        }
        tournamentService.saveTournament(t);
        if (wasEnabled && Boolean.FALSE.equals(t.getOverlayEnabled())) {
            overlayPushService.pushBroadcastDisabled(tournamentId);
        }
        return ResponseEntity.ok(ApiResponse.success("Broadcast settings updated", map(t, true)));
    }

    /** Instant runtime toggle for cinematic intro during live auction */
    @PatchMapping("/cinematic-intro-live")
    public ResponseEntity<ApiResponse<BroadcastSettingsDto>> setCinematicIntroLive(
            @PathVariable Long tournamentId,
            @RequestBody BroadcastSettingsDto d) {
        Tournament t = tournamentService.findById(tournamentId);
        if (d.getOverlayCinematicIntroLive() != null) {
            t.setOverlayCinematicIntroLive(d.getOverlayCinematicIntroLive());
            tournamentService.saveTournament(t);
            overlayPushService.pushLightweightSnapshot(tournamentId);
        }
        return ResponseEntity.ok(ApiResponse.success(map(t, false)));
    }

    /** Audience Display only — triggers tournament countdown cinematic on studio overlay */
    @PostMapping("/audience-background")
    public ResponseEntity<ApiResponse<String>> uploadAudienceBackground(
            @PathVariable Long tournamentId,
            @RequestParam("file") MultipartFile file) {
        try {
            Tournament t = tournamentService.findById(tournamentId);
            String url = fileStorage.saveTournamentBanner(file);
            t.setOverlayAudienceBackgroundUrl(url);
            tournamentService.saveTournament(t);
            overlayPushService.pushStudioSnapshot(tournamentId);
            return ResponseEntity.ok(ApiResponse.success("Audience background uploaded", url));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @PostMapping("/audience-sponsor-lockup")
    public ResponseEntity<ApiResponse<String>> uploadAudienceSponsorLockup(
            @PathVariable Long tournamentId,
            @RequestParam("file") MultipartFile file) {
        try {
            Tournament t = tournamentService.findById(tournamentId);
            String url = fileStorage.saveTournamentBanner(file);
            t.setOverlayAudienceSponsorImageUrl(url);
            tournamentService.saveTournament(t);
            overlayPushService.pushStudioSnapshot(tournamentId);
            return ResponseEntity.ok(ApiResponse.success("Sponsor lockup uploaded", url));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @PostMapping("/countdown")
    public ResponseEntity<ApiResponse<BroadcastSettingsDto>> triggerCountdown(
            @PathVariable Long tournamentId,
            @RequestBody(required = false) BroadcastSettingsDto d) {
        Tournament t = tournamentService.findById(tournamentId);
        int seconds = countdownSecondsOrDefault(d != null ? d.getOverlayCountdownSeconds() : t.getOverlayCountdownSeconds());
        overlayAudienceSignalService.triggerCountdown(tournamentId, seconds);
        overlayPushService.pushStudioSnapshot(tournamentId);
        return ResponseEntity.ok(ApiResponse.success("Countdown triggered", map(t, false)));
    }

    private BroadcastSettingsDto map(Tournament t, boolean includeSecret) {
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
                .logoUrl(t.getLogoUrl())
                .auctionDisplayName(t.getAuctionDisplayName())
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
                .overlaySecretToken(includeSecret ? t.getOverlaySecretToken() : null)
                .whatsappAutoEnabled(t.getWhatsappAutoEnabled())
                .whatsappConfigured(whatsAppNotifyService.isConfigured())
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

    private static int countdownSecondsOrDefault(Integer value) {
        if (value == null) return 5;
        if (value <= 7) return 5;
        if (value <= 12) return 10;
        return 15;
    }

    private static int squadSizeOrDefault(Integer value) {
        if (value == null) return 15;
        return Math.max(5, Math.min(30, value));
    }
}

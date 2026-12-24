package com.cricketauction.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class BroadcastSettingsDto {
    private Boolean overlayEnabled;
    private String overlayTheme;
    private Boolean overlayShowTeamBudget;
    private Boolean overlayShowTeamList;
    private Boolean overlayShowTicker;
    private Boolean publicViewShowTeams;
    private Boolean publicViewShowSold;
    private Boolean publicViewShowUnsold;
    private Boolean publicViewShowRemaining;
    private String overlayAudienceBackgroundUrl;
    private String overlayAudienceSponsorImageUrl;
    private String overlayAudienceSponsorName;
    private Integer overlayMainScalePercent;
    private String overlayDisplayFont;
    private String overlayMainLayout;
    private String overlayMainShowFields;
    private Boolean overlayShowTeamMaxBid;
    private Boolean overlayShowPlayerStatsIntro;
    private Integer overlayPlayerStatsIntroMs;
    private Boolean overlayShowMainPlayerIntro;
    private Integer overlayMainPlayerIntroMs;
    private String overlayMainIntroConfig;
    private Boolean overlayShowCinematicIntro;
    private Boolean overlayCinematicIntroLive;
    private Boolean overlayShowPlayerTransition;
    private Boolean overlayShowBidPop;
    private Boolean overlayShowSquadFormation;
    private Boolean overlayShowAudienceGavel;
    private Integer maxSquadSize;
    private Boolean tokenEnabled;
    private String overlaySecretToken;
    private Boolean whatsappAutoEnabled;
    private Boolean whatsappConfigured;
    private String tournamentName;
    private String auctionDisplayName;
    private String logoUrl;
    private String sport;
    private java.util.List<PlayerRoleDto> playerRoles;
    private java.util.List<String> overlayAudienceDetailFields;
    private java.util.List<String> overlayMainDetailFields;
    private Boolean overlayShowRecordBreak;
    private Integer overlayCountdownSeconds;
    /** Main overlay: SOLD/UNSOLD stamp visibility duration (ms) */
    private Integer overlayMainVerdictStampMs;
    /** Main ribbon: pulse / blink on SOLD */
    private Boolean overlayMainRibbonSoldPulse;
    /** Main ribbon: show SOLD label in lower-third */
    private Boolean overlayMainRibbonSoldLabel;
    /** Main overlay: flashing tournament logo when auction idle */
    private Boolean overlayShowIdleMainLogo;
    /** Audience display typography (hex or rgba) */
    private String overlayAudienceTextColor;
    private String overlayAudienceAccentColor;
    private String overlayAudienceBidColor;
    private String overlayAudienceMutedColor;
    private String overlayAudienceNameBlockBg;
    private String overlayAudienceNameBlockAccent;
    private String overlayAudienceFontZones;
    private String overlayMainFontZones;
    private String overlayAudienceLayout;
    private Boolean overlayAudiencePlayerCutout;
}

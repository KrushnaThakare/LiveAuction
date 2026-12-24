package com.cricketauction.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "tournaments")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Tournament {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String name;

    @Column(name = "auction_display_name", length = 120)
    private String auctionDisplayName;

    @Column(length = 50)
    @Builder.Default
    private String sport = "CRICKET";

    @Lob
    @Column(name = "player_roles_config", columnDefinition = "TEXT")
    private String playerRolesConfig;

    private String description;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @OneToMany(mappedBy = "tournament", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<Player> players = new ArrayList<>();

    @OneToMany(mappedBy = "tournament", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<Team> teams = new ArrayList<>();

    // Tournament logo
    @Column(name = "logo_url", length = 500)
    private String logoUrl;

    // Registration settings
    @Column(name = "banner_url", length = 500)
    private String bannerUrl;

    @Column(name = "registration_enabled")
    @Builder.Default
    private Boolean registrationEnabled = false;

    @Column(name = "registration_message", length = 1000)
    private String registrationMessage;

    @Column(name = "registration_redirect_link", length = 500)
    private String registrationRedirectLink;

    /** Send WhatsApp congratulations automatically when a player is sold */
    @Column(name = "whatsapp_auto_enabled")
    @Builder.Default
    private Boolean whatsappAutoEnabled = false;

    // Broadcast overlay settings
    @Column(name = "overlay_enabled")
    @Builder.Default
    private Boolean overlayEnabled = true;

    @Column(name = "overlay_theme", length = 50)
    @Builder.Default
    private String overlayTheme = "classic";

    @Column(name = "overlay_show_team_budget")
    @Builder.Default
    private Boolean overlayShowTeamBudget = true;

    @Column(name = "overlay_show_team_list")
    @Builder.Default
    private Boolean overlayShowTeamList = true;

    @Column(name = "overlay_show_ticker")
    @Builder.Default
    private Boolean overlayShowTicker = true;

    @Column(name = "public_view_show_teams")
    @Builder.Default
    private Boolean publicViewShowTeams = true;

    @Column(name = "public_view_show_sold")
    @Builder.Default
    private Boolean publicViewShowSold = true;

    @Column(name = "public_view_show_unsold")
    @Builder.Default
    private Boolean publicViewShowUnsold = true;

    @Column(name = "public_view_show_remaining")
    @Builder.Default
    private Boolean publicViewShowRemaining = true;

    /** Audience / main overlay: optional full-screen background image */
    @Column(name = "overlay_audience_background_url", length = 500)
    private String overlayAudienceBackgroundUrl;

    /** Audience display: optional sponsor lockup image (PNG/JPG) */
    @Column(name = "overlay_audience_sponsor_image_url", length = 500)
    private String overlayAudienceSponsorImageUrl;

    /** Audience display: sponsor name when no image (URL ?sponsor= still overrides live) */
    @Column(name = "overlay_audience_sponsor_name", length = 160)
    private String overlayAudienceSponsorName;

    /** Main overlay scale for 16:9 capture (e.g. 92 = slightly smaller for YouTube) */
    @Column(name = "overlay_main_scale_percent")
    @Builder.Default
    private Integer overlayMainScalePercent = 94;

    /** sport | broadcast | tech — shared font vibe for audience + main overlay */
    @Column(name = "overlay_display_font", length = 32)
    @Builder.Default
    private String overlayDisplayFont = "sport";

    @Column(name = "overlay_main_layout", length = 40)
    @Builder.Default
    private String overlayMainLayout = "classic";

    @Lob
    @Column(name = "overlay_main_show_fields", columnDefinition = "TEXT")
    private String overlayMainShowFields;

    @Column(name = "overlay_show_team_max_bid")
    @Builder.Default
    private Boolean overlayShowTeamMaxBid = true;

    @Column(name = "overlay_show_player_stats_intro")
    @Builder.Default
    private Boolean overlayShowPlayerStatsIntro = true;

    @Column(name = "overlay_player_stats_intro_ms")
    @Builder.Default
    private Integer overlayPlayerStatsIntroMs = 5500;

    /** Main overlay (OBS): photo + name + role intro on next player */
    @Column(name = "overlay_show_main_player_intro")
    @Builder.Default
    private Boolean overlayShowMainPlayerIntro = true;

    @Column(name = "overlay_main_player_intro_ms")
    @Builder.Default
    private Integer overlayMainPlayerIntroMs = 4500;

    /** JSON: template, field toggles, animation — Player Introduction Studio */
    @Lob
    @Column(name = "overlay_main_intro_config", columnDefinition = "TEXT")
    private String overlayMainIntroConfig;

    /** Audience Display: cinematic next-player reveal (admin setting) */
    @Column(name = "overlay_show_cinematic_intro")
    @Builder.Default
    private Boolean overlayShowCinematicIntro = false;

    /** Runtime toggle during auction — skip intros when behind schedule */
    @Column(name = "overlay_cinematic_intro_live")
    @Builder.Default
    private Boolean overlayCinematicIntroLive = true;

    /** Main overlay: premium player card transition on next player */
    @Column(name = "overlay_show_player_transition")
    @Builder.Default
    private Boolean overlayShowPlayerTransition = true;

    /** Overlay displays: subtle bid amount pop on bid change */
    @Column(name = "overlay_show_bid_pop")
    @Builder.Default
    private Boolean overlayShowBidPop = true;

    /** Audience Display: squad formation ceremony after SOLD gavel */
    @Column(name = "overlay_show_squad_formation")
    @Builder.Default
    private Boolean overlayShowSquadFormation = false;

    /** Audience Display: full-screen gavel + sold card (off = inline sparkle / red flash only) */
    @Column(name = "overlay_show_audience_gavel")
    @Builder.Default
    private Boolean overlayShowAudienceGavel = true;

    /** Maximum players per team squad (drives ceremony slot UI) */
    @Column(name = "max_squad_size")
    @Builder.Default
    private Integer maxSquadSize = 15;

    @Column(name = "overlay_secret_token", length = 120)
    private String overlaySecretToken;

    /** JSON array of Excel extra column headers for Audience Display detail cards (max 2) */
    @Lob
    @Column(name = "overlay_audience_detail_fields", columnDefinition = "TEXT")
    private String overlayAudienceDetailFields;

    /** JSON array of Excel extra column headers for Main overlay stat cards (max 2) */
    @Lob
    @Column(name = "overlay_main_detail_fields", columnDefinition = "TEXT")
    private String overlayMainDetailFields;

    /** Highest sold price reached in this tournament (for record-break overlay) */
    @Column(name = "highest_sold_bid")
    @Builder.Default
    private Double highestSoldBid = 0.0;

    /** Audience Display: play record-break animation on new highest sold price */
    @Column(name = "overlay_show_record_break")
    @Builder.Default
    private Boolean overlayShowRecordBreak = true;

    /** Audience Display: countdown duration in seconds (5, 10, or 15) */
    @Column(name = "overlay_countdown_seconds")
    @Builder.Default
    private Integer overlayCountdownSeconds = 5;

    @Column(name = "overlay_main_verdict_stamp_ms")
    @Builder.Default
    private Integer overlayMainVerdictStampMs = 5000;

    @Column(name = "overlay_main_ribbon_sold_pulse")
    @Builder.Default
    private Boolean overlayMainRibbonSoldPulse = true;

    @Column(name = "overlay_main_ribbon_sold_label")
    @Builder.Default
    private Boolean overlayMainRibbonSoldLabel = true;

    @Column(name = "overlay_show_idle_main_logo")
    @Builder.Default
    private Boolean overlayShowIdleMainLogo = true;

    @Column(name = "overlay_audience_text_color", length = 32)
    private String overlayAudienceTextColor;

    @Column(name = "overlay_audience_accent_color", length = 32)
    private String overlayAudienceAccentColor;

    @Column(name = "overlay_audience_bid_color", length = 32)
    private String overlayAudienceBidColor;

    @Column(name = "overlay_audience_muted_color", length = 48)
    private String overlayAudienceMutedColor;

    @Column(name = "overlay_audience_name_block_bg", length = 48)
    private String overlayAudienceNameBlockBg;

    @Column(name = "overlay_audience_name_block_accent", length = 32)
    private String overlayAudienceNameBlockAccent;

    /** JSON map of audience text zones → font preset id */
    @Column(name = "overlay_audience_font_zones", columnDefinition = "TEXT")
    private String overlayAudienceFontZones;

    /** JSON map of main overlay text zones → font preset id */
    @Column(name = "overlay_main_font_zones", columnDefinition = "TEXT")
    private String overlayMainFontZones;

    @Column(name = "overlay_audience_layout", length = 48)
    @Builder.Default
    private String overlayAudienceLayout = "classic";

    @Column(name = "overlay_audience_player_cutout")
    @Builder.Default
    private Boolean overlayAudiencePlayerCutout = true;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}

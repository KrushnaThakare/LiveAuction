import { parseIntroStudioConfig } from './overlayIntroStudio';
import { parseMainOverlayFields } from './overlayMainFields';

/** Factory defaults for Audience display styling in Display Studio. */
export function applyAudienceDisplayDefaults(settings) {
  return {
    ...settings,
    overlayAudienceTextColor: '',
    overlayAudienceAccentColor: '',
    overlayAudienceBidColor: '',
    overlayAudienceMutedColor: '',
    overlayAudienceNameBlockBg: '',
    overlayAudienceNameBlockAccent: '',
    overlayAudienceFontZones: null,
    overlayShowTeamMaxBid: true,
    overlayAudienceLayout: 'classic',
    overlayAudiencePlayerCutout: true,
  };
}

/** Factory defaults for Main OBS overlay styling in Display Studio. */
export function applyMainOverlayDefaults(settings) {
  return {
    ...settings,
    overlayDisplayFont: 'sport',
    overlayMainScalePercent: 94,
    overlayMainLayout: 'modern-3d-sports',
    overlayMainVerdictStampMs: 5000,
    overlayMainRibbonSoldPulse: true,
    overlayMainRibbonSoldLabel: true,
    overlayShowIdleMainLogo: true,
    overlayMainFontZones: null,
  };
}

export function defaultMainOverlayFieldsState() {
  return parseMainOverlayFields();
}

export function defaultIntroStudioState() {
  return parseIntroStudioConfig();
}
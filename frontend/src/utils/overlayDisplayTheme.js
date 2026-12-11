import { resolveUrl } from './resolveUrl';
import {
  overlayFontFamily,
  audienceTypographyVars,
  mainTypographyVars,
} from './overlayTypography';
import {
  getAudienceThemePreset,
  audienceThemeBackgroundStyle,
  resolveAudienceThemeId,
} from './audienceThemePresets';

export { overlayFontFamily };

function audienceColor(config, key, fallback) {
  const raw = config?.[key];
  if (typeof raw !== 'string' || !raw.trim()) return fallback;
  return raw.trim();
}

function presetColors(config) {
  return getAudienceThemePreset(resolveAudienceThemeId(config)).colors;
}

/** Audience display: background + CSS variables for typography. */
export function audienceDisplayStyle(config, options = {}) {
  const preset = presetColors(config);
  const base = overlayDisplayStyle(config, options);
  return {
    ...base,
    ...audienceTypographyVars(config),
    '--audience-text': audienceColor(config, 'overlayAudienceTextColor', preset.overlayAudienceTextColor),
    '--audience-accent': audienceColor(config, 'overlayAudienceAccentColor', preset.overlayAudienceAccentColor),
    '--audience-bid': audienceColor(config, 'overlayAudienceBidColor', preset.overlayAudienceBidColor),
    '--audience-muted': audienceColor(config, 'overlayAudienceMutedColor', preset.overlayAudienceMutedColor),
    '--audience-name-block-bg': audienceColor(config, 'overlayAudienceNameBlockBg', preset.overlayAudienceNameBlockBg),
    '--audience-name-block-accent': audienceColor(
      config,
      'overlayAudienceNameBlockAccent',
      preset.overlayAudienceNameBlockAccent
        || audienceColor(config, 'overlayAudienceAccentColor', preset.overlayAudienceAccentColor),
    ),
  };
}

export function overlayDisplayStyle(config, options = {}) {
  const { includeBackground = false } = options;
  const globalFont = config?.overlayDisplayFont || 'sport';
  const style = {
    fontFamily: overlayFontFamily(globalFont),
  };
  if (includeBackground) {
    const custom = config?.overlayAudienceBackgroundUrl;
    if (custom) {
      const url = resolveUrl(custom);
      if (url) {
        style.backgroundImage = `url("${url}")`;
        style.backgroundSize = 'cover';
        style.backgroundPosition = 'center';
        style.backgroundRepeat = 'no-repeat';
      }
    } else {
      Object.assign(style, audienceThemeBackgroundStyle(config));
    }
  }
  return style;
}

/** Scale inside a 100vw×100vh clip so OBS/YouTube does not scroll off-screen. */
export function mainOverlayViewportStyle(config) {
  const globalFont = config?.overlayDisplayFont || 'sport';
  return {
    width: '100vw',
    height: '100vh',
    overflow: 'hidden',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'flex-start',
    fontFamily: overlayFontFamily(globalFont),
    ...mainTypographyVars(config),
  };
}

export function mainOverlayScaledStyle(config) {
  const scale = Math.max(0.8, Math.min(1, Number(config?.overlayMainScalePercent ?? 100) / 100));
  return {
    transform: `scale(${scale})`,
    transformOrigin: 'top center',
    width: '100%',
    maxWidth: 1920,
    minHeight: scale < 1 ? `${(100 / scale).toFixed(2)}vh` : '100vh',
  };
}
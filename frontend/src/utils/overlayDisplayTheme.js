import { resolveUrl } from './resolveUrl';
import {
  overlayFontFamily,
  audienceTypographyVars,
  mainTypographyVars,
} from './overlayTypography';

export { overlayFontFamily };

function audienceColor(config, key, fallback) {
  const raw = config?.[key];
  if (typeof raw !== 'string' || !raw.trim()) return fallback;
  return raw.trim();
}

/** Audience display: background + CSS variables for typography. */
export function audienceDisplayStyle(config, options = {}) {
  const base = overlayDisplayStyle(config, options);
  return {
    ...base,
    ...audienceTypographyVars(config),
    '--audience-text': audienceColor(config, 'overlayAudienceTextColor', '#ffffff'),
    '--audience-accent': audienceColor(config, 'overlayAudienceAccentColor', '#ffc72c'),
    '--audience-bid': audienceColor(config, 'overlayAudienceBidColor', '#00d26a'),
    '--audience-muted': audienceColor(config, 'overlayAudienceMutedColor', 'rgba(255,255,255,0.62)'),
    '--audience-name-block-bg': audienceColor(config, 'overlayAudienceNameBlockBg', '#0a1f47'),
    '--audience-name-block-accent': audienceColor(
      config,
      'overlayAudienceNameBlockAccent',
      audienceColor(config, 'overlayAudienceAccentColor', '#ff8c1a'),
    ),
  };
}

export function overlayDisplayStyle(config, options = {}) {
  const { includeBackground = false } = options;
  const globalFont = config?.overlayDisplayFont || 'sport';
  const style = {
    fontFamily: overlayFontFamily(globalFont),
  };
  if (includeBackground && config?.overlayAudienceBackgroundUrl) {
    const url = resolveUrl(config.overlayAudienceBackgroundUrl);
    if (url) {
      style.backgroundImage = `url("${url}")`;
      style.backgroundSize = 'cover';
      style.backgroundPosition = 'center';
      style.backgroundRepeat = 'no-repeat';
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
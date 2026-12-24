import { resolveAudienceLayoutId } from './audienceDisplayLayouts';

/**
 * Per-audience-layout art defaults and colour presets (used when studio colours are blank).
 * Custom uploaded background always wins over themeBackgroundLayers.
 */

export const AUDIENCE_THEME_PRESETS = {
  classic: {
    label: 'Classic',
    colors: {
      overlayAudienceTextColor: '#f8fafc',
      overlayAudienceAccentColor: '#ffc72c',
      overlayAudienceBidColor: '#00d26a',
      overlayAudienceMutedColor: 'rgba(255,255,255,0.62)',
      overlayAudienceNameBlockBg: '#0a1f47',
      overlayAudienceNameBlockAccent: '#ff8c1a',
    },
    backgroundColor: '#0b1020',
    /** CSS background shorthand layers (top = first). */
    backgroundLayers: [
      'linear-gradient(180deg, rgba(6, 12, 28, 0.72) 0%, rgba(2, 6, 18, 0.88) 55%, rgba(1, 4, 12, 0.94) 100%)',
      'linear-gradient(90deg, rgba(255, 199, 44, 0.06) 0%, transparent 42%)',
      'url("/stadium.jpg") center / cover no-repeat',
    ],
    gavel: {
      soldAccent: '#10b981',
      unsoldAccent: '#ef4444',
      soldBg: 'radial-gradient(ellipse at center, rgba(0,30,15,0.97) 0%, rgba(0,8,4,0.98) 100%)',
      unsoldBg: 'radial-gradient(ellipse at center, rgba(30,0,0,0.97) 0%, rgba(8,0,0,0.98) 100%)',
      confetti: ['#fbbf24', '#10b981', '#ffffff'],
      trophyGold: '#fbbf24',
    },
  },
  'heritage-panel': {
    label: 'Heritage panel',
    colors: {
      overlayAudienceTextColor: '#fff5f0',
      overlayAudienceAccentColor: '#e8c547',
      overlayAudienceBidColor: '#4ade80',
      overlayAudienceMutedColor: 'rgba(255, 235, 220, 0.65)',
      overlayAudienceNameBlockBg: '#4a1520',
      overlayAudienceNameBlockAccent: '#c9a227',
    },
    backgroundColor: '#2a0a12',
    backgroundLayers: [
      'linear-gradient(125deg, rgba(74, 21, 32, 0.55) 0%, transparent 48%)',
      'repeating-linear-gradient(-14deg, transparent, transparent 18px, rgba(255,255,255,0.035) 18px, rgba(255,255,255,0.035) 19px)',
      'url("/audience-themes/heritage-maroon.svg") center / cover no-repeat',
    ],
    gavel: {
      soldAccent: '#d4af37',
      unsoldAccent: '#f87171',
      soldBg: 'radial-gradient(ellipse at center, rgba(58, 12, 24, 0.97) 0%, rgba(18, 4, 8, 0.98) 100%)',
      unsoldBg: 'radial-gradient(ellipse at center, rgba(48, 8, 12, 0.97) 0%, rgba(12, 2, 4, 0.98) 100%)',
      confetti: ['#e8c547', '#d4af37', '#fff5f0'],
      trophyGold: '#e8c547',
    },
  },
  'neon-grid': {
    label: 'Neon grid',
    colors: {
      overlayAudienceTextColor: '#f0f9ff',
      overlayAudienceAccentColor: '#f472b6',
      overlayAudienceBidColor: '#22d3ee',
      overlayAudienceMutedColor: 'rgba(148, 163, 184, 0.85)',
      overlayAudienceNameBlockBg: '#0f172a',
      overlayAudienceNameBlockAccent: '#22d3ee',
    },
    backgroundColor: '#0a0618',
    backgroundLayers: [
      'radial-gradient(circle at 28% 18%, rgba(236, 72, 153, 0.18), transparent 42%)',
      'radial-gradient(circle at 78% 72%, rgba(34, 211, 238, 0.12), transparent 38%)',
      'url("/audience-themes/neon-grid.svg") center / cover no-repeat',
    ],
    gavel: {
      soldAccent: '#22d3ee',
      unsoldAccent: '#fb7185',
      soldBg: 'radial-gradient(ellipse at center, rgba(12, 8, 40, 0.97) 0%, rgba(4, 2, 16, 0.98) 100%)',
      unsoldBg: 'radial-gradient(ellipse at center, rgba(40, 8, 24, 0.97) 0%, rgba(12, 2, 8, 0.98) 100%)',
      confetti: ['#f472b6', '#22d3ee', '#ffffff'],
      trophyGold: '#f472b6',
    },
  },
  'league-premier': {
    label: 'League premier',
    colors: {
      overlayAudienceTextColor: '#e5d9f5',
      overlayAudienceAccentColor: '#f5a623',
      overlayAudienceBidColor: '#f5a623',
      overlayAudienceMutedColor: '#e5d9f5',
      overlayAudienceNameBlockBg: '#171323',
      overlayAudienceNameBlockAccent: '#a85bff',
    },
    backgroundColor: '#080710',
    backgroundLayers: [
      'linear-gradient(180deg, #080710, #080710)',
    ],
    gavel: {
      soldAccent: '#ffd36a',
      unsoldAccent: '#f87171',
      soldBg: 'radial-gradient(ellipse at center, rgba(24, 16, 48, 0.97) 0%, rgba(7, 11, 27, 0.98) 100%)',
      unsoldBg: 'radial-gradient(ellipse at center, rgba(48, 8, 20, 0.97) 0%, rgba(12, 4, 10, 0.98) 100%)',
      confetti: ['#ffd36a', '#8b5cf6', '#ffffff'],
      trophyGold: '#ffd36a',
    },
  },
  'cinematic-esports': {
    label: 'Cinematic esports',
    colors: {
      overlayAudienceTextColor: '#f5f5fa',
      overlayAudienceAccentColor: '#f5b942',
      overlayAudienceBidColor: '#f5b942',
      overlayAudienceMutedColor: '#b4b9cb',
      overlayAudienceNameBlockBg: '#171b30',
      overlayAudienceNameBlockAccent: '#9d4edd',
    },
    backgroundColor: '#05060d',
    backgroundLayers: [
      'linear-gradient(180deg, rgba(5, 6, 13, 0.45), rgba(5, 6, 13, 0.7))',
      'url("/audience-themes/cinematic-esports/stadium.webp")',
    ],
    gavel: {
      soldAccent: '#f5b942',
      unsoldAccent: '#c8324a',
      soldBg: 'radial-gradient(ellipse at center, rgba(28, 22, 40, 0.97) 0%, rgba(5, 6, 13, 0.98) 100%)',
      unsoldBg: 'radial-gradient(ellipse at center, rgba(36, 10, 20, 0.97) 0%, rgba(5, 6, 13, 0.98) 100%)',
      confetti: ['#f5b942', '#fff3cf', '#9d4edd'],
      trophyGold: '#f5b942',
    },
  },
  'cinematic-esports-pro': {
    label: 'Cinematic Esports Pro',
    colors: {
      overlayAudienceTextColor: '#f5f5fa',
      overlayAudienceAccentColor: '#f5b942',
      overlayAudienceBidColor: '#f5b942',
      overlayAudienceMutedColor: '#b4b9cb',
      overlayAudienceNameBlockBg: '#171b30',
      overlayAudienceNameBlockAccent: '#9d4edd',
    },
    backgroundColor: '#05060d',
    backgroundLayers: [
      'linear-gradient(180deg, rgba(5, 6, 13, 0.45), rgba(5, 6, 13, 0.7))',
      'url("/audience-themes/cinematic-esports-pro/stadium.webp")',
    ],
    gavel: {
      soldAccent: '#f5b942',
      unsoldAccent: '#c8324a',
      soldBg: 'radial-gradient(ellipse at center, rgba(28, 22, 40, 0.97) 0%, rgba(5, 6, 13, 0.98) 100%)',
      unsoldBg: 'radial-gradient(ellipse at center, rgba(36, 10, 20, 0.97) 0%, rgba(5, 6, 13, 0.98) 100%)',
      confetti: ['#f5b942', '#fff3cf', '#9d4edd'],
      trophyGold: '#f5b942',
    },
  },
  'broadcast-gold': {
    label: 'Broadcast gold',
    colors: {
      overlayAudienceTextColor: '#ffffff',
      overlayAudienceAccentColor: '#f5d76e',
      overlayAudienceBidColor: '#34d399',
      overlayAudienceMutedColor: 'rgba(203, 213, 225, 0.72)',
      overlayAudienceNameBlockBg: '#0f2744',
      overlayAudienceNameBlockAccent: '#f5d76e',
    },
    backgroundColor: '#0f172a',
    backgroundLayers: [
      'linear-gradient(118deg, rgba(15, 23, 42, 0.82) 52%, rgba(15, 23, 42, 0.35) 52%, rgba(245, 215, 110, 0.14) 52%, transparent 58%)',
      'linear-gradient(180deg, rgba(6, 12, 28, 0.45) 0%, rgba(2, 6, 18, 0.82) 100%)',
      'url("/stadium.jpg") center / cover no-repeat',
    ],
    gavel: {
      soldAccent: '#34d399',
      unsoldAccent: '#f87171',
      soldBg: 'radial-gradient(ellipse at center, rgba(8, 24, 48, 0.97) 0%, rgba(2, 8, 18, 0.98) 100%)',
      unsoldBg: 'radial-gradient(ellipse at center, rgba(32, 8, 12, 0.97) 0%, rgba(8, 2, 4, 0.98) 100%)',
      confetti: ['#f5d76e', '#34d399', '#ffffff'],
      trophyGold: '#f5d76e',
    },
  },
};

export function resolveAudienceThemeId(config) {
  return resolveAudienceLayoutId(config);
}

export function getAudienceThemePreset(layoutId) {
  return AUDIENCE_THEME_PRESETS[layoutId] || AUDIENCE_THEME_PRESETS.classic;
}

/** Studio: apply mock-matched colours for a layout (keeps logo, sponsor image, custom bg). */
export function audienceThemeColorPatch(layoutId) {
  const preset = getAudienceThemePreset(layoutId);
  return { ...preset.colors };
}

export function audienceThemeBackgroundStyle(config) {
  const layoutId = resolveAudienceThemeId(config);
  const preset = getAudienceThemePreset(layoutId);
  return {
    backgroundColor: preset.backgroundColor,
    backgroundImage: preset.backgroundLayers.join(', '),
    backgroundSize: 'cover, cover, cover',
    backgroundPosition: 'center, center, center',
    backgroundRepeat: 'no-repeat',
  };
}

export function getGavelThemeForConfig(config) {
  return getAudienceThemePreset(resolveAudienceThemeId(config)).gavel;
}
/** Shared overlay font presets + per-zone typography for Audience + Main overlay. */

export const OVERLAY_FONT_OPTIONS = [
  { id: 'inherit', label: 'Use global default' },
  { id: 'sport', label: 'Sport (Inter / Rajdhani)' },
  { id: 'broadcast', label: 'Broadcast (Oswald)' },
  { id: 'tech', label: 'Tech / robotic (Orbitron)' },
  { id: 'bebas', label: 'Bebas Neue (display)' },
  { id: 'rajdhani', label: 'Rajdhani' },
  { id: 'inter', label: 'Inter' },
];

const VALID_FONT_IDS = new Set(OVERLAY_FONT_OPTIONS.map((o) => o.id));

export const AUDIENCE_FONT_ZONE_DEFS = [
  { key: 'text', label: 'Primary text', colorKey: 'overlayAudienceTextColor', colorFallback: '#ffffff' },
  { key: 'accent', label: 'Titles & highlights', colorKey: 'overlayAudienceAccentColor', colorFallback: '#ffc72c' },
  { key: 'bid', label: 'Bid amount', colorKey: 'overlayAudienceBidColor', colorFallback: '#00d26a' },
  { key: 'muted', label: 'Labels & kickers', colorKey: 'overlayAudienceMutedColor', colorFallback: '#9ca3af' },
  { key: 'playerName', label: 'Player name block', colorKey: 'overlayAudienceNameBlockBg', colorFallback: '#0a1f47', colorLabel: 'Block background' },
  { key: 'teamName', label: 'Bidding team name', colorKey: null },
];

export const MAIN_FONT_ZONE_DEFS = [
  { key: 'playerName', label: 'Player name' },
  { key: 'bid', label: 'Bid / sold amount' },
  { key: 'team', label: 'Team / bidder name' },
  { key: 'label', label: 'Labels & kickers' },
  { key: 'verdict', label: 'SOLD / UNSOLD' },
];

const DEFAULT_ZONE_MAP = Object.fromEntries(
  [...AUDIENCE_FONT_ZONE_DEFS, ...MAIN_FONT_ZONE_DEFS].map((z) => [z.key, 'inherit']),
);

export function overlayFontFamily(fontKey) {
  switch (String(fontKey || 'sport').toLowerCase()) {
    case 'broadcast':
      return '"Oswald", "Arial Narrow", sans-serif';
    case 'tech':
      return '"Orbitron", "Rajdhani", ui-monospace, monospace';
    case 'bebas':
      return '"Bebas Neue", "Arial Narrow", sans-serif';
    case 'rajdhani':
      return 'Rajdhani, "Arial Narrow", sans-serif';
    case 'inter':
      return 'Inter, system-ui, sans-serif';
    case 'inherit':
      return 'inherit';
    default:
      return 'Inter, Rajdhani, "Arial Black", system-ui, sans-serif';
  }
}

function sanitizeZoneValue(value) {
  const v = String(value || 'inherit').toLowerCase();
  return VALID_FONT_IDS.has(v) ? v : 'inherit';
}

export function parseFontZones(raw) {
  const zones = { ...DEFAULT_ZONE_MAP };
  if (!raw) return zones;
  try {
    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
    if (parsed && typeof parsed === 'object') {
      Object.keys(parsed).forEach((key) => {
        if (key in zones) zones[key] = sanitizeZoneValue(parsed[key]);
      });
    }
  } catch {
    /* keep defaults */
  }
  return zones;
}

export function serializeFontZones(zones) {
  const out = {};
  Object.keys(DEFAULT_ZONE_MAP).forEach((key) => {
    const v = sanitizeZoneValue(zones?.[key]);
    if (v !== 'inherit') out[key] = v;
  });
  return Object.keys(out).length ? JSON.stringify(out) : null;
}

function resolveZoneFont(zoneKey, zones, globalFont) {
  const pick = sanitizeZoneValue(zones?.[zoneKey]);
  if (pick === 'inherit') return overlayFontFamily(globalFont || 'sport');
  return overlayFontFamily(pick);
}

export function audienceTypographyVars(config) {
  const globalFont = config?.overlayDisplayFont || 'sport';
  const zones = parseFontZones(config?.overlayAudienceFontZones);
  const base = overlayFontFamily(globalFont);
  const vars = {
    '--audience-font-base': base,
    '--audience-font-text': resolveZoneFont('text', zones, globalFont),
    '--audience-font-accent': resolveZoneFont('accent', zones, globalFont),
    '--audience-font-bid': resolveZoneFont('bid', zones, globalFont),
    '--audience-font-muted': resolveZoneFont('muted', zones, globalFont),
    '--audience-font-player-name': resolveZoneFont('playerName', zones, globalFont),
    '--audience-font-team': resolveZoneFont('teamName', zones, globalFont),
  };
  return vars;
}

export function mainTypographyVars(config) {
  const globalFont = config?.overlayDisplayFont || 'sport';
  const zones = parseFontZones(config?.overlayMainFontZones);
  const base = overlayFontFamily(globalFont);
  return {
    '--main-font-base': base,
    '--main-font-player': resolveZoneFont('playerName', zones, globalFont),
    '--main-font-bid': resolveZoneFont('bid', zones, globalFont),
    '--main-font-team': resolveZoneFont('team', zones, globalFont),
    '--main-font-label': resolveZoneFont('label', zones, globalFont),
    '--main-font-verdict': resolveZoneFont('verdict', zones, globalFont),
  };
}
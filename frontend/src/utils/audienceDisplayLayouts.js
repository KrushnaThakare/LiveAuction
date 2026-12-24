/** Selectable Audience Display themes (classic = existing three-column layout). */

export const AUDIENCE_DISPLAY_LAYOUTS = [
  {
    id: 'classic',
    label: 'Classic (current)',
    description: 'Three-column arena: details, centred photo, bid panel.',
    thumbClass: 'audThumbClassic',
  },
  {
    id: 'heritage-panel',
    label: 'Heritage panel',
    description: 'Full-height portrait, maroon stats table, circular live bid.',
    thumbClass: 'audThumbHeritage',
  },
  {
    id: 'neon-grid',
    label: 'Neon grid',
    description: 'Cyber broadcast: neon name, live bid tower, auction pool cards.',
    thumbClass: 'audThumbNeon',
  },
  {
    id: 'broadcast-gold',
    label: 'Broadcast gold',
    description: 'TV gold slash nameplate, split bid/team panel, stats ticker.',
    thumbClass: 'audThumbGold',
  },
  {
    id: 'league-premier',
    label: 'League premier',
    description: 'Cinematic stage: live queue, podium portrait, bidding team showcase.',
    thumbClass: 'audThumbPremier',
  },
  {
    id: 'cinematic-esports',
    label: 'Cinematic esports',
    description: 'Night stadium and podium: player cutout or framed photo, metallic SOLD / UNSOLD reveal.',
    thumbClass: 'audThumbCinematic',
  },
  {
    id: 'cinematic-esports-pro',
    label: 'Cinematic Esports Pro',
    description: 'Floating 3D player over a glowing podium ring, arena light shafts and metallic SOLD / UNSOLD reveal.',
    thumbClass: 'audThumbPro',
  },
];

export function resolveAudienceLayoutId(config) {
  const id = String(config?.overlayAudienceLayout || 'classic').trim();
  if (id === 'arena-spotlight') return 'classic';
  return AUDIENCE_DISPLAY_LAYOUTS.some((l) => l.id === id) ? id : 'classic';
}
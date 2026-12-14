/** Main overlay lower-thirds matched to Audience Display palettes (not arena spotlight). */

export const MAIN_AUDIENCE_MATCHED_LAYOUTS = [
  {
    id: 'main-broadcast-gold',
    label: 'Broadcast gold',
    subtitle: 'Audience match',
    description: 'Navy & gold TV board — pairs with Audience “Broadcast gold”.',
    thumbClass: 'ltThumbAudGold',
    audienceTheme: 'broadcast-gold',
  },
  {
    id: 'main-heritage-panel',
    label: 'Heritage panel',
    subtitle: 'Audience match',
    description: 'Maroon heritage strip — pairs with Audience “Heritage panel”.',
    thumbClass: 'ltThumbAudHeritage',
    audienceTheme: 'heritage-panel',
  },
  {
    id: 'main-neon-grid',
    label: 'Neon grid',
    subtitle: 'Audience match',
    description: 'Electric cyan esports bar — pairs with Audience “Neon grid”.',
    thumbClass: 'ltThumbAudNeon',
    audienceTheme: 'neon-grid',
  },
  {
    id: 'main-league-premier',
    label: 'League premier',
    subtitle: 'Audience match',
    description: 'Purple-gold cinematic bar — pairs with Audience “League premier”.',
    thumbClass: 'ltThumbAudPremier',
    audienceTheme: 'league-premier',
  },
];

export function isMainAudienceMatchedLayout(layoutId) {
  return MAIN_AUDIENCE_MATCHED_LAYOUTS.some((l) => l.id === layoutId);
}

export function resolveMainAudienceTheme(layoutId) {
  return MAIN_AUDIENCE_MATCHED_LAYOUTS.find((l) => l.id === layoutId)?.audienceTheme || null;
}
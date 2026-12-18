/** Static dummy data for /overlay/prototype/audience-display only (no live API). */

export const DEMO_TOURNAMENT = {
  name: 'Karnataka Premier League',
  season: 'Season VIII · 2026',
  logoUrl: null,
  auctionDisplayName: 'Karnataka Premier League',
};

export const DEMO_PLAYER = {
  id: 1042,
  name: 'Rahul Sharma',
  role: 'ALL_ROUNDER',
  basePrice: 200000,
  imageUrl:
    'https://images.unsplash.com/photo-1624526267662-12684bf2f42d?auto=format&fit=crop&w=900&q=80',
};

export const DEMO_TEAMS = [
  {
    id: 1,
    name: 'Bengaluru Strikers',
    logoUrl:
      'https://upload.wikimedia.org/wikipedia/en/thumb/2/2b/Royal_Challengers_Bengaluru_Logo.svg/120px-Royal_Challengers_Bengaluru_Logo.svg.png',
  },
  {
    id: 2,
    name: 'Mysuru Warriors',
    logoUrl:
      'https://upload.wikimedia.org/wikipedia/en/thumb/8/81/Sunrisers_Hyderabad.svg/120px-Sunrisers_Hyderabad.svg.png',
  },
  {
    id: 3,
    name: 'Mangalore Titans',
    logoUrl:
      'https://upload.wikimedia.org/wikipedia/en/thumb/d/d4/Mumbai_Indians_Logo.svg/120px-Mumbai_Indians_Logo.svg.png',
  },
];

const STATE_MAP = {
  live: 'ACTIVE',
  sold: 'SOLD',
  unsold: 'UNSOLD',
  waiting: 'IDLE',
};

export function resolvePrototypeAuctionStatus(stateKey) {
  return STATE_MAP[String(stateKey || 'live').toLowerCase()] || 'ACTIVE';
}

export function buildPrototypeScene(stateKey = 'live', overrides = {}) {
  const status = resolvePrototypeAuctionStatus(stateKey);
  const team = DEMO_TEAMS[0];
  const currentBid = status === 'UNSOLD' ? 0 : status === 'IDLE' ? 0 : 1250000;

  return {
    tournament: { ...DEMO_TOURNAMENT, ...overrides.tournament },
    player: { ...DEMO_PLAYER, ...overrides.player },
    team: { ...team, ...overrides.team },
    auction: {
      status,
      currentBid: overrides.auction?.currentBid ?? currentBid,
      highestBidderTeamId: team.id,
      highestBidderTeamName: team.name,
      sessionId: 9001,
      bidRevision: 42,
      ...overrides.auction,
    },
    teams: DEMO_TEAMS,
  };
}
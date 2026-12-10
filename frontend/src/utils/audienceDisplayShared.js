import { formatCurrency } from './formatters';
import { maxBidInfoForTeam } from './auctionConstraints';
import { resolveSquadSize } from './squadFormation';

export function audiencePoolStats(players) {
  const list = Array.isArray(players) ? players : [];
  let sold = 0;
  let unsold = 0;
  let available = 0;
  list.forEach((p) => {
    const s = String(p?.status || 'AVAILABLE').toUpperCase();
    if (s === 'SOLD') sold += 1;
    else if (s === 'UNSOLD') unsold += 1;
    else available += 1;
  });
  return { sold, unsold, available, total: list.length || sold + unsold + available };
}

export function splitDisplayName(name) {
  const full = String(name || 'Player').trim();
  const parts = full.split(/\s+/).filter(Boolean);
  if (parts.length <= 1) return { first: '', last: full };
  return { first: parts.slice(0, -1).join(' '), last: parts[parts.length - 1] };
}

export function formatAudienceMoney(amount, { compact = false } = {}) {
  const n = Number(amount) || 0;
  if (compact) {
    if (n >= 100000) return `${(n / 100000).toFixed(n % 100000 === 0 ? 0 : 2).replace(/\.?0+$/, '')} L`;
    if (n >= 1000) return `${(n / 1000).toFixed(n % 1000 === 0 ? 0 : 1).replace(/\.?0+$/, '')} K`;
    return n.toLocaleString('en-IN');
  }
  return formatCurrency(n);
}

export function leadingTeamMaxBid(team, auction, config) {
  if (!team) return null;
  const squadSize = resolveSquadSize(config);
  return maxBidInfoForTeam(team, squadSize, auction);
}

export function connectionKicker(transport, connected) {
  if (transport === 'websocket' || connected) return 'Live sync connected';
  if (transport === 'polling') return 'Polling feed';
  return 'Connecting…';
}
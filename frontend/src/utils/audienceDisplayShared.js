import { formatCurrency } from './formatters';
import { maxBidInfoForTeam } from './auctionConstraints';
import { resolveSquadSize } from './squadFormation';

export function audiencePoolStats(players, playerPool) {
  if (playerPool && typeof playerPool === 'object') {
    const sold = Number(playerPool.sold) || 0;
    const unsold = Number(playerPool.unsold) || 0;
    const available = Number(playerPool.available) || 0;
    return {
      sold,
      unsold,
      available,
      total: sold + unsold + available,
    };
  }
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

/** Full ₹ amounts with Indian grouping (no K/L shorthand on audience themes). */
export function formatAudienceMoney(amount) {
  return formatCurrency(amount);
}

/** Table/detail cell: "Grade A" not bare "A" when label exists. */
export function audienceDetailValue(slot, fallbackLabel = 'Detail') {
  const value = slot?.value;
  if (value === undefined || value === null || String(value).trim() === '' || value === '—') return '—';
  const label = String(slot?.label || fallbackLabel).trim();
  const text = String(value).trim();
  if (!label || text.toLowerCase().includes(label.toLowerCase())) return text;
  if (text.length <= 4) return `${label} ${text}`;
  return text;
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
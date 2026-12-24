import { formatRole } from './formatters';
import { normalizeConfiguredHeaders, normalizeHeader, parsePlayerExtraEntries } from './playerDisplayExtras';

const MAX_FIELDS = 6;

/**
 * Extra columns that are safe to show publicly. extraData can also hold contact details
 * (e.g. mobile numbers), so unknown columns appear only when the operator selects them in Display Studio.
 */
const PUBLIC_EXTRAS = [
  { label: 'Age', aliases: ['age', 'playerage'] },
  { label: 'Playing style', aliases: ['playingstyle', 'playstyle'] },
  { label: 'Batting', aliases: ['battingstyle', 'batstyle', 'batting', 'bat'] },
  { label: 'Bowling', aliases: ['bowlingstyle', 'bowlstyle', 'bowling', 'bowl'] },
  { label: 'Category', aliases: ['category', 'pool', 'division'] },
  { label: 'Date of birth', aliases: ['dateofbirth', 'dob', 'birthdate'] },
];

/** Panel rows for the player; fields without data are left out. */
export function cinematicPlayerFields(player, config, money) {
  if (!player) return [];
  const entries = parsePlayerExtraEntries(player);
  const used = new Set();
  const take = (label, aliases) => {
    const match = entries.find((entry) => !used.has(entry.key) && aliases.includes(entry.key));
    if (!match) return null;
    used.add(match.key);
    return { label, value: match.value };
  };

  const configured = normalizeConfiguredHeaders(config?.overlayAudienceDetailFields)
    .map((header) => take(header, [normalizeHeader(header)]));
  const known = PUBLIC_EXTRAS.map(({ label, aliases }) => take(label, aliases));

  return [
    { label: 'Base price', value: money(player.basePrice), highlight: true },
    player.role ? { label: 'Role', value: formatRole(player.role, config?.playerRoles) } : null,
    ...configured,
    ...known,
  ].filter(Boolean).slice(0, MAX_FIELDS);
}

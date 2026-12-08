/** Split display name: last word accent (audience name block). */
export function splitNameForPlate(name) {
  const full = String(name || '').trim();
  if (!full) return { lead: 'Waiting for Player', tail: '' };
  const parts = full.split(/\s+/).filter(Boolean);
  if (parts.length <= 1) return { lead: full, tail: '' };
  return {
    lead: parts.slice(0, -1).join(' '),
    tail: parts[parts.length - 1],
  };
}
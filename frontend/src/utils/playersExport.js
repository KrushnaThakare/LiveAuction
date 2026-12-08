import { formatCurrency, formatRole } from './formatters';
import { sortRetainedFirst } from './squadFormation';
import { playerIdLabel } from './playerSearch';

const ROLE_COLORS = {
  BATSMAN:       '#3b82f6',
  BOWLER:        '#ef4444',
  ALL_ROUNDER:   '#10b981',
  WICKET_KEEPER: '#f59e0b',
};
const ROLE_BG = {
  BATSMAN:       'rgba(59,130,246,0.15)',
  BOWLER:        'rgba(239,68,68,0.15)',
  ALL_ROUNDER:   'rgba(16,185,129,0.15)',
  WICKET_KEEPER: 'rgba(245,158,11,0.15)',
};

function escHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// Always use the absolute backend URL so the printed/PDF page can load images
const API_ORIGIN = (() => {
  const base = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_URL)
    ? import.meta.env.VITE_API_URL
    : 'http://localhost:8080/api';
  return base.replace(/\/api\/?$/, '').replace(/\/+$/, '');
})();

function resolveImageUrl(url) {
  if (!url) return null;
  // Local upload — make absolute so the print window can load it
  if (url.startsWith('/api/')) return API_ORIGIN + url;
  // Already absolute
  if (url.startsWith('http')) return url;
  return null;
}

export function exportPlayersList(players, tournamentName = '', tournamentLogoUrl = '') {
  const logoUrl = resolveImageUrl(tournamentLogoUrl);
  const logoHtml = logoUrl
    ? `<img src="${logoUrl}" alt="" style="width:88px;height:88px;object-fit:contain;border-radius:16px;background:rgba(255,255,255,0.08);padding:8px;margin-bottom:12px;" />`
    : '';
  const css = `
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;900&display=swap');
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Inter', sans-serif; background: #0f172a; color: #f1f5f9; padding: 32px; }
    h1 { font-size: 2rem; font-weight: 900; margin-bottom: 4px; color: #3b82f6; }
    .subtitle { font-size: 0.85rem; color: #94a3b8; margin-bottom: 8px; }
    .meta { font-size: 0.75rem; color: #64748b; margin-bottom: 24px; }
    .stats { display: flex; gap: 16px; flex-wrap: wrap; margin-bottom: 28px; }
    .stat { background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.08);
            border-radius: 10px; padding: 12px 20px; text-align: center; }
    .stat-val { font-size: 1.6rem; font-weight: 900; }
    .stat-lbl { font-size: 0.7rem; color: #94a3b8; margin-top: 2px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 16px; }
    .card { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08);
            border-radius: 14px; overflow: hidden; }
    .photo { width: 100%; min-height: 220px; aspect-ratio: 3/4; background: #1e293b;
             display: flex; align-items: center; justify-content: center; font-size: 3rem; font-weight: 900; }
    .photo img { width: 100%; height: 100%; object-fit: contain; object-position: center; }
    .info { padding: 10px 12px; }
    .player-name { font-weight: 800; font-size: 1rem; line-height: 1.2;
                    white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .player-id { font-size: 0.65rem; font-weight: 900; color: #f59e0b; margin-bottom: 3px; text-transform: uppercase; }
    .role-badge { display: inline-block; font-size: 0.65rem; font-weight: 700;
                  padding: 2px 8px; border-radius: 999px; margin: 4px 0; }
    .base { font-size: 0.75rem; color: #94a3b8; }
    .base strong { color: #f59e0b; }
    .retained-badge { display: inline-block; font-size: 0.62rem; font-weight: 800; letter-spacing: 0.06em;
                      text-transform: uppercase; padding: 3px 8px; border-radius: 999px; margin: 4px 0;
                      background: rgba(245,158,11,0.2); color: #fbbf24; border: 1px solid rgba(245,158,11,0.45); }
    .card-retained { border-color: rgba(245,158,11,0.55) !important; box-shadow: 0 0 0 1px rgba(245,158,11,0.15); }
    .legend { font-size: 0.75rem; color: #94a3b8; margin-bottom: 20px; padding: 10px 14px; border-radius: 10px;
              background: rgba(245,158,11,0.08); border: 1px solid rgba(245,158,11,0.2); }
    .footer { margin-top: 40px; text-align: center; font-size: 0.7rem; color: #334155; }
    @media print {
      body { background: #0f172a !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    }
  `;

  const retainedSorted = [...players].sort((a, b) => {
    const diff = Number(Boolean(b.retained)) - Number(Boolean(a.retained));
    if (diff) return diff;
    return String(a.name || '').localeCompare(String(b.name || ''));
  });
  const roleGroups = {};
  retainedSorted.forEach(p => {
    if (!roleGroups[p.role]) roleGroups[p.role] = [];
    roleGroups[p.role].push(p);
  });

  const sections = Object.entries(roleGroups).map(([role, ps]) => {
    const rc  = ROLE_COLORS[role] || '#64748b';
    const rbg = ROLE_BG[role]    || 'rgba(100,116,139,0.15)';

    const cards = ps.map(p => {
      const img = resolveImageUrl(p.imageUrl);
      const photoHtml = img
        ? `<div class="photo" style="background:${rbg}"><img src="${img}" alt="${escHtml(p.name)}" style="width:100%;height:100%;object-fit:contain;object-position:center;"/></div>`
        : `<div class="photo" style="background:${rbg};color:${rc};">${escHtml(p.name[0])}</div>`;
      const retained = Boolean(p.retained);
      return `
        <div class="card ${retained ? 'card-retained' : ''}" style="border-color:${retained ? 'rgba(245,158,11,0.55)' : rc + '33'};">
          ${photoHtml}
          <div class="info">
            <div class="player-id">${escHtml(playerIdLabel(p))}</div>
            <div class="player-name">${escHtml(p.name)}</div>
            ${retained ? '<span class="retained-badge">Retained · not in auction pool</span>' : ''}
            <span class="role-badge" style="background:${rbg};color:${rc};">${formatRole(p.role)}</span>
            <div class="base">Base: <strong>${formatCurrency(p.basePrice)}</strong></div>
          </div>
        </div>`;
    }).join('');

    return `
      <h2 style="font-size:1rem;font-weight:800;margin:28px 0 12px;color:${rc};text-transform:uppercase;letter-spacing:.08em;">
        ${formatRole(role)} <span style="opacity:.5;font-weight:400;">(${ps.length})</span>
      </h2>
      <div class="grid">${cards}</div>`;
  }).join('');

  const total     = players.length;
  const retained  = players.filter(p => p.retained).length;
  const available = players.filter(p => p.status === 'AVAILABLE' && !p.retained).length;
  const sold      = players.filter(p => p.status === 'SOLD').length;
  const unsold    = players.filter(p => p.status === 'UNSOLD').length;

  const html = `<!DOCTYPE html><html><head>
    <meta charset="UTF-8">
    <title>Players — ${escHtml(tournamentName)}</title>
    <style>${css}</style>
  </head><body>
    ${logoHtml}
    <h1>${escHtml(tournamentName)}</h1>
    <div class="subtitle">Complete Player List</div>
    <div class="meta">Generated on ${new Date().toLocaleString()}</div>
    <div class="stats">
      <div class="stat"><div class="stat-val" style="color:#3b82f6">${total}</div><div class="stat-lbl">Total Players</div></div>
      <div class="stat"><div class="stat-val" style="color:#94a3b8">${available}</div><div class="stat-lbl">In auction pool</div></div>
      <div class="stat"><div class="stat-val" style="color:#f59e0b">${retained}</div><div class="stat-lbl">Retained</div></div>
      <div class="stat"><div class="stat-val" style="color:#10b981">${sold}</div><div class="stat-lbl">Sold</div></div>
      <div class="stat"><div class="stat-val" style="color:#ef4444">${unsold}</div><div class="stat-lbl">Unsold</div></div>
    </div>
    ${retained > 0 ? '<p class="legend">Players marked <strong>Retained</strong> are pre-assigned to a team and are not part of the live auction pool.</p>' : ''}
    ${sections}
    <div class="footer">Cricket Auction · ${escHtml(tournamentName)} · ${total} players</div>
  </body></html>`;

  const win = window.open('', '_blank');
  win.document.write(html);
  win.document.close();
  win.onload = () => { win.focus(); win.print(); };
}

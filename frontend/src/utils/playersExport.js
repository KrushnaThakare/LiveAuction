import { formatCurrency, formatRole } from './formatters';
import { driveImg } from './driveImage';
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
  if (url.startsWith('/api/')) return API_ORIGIN + url;
  if (url.includes('drive.google.com') || url.includes('lh3.googleusercontent.com')) {
    return driveImg(url) || url;
  }
  if (url.startsWith('http')) return url;
  return null;
}

function groupPlayersByRole(players) {
  const retainedSorted = [...players].sort((a, b) => {
    const diff = Number(Boolean(b.retained)) - Number(Boolean(a.retained));
    if (diff) return diff;
    return String(a.name || '').localeCompare(String(b.name || ''));
  });
  const roleGroups = {};
  retainedSorted.forEach((p) => {
    const key = p.role || 'OTHER';
    if (!roleGroups[key]) roleGroups[key] = [];
    roleGroups[key].push(p);
  });
  return roleGroups;
}

/**
 * Loads photos in small staggered batches so Google Drive does not 429-block a burst
 * of 200+ simultaneous requests, and hides broken images cleanly behind the fallback.
 */
function buildImageLoaderScript() {
  return `
  <script>
    (function () {
      var imgs = Array.prototype.slice.call(document.querySelectorAll('img[data-src]'));
      var statusEl = document.getElementById('export-photo-status');
      var printBtn = document.getElementById('export-print-btn');
      var total = imgs.length;
      var done = 0;
      var failed = 0;
      var printed = false;

      function updateStatus() {
        if (!statusEl) return;
        if (done < total) {
          statusEl.textContent = 'Loading photos ' + done + ' / ' + total + '...';
        } else if (failed > 0) {
          statusEl.textContent = 'Loaded ' + (total - failed) + ' / ' + total + ' photos (' + failed + ' unavailable). Ready to print.';
        } else {
          statusEl.textContent = total > 0 ? 'All ' + total + ' photos loaded. Ready to print.' : 'Ready to print.';
        }
      }

      function triggerPrint() {
        if (printed) return;
        printed = true;
        window.focus();
        setTimeout(function () { window.print(); }, 250);
      }

      if (printBtn) {
        printBtn.addEventListener('click', function () {
          printed = false;
          triggerPrint();
        });
      }

      function loadOne(img) {
        return new Promise(function (resolve) {
          var url = img.getAttribute('data-src');
          var tries = 0;
          function attempt() {
            tries += 1;
            var probe = new Image();
            probe.referrerPolicy = 'no-referrer';
            probe.onload = function () {
              img.src = url;
              img.style.display = 'block';
              var fb = img.parentElement && img.parentElement.querySelector('.photo-fallback');
              if (fb) fb.style.display = 'none';
              done += 1;
              updateStatus();
              resolve();
            };
            probe.onerror = function () {
              if (tries < 2) {
                setTimeout(attempt, 900);
              } else {
                img.style.display = 'none';
                failed += 1;
                done += 1;
                updateStatus();
                resolve();
              }
            };
            probe.src = url;
          }
          attempt();
        });
      }

      updateStatus();
      if (total === 0) {
        triggerPrint();
        return;
      }

      var idx = 0;
      var BATCH = 4;
      function nextBatch() {
        if (idx >= total) {
          triggerPrint();
          return;
        }
        var slice = imgs.slice(idx, idx + BATCH);
        idx += BATCH;
        Promise.all(slice.map(loadOne)).then(function () {
          setTimeout(nextBatch, 180);
        });
      }
      nextBatch();
    })();
  </script>`;
}

const TOOLBAR_CSS = `
  .export-toolbar {
    position: sticky; top: 0; z-index: 99;
    display: flex; align-items: center; justify-content: space-between; gap: 12px;
    padding: 10px 16px; margin: -20px -20px 20px;
    background: #1e293b; color: #f8fafc; font-size: 0.85rem; font-weight: 600;
    border-bottom: 1px solid rgba(255,255,255,0.12);
  }
  .export-toolbar button {
    background: #2563eb; color: #fff; border: 0; border-radius: 8px;
    padding: 7px 14px; font-weight: 700; font-size: 0.8rem; cursor: pointer;
  }
  .export-toolbar button:hover { background: #1d4ed8; }
  @media print { .export-toolbar { display: none !important; } }
`;

function openPrintWindow(html) {
  const win = window.open('', '_blank');
  if (!win) return;
  win.document.write(html);
  win.document.close();
}

export function exportPlayersList(players, tournamentName = '', tournamentLogoUrl = '') {
  const logoUrl = resolveImageUrl(tournamentLogoUrl);
  const logoHtml = logoUrl
    ? `<img src="${logoUrl}" referrerpolicy="no-referrer" alt="" style="width:88px;height:88px;object-fit:contain;border-radius:16px;background:rgba(255,255,255,0.08);padding:8px;margin-bottom:12px;" />`
    : '';
  const css = `
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;900&display=swap');
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Inter', sans-serif; background: #0f172a; color: #f1f5f9; padding: 20px 32px 32px; }
    ${TOOLBAR_CSS}
    .export-toolbar { margin: -20px -32px 24px; }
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
            border-radius: 14px; overflow: hidden; break-inside: avoid; page-break-inside: avoid; }
    .photo { position: relative; width: 100%; min-height: 220px; aspect-ratio: 3/4; background: #1e293b;
             display: flex; align-items: center; justify-content: center; font-size: 3rem; font-weight: 900; overflow: hidden; }
    .photo img { width: 100%; height: 100%; object-fit: contain; object-position: center; display: none; }
    .photo-fallback { display: flex; align-items: center; justify-content: center; width: 100%; height: 100%; }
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
      body { background: #0f172a !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; padding: 16px; }
    }
  `;

  const roleGroups = groupPlayersByRole(players);

  const sections = Object.entries(roleGroups).map(([role, ps]) => {
    const rc  = ROLE_COLORS[role] || '#64748b';
    const rbg = ROLE_BG[role]    || 'rgba(100,116,139,0.15)';

    const cards = ps.map((p) => {
      const img = resolveImageUrl(p.imageUrl);
      const initial = escHtml((p.name || '?')[0].toUpperCase());
      const photoHtml = img
        ? `<div class="photo" style="background:${rbg};color:${rc};"><img data-src="${escHtml(img)}" alt="" referrerpolicy="no-referrer" /><div class="photo-fallback">${initial}</div></div>`
        : `<div class="photo" style="background:${rbg};color:${rc};"><div class="photo-fallback">${initial}</div></div>`;
      const retained = Boolean(p.retained);
      return `
        <div class="card ${retained ? 'card-retained' : ''}" style="border-color:${retained ? 'rgba(245,158,11,0.55)' : rc + '33'};">
          ${photoHtml}
          <div class="info">
            <div class="player-id">${escHtml(playerIdLabel(p))}</div>
            <div class="player-name">${escHtml(p.name)}</div>
            ${retained ? '<span class="retained-badge">Retained · not in auction pool</span>' : ''}
            <span class="role-badge" style="background:${rbg};color:${rc};">${formatRole(role)}</span>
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
  const retained  = players.filter((p) => p.retained).length;
  const available = players.filter((p) => p.status === 'AVAILABLE' && !p.retained).length;
  const sold      = players.filter((p) => p.status === 'SOLD').length;
  const unsold    = players.filter((p) => p.status === 'UNSOLD').length;

  const html = `<!DOCTYPE html><html><head>
    <meta charset="UTF-8">
    <title>Players — ${escHtml(tournamentName)}</title>
    <style>${css}</style>
  </head><body>
    <div class="export-toolbar">
      <span id="export-photo-status">Preparing export...</span>
      <button id="export-print-btn" type="button">Print / Save PDF</button>
    </div>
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
    ${buildImageLoaderScript()}
  </body></html>`;

  openPrintWindow(html);
}

/**
 * Second export option: print-friendly white 2-column category-wise player sheet
 * (matching the BCL category-wise PDF style) including Excel extraData fields.
 */
export function exportPlayersSheetPdf(players, tournamentName = '', tournamentLogoUrl = '') {
  const logoUrl = resolveImageUrl(tournamentLogoUrl);
  const logoHtml = logoUrl
    ? `<img src="${logoUrl}" referrerpolicy="no-referrer" alt="" class="hdr-logo" />`
    : '<div class="hdr-logo-spacer"></div>';

  const css = `
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
    @page { size: A4 portrait; margin: 10mm; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      background: #ffffff; color: #111827; padding: 20px;
      -webkit-print-color-adjust: exact; print-color-adjust: exact;
    }
    ${TOOLBAR_CSS}
    .sheet-header {
      display: flex; align-items: center; justify-content: space-between; gap: 16px;
      padding-bottom: 10px; border-bottom: 2px solid #cbd5e1; margin-bottom: 14px;
    }
    .hdr-left { width: 64px; font-size: 0.7rem; font-weight: 700; color: #64748b; }
    .hdr-center { flex: 1; text-align: center; }
    .hdr-title { font-size: 1.25rem; font-weight: 800; color: #0369a1; letter-spacing: 0.02em; text-transform: uppercase; }
    .hdr-sub { font-size: 0.85rem; font-weight: 700; color: #1e293b; margin-top: 2px; }
    .hdr-logo { width: 64px; height: 64px; object-fit: contain; border-radius: 50%; }
    .hdr-logo-spacer { width: 64px; }
    .category-section { margin-bottom: 18px; }
    .category-section + .category-section { page-break-before: always; break-before: page; }
    .category-bar {
      display: flex; align-items: center; justify-content: space-between;
      background: #f1f5f9; border-left: 4px solid #0369a1;
      padding: 6px 12px; margin-bottom: 10px; border-radius: 4px;
    }
    .category-title { font-size: 0.95rem; font-weight: 800; color: #0f172a; text-transform: uppercase; letter-spacing: 0.04em; }
    .category-count { font-size: 0.78rem; font-weight: 700; color: #475569; }
    .sheet-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
    .pcard {
      display: flex; align-items: stretch; justify-content: space-between; gap: 10px;
      border: 1px solid #cbd5e1; border-radius: 6px; padding: 8px 10px; background: #ffffff;
      break-inside: avoid; page-break-inside: avoid;
    }
    .pcard-retained { border-color: #f59e0b; background: #fffbeb; }
    .pcard-info { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; font-size: 0.72rem; line-height: 1.3; }
    .pcard-row { display: flex; gap: 6px; align-items: baseline; }
    .pcard-lbl { width: 58px; flex: none; font-weight: 700; color: #1f2937; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .pcard-val { flex: 1; min-width: 0; color: #374151; font-weight: 500; word-break: break-word; }
    .pcard-name { font-weight: 800; color: #111827; font-size: 0.8rem; }
    .pcard-extras { display: flex; flex-wrap: wrap; gap: 2px 10px; margin-top: 2px; padding-top: 3px; border-top: 1px dashed #e2e8f0; }
    .pcard-extra { font-size: 0.68rem; color: #374151; }
    .pcard-extra strong { color: #111827; font-weight: 700; }
    .retained-tag {
      display: inline-block; font-size: 0.6rem; font-weight: 800; text-transform: uppercase;
      color: #b45309; background: #fef3c7; border: 1px solid #fcd34d;
      padding: 1px 6px; border-radius: 999px; margin-left: 6px; vertical-align: middle;
    }
    .pcard-photo-wrap {
      position: relative; width: 84px; height: 96px; flex: none;
      border-radius: 5px; overflow: hidden; background: #e2e8f0; border: 1px solid #cbd5e1;
      display: flex; align-items: center; justify-content: center;
    }
    .pcard-photo-wrap img { width: 100%; height: 100%; object-fit: cover; object-position: top center; display: none; }
    .photo-fallback { font-size: 1.6rem; font-weight: 800; color: #475569; }
    .pcard-id-badge {
      position: absolute; top: 3px; right: 3px;
      background: #b91c1c; color: #ffffff;
      font-size: 0.68rem; font-weight: 800; line-height: 1;
      padding: 3px 6px; border-radius: 4px; box-shadow: 0 1px 3px rgba(0,0,0,0.35);
    }
    .sheet-footer {
      margin-top: 16px; padding-top: 8px; border-top: 1px solid #cbd5e1;
      display: flex; justify-content: space-between; font-size: 0.7rem; color: #64748b;
    }
    @media print {
      body { padding: 0; }
    }
  `;

  const roleGroups = groupPlayersByRole(players);

  const sections = Object.entries(roleGroups).map(([role, ps]) => {
    const cards = ps.map((p) => {
      const img = resolveImageUrl(p.imageUrl);
      const initial = escHtml((p.name || '?')[0].toUpperCase());
      const badgeText = p.id != null ? String(p.id) : escHtml(playerIdLabel(p));
      const extras = p.extraData && typeof p.extraData === 'object'
        ? Object.entries(p.extraData).filter(([, val]) => val !== null && val !== undefined && String(val).trim() !== '')
        : [];
      const extrasHtml = extras.length > 0
        ? `<div class="pcard-extras">${extras.map(([k, v]) => `<span class="pcard-extra"><strong>${escHtml(k)}:</strong> ${escHtml(v)}</span>`).join('')}</div>`
        : '';

      return `
        <div class="pcard ${p.retained ? 'pcard-retained' : ''}">
          <div class="pcard-info">
            <div class="pcard-row">
              <span class="pcard-lbl">Name:</span>
              <span class="pcard-val pcard-name">${escHtml(p.name)}${p.retained ? '<span class="retained-tag">Retained</span>' : ''}</span>
            </div>
            <div class="pcard-row">
              <span class="pcard-lbl">Category:</span>
              <span class="pcard-val">${escHtml(formatRole(role))}</span>
            </div>
            <div class="pcard-row">
              <span class="pcard-lbl">Base:</span>
              <span class="pcard-val"><strong>${escHtml(formatCurrency(p.basePrice))}</strong></span>
            </div>
            ${extrasHtml}
          </div>
          <div class="pcard-photo-wrap">
            ${img ? `<img data-src="${escHtml(img)}" alt="" referrerpolicy="no-referrer" />` : ''}
            <div class="photo-fallback">${initial}</div>
            <span class="pcard-id-badge">${escHtml(badgeText)}</span>
          </div>
        </div>`;
    }).join('');

    return `
      <section class="category-section">
        <div class="category-bar">
          <span class="category-title">${escHtml(formatRole(role))}</span>
          <span class="category-count">${ps.length} Player${ps.length === 1 ? '' : 's'}</span>
        </div>
        <div class="sheet-grid">${cards}</div>
      </section>`;
  }).join('');

  const html = `<!DOCTYPE html><html><head>
    <meta charset="UTF-8">
    <title>${escHtml(tournamentName)} — Category Wise Player List</title>
    <style>${css}</style>
  </head><body>
    <div class="export-toolbar">
      <span id="export-photo-status">Preparing export...</span>
      <button id="export-print-btn" type="button">Print / Save PDF</button>
    </div>
    <header class="sheet-header">
      <div class="hdr-left">Total: ${players.length}</div>
      <div class="hdr-center">
        <div class="hdr-title">${escHtml(tournamentName)}</div>
        <div class="hdr-sub">Category Wise Player List</div>
      </div>
      ${logoHtml}
    </header>
    ${sections}
    <footer class="sheet-footer">
      <span>${escHtml(tournamentName)}</span>
      <span>Generated on ${new Date().toLocaleString()}</span>
    </footer>
    ${buildImageLoaderScript()}
  </body></html>`;

  openPrintWindow(html);
}

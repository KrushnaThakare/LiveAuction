import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTournament } from '../contexts/TournamentContext';
import { broadcastApi } from '../api/broadcast';
import { tournamentApi } from '../api/tournaments';
import { resolveUrl } from '../utils/resolveUrl';
import toast from 'react-hot-toast';
import {
  MAIN_OVERLAY_LAYOUTS,
  parseMainOverlayFields,
  serializeMainOverlayFields,
} from '../utils/overlayMainFields';
import LowerThirdStudioSection from '../components/overlay/lowerThird/LowerThirdStudioSection';
import { LOWER_THIRD_PREMIUM_LAYOUTS } from '../components/overlay/lowerThird/lowerThirdUtils';
import PlayerIntroStudioSection from '../components/overlay/playerIntro/PlayerIntroStudioSection';
import AudienceDisplayLayoutSection from '../components/audience/AudienceDisplayLayoutSection';
import { parseIntroStudioConfig, serializeIntroStudioConfig } from '../utils/overlayIntroStudio';
import {
  AUDIENCE_FONT_ZONE_DEFS,
  MAIN_FONT_ZONE_DEFS,
  OVERLAY_FONT_OPTIONS,
  parseFontZones,
  serializeFontZones,
} from '../utils/overlayTypography';
import {
  applyAudienceDisplayDefaults,
  applyMainOverlayDefaults,
  defaultMainOverlayFieldsState,
} from '../utils/displayStudioDefaults';
import { audienceThemeColorPatch } from '../utils/audienceThemePresets';

const AUDIENCE_COLOR_EXTRA_ROWS = [
  ['overlayAudienceNameBlockAccent', 'Player name accent (last word)', '#ff8c1a'],
];

function FontStyleSelect({ value, onChange, className = 'input text-xs max-w-[11rem]' }) {
  return (
    <select className={className} value={value || 'inherit'} onChange={(e) => onChange(e.target.value)}>
      {OVERLAY_FONT_OPTIONS.map((opt) => (
        <option key={opt.id} value={opt.id}>{opt.label}</option>
      ))}
    </select>
  );
}

function ToggleRow({ label, hint, checked, onChange }) {
  return (
    <label className="flex items-start gap-2.5 py-1.5 cursor-pointer text-sm">
      <input type="checkbox" className="mt-0.5" checked={checked} onChange={onChange} />
      <span className="min-w-0">
        <span className="font-medium" style={{ color: 'var(--color-text-primary)' }}>{label}</span>
        {hint ? (
          <span className="block text-xs mt-0.5" style={{ color: 'var(--color-text-secondary)' }}>{hint}</span>
        ) : null}
      </span>
    </label>
  );
}

export default function DisplayStudioPage() {
  const { activeTournament } = useTournament();
  const tid = activeTournament?.id;
  const [settings, setSettings] = useState(null);
  const [mainFields, setMainFields] = useState(parseMainOverlayFields());
  const [introStudio, setIntroStudio] = useState(() => parseIntroStudioConfig());
  const [audienceFontZones, setAudienceFontZones] = useState(() => parseFontZones());
  const [mainFontZones, setMainFontZones] = useState(() => parseFontZones());
  const audienceBgInputRef = useRef(null);
  const sponsorLockupInputRef = useRef(null);
  const logoInputRef = useRef(null);
  const base = window.location.origin;
  const tokenQ = settings?.tokenEnabled && settings?.overlaySecretToken
    ? `&token=${encodeURIComponent(settings.overlaySecretToken)}` : '';

  useEffect(() => {
    if (!tid) return;
    broadcastApi.getSettings(tid).then((r) => {
      const loaded = r.data.data || {};
      setSettings({
        ...loaded,
        overlayMainScalePercent: loaded.overlayMainScalePercent ?? 94,
        overlayDisplayFont: loaded.overlayDisplayFont || 'sport',
        overlayMainLayout: loaded.overlayMainLayout || 'classic',
        overlayAudienceLayout: loaded.overlayAudienceLayout || 'classic',
        overlayAudiencePlayerCutout: loaded.overlayAudiencePlayerCutout !== false,
        overlayShowTeamMaxBid: loaded.overlayShowTeamMaxBid !== false,
        logoUrl: loaded.logoUrl || activeTournament?.logoUrl || '',
      });
      setMainFields(parseMainOverlayFields(loaded.overlayMainShowFields));
      setIntroStudio(parseIntroStudioConfig(loaded.overlayMainIntroConfig));
      setAudienceFontZones(parseFontZones(loaded.overlayAudienceFontZones));
      setMainFontZones(parseFontZones(loaded.overlayMainFontZones));
    });
  }, [tid, activeTournament?.logoUrl]);

  const save = async () => {
    if (!tid || !settings) return;
    const introPayload = serializeIntroStudioConfig(introStudio);
    await broadcastApi.updateSettings(tid, {
      ...settings,
      overlayMainShowFields: serializeMainOverlayFields(mainFields),
      overlayMainIntroConfig: introPayload,
      overlayMainPlayerIntroMs: (introStudio.durationSec || 5) * 1000,
      overlayAudienceFontZones: serializeFontZones(audienceFontZones),
      overlayMainFontZones: serializeFontZones(mainFontZones),
    });
    toast.success('Display studio saved');
  };

  const resetAudienceDisplay = () => {
    if (!settings) return;
    setSettings(applyAudienceDisplayDefaults(settings));
    setAudienceFontZones(parseFontZones());
    toast.success('Audience display reset to defaults — click Save studio to apply');
  };

  const resetMainOverlay = () => {
    if (!settings) return;
    setSettings(applyMainOverlayDefaults(settings));
    setMainFontZones(parseFontZones());
    setMainFields(defaultMainOverlayFieldsState());
    toast.success('Main overlay reset to defaults — click Save studio to apply');
  };

  if (!tid) {
    return <p className="p-6 text-sm" style={{ color: 'var(--color-text-secondary)' }}>Select a tournament first.</p>;
  }

  if (!settings) {
    return <p className="p-6 text-sm" style={{ color: 'var(--color-text-secondary)' }}>Loading…</p>;
  }

  const setField = (key, value) => setMainFields((f) => ({ ...f, [key]: value }));

  return (
    <div className="max-w-5xl mx-auto p-4 pb-16 space-y-4 min-h-0 overflow-visible">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-black">Display Studio</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--color-text-secondary)' }}>
            Audience display + Main OBS overlay look &amp; feel (IPL / HPL-style controls).
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/broadcast" className="btn-secondary text-sm">← Broadcast control</Link>
          <button type="button" className="btn-primary" onClick={save}>Save studio</button>
        </div>
      </div>

      <section className="card p-4 space-y-3">
        <h2 className="text-sm font-bold uppercase tracking-wide" style={{ color: 'var(--color-text-secondary)' }}>Branding</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <p className="text-xs font-semibold mb-2">Tournament logo (corner on overlays)</p>
            {settings.logoUrl && (
              <img src={resolveUrl(settings.logoUrl)} alt="" className="h-16 w-16 object-contain mb-2 rounded-lg" style={{ background: 'var(--color-surface-2)' }} />
            )}
            <input ref={logoInputRef} type="file" accept="image/*" className="hidden" onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              const res = await tournamentApi.uploadLogo(tid, f);
              setSettings((s) => ({ ...s, logoUrl: res.data.data }));
              toast.success('Logo uploaded');
              e.target.value = '';
            }} />
            <button type="button" className="btn-secondary text-xs" onClick={() => logoInputRef.current?.click()}>Upload logo</button>
          </div>
          <div>
            <p className="text-xs font-semibold mb-2">Audience background image</p>
            <p className="text-xs mb-2" style={{ color: 'var(--color-text-secondary)' }}>
              Leave empty to use each layout&apos;s built-in stadium / pattern art. Upload replaces it.
            </p>
            <input ref={audienceBgInputRef} type="file" accept="image/*" className="hidden" onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              const res = await broadcastApi.uploadAudienceBackground(tid, f);
              setSettings((s) => ({ ...s, overlayAudienceBackgroundUrl: res.data.data }));
              toast.success('Background uploaded');
              e.target.value = '';
            }} />
            <div className="flex flex-wrap gap-2">
              <button type="button" className="btn-secondary text-xs" onClick={() => audienceBgInputRef.current?.click()}>Upload background</button>
              <button
                type="button"
                className="btn-secondary text-xs"
                onClick={() => {
                  setSettings((s) => ({ ...s, overlayAudienceBackgroundUrl: '' }));
                  toast.success('Using theme background art — Save studio to apply');
                }}
              >
                Use theme background
              </button>
            </div>
          </div>
          <div className="sm:col-span-2 grid sm:grid-cols-2 gap-4 pt-2 border-t" style={{ borderColor: 'var(--color-border)' }}>
            <div>
              <p className="text-xs font-semibold mb-2">Main sponsor lockup (image)</p>
              {settings.overlayAudienceSponsorImageUrl ? (
                <img
                  src={resolveUrl(settings.overlayAudienceSponsorImageUrl)}
                  alt=""
                  className="h-14 max-w-xs object-contain mb-2 rounded-lg"
                  style={{ background: 'var(--color-surface-2)' }}
                />
              ) : null}
              <input ref={sponsorLockupInputRef} type="file" accept="image/*" className="hidden" onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                const res = await broadcastApi.uploadAudienceSponsorLockup(tid, f);
                setSettings((s) => ({ ...s, overlayAudienceSponsorImageUrl: res.data.data }));
                toast.success('Sponsor lockup uploaded');
                e.target.value = '';
              }} />
              <div className="flex flex-wrap gap-2">
                <button type="button" className="btn-secondary text-xs" onClick={() => sponsorLockupInputRef.current?.click()}>Upload sponsor image</button>
                <button
                  type="button"
                  className="btn-secondary text-xs"
                  onClick={() => {
                    setSettings((s) => ({ ...s, overlayAudienceSponsorImageUrl: '' }));
                    toast.success('Sponsor image cleared — text label used');
                  }}
                >
                  Remove image
                </button>
              </div>
            </div>
            <label className="block">
              <p className="text-xs font-semibold mb-2">Sponsor name (text fallback)</p>
              <input
                className="input text-sm"
                placeholder="Premium Auction Arena"
                value={settings.overlayAudienceSponsorName || ''}
                onChange={(e) => setSettings((s) => ({ ...s, overlayAudienceSponsorName: e.target.value }))}
              />
              <p className="text-xs mt-1" style={{ color: 'var(--color-text-secondary)' }}>
                Audience URL <code className="text-[0.7rem]">?sponsor=</code> still overrides during a show.
              </p>
            </label>
          </div>
        </div>
        <div className="pt-2 border-t space-y-3" style={{ borderColor: 'var(--color-border)' }}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold">Audience display — colours &amp; fonts per text area</p>
            <button type="button" className="btn-secondary text-xs" onClick={resetAudienceDisplay}>
              Set audience display to defaults
            </button>
          </div>
          <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
            Font “Use global default” follows the main overlay global font below. Uploaded logo/background are kept.
          </p>
          <div className="space-y-2">
            {AUDIENCE_FONT_ZONE_DEFS.map((zone) => (
              <div key={zone.key} className="grid sm:grid-cols-[minmax(9rem,1fr)_auto_auto_1fr] gap-2 items-center text-sm">
                <span className="text-xs font-medium">{zone.label}</span>
                <FontStyleSelect
                  value={audienceFontZones[zone.key]}
                  onChange={(v) => setAudienceFontZones((z) => ({ ...z, [zone.key]: v }))}
                />
                {zone.colorKey ? (
                  <>
                    <input
                      type="color"
                      className="h-9 w-12 rounded cursor-pointer"
                      aria-label={`${zone.label} colour`}
                      value={(settings[zone.colorKey] && /^#[0-9A-Fa-f]{6}$/.test(settings[zone.colorKey]))
                        ? settings[zone.colorKey]
                        : zone.colorFallback}
                      onChange={(e) => setSettings((s) => ({ ...s, [zone.colorKey]: e.target.value }))}
                    />
                    <input
                      className="input font-mono text-xs"
                      placeholder={zone.colorFallback}
                      value={settings[zone.colorKey] || ''}
                      onChange={(e) => setSettings((s) => ({ ...s, [zone.colorKey]: e.target.value }))}
                    />
                  </>
                ) : (
                  <span className="sm:col-span-2 text-xs" style={{ color: 'var(--color-text-secondary)' }}>Font only</span>
                )}
              </div>
            ))}
            {AUDIENCE_COLOR_EXTRA_ROWS.map(([key, label, fallback]) => (
              <label key={key} className="grid sm:grid-cols-[minmax(9rem,1fr)_auto_auto_1fr] gap-2 items-center text-sm">
                <span className="text-xs font-medium">{label}</span>
                <span />
                <input
                  type="color"
                  className="h-9 w-12 rounded cursor-pointer"
                  value={(settings[key] && /^#[0-9A-Fa-f]{6}$/.test(settings[key])) ? settings[key] : fallback}
                  onChange={(e) => setSettings((s) => ({ ...s, [key]: e.target.value }))}
                />
                <input
                  className="input font-mono text-xs"
                  placeholder={fallback}
                  value={settings[key] || ''}
                  onChange={(e) => setSettings((s) => ({ ...s, [key]: e.target.value }))}
                />
              </label>
            ))}
          </div>
        </div>
      </section>

      <AudienceDisplayLayoutSection
        selected={settings.overlayAudienceLayout || 'classic'}
        onSelect={(id) => setSettings((s) => ({ ...s, overlayAudienceLayout: id }))}
        playerCutoutEnabled={settings.overlayAudiencePlayerCutout !== false}
        onPlayerCutoutChange={(enabled) => setSettings((s) => ({ ...s, overlayAudiencePlayerCutout: enabled }))}
        onApplyThemeColors={() => {
          const id = settings.overlayAudienceLayout || 'classic';
          setSettings((s) => ({ ...s, ...audienceThemeColorPatch(id) }));
          toast.success(`Applied ${id} colour preset — Save studio to apply`);
        }}
      />

      <PlayerIntroStudioSection
        tournamentId={tid}
        settings={settings}
        introStudio={introStudio}
        overlayToken={settings.overlaySecretToken}
        onEnabledChange={(enabled) => setSettings((s) => ({ ...s, overlayShowMainPlayerIntro: enabled }))}
        onIntroChange={(patch) => setIntroStudio((prev) => ({ ...prev, ...patch }))}
      />

      <LowerThirdStudioSection
        tournamentId={tid}
        settings={settings}
        mainFields={mainFields}
        overlayToken={settings.overlaySecretToken}
        onSelectLayout={(id) => setSettings((s) => ({ ...s, overlayMainLayout: id }))}
      />

      <section className="card p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold uppercase tracking-wide" style={{ color: 'var(--color-text-secondary)' }}>
            Main overlay — typography
          </h2>
          <button type="button" className="btn-secondary text-xs" onClick={resetMainOverlay}>
            Set main overlay to defaults
          </button>
        </div>
        <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
          Resets layout to Modern 3D, scale 94%, sold/idle toggles, on-screen fields, and per-area fonts. Player intro settings are unchanged.
        </p>
        <label className="block text-sm max-w-md">
          Global default font
          <select
            className="input mt-1"
            value={settings.overlayDisplayFont || 'sport'}
            onChange={(e) => setSettings((s) => ({ ...s, overlayDisplayFont: e.target.value }))}
          >
            {OVERLAY_FONT_OPTIONS.filter((o) => o.id !== 'inherit').map((opt) => (
              <option key={opt.id} value={opt.id}>{opt.label}</option>
            ))}
          </select>
        </label>
        <div className="grid sm:grid-cols-2 gap-3">
          {MAIN_FONT_ZONE_DEFS.map((zone) => (
            <label key={zone.key} className="text-sm">
              {zone.label}
              <FontStyleSelect
                className="input mt-1 w-full"
                value={mainFontZones[zone.key]}
                onChange={(v) => setMainFontZones((z) => ({ ...z, [zone.key]: v }))}
              />
            </label>
          ))}
        </div>
      </section>

      <section className="card p-4 space-y-3">
        <h2 className="text-sm font-bold uppercase tracking-wide" style={{ color: 'var(--color-text-secondary)' }}>Legacy main overlay layouts</h2>
        <div className="grid sm:grid-cols-2 gap-3">
          {MAIN_OVERLAY_LAYOUTS.filter((layout) => !LOWER_THIRD_PREMIUM_LAYOUTS.some((p) => p.id === layout.id) && !layout.id.startsWith('main-')).map((layout) => (
            <label key={layout.id} className={`rounded-xl p-3 border cursor-pointer ${settings.overlayMainLayout === layout.id ? 'border-blue-500' : ''}`}
              style={{ borderColor: settings.overlayMainLayout === layout.id ? 'var(--color-primary)' : 'var(--color-border)', background: 'var(--color-surface-2)' }}>
              <input
                type="radio"
                name="mainLayout"
                className="sr-only"
                checked={settings.overlayMainLayout === layout.id}
                onChange={() => setSettings((s) => ({ ...s, overlayMainLayout: layout.id }))}
              />
              <span className="font-semibold text-sm">{layout.label}</span>
              <span className="block text-xs mt-1" style={{ color: 'var(--color-text-secondary)' }}>{layout.description}</span>
            </label>
          ))}
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <label className="text-sm">
            Frame scale % (YouTube/OBS)
            <input className="input mt-1" type="number" min={80} max={100} value={settings.overlayMainScalePercent ?? 94}
              onChange={(e) => setSettings((s) => ({ ...s, overlayMainScalePercent: Number(e.target.value || 94) }))} />
          </label>
        </div>
      </section>

      <section className="card p-4 space-y-2">
        <h2 className="text-sm font-bold uppercase tracking-wide" style={{ color: 'var(--color-text-secondary)' }}>Main overlay — show on screen</h2>
        <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
          Turn off fields you do not collect in Excel (avoids duplicates). Extra Excel columns still map via Main detail fields on Broadcast page.
        </p>
        <div className="grid sm:grid-cols-2 gap-1">
          <ToggleRow label="Base price" checked={!!mainFields.basePrice} onChange={(e) => setField('basePrice', e.target.checked)} />
          <ToggleRow label="Role" checked={!!mainFields.role} onChange={(e) => setField('role', e.target.checked)} />
          <ToggleRow label="Player ID" checked={!!mainFields.playerId} onChange={(e) => setField('playerId', e.target.checked)} />
          <ToggleRow label="Excel detail slots" checked={!!mainFields.detailSlots} onChange={(e) => setField('detailSlots', e.target.checked)} />
          <ToggleRow label="Team / bidder block" checked={!!mainFields.teamBlock} onChange={(e) => setField('teamBlock', e.target.checked)} />
          <ToggleRow label="Bid increment" checked={!!mainFields.bidIncrement} onChange={(e) => setField('bidIncrement', e.target.checked)} />
          <ToggleRow label="Current bid" checked={!!mainFields.currentBid} onChange={(e) => setField('currentBid', e.target.checked)} />
        </div>
      </section>

      <section className="card p-4 space-y-2">
        <h2 className="text-sm font-bold uppercase tracking-wide" style={{ color: 'var(--color-text-secondary)' }}>Audience display</h2>
        <ToggleRow
          label="Team max-bid strip (live)"
          hint="Shows each team’s max bid for the current player at bottom of Audience screen"
          checked={settings.overlayShowTeamMaxBid !== false}
          onChange={(e) => setSettings((s) => ({ ...s, overlayShowTeamMaxBid: e.target.checked }))}
        />
        <p className="text-xs pt-2" style={{ color: 'var(--color-text-secondary)' }}>
          On Audience Display, open the grid menu (top-right) for squad board or tournament logo flash.
          Countdown uses the background image above and triggers from Live Auction.
        </p>
      </section>

      <section className="card p-4 space-y-3">
        <h2 className="text-sm font-bold uppercase tracking-wide" style={{ color: 'var(--color-text-secondary)' }}>Main overlay — sold &amp; idle</h2>
        <label className="block text-sm">
          SOLD stamp duration (seconds)
          <input
            className="input mt-1"
            type="number"
            min="2"
            max="15"
            step="0.5"
            value={(Number(settings.overlayMainVerdictStampMs || 5000) / 1000).toString()}
            onChange={(e) => setSettings((s) => ({
              ...s,
              overlayMainVerdictStampMs: Math.round(Number(e.target.value || 5) * 1000),
            }))}
          />
        </label>
        <ToggleRow
          label="Ribbon blink on SOLD"
          hint="Lower-third / HPL bar pulses when a player is sold"
          checked={settings.overlayMainRibbonSoldPulse !== false}
          onChange={(e) => setSettings((s) => ({ ...s, overlayMainRibbonSoldPulse: e.target.checked }))}
        />
        <ToggleRow
          label="Show SOLD label on ribbon"
          checked={settings.overlayMainRibbonSoldLabel !== false}
          onChange={(e) => setSettings((s) => ({ ...s, overlayMainRibbonSoldLabel: e.target.checked }))}
        />
        <ToggleRow
          label="Idle tournament logo flash (main overlay)"
          hint="When no live lot, pulsing logo on the main OBS screen"
          checked={settings.overlayShowIdleMainLogo !== false}
          onChange={(e) => setSettings((s) => ({ ...s, overlayShowIdleMainLogo: e.target.checked }))}
        />
      </section>

      <section className="card p-4">
        <h2 className="text-sm font-bold uppercase tracking-wide mb-2" style={{ color: 'var(--color-text-secondary)' }}>Preview</h2>
        <div className="flex flex-wrap gap-2">
          <a className="btn-secondary text-xs" href={`${base}/overlay/main?tournamentId=${tid}${tokenQ}`} target="_blank" rel="noreferrer">Main overlay</a>
          <a className="btn-secondary text-xs" href={`${base}/auction-display?tournamentId=${tid}${tokenQ}`} target="_blank" rel="noreferrer">Audience display</a>
          <a className="btn-secondary text-xs" href={`${base}/overlay/team-squad-board?tournamentId=${tid}${tokenQ}`} target="_blank" rel="noreferrer">Team squad board</a>
          <a className="btn-secondary text-xs" href={`${base}/overlay/tournament-logo?tournamentId=${tid}${tokenQ}`} target="_blank" rel="noreferrer">Tournament logo</a>
          <a className="btn-secondary text-xs" href={`${base}/overlay/countdown?tournamentId=${tid}${tokenQ}`} target="_blank" rel="noreferrer">Countdown scene</a>
        </div>
      </section>
    </div>
  );
}

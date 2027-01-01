import { AUDIENCE_DISPLAY_LAYOUTS } from '../../utils/audienceDisplayLayouts';
import thumb from './AudienceDisplayLayoutThumbs.module.css';

const THUMB_CLASS = {
  audThumbClassic: thumb.thumbClassic,
  audThumbHeritage: thumb.thumbHeritage,
  audThumbNeon: thumb.thumbNeon,
  audThumbGold: thumb.thumbGold,
  audThumbPremier: thumb.thumbPremier,
  audThumbCinematic: thumb.thumbCinematic,
  audThumbPro: thumb.thumbPro,
};

export default function AudienceDisplayLayoutSection({
  selected,
  onSelect,
  playerCutoutEnabled = true,
  onPlayerCutoutChange,
  onApplyThemeColors,
}) {
  return (
    <section className="card p-4 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wide" style={{ color: 'var(--color-text-secondary)' }}>
            Audience display layout
          </h2>
          <p className="text-xs mt-1" style={{ color: 'var(--color-text-secondary)' }}>
            Each theme includes default background art and colour presets. Player photos use <strong>contain</strong> (no crop).
            Save studio, then refresh Audience Display.
          </p>
        </div>
        {onApplyThemeColors ? (
          <button type="button" className="btn-secondary text-xs shrink-0" onClick={onApplyThemeColors}>
            Apply layout colour preset
          </button>
        ) : null}
      </div>
      <div className="rounded-lg p-3 border flex flex-wrap gap-4 items-center" style={{ borderColor: 'var(--color-border)', background: 'var(--color-surface-2)' }}>
        <p className="text-xs font-semibold w-full" style={{ color: 'var(--color-text-secondary)' }}>Frame reference (sample portraits)</p>
        <figure className="text-center">
          <img src="/samples/sample-portrait-tall.svg" alt="" className="h-28 w-auto rounded border object-contain" style={{ borderColor: 'var(--color-border)' }} />
          <figcaption className="text-[0.65rem] mt-1" style={{ color: 'var(--color-text-secondary)' }}>Tall 3:4</figcaption>
        </figure>
        <figure className="text-center">
          <img src="/samples/sample-portrait-square.svg" alt="" className="h-28 w-28 rounded border object-contain" style={{ borderColor: 'var(--color-border)' }} />
          <figcaption className="text-[0.65rem] mt-1" style={{ color: 'var(--color-text-secondary)' }}>Square 1:1</figcaption>
        </figure>
        <p className="text-xs flex-1 min-w-[12rem]" style={{ color: 'var(--color-text-secondary)' }}>
          Use these as upload guides for Heritage (tall) vs Classic / Gold (mixed). Adjust custom colours above if frames feel tight.
        </p>
      </div>
      <div className={thumb.grid}>
        {AUDIENCE_DISPLAY_LAYOUTS.map((layout) => {
          const isSel = selected === layout.id;
          return (
            <button
              key={layout.id}
              type="button"
              className={`${thumb.card} ${isSel ? thumb.cardSelected : ''}`}
              onClick={() => onSelect(layout.id)}
            >
              <div className={`${thumb.thumb} ${THUMB_CLASS[layout.thumbClass] || ''}`} aria-hidden>
                <span className={thumb.thumbLabel}>{layout.label}</span>
              </div>
              <p className={thumb.desc}>{layout.description}</p>
            </button>
          );
        })}
      </div>
      {onPlayerCutoutChange ? (
        <label
          className="flex items-start gap-3 rounded-lg p-3 border cursor-pointer"
          style={{ borderColor: 'var(--color-border)', background: 'var(--color-surface-2)' }}
        >
          <input
            type="checkbox"
            className="mt-0.5"
            checked={playerCutoutEnabled}
            onChange={(e) => onPlayerCutoutChange(e.target.checked)}
          />
          <span className="text-xs">
            <strong className="block" style={{ color: 'var(--color-text)' }}>
              Player photo cutout (Cinematic Esports Pro)
            </strong>
            <span style={{ color: 'var(--color-text-secondary)' }}>
              Show the cutouts built on the Players page. Players without one, or everyone when this is off, appear in a photo frame.
            </span>
          </span>
        </label>
      ) : null}
    </section>
  );
}
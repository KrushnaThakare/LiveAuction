import { AUDIENCE_DISPLAY_LAYOUTS } from '../../utils/audienceDisplayLayouts';
import thumb from './AudienceDisplayLayoutThumbs.module.css';

const THUMB_CLASS = {
  audThumbClassic: thumb.thumbClassic,
  audThumbArena: thumb.thumbArena,
  audThumbHeritage: thumb.thumbHeritage,
  audThumbNeon: thumb.thumbNeon,
  audThumbGold: thumb.thumbGold,
};

export default function AudienceDisplayLayoutSection({ selected, onSelect }) {
  return (
    <section className="card p-4 space-y-4">
      <div>
        <h2 className="text-sm font-bold uppercase tracking-wide" style={{ color: 'var(--color-text-secondary)' }}>
          Audience display layout
        </h2>
        <p className="text-xs mt-1" style={{ color: 'var(--color-text-secondary)' }}>
          Premium themes inspired by stadium spotlight, heritage TV, neon esports, and gold broadcast boards.
          Player photos always use <strong>contain</strong> (no crop). Save studio, then refresh Audience Display.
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
    </section>
  );
}
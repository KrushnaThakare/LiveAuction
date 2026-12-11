import s from './AudienceInlineVerdictEffects.module.css';

/** Sparkle, light burst (sold) or red flash (unsold) when gavel overlay is disabled. */
export default function AudienceInlineVerdictEffects({ effectKey, type }) {
  if (!effectKey || (type !== 'SOLD' && type !== 'UNSOLD')) return null;

  if (type === 'UNSOLD') {
    return <div key={effectKey} className={s.unsoldFlash} aria-hidden />;
  }

  return (
    <div key={effectKey} className={s.soldRoot} aria-hidden>
      <div className={s.soldLightWash} />
      <div className={s.soldRays} />
      <div className={s.soldVignette} />
      <div className={s.sparkleLayer}>
        {Array.from({ length: 36 }).map((_, i) => (
          <span key={i} className={s.sparkle} style={{ '--i': i }} />
        ))}
      </div>
      <div className={s.soldBadge}>Sold</div>
    </div>
  );
}
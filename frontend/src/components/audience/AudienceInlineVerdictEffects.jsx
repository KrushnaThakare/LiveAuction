import s from './AudienceInlineVerdictEffects.module.css';

/** Sparkle (sold) or red flash (unsold) on the audience shell when gavel overlay is disabled. */
export default function AudienceInlineVerdictEffects({ effectKey, type }) {
  if (!effectKey || (type !== 'SOLD' && type !== 'UNSOLD')) return null;

  if (type === 'UNSOLD') {
    return <div key={effectKey} className={s.unsoldFlash} aria-hidden />;
  }

  return (
    <div key={effectKey} className={s.sparkleLayer} aria-hidden>
      {Array.from({ length: 24 }).map((_, i) => (
        <span key={i} className={s.sparkle} style={{ '--i': i }} />
      ))}
    </div>
  );
}
import s from './LeaguePremierUnsoldCelebrate.module.css';

/** In-stage unsold FX for League premier (gavel off): red border pulse + bottom UNSOLD. */
export default function LeaguePremierUnsoldCelebrate({ active }) {
  if (!active) return null;

  return (
    <>
      <div className={s.borderFlash} aria-hidden />
      <div className={s.unsoldBar} aria-hidden>
        <span className={s.unsoldWord}>Unsold</span>
        <span className={s.unsoldSub}>Returns to auction pool</span>
      </div>
    </>
  );
}
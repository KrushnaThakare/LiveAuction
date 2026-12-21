import s from './LeaguePremierSoldCelebrate.module.css';

/** In-stage sold FX for League premier (gavel off): confetti + bottom SOLD banner. */
export default function LeaguePremierSoldCelebrate({ active, amount, formatAmount }) {
  if (!active) return null;

  return (
    <div className={s.root} aria-hidden>
      <div className={s.confetti} />
      <div className={s.petals}>
        {Array.from({ length: 28 }).map((_, i) => (
          <span key={i} className={s.petal} style={{ '--i': i }} />
        ))}
      </div>
      <div className={s.soldBar}>
        <span className={s.soldWord}>Sold</span>
        {amount != null && formatAmount ? (
          <strong className={s.soldAmt}>{formatAmount(amount)}</strong>
        ) : null}
      </div>
    </div>
  );
}
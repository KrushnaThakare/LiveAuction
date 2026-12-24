import { fitText } from './fitText';
import s from './cinematic.module.css';

export default function CurrentBidPanel({ auction, money, bidPopToken }) {
  const text = money(auction?.currentBid);
  // Alternating class names restart the pulse without remounting the digits.
  const pulse = bidPopToken > 0 ? (bidPopToken % 2 ? s.bidPulseA : s.bidPulseB) : '';

  return (
    <section className={`${s.panel} ${s.bidPanel} ${pulse}`}>
      <p className={s.kicker}>Current bid</p>
      <p className={s.bidAmount} style={{ fontSize: fitText(text.length, 21, 4.6, 0.6) }} aria-label={text}>
        {[...text].map((char, index) => (
          // Keyed from the right so only the digits that changed roll in.
          <span key={`${text.length - index}-${char}`} aria-hidden>{char}</span>
        ))}
      </p>
      {auction?.nextBidAmount ? (
        <p className={s.nextBid}>Next bid <strong>{money(auction.nextBidAmount)}</strong></p>
      ) : null}
    </section>
  );
}

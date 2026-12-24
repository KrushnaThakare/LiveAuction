import { fitTextPro } from './fitTextPro';
import TeamCrestPro from './TeamCrestPro';
import s from './pro.module.css';

// [left %, delay s, bottom %] — scattered so the specks never line up.
const SHIMMER = [
  [30, 1.9, 8], [34, 0.9, 31], [38, 2.4, 16], [41, 1.3, 2], [45, 2.0, 38], [48, 1.0, 12],
  [57, 1.7, 26], [60, 1.1, 5], [64, 2.3, 34], [67, 1.4, 18], [71, 0.9, 9], [76, 2.1, 24],
].map(([left, delay, bottom]) => ({ left: `${left}%`, bottom: `${bottom}%`, animationDelay: `${delay}s` }));

/** Held until the stage moves to the next auction state; every animation here plays once. */
export default function ResultOverlayPro({ sold, auction, team, money, isTopSale }) {
  const teamName = auction?.highestBidderTeamName;

  if (!sold) {
    return (
      <section className={`${s.result} ${s.resultUnsold}`} role="status">
        <h2 className={s.verdict} data-text="UNSOLD">UNSOLD</h2>
        <div className={s.verdictBar} aria-hidden />
        <p className={s.unsoldNote}>Returns to the auction pool</p>
      </section>
    );
  }

  const amount = money(auction?.currentBid);
  return (
    <section className={`${s.result} ${s.resultSold}`} role="status">
      <div className={s.shimmer} aria-hidden>
        {SHIMMER.map((style) => <i key={style.left} style={style} />)}
      </div>
      <h2 className={s.verdict} data-text="SOLD">SOLD</h2>
      <div className={s.verdictBar} aria-hidden />
      <div className={s.winner}>
        <TeamCrestPro name={teamName} logoUrl={team?.logoUrl} className={s.winnerCrest} />
        <div className={s.winnerTeam}>
          <p className={s.kicker}>Winning team</p>
          <p className={s.winnerName} style={{ fontSize: fitTextPro((teamName || '').length, 27, 2.6, 0.66) }}>{teamName}</p>
        </div>
        <div className={s.winnerAmount}>
          <p className={s.kicker}>{isTopSale ? 'Highest sale so far' : 'Sold for'}</p>
          <p className={s.winnerPrice} style={{ fontSize: fitTextPro(amount.length, 19, 3.3, 0.6) }}>{amount}</p>
        </div>
      </div>
    </section>
  );
}

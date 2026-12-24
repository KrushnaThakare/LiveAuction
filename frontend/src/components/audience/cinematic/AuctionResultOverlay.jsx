import { fitText } from './fitText';
import TeamCrest from './TeamCrest';
import s from './cinematic.module.css';

const SHIMMER = Array.from({ length: 14 }, (_, i) => ({
  left: `${22 + ((i * 37) % 56)}%`,
  animationDelay: `${(0.9 + ((i * 5) % 14) * 0.11).toFixed(2)}s`,
}));

/** Held until the stage moves to the next auction state; every animation here plays once. */
export default function AuctionResultOverlay({ sold, auction, team, money, isTopSale }) {
  const teamName = auction?.highestBidderTeamName;

  if (!sold) {
    return (
      <section className={`${s.result} ${s.resultUnsold}`} role="status">
        <h2 className={s.verdict} data-text="UNSOLD">UNSOLD</h2>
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
      <div className={s.winner}>
        <TeamCrest name={teamName} logoUrl={team?.logoUrl} className={s.winnerCrest} />
        <div className={s.winnerTeam}>
          <p className={s.kicker}>Winning team</p>
          <p className={s.winnerName} style={{ fontSize: fitText((teamName || '').length, 27, 2.7, 0.66) }}>{teamName}</p>
        </div>
        <div className={s.winnerAmount}>
          <p className={s.kicker}>{isTopSale ? 'Highest sale so far' : 'Sold for'}</p>
          <p className={s.winnerPrice} style={{ fontSize: fitText(amount.length, 19, 3.4, 0.6) }}>{amount}</p>
        </div>
      </div>
    </section>
  );
}

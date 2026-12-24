import { useMemo } from 'react';
import { Gavel } from 'lucide-react';
import { useStageTransition } from '../../../hooks/useStageTransition';
import { fitTextPro } from './fitTextPro';
import TeamCrestPro from './TeamCrestPro';
import s from './pro.module.css';

const TEAM_EXIT_MS = 220;

/** Unified right panel: current bid with rolling digits on top, leading team below a light divider. */
export default function AuctionPanelPro({ auction, team, money, bidPopToken, closed }) {
  const name = auction?.highestBidderTeamName || '';
  const teamKey = name ? String(auction?.highestBidderTeamId ?? name) : 'none';
  const bid = auction?.currentBid;
  const logoUrl = team?.logoUrl;
  const live = useMemo(() => ({ name, logoUrl, bid }), [name, logoUrl, bid]);
  const { view, viewKey, leaving } = useStageTransition(teamKey, live, TEAM_EXIT_MS);

  const amount = money(auction?.currentBid);
  // Alternating classes restart the pulse without remounting the digits.
  const pulse = bidPopToken > 0 ? (bidPopToken % 2 ? s.bidPulseA : s.bidPulseB) : '';

  return (
    <section className={`${s.panel} ${s.auctionPanel} ${s.bidPanel} ${pulse} ${closed ? s.auctionClosed : ''}`} aria-hidden={closed}>
      <div className={s.panelHead}>
        <div className={s.bidHead}>
          <p className={s.kicker}>Current bid</p>
          {auction?.nextBidAmount ? (
            <p className={s.nextPill}>Next<strong>{money(auction.nextBidAmount)}</strong></p>
          ) : null}
        </div>
        <p className={s.bidAmount} style={{ fontSize: fitTextPro(amount.length, 22, 4.4, 0.6) }} aria-label={amount}>
          {[...amount].map((char, index) => (
            // Keyed from the right so only changed digits roll in.
            <span key={`${amount.length - index}-${char}`} aria-hidden>{char}</span>
          ))}
        </p>
      </div>
      <div className={s.panelDivider} aria-hidden />
      <p className={s.kicker}>Leading team</p>
      <div key={viewKey} className={`${s.teamRow} ${leaving ? s.teamLeaving : ''}`}>
        {viewKey === 'none' ? (
          <>
            <span className={`${s.crest} ${s.crestWaiting}`}><Gavel aria-hidden /></span>
            <p className={s.teamWaiting}>Waiting for the first bid</p>
          </>
        ) : (
          <>
            <TeamCrestPro name={view.name} logoUrl={view.logoUrl} />
            <div className={s.teamText}>
              <p className={s.teamName} style={{ fontSize: fitTextPro(Math.max(...view.name.split(/\s+/).map((w) => w.length)), 14, 2, 0.68) }}>
                {view.name}
              </p>
              <p className={s.teamBid}>{money(view.bid)}</p>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

import { useMemo } from 'react';
import { Gavel } from 'lucide-react';
import { useStageTransition } from '../../../hooks/useStageTransition';
import { fitText } from './fitText';
import TeamCrest from './TeamCrest';
import s from './cinematic.module.css';

const TEAM_EXIT_MS = 220;

export default function LeadingTeamPanel({ auction, team, money }) {
  const name = auction?.highestBidderTeamName || '';
  const teamKey = name ? String(auction?.highestBidderTeamId ?? name) : 'none';
  const bid = auction?.currentBid;
  const logoUrl = team?.logoUrl;
  const live = useMemo(() => ({ name, logoUrl, bid }), [name, logoUrl, bid]);
  const { view, viewKey, leaving } = useStageTransition(teamKey, live, TEAM_EXIT_MS);

  return (
    <section className={`${s.panel} ${s.teamPanel}`}>
      <p className={s.kicker}>Leading team</p>
      <div key={viewKey} className={`${s.team} ${leaving ? s.teamLeaving : ''}`}>
        {viewKey === 'none' ? (
          <>
            <span className={`${s.crest} ${s.crestWaiting}`}><Gavel aria-hidden /></span>
            <p className={s.teamWaiting}>Waiting for the first bid</p>
          </>
        ) : (
          <>
            <TeamCrest name={view.name} logoUrl={view.logoUrl} />
            <div className={s.teamText}>
              <p className={s.teamName} style={{ fontSize: fitText(Math.max(...view.name.split(/\s+/).map((w) => w.length)), 13, 1.9, 0.68) }}>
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

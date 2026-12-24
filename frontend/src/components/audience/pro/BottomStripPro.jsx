import { formatCurrency } from '../../../utils/formatters';
import { maxBidInfoForTeam } from '../../../utils/auctionConstraints';
import { resolveSquadSize } from '../../../utils/squadFormation';
import s from './pro.module.css';

/** Broadcast strip: auction status plus team max bids (same data and Studio toggle as the other layouts). */
export default function BottomStripPro({ status, teams = [], auction, config }) {
  const showTeams = config?.overlayShowTeamMaxBid !== false && teams.length > 0;
  const squadSize = resolveSquadSize(config);
  const columns = teams.length > 8 ? Math.ceil(teams.length / 2) : teams.length;

  return (
    <footer className={`${s.bar} ${showTeams ? '' : s.barCompact}`}>
      <p className={s.barStatus}>{status}</p>
      {showTeams ? (
        <>
          <p className={s.barLabel}>Max bid</p>
          <ul className={`${s.barTeams} ${teams.length > 8 ? s.barTeamsDense : ''}`} style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
            {teams.map((team) => {
              const info = maxBidInfoForTeam(team, squadSize, auction);
              return (
                <li key={team.id}>
                  <span>{team.name}</span>
                  <strong>{info?.squadFull ? 'Full' : formatCurrency(info?.maxBid ?? 0)}</strong>
                </li>
              );
            })}
          </ul>
        </>
      ) : null}
    </footer>
  );
}

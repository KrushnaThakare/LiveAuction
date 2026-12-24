import { formatCurrency } from '../../../utils/formatters';
import { maxBidInfoForTeam } from '../../../utils/auctionConstraints';
import { resolveSquadSize } from '../../../utils/squadFormation';
import s from './cinematic.module.css';

/** Auction status plus the team max-bid strip (same data and Studio toggle as TeamMaxBidStrip). */
export default function BottomInformationBar({ status, teams = [], auction, config }) {
  const showTeams = config?.overlayShowTeamMaxBid !== false && teams.length > 0;
  const squadSize = resolveSquadSize(config);
  const columns = teams.length > 8 ? Math.ceil(teams.length / 2) : teams.length;

  return (
    <footer className={s.bar}>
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

import { Radio } from 'lucide-react';
import styles from './AudienceDisplayPrototype.module.css';

export default function TournamentHeader({ tournament, live, statusLabel }) {
  return (
    <header className={styles.header}>
      <div className={styles.headerLeft}>
        {tournament.logoUrl ? (
          <img className={styles.tournamentLogo} src={tournament.logoUrl} alt="" />
        ) : (
          <div className={styles.tournamentLogoFallback} aria-hidden>
            KPL
          </div>
        )}
        <div className={styles.tournamentText}>
          <h1 className={styles.tournamentName}>{tournament.auctionDisplayName || tournament.name}</h1>
          {tournament.season ? <p className={styles.tournamentSeason}>{tournament.season}</p> : null}
        </div>
      </div>
      <div className={`${styles.liveBadge} ${live ? styles.liveBadgeOn : styles.liveBadgeIdle}`}>
        <Radio size={18} strokeWidth={2.5} />
        <span>{statusLabel || (live ? 'LIVE' : 'STANDBY')}</span>
        {live ? <span className={styles.livePulse} aria-hidden /> : null}
      </div>
    </header>
  );
}
import { resolveUrl } from '../../../utils/resolveUrl';
import styles from './AudienceDisplayPrototype.module.css';

export default function AuctionStatusOverlay({ status, playerName, team, teamName, amount, formatAmount }) {
  if (status === 'ACTIVE' || status === 'IDLE') return null;

  const sold = status === 'SOLD';
  const logoSrc = team?.logoUrl ? resolveUrl(team.logoUrl) : null;

  return (
    <div className={`${styles.verdictOverlay} ${sold ? styles.verdictSold : styles.verdictUnsold}`}>
      {sold ? <div className={styles.confettiBurst} aria-hidden /> : null}
      <p className={styles.verdictEyebrow}>{sold ? 'Sold to' : 'Unsold'}</p>
      <h3 className={styles.verdictTitle}>
        {sold ? teamName || team?.name : playerName || 'Player'}
      </h3>
      {sold && amount > 0 ? (
        <p className={styles.verdictAmount}>{formatAmount(amount)}</p>
      ) : null}
      {sold && logoSrc ? (
        <img className={styles.verdictTeamLogo} src={logoSrc} alt="" />
      ) : null}
      {!sold ? (
        <p className={styles.verdictSub}>Returns to auction pool</p>
      ) : null}
    </div>
  );
}
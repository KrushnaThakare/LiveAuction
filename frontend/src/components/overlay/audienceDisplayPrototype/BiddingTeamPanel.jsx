import { resolveUrl } from '../../../utils/resolveUrl';
import styles from './AudienceDisplayPrototype.module.css';

export default function BiddingTeamPanel({ team, teamName, highlight, visible }) {
  if (!visible) return null;

  const label = teamName || team?.name || '—';
  const logoSrc = team?.logoUrl ? resolveUrl(team.logoUrl) : null;

  return (
    <div className={`${styles.teamPanel} ${highlight ? styles.teamPanelHighlight : ''}`}>
      <span className={styles.panelLabel}>Leading bid</span>
      <div className={styles.teamRow}>
        {logoSrc ? (
          <img className={styles.teamLogo} src={logoSrc} alt="" />
        ) : (
          <div className={styles.teamLogoFallback}>{label[0]}</div>
        )}
        <p className={styles.teamName}>{label}</p>
      </div>
    </div>
  );
}
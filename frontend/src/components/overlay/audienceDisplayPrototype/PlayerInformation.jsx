import { getRoleBg, getRoleShortLabel, formatRole } from '../../../utils/formatters';
import { splitDisplayName } from '../../../utils/audienceDisplayShared';
import styles from './AudienceDisplayPrototype.module.css';

export default function PlayerInformation({ player, config }) {
  const names = splitDisplayName(player?.name);
  const roleShort = getRoleShortLabel(player?.role, config?.playerRoles);
  const roleLabel = formatRole(player?.role, config?.playerRoles);
  const roleBg = getRoleBg(player?.role, config?.playerRoles);

  return (
    <section className={styles.playerInfo}>
      {names.first ? <span className={styles.playerFirst}>{names.first}</span> : null}
      <h2 className={styles.playerLast}>{names.last || player?.name || 'Player'}</h2>
      <div className={styles.roleBadge} style={{ background: roleBg }} title={roleLabel}>
        <span className={styles.roleBadgeShort}>{roleShort}</span>
        <span className={styles.roleBadgeLabel}>{roleLabel}</span>
      </div>
    </section>
  );
}
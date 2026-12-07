import { resolveUrl } from '../../utils/resolveUrl';
import { overlayDisplayStyle } from '../../utils/overlayDisplayTheme';
import styles from './TournamentLogoFlashLayer.module.css';

/**
 * Full-screen tournament logo pulse — for OBS / audience studio mode / main idle.
 */
export default function TournamentLogoFlashLayer({ config, title, compact = false, variant = 'default' }) {
  const logoSrc = config?.logoUrl ? resolveUrl(config.logoUrl) : null;
  const screenStyle = overlayDisplayStyle(config, { includeBackground: true });
  const displayName = title || config?.auctionDisplayName || config?.tournamentName || 'Tournament';

  if (!logoSrc) {
    return (
      <div className={styles.stage} style={screenStyle}>
        <p className={styles.fallbackTitle}>{displayName}</p>
      </div>
    );
  }

  return (
    <div
      className={[
        styles.stage,
        compact ? styles.stageCompact : '',
        variant === 'audience' ? styles.stageAudience : '',
      ].filter(Boolean).join(' ')}
      style={screenStyle}
      aria-hidden="true"
    >
      <div className={styles.vignette} />
      <div className={styles.logoWrap}>
        <div className={styles.glow} />
        <img src={logoSrc} alt="" className={styles.logo} />
      </div>
      {!compact && (
        <p className={styles.caption}>{displayName}</p>
      )}
    </div>
  );
}
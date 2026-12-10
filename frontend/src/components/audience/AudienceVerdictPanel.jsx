import { resolveUrl } from '../../utils/resolveUrl';
import s from './AudienceVerdictPanel.module.css';

export default function AudienceVerdictPanel({
  status,
  playerName,
  teamName,
  teamLogoUrl,
  amount,
  formatAmount,
}) {
  const isSold = status === 'SOLD';
  const isUnsold = status === 'UNSOLD';
  if (!isSold && !isUnsold) return null;

  return (
    <div className={`${s.panel} ${isSold ? s.sold : s.unsold}`} aria-live="polite">
      <div className={s.stamp}>{isSold ? 'SOLD' : 'UNSOLD'}</div>
      <div className={s.player}>{playerName || 'Player'}</div>
      {isSold ? (
        <>
          <div className={s.teamRow}>
            {teamLogoUrl ? (
              <img className={s.logo} src={resolveUrl(teamLogoUrl)} alt="" />
            ) : (
              <div className={s.logoFb}>{(teamName || '?')[0]}</div>
            )}
            <div>
              <span className={s.teamLabel}>Winning team</span>
              <strong className={s.teamName}>{teamName || '—'}</strong>
            </div>
          </div>
          <div className={s.amount}>{formatAmount(amount)}</div>
        </>
      ) : (
        <p className={s.unsoldCopy}>Returns to auction pool</p>
      )}
    </div>
  );
}
import BidAmountDisplay from '../../overlay/BidAmountDisplay';
import AudiencePlayerPhoto from '../AudiencePlayerPhoto';
import { getRoleShortLabel } from '../../../utils/formatters';
import { connectionKicker, formatAudienceMoney } from '../../../utils/audienceDisplayShared';
import s from './AudienceDisplayArenaSpotlight.module.css';

export default function AudienceDisplayArenaSpotlight({
  title,
  logoSrc,
  transport,
  connected,
  player,
  auction,
  teams,
  config,
  bidPopToken,
  categorySlot,
  status,
  liveText,
  money,
}) {
  const meta = [
    status === 'ACTIVE' ? 'Bidding open' : status,
    categorySlot?.value,
    getRoleShortLabel(player?.role, config?.playerRoles),
  ].filter(Boolean).join(' · ');

  const purseTeams = (teams || []).slice(0, 8);

  return (
    <div className={s.root}>
      <header className={s.top}>
        <div className={s.brand}>
          {logoSrc ? <img className={s.logo} src={logoSrc} alt="" /> : null}
          <div>
            <div className={s.kicker}>{connectionKicker(transport, connected)}</div>
            <h1 className={s.title}>{title}</h1>
          </div>
        </div>
        <div className={s.purseBoard}>
          <div className={s.purseHead}>
            <span>Team</span>
            <span>Purse</span>
          </div>
          <div className={s.purseBody}>
            {purseTeams.map((t) => (
              <div key={t.id} className={s.purseRow}>
                <span className={s.purseTeam}>{t.name}</span>
                <span className={s.purseAmt}>{formatAudienceMoney(t.remainingBudget, { compact: true })}</span>
              </div>
            ))}
          </div>
        </div>
      </header>

      <div className={s.hero}>
        <AudiencePlayerPhoto player={player} variant="circle" sizes="large" />
      </div>

      <footer className={s.ribbon}>
        <div className={s.ribbonBase}>
          <span className={s.ribbonLabel}>Base price</span>
          <strong className={s.ribbonBaseAmt}>{money(player?.basePrice)}</strong>
        </div>
        <div className={s.ribbonCenter}>
          <strong className={s.ribbonName}>{player?.name || 'Awaiting player'}</strong>
          <span className={s.ribbonMeta}>{meta}</span>
        </div>
        <div className={s.ribbonBid}>
          <span className={s.ribbonBidLabel}><span className={s.liveDot} /> Current bid</span>
          <BidAmountDisplay
            className={s.ribbonBidAmt}
            amount={auction?.currentBid}
            formatAmount={money}
            popToken={bidPopToken}
          />
          <span className={s.ribbonLead}>{auction?.highestBidderTeamName || '—'}</span>
        </div>
      </footer>

      <div className={s.statusStrip}>{liveText}</div>
    </div>
  );
}
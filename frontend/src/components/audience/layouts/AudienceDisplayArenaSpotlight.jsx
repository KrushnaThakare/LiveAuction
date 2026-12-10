import { resolveUrl } from '../../../utils/resolveUrl';
import BidAmountDisplay from '../../overlay/BidAmountDisplay';
import AudiencePlayerPhoto from '../AudiencePlayerPhoto';
import { getRoleShortLabel } from '../../../utils/formatters';
import {
  audienceDetailValue,
  connectionKicker,
  formatAudienceMoney,
} from '../../../utils/audienceDisplayShared';
import s from './AudienceDisplayArenaSpotlight.module.css';

export default function AudienceDisplayArenaSpotlight({
  title,
  logoSrc,
  transport,
  connected,
  player,
  auction,
  team,
  teams,
  config,
  bidPopToken,
  categorySlot,
  ageSlot,
  status,
  liveText,
  money,
}) {
  const purseTeams = (teams || []).slice(0, 10);
  const role = getRoleShortLabel(player?.role, config?.playerRoles);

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
                <span className={s.purseAmt}>{formatAudienceMoney(t.remainingBudget)}</span>
              </div>
            ))}
          </div>
        </div>
      </header>

      <div className={s.hero}>
        <div className={s.spotlightBeam} aria-hidden />
        <div className={s.spotlightRing} aria-hidden />
        <AudiencePlayerPhoto player={player} variant="spotlight" sizes="large" />
      </div>

      <footer className={s.ribbon}>
        <div className={s.ribbonBase}>
          <span className={s.ribbonLabel}>Base price</span>
          <strong className={s.ribbonBaseAmt}>{money(player?.basePrice)}</strong>
        </div>
        <div className={s.ribbonCenter}>
          <strong className={s.ribbonName}>{player?.name || 'Awaiting player'}</strong>
          <div className={s.detailChips}>
            <span className={s.chip}>Role: {role}</span>
            <span className={s.chip}>{audienceDetailValue(categorySlot, 'Category')}</span>
            <span className={s.chip}>{audienceDetailValue(ageSlot, 'Age')}</span>
            <span className={s.chip}>{status === 'ACTIVE' ? 'Bidding open' : status}</span>
          </div>
        </div>
        <div className={s.ribbonBid}>
          <span className={s.ribbonBidLabel}><span className={s.liveDot} /> Current bid</span>
          <BidAmountDisplay
            className={s.ribbonBidAmt}
            amount={auction?.currentBid}
            formatAmount={money}
            popToken={bidPopToken}
            align="center"
          />
          <div className={s.leadTeam}>
            {team?.logoUrl ? (
              <img className={s.leadLogo} src={resolveUrl(team.logoUrl)} alt="" />
            ) : (
              <div className={s.leadLogoFb}>{(auction?.highestBidderTeamName || '?')[0]}</div>
            )}
            <span className={s.ribbonLead}>{auction?.highestBidderTeamName || 'Awaiting bidder'}</span>
          </div>
        </div>
      </footer>

      <div className={s.statusStrip}>{liveText}</div>
    </div>
  );
}
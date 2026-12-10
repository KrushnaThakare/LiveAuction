import { Radio } from 'lucide-react';
import { resolveUrl } from '../../../utils/resolveUrl';
import BidAmountDisplay from '../../overlay/BidAmountDisplay';
import AudiencePlayerPhoto from '../AudiencePlayerPhoto';
import { getRoleShortLabel } from '../../../utils/formatters';
import { audiencePoolStats, formatAudienceMoney, leadingTeamMaxBid, splitDisplayName } from '../../../utils/audienceDisplayShared';
import s from './AudienceDisplayBroadcastGold.module.css';

export default function AudienceDisplayBroadcastGold({
  title,
  sponsor,
  logoSrc,
  player,
  auction,
  team,
  config,
  players,
  bidPopToken,
  categorySlot,
  status,
  liveText,
  money,
}) {
  const pool = audiencePoolStats(players);
  const names = splitDisplayName(player?.name);
  const maxBid = leadingTeamMaxBid(team, auction, config);

  return (
    <div className={s.root}>
      <header className={s.top}>
        <div className={s.livePill}>● Live</div>
        {logoSrc ? <img className={s.logo} src={logoSrc} alt="" /> : null}
        <div className={s.sponsorBox}>
          <span>Main sponsor</span>
          <strong>{sponsor}</strong>
        </div>
      </header>

      <div className={s.body}>
        <div className={s.photoWrap}>
          <AudiencePlayerPhoto player={player} variant="portrait" sizes="large" frameClassName={s.photo} />
        </div>

        <div className={s.content}>
          <div className={s.grade}>{categorySlot?.value || 'Open'}</div>
          <div className={s.nameBlock}>
            {names.first ? <span className={s.first}>{names.first}</span> : null}
            <h1 className={s.last}>{names.last}</h1>
          </div>
          <ul className={s.specs}>
            <li>Role: {getRoleShortLabel(player?.role, config?.playerRoles)}</li>
            <li>Age: {player?.age || '—'}</li>
            <li>Base: {formatAudienceMoney(player?.basePrice, { compact: true })}</li>
          </ul>

          <div className={s.bidPanel}>
            <div className={s.currentBid}>
              <span>Current bid</span>
              <BidAmountDisplay
                className={s.bidAmt}
                amount={auction?.currentBid}
                formatAmount={(v) => formatAudienceMoney(v, { compact: true })}
                popToken={bidPopToken}
              />
            </div>
            <div className={s.teamPanel}>
              {team?.logoUrl ? (
                <img className={s.teamLogo} src={resolveUrl(team.logoUrl)} alt="" />
              ) : null}
              <div className={s.teamLine}>
                Bid with {auction?.highestBidderTeamName || '—'}
              </div>
              {maxBid && (
                <div className={s.maxBar}>
                  <span>Max bid</span>
                  <strong>{maxBid.squadFull ? 'Full' : formatAudienceMoney(maxBid.maxBid, { compact: true })}</strong>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <footer className={s.ticker}>
        <span className={s.tickerTitle}>{title}</span>
        <span><strong className={s.avail}>{pool.available}</strong> available</span>
        <span><strong className={s.sold}>{pool.sold}</strong> sold</span>
        <span><strong className={s.unsold}>{pool.unsold}</strong> unsold</span>
        <span className={s.tickerStatus}><Radio size={16} /> {status} · {liveText}</span>
        <span>Next {money(auction?.nextBidAmount)}</span>
      </footer>
    </div>
  );
}
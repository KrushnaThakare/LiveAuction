import { Radio } from 'lucide-react';
import { resolveUrl } from '../../../utils/resolveUrl';
import BidAmountDisplay from '../../overlay/BidAmountDisplay';
import AudiencePlayerPhoto from '../AudiencePlayerPhoto';
import AudienceVerdictPanel from '../AudienceVerdictPanel';
import { getRoleShortLabel } from '../../../utils/formatters';
import {
  audienceDetailValue,
  audiencePoolStats,
  formatAudienceMoney,
  leadingTeamMaxBid,
  splitDisplayName,
} from '../../../utils/audienceDisplayShared';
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
  playerPool,
  bidPopToken,
  categorySlot,
  ageSlot,
  status,
  liveText,
  money,
}) {
  const pool = audiencePoolStats(players, playerPool);
  const names = splitDisplayName(player?.name);
  const maxBid = leadingTeamMaxBid(team, auction, config);
  const showVerdict = status === 'SOLD' || status === 'UNSOLD';

  return (
    <div className={s.root}>
      <header className={s.top}>
        <div className={s.livePill}>● Live</div>
        {logoSrc ? <img className={s.logo} src={logoSrc} alt="" /> : null}
        <h1 className={s.tournamentTitle}>{title}</h1>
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
          <div className={s.grade}>{audienceDetailValue(categorySlot, 'Grade')}</div>
          <div className={s.nameBlock}>
            {names.first ? <span className={s.first}>{names.first}</span> : null}
            <h2 className={s.last}>{names.last}</h2>
          </div>
          <ul className={s.specs}>
            <li>Role: {getRoleShortLabel(player?.role, config?.playerRoles)}</li>
            <li>{audienceDetailValue(ageSlot, 'Age')}</li>
            <li>Base: {money(player?.basePrice)}</li>
          </ul>

          {showVerdict ? (
            <AudienceVerdictPanel
              status={status}
              playerName={player?.name}
              teamName={auction?.highestBidderTeamName || team?.name}
              teamLogoUrl={team?.logoUrl}
              amount={auction?.currentBid}
              formatAmount={money}
            />
          ) : (
            <div className={s.bidPanel}>
              <div className={s.currentBid}>
                <span>Current bid</span>
                <BidAmountDisplay
                  className={s.bidAmt}
                  amount={auction?.currentBid}
                  formatAmount={money}
                  popToken={bidPopToken}
                  align="center"
                />
              </div>
              <div className={s.teamPanel}>
                {team?.logoUrl ? (
                  <img className={s.teamLogo} src={resolveUrl(team.logoUrl)} alt="" />
                ) : (
                  <div className={s.teamLogoFb}>{(auction?.highestBidderTeamName || 'T')[0]}</div>
                )}
                <div className={s.teamLine}>Bid with {auction?.highestBidderTeamName || '—'}</div>
                {maxBid && (
                  <div className={s.maxBar}>
                    <span>Max bid</span>
                    <strong>{maxBid.squadFull ? 'Squad full' : formatAudienceMoney(maxBid.maxBid)}</strong>
                  </div>
                )}
              </div>
            </div>
          )}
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
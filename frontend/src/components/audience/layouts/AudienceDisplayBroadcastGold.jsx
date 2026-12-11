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
import AudienceSponsorLockup from '../AudienceSponsorLockup';
import s from './AudienceDisplayBroadcastGold.module.css';

export default function AudienceDisplayBroadcastGold({
  title,
  sponsor,
  sponsorImageUrl,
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
  const teamLabel = auction?.highestBidderTeamName || '—';

  return (
    <div className={s.root}>
      <header className={s.top}>
        <div className={s.topLeft}>
          <div className={s.livePill}>● Live</div>
          {logoSrc ? <img className={s.logo} src={logoSrc} alt="" /> : null}
        </div>
        <h1 className={s.tournamentTitle}>{title}</h1>
        <AudienceSponsorLockup
          className={s.sponsorBox}
          variant="gold"
          tag="Main sponsor"
          sponsorName={sponsor}
          sponsorImageUrl={sponsorImageUrl}
        />
      </header>

      {!showVerdict && (
        <section className={s.bidHero}>
          <span className={s.bidHeroLabel}>Current bid</span>
          <BidAmountDisplay
            className={s.bidHeroAmt}
            amount={auction?.currentBid}
            formatAmount={money}
            popToken={bidPopToken}
            align="center"
          />
        </section>
      )}

      <div className={s.body}>
        <div className={s.photoWrap}>
          <AudiencePlayerPhoto player={player} variant="portrait" sizes="large" frameClassName={s.photo} />
        </div>

        <div className={s.lower}>
          <div className={s.playerCol}>
            <div className={s.ribbonRow}>
              <div className={s.ribbonAccent} aria-hidden />
              <div className={s.grade}>{audienceDetailValue(categorySlot, 'Grade')}</div>
            </div>
            <div className={s.nameBelow}>
              {names.first ? <span className={s.first}>{names.first}</span> : null}
              <h2 className={s.last}>{names.last}</h2>
            </div>
            <ul className={s.specs}>
              <li>Role: {getRoleShortLabel(player?.role, config?.playerRoles)}</li>
              <li>{audienceDetailValue(ageSlot, 'Age')}</li>
              <li>Base: {money(player?.basePrice)}</li>
            </ul>
          </div>

          <div className={s.teamCol}>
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
              <>
                {team?.logoUrl ? (
                  <img className={s.teamLogo} src={resolveUrl(team.logoUrl)} alt="" />
                ) : (
                  <div className={s.teamLogoFb}>{teamLabel[0]}</div>
                )}
                <div className={s.teamLine}>Bid with {teamLabel}</div>
                {maxBid && (
                  <div className={s.maxBar}>
                    <span>Max bid</span>
                    <strong>{maxBid.squadFull ? 'Squad full' : formatAudienceMoney(maxBid.maxBid)}</strong>
                  </div>
                )}
              </>
            )}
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
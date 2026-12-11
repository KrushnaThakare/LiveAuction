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
import s from './AudienceDisplayNeonGrid.module.css';

export default function AudienceDisplayNeonGrid({
  sponsor,
  sponsorImageUrl,
  title,
  logoSrc,
  player,
  auction,
  team,
  teams,
  config,
  players,
  playerPool,
  bidPopToken,
  categorySlot,
  ageSlot,
  status,
  money,
}) {
  const pool = audiencePoolStats(players, playerPool);
  const names = splitDisplayName(player?.name);
  const maxBid = leadingTeamMaxBid(team, auction, config);
  const bidder = teams?.find(
    (t) => t.id === auction?.highestBidderTeamId || t.name === auction?.highestBidderTeamName,
  ) || team;
  const showVerdict = status === 'SOLD' || status === 'UNSOLD';

  return (
    <div className={s.root}>
      <header className={s.top}>
        <div className={s.brand}>
          {logoSrc ? <img className={s.logo} src={logoSrc} alt="" /> : null}
          <h2 className={s.eventTitle}>{title}</h2>
        </div>
        <AudienceSponsorLockup
          className={s.sponsor}
          variant="neon"
          sponsorName={sponsor}
          sponsorImageUrl={sponsorImageUrl}
          tag="// Main sponsor"
        />
      </header>

      <div className={s.main}>
        <div className={s.left}>
          <AudiencePlayerPhoto player={player} variant="portrait" sizes="large" frameClassName={s.photo} />
        </div>

        <div className={s.center}>
          {names.first ? <div className={s.firstName}>{names.first}</div> : null}
          <h1 className={s.lastName}>{names.last}</h1>
          <div className={s.pills}>
            <span className={s.pillHot}>{audienceDetailValue(categorySlot, 'Category')}</span>
            <span className={s.pill}>{audienceDetailValue(ageSlot, 'Age')}</span>
            <span className={s.pill}>Role: {getRoleShortLabel(player?.role, config?.playerRoles)}</span>
            <span className={s.pill}>Base {money(player?.basePrice)}</span>
          </div>
          {showVerdict && (
            <AudienceVerdictPanel
              status={status}
              playerName={player?.name}
              teamName={auction?.highestBidderTeamName || bidder?.name}
              teamLogoUrl={bidder?.logoUrl}
              amount={auction?.currentBid}
              formatAmount={money}
            />
          )}
        </div>

        <div className={s.right}>
          <div className={s.card}>
            <div className={s.cardHead}>
              <span className={s.liveTag}>Live bid</span>
              <span>Base {money(player?.basePrice)}</span>
            </div>
            <BidAmountDisplay
              className={s.liveBid}
              amount={auction?.currentBid}
              formatAmount={money}
              popToken={bidPopToken}
              align="center"
            />
          </div>

          <div className={s.card}>
            <div className={s.cardLabel}>// Bidding team</div>
            <div className={s.teamRow}>
              {bidder?.logoUrl ? (
                <img className={s.teamLogo} src={resolveUrl(bidder.logoUrl)} alt="" />
              ) : (
                <div className={s.teamLogoFb}>{(auction?.highestBidderTeamName || 'T')[0]}</div>
              )}
              <div>
                <div className={s.teamTitle}>{auction?.highestBidderTeamName || 'Awaiting'}</div>
                {maxBid && (
                  <div className={s.teamMeta}>
                    Max bid {maxBid.squadFull ? 'Full' : formatAudienceMoney(maxBid.maxBid)}
                    {' · '}Purse {formatAudienceMoney(bidder?.remainingBudget)}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className={s.card}>
            <div className={s.cardLabel}>// Auction pool</div>
            <div className={s.poolGrid}>
              <div><strong>{pool.available}</strong><span>Available</span></div>
              <div><strong className={s.soldN}>{pool.sold}</strong><span>Sold</span></div>
              <div><strong className={s.unsoldN}>{pool.unsold}</strong><span>Unsold</span></div>
            </div>
          </div>
        </div>
      </div>
      <div className={s.gridFloor} aria-hidden />
    </div>
  );
}
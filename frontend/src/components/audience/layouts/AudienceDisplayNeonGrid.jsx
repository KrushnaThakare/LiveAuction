import { resolveUrl } from '../../../utils/resolveUrl';
import BidAmountDisplay from '../../overlay/BidAmountDisplay';
import AudiencePlayerPhoto from '../AudiencePlayerPhoto';
import { getRoleShortLabel } from '../../../utils/formatters';
import { audiencePoolStats, formatAudienceMoney, leadingTeamMaxBid, splitDisplayName } from '../../../utils/audienceDisplayShared';
import s from './AudienceDisplayNeonGrid.module.css';

export default function AudienceDisplayNeonGrid({
  sponsor,
  logoSrc,
  player,
  auction,
  team,
  teams,
  config,
  players,
  bidPopToken,
  categorySlot,
}) {
  const pool = audiencePoolStats(players);
  const names = splitDisplayName(player?.name);
  const maxBid = leadingTeamMaxBid(team, auction, config);
  const bidder = teams?.find(
    (t) => t.id === auction?.highestBidderTeamId || t.name === auction?.highestBidderTeamName,
  ) || team;

  return (
    <div className={s.root}>
      <header className={s.top}>
        <div className={s.brand}>
          {logoSrc ? <img className={s.logo} src={logoSrc} alt="" /> : null}
        </div>
        <div className={s.sponsor}>
          <span className={s.sponsorTag}>// Main sponsor</span>
          <strong>{sponsor}</strong>
        </div>
      </header>

      <div className={s.main}>
        <div className={s.left}>
          <AudiencePlayerPhoto player={player} variant="portrait" sizes="large" frameClassName={s.photo} />
        </div>

        <div className={s.center}>
          {names.first ? <div className={s.firstName}>{names.first}</div> : null}
          <h1 className={s.lastName}>{names.last}</h1>
          <div className={s.pills}>
            <span className={s.pillHot}>{categorySlot?.value || 'Open'}</span>
            <span className={s.pill}>Age {player?.age || '—'}</span>
            <span className={s.pill}>Role {getRoleShortLabel(player?.role, config?.playerRoles)}</span>
          </div>
        </div>

        <div className={s.right}>
          <div className={s.card}>
            <div className={s.cardHead}>
              <span className={s.liveTag}>Live bid</span>
              <span>Base {formatAudienceMoney(player?.basePrice, { compact: true })}</span>
            </div>
            <BidAmountDisplay
              className={s.liveBid}
              amount={auction?.currentBid}
              formatAmount={(v) => formatAudienceMoney(v, { compact: true })}
              popToken={bidPopToken}
            />
          </div>

          <div className={s.card}>
            <div className={s.cardLabel}>// Bidding team</div>
            <div className={s.teamRow}>
              {bidder?.logoUrl ? (
                <img className={s.teamLogo} src={resolveUrl(bidder.logoUrl)} alt="" />
              ) : null}
              <div>
                <div className={s.teamTitle}>{auction?.highestBidderTeamName || 'Awaiting'}</div>
                {maxBid && (
                  <div className={s.teamMeta}>
                    Max bid {maxBid.squadFull ? 'Full' : formatAudienceMoney(maxBid.maxBid, { compact: true })}
                    {' · '}Purse {formatAudienceMoney(bidder?.remainingBudget, { compact: true })}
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
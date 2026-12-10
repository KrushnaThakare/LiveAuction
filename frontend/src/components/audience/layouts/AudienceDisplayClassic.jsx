import { Radio, UserRound } from 'lucide-react';
import { driveImg } from '../../../utils/driveImage';
import { resolveUrl } from '../../../utils/resolveUrl';
import { playerIdLabel } from '../../../utils/playerSearch';
import { getRoleShortLabel } from '../../../utils/formatters';
import BidAmountDisplay from '../../overlay/BidAmountDisplay';
import AudienceSponsorLockup from '../AudienceSponsorLockup';
import styles from '../../../pages/AuctionDisplay.module.css';

export default function AudienceDisplayClassic({
  title,
  sponsor,
  sponsorImageUrl,
  logoSrc,
  transport,
  connected,
  player,
  auction,
  team,
  config,
  bidPopToken,
  categorySlot,
  ageSlot,
  status,
  isSold,
  liveText,
  squadPickLabel,
  namePlate,
  money,
  showStatsIntro,
  PlayerStatsPanel,
}) {
  return (
    <>
      <header className={styles.topBar}>
        <div className="flex items-center gap-3 min-w-0">
          {logoSrc ? (
            <img src={logoSrc} alt="" className={styles.tournamentLogo} />
          ) : null}
          <div className="min-w-0">
            <div className={styles.brandKicker}>
              {transport === 'websocket' || connected ? 'Live Sync Connected' : transport === 'polling' ? 'Polling Feed (check WebSocket)' : 'Connecting Live Feed'}
            </div>
            <div className={styles.title}>{title}</div>
          </div>
        </div>
        <AudienceSponsorLockup
          className={styles.sponsor}
          variant="classic"
          sponsorName={sponsor}
          sponsorImageUrl={sponsorImageUrl}
          tag=""
        />
      </header>

      <section className={styles.mainGrid}>
        <aside className={styles.detailsPanel}>
          <div className={styles.playerNameCard}>
            <div className={styles.playerNameCardStripe} aria-hidden />
            <div className={styles.playerNameCardSlash} aria-hidden />
            <div className={styles.playerNameCardLabel}>{player?.id ? playerIdLabel(player) : 'Player On Auction'}</div>
            <h1 className={styles.playerName}>
              <span className={styles.playerNameLead}>{namePlate.lead}</span>
              {namePlate.tail ? (
                <span className={styles.playerNameTail}>{namePlate.tail}</span>
              ) : null}
            </h1>
          </div>
          <div className={styles.detailGrid}>
            <div className={`${styles.glass} ${styles.detailCard}`}>
              <div className={styles.label}>{categorySlot.label}</div>
              <div className={`${styles.value} ${styles.valueClamp}`} title={categorySlot.value}>{categorySlot.value}</div>
            </div>
            <div className={`${styles.glass} ${styles.detailCard}`}>
              <div className={styles.label}>Role</div>
              <div className={styles.value}>{getRoleShortLabel(player?.role, config?.playerRoles)}</div>
            </div>
            <div className={`${styles.glass} ${styles.detailCard}`}>
              <div className={styles.label}>Base Price</div>
              <div className={styles.value}>{money(player?.basePrice)}</div>
            </div>
            <div className={`${styles.glass} ${styles.detailCard}`}>
              <div className={styles.label}>{ageSlot.label}</div>
              <div className={`${styles.value} ${styles.valueClamp}`} title={ageSlot.value}>{ageSlot.value}</div>
            </div>
          </div>
        </aside>

        <div className={styles.imageFrame}>
          {player?.imageUrl ? (
            <img className={styles.playerImage} src={driveImg(player.imageUrl) || resolveUrl(player.imageUrl)} alt={player.name} />
          ) : (
            <div className={styles.imageFallback}><UserRound size={150} /></div>
          )}
        </div>

        <aside className={styles.bidPanel}>
          <div className={`${styles.glass} ${styles.bidCard}`}>
            <div className={styles.label}>Current Bid</div>
            <BidAmountDisplay
              className={styles.bidAmount}
              amount={auction?.currentBid}
              formatAmount={money}
              popToken={bidPopToken}
            />
          </div>

          <div className={`${styles.glass} ${styles.teamCard} ${isSold ? styles.teamCardSold : ''}`}>
            {team?.logoUrl ? (
              <img className={styles.teamLogo} src={resolveUrl(team.logoUrl)} alt={team.name} />
            ) : (
              <div className={`${styles.teamLogo} ${styles.logoFallback}`}>
                {(auction?.highestBidderTeamName || 'A')[0]}
              </div>
            )}
            <div>
              <div className={styles.label}>{isSold ? 'Winning Team' : 'Currently Bidding'}</div>
              <div className={styles.teamName}>
                {auction?.highestBidderTeamName || 'Awaiting Bid'}
                {squadPickLabel && <span className={styles.squadPickBadge}>{squadPickLabel}</span>}
              </div>
            </div>
          </div>

          {showStatsIntro && <PlayerStatsPanel player={player} />}
        </aside>
      </section>

      <footer className={styles.statusBar}>
        <div className={styles.livePill}><span className={styles.dot} /> {status}</div>
        <div className={styles.statusText}><Radio size={34} /> {liveText}</div>
        <div className={styles.nextBid}>Next: {money(auction?.nextBidAmount)}</div>
      </footer>
    </>
  );
}
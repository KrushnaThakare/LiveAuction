import { DEFAULT_PLAYER_ROLES } from '../../../utils/formatters';
import TournamentHeader from './TournamentHeader';
import ActivePlayerProfile from './ActivePlayerProfile';
import PlayerInformation from './PlayerInformation';
import BasePricePanel from './BasePricePanel';
import CurrentBidPanel from './CurrentBidPanel';
import BiddingTeamPanel from './BiddingTeamPanel';
import AuctionStatusOverlay from './AuctionStatusOverlay';
import styles from './AudienceDisplayPrototype.module.css';

const money = (value) => `₹${Number(value || 0).toLocaleString('en-IN')}`;

function statusLabel(status) {
  if (status === 'ACTIVE') return 'LIVE';
  if (status === 'SOLD') return 'SOLD';
  if (status === 'UNSOLD') return 'UNSOLD';
  return 'STANDBY';
}

export default function AudienceDisplay({
  tournament,
  player,
  auction,
  team,
  bidPopToken,
  teamHighlight,
  entering,
  config,
}) {
  const status = auction?.status || 'IDLE';
  const isLive = status === 'ACTIVE';
  const showBidPanels = isLive;
  const mockConfig = { playerRoles: config?.playerRoles || DEFAULT_PLAYER_ROLES };

  return (
    <div
      className={`${styles.stage} ${status === 'SOLD' ? styles.stageSold : ''} ${status === 'UNSOLD' ? styles.stageUnsold : ''} ${entering ? styles.stageEnter : ''}`}
    >
      <div className={styles.atmosphere} aria-hidden />
      <div className={styles.bokeh} aria-hidden />

      <TournamentHeader
        tournament={tournament}
        live={isLive}
        statusLabel={statusLabel(status)}
      />

      <main className={styles.main}>
        <div className={styles.leftColumn}>
          <ActivePlayerProfile player={player} entering={entering} />
          <PlayerInformation player={player} config={mockConfig} />
        </div>

        <div className={styles.rightColumn}>
          <BasePricePanel amount={player?.basePrice} formatAmount={money} />
          <CurrentBidPanel
            amount={auction?.currentBid}
            formatAmount={money}
            popToken={bidPopToken}
            visible={showBidPanels}
          />
          <BiddingTeamPanel
            team={team}
            teamName={auction?.highestBidderTeamName}
            highlight={teamHighlight}
            visible={showBidPanels}
          />
          <AuctionStatusOverlay
            status={status}
            playerName={player?.name}
            team={team}
            teamName={auction?.highestBidderTeamName}
            amount={auction?.currentBid}
            formatAmount={money}
          />
        </div>
      </main>
    </div>
  );
}
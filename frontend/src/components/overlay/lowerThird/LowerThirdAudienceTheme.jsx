import BidAmountDisplay from '../BidAmountDisplay';
import {
  auctionStatusLabel,
  moneyInr,
  pickMainFields,
  playerRoleLabel,
  resolvePlayerPhoto,
  resolveTeamLogoSrc,
} from './lowerThirdUtils';
import { resolveMainAudienceTheme } from '../../../utils/mainAudienceMatchedLayouts';
import s from './LowerThirdAudienceTheme.module.css';

export default function LowerThirdAudienceTheme({
  layoutId,
  auction,
  player,
  team,
  config,
  bidPopToken,
  isSold,
  isUnsold,
  ribbonCelebrate = false,
  sessionId,
}) {
  const theme = resolveMainAudienceTheme(layoutId) || 'broadcast-gold';
  const fields = pickMainFields(config);
  const photo = resolvePlayerPhoto(player);
  const logo = resolveTeamLogoSrc(team);
  const status = auctionStatusLabel(auction?.status, isSold, isUnsold);
  const teamKey = auction?.highestBidderTeamId || auction?.highestBidderTeamName || 'none';
  const themeClass = theme === 'heritage-panel' ? s.heritage
    : theme === 'neon-grid' ? s.neon
      : theme === 'league-premier' ? s.premier
        : s.gold;

  return (
    <section
      className={`${s.root} ${themeClass} ${isSold ? s.sold : ''} ${ribbonCelebrate ? s.soldCelebrate : ''} ${isUnsold ? s.unsold : ''}`}
      key={sessionId}
      aria-live="polite"
    >
      <div className={s.photoCol}>
        <div className={s.photoFrame}>
          {photo ? <img src={photo} alt="" /> : (
            <div className={s.photoFallback}>{player?.name?.[0] || '?'}</div>
          )}
        </div>
      </div>

      <div className={s.identity}>
        <h2 className={s.name}>{player?.name || 'Waiting for player'}</h2>
        <div className={s.metaRow}>
          {fields.role !== false && (
            <span className={s.rolePill}>{playerRoleLabel(player, config)}</span>
          )}
          <span className={s.statusPill}>{status}</span>
        </div>
      </div>

      {fields.basePrice !== false && (
        <div className={s.baseBlock}>
          <span className={s.kicker}>Base</span>
          <strong>{moneyInr(player?.basePrice)}</strong>
        </div>
      )}

      {fields.currentBid !== false && (
        <div className={s.bidBlock}>
          <span className={s.kicker}>{isSold ? 'Sold for' : 'Current bid'}</span>
          {isUnsold ? (
            <strong className={s.verdict}>UNSOLD</strong>
          ) : isSold ? (
            <>
              <strong className={`${s.verdict} ${s.verdictSold}`}>SOLD</strong>
              <BidAmountDisplay
                className={s.bidAmtSecondary}
                amount={auction?.currentBid}
                formatAmount={moneyInr}
              />
            </>
          ) : (
            <BidAmountDisplay
              className={s.bidAmt}
              amount={auction?.currentBid}
              formatAmount={moneyInr}
              popToken={bidPopToken}
            />
          )}
        </div>
      )}

      {fields.teamBlock !== false && (
        <div className={s.teamBlock} key={teamKey}>
          {logo ? (
            <img className={s.teamLogo} src={logo} alt="" />
          ) : (
            <div className={s.teamLogoFb}>{(team?.name || auction?.highestBidderTeamName || 'T')[0]}</div>
          )}
          <div>
            <div className={s.kicker}>{isSold ? 'Winning team' : 'Bidding team'}</div>
            <div className={s.teamName}>{auction?.highestBidderTeamName || team?.name || 'Awaiting bidder'}</div>
          </div>
        </div>
      )}
    </section>
  );
}
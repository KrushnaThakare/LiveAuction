import { resolveUrl } from '../../../utils/resolveUrl';
import BidAmountDisplay from '../../overlay/BidAmountDisplay';
import AudiencePlayerPhoto from '../AudiencePlayerPhoto';
import AudienceVerdictPanel from '../AudienceVerdictPanel';
import { getRoleShortLabel } from '../../../utils/formatters';
import {
  audienceDetailValue,
  audiencePoolStats,
  connectionKicker,
  formatAudienceMoney,
  leadingTeamMaxBid,
} from '../../../utils/audienceDisplayShared';
import AudienceSponsorLockup from '../AudienceSponsorLockup';
import s from './AudienceDisplayHeritagePanel.module.css';

export default function AudienceDisplayHeritagePanel({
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
  players,
  playerPool,
  bidPopToken,
  categorySlot,
  ageSlot,
  status,
  money,
}) {
  const pool = audiencePoolStats(players, playerPool);
  const maxBid = leadingTeamMaxBid(team, auction, config);
  const showVerdict = status === 'SOLD' || status === 'UNSOLD';

  return (
    <div className={s.root}>
      <header className={s.header}>
        {logoSrc ? <img className={s.logo} src={logoSrc} alt="" /> : null}
        <h1 className={s.title}>{title}</h1>
        <AudienceSponsorLockup
          className={s.sponsor}
          variant="gold"
          sponsorName={sponsor}
          sponsorImageUrl={sponsorImageUrl}
        />
        <span className={s.hd}>● HD Theme</span>
      </header>

      <div className={s.grid}>
        <div className={s.photoCol}>
          <AudiencePlayerPhoto player={player} variant="portrait" sizes="large" frameClassName={s.photoFrame} />
        </div>

        <div className={s.infoCol}>
          <div className={s.nameBar}>{player?.name || 'Player'}</div>
          <table className={s.table}>
            <tbody>
              <tr>
                <th>Speciality</th>
                <td>Role: {getRoleShortLabel(player?.role, config?.playerRoles)}</td>
              </tr>
              <tr>
                <th>Grade / category</th>
                <td>{audienceDetailValue(categorySlot, 'Grade')}</td>
              </tr>
              <tr>
                <th>{ageSlot?.label || 'Age'}</th>
                <td>{audienceDetailValue(ageSlot, 'Age')}</td>
              </tr>
              <tr>
                <th>Base price</th>
                <td>{money(player?.basePrice)}</td>
              </tr>
            </tbody>
          </table>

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
            <div className={s.poolRow}>
              <span><strong>{pool.sold}</strong> Sold</span>
              <span><strong>{pool.unsold}</strong> Unsold</span>
              <span><strong>{pool.available}</strong> Available</span>
            </div>
          )}
        </div>

        <div className={s.bidCol}>
          <div className={s.bidCircle}>
            <span className={s.bidCircleLabel}>Current bid</span>
            <div className={s.bidCircleAmtWrap}>
              <BidAmountDisplay
                className={s.bidCircleAmt}
                amount={auction?.currentBid}
                formatAmount={money}
                popToken={bidPopToken}
                align="center"
              />
            </div>
          </div>

          <div className={s.teamBlock}>
            {team?.logoUrl ? (
              <img className={s.teamLogo} src={resolveUrl(team.logoUrl)} alt="" />
            ) : (
              <div className={s.teamLogoFb}>{(auction?.highestBidderTeamName || 'T')[0]}</div>
            )}
            <div className={s.teamName}>{auction?.highestBidderTeamName || 'Awaiting bid'}</div>
          </div>

          {maxBid && (
            <div className={s.maxBid}>
              <span>Max bid</span>
              <strong>{maxBid.squadFull ? 'Squad full' : formatAudienceMoney(maxBid.maxBid)}</strong>
            </div>
          )}
          <div className={s.sync}>{connectionKicker(transport, connected)}</div>
        </div>
      </div>
    </div>
  );
}
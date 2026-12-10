import { resolveUrl } from '../../../utils/resolveUrl';
import BidAmountDisplay from '../../overlay/BidAmountDisplay';
import AudiencePlayerPhoto from '../AudiencePlayerPhoto';
import { getRoleShortLabel } from '../../../utils/formatters';
import { audiencePoolStats, connectionKicker, formatAudienceMoney, leadingTeamMaxBid } from '../../../utils/audienceDisplayShared';
import s from './AudienceDisplayHeritagePanel.module.css';

export default function AudienceDisplayHeritagePanel({
  title,
  logoSrc,
  transport,
  connected,
  player,
  auction,
  team,
  config,
  players,
  bidPopToken,
  categorySlot,
  ageSlot,
}) {
  const pool = audiencePoolStats(players);
  const maxBid = leadingTeamMaxBid(team, auction, config);

  return (
    <div className={s.root}>
      <header className={s.header}>
        {logoSrc ? <img className={s.logo} src={logoSrc} alt="" /> : null}
        <h1 className={s.title}>{title}</h1>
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
                <td>{getRoleShortLabel(player?.role, config?.playerRoles)}</td>
              </tr>
              <tr>
                <th>Grade</th>
                <td>{categorySlot?.value}</td>
              </tr>
              <tr>
                <th>{ageSlot?.label || 'Age'}</th>
                <td>{ageSlot?.value}</td>
              </tr>
              <tr>
                <th>Base</th>
                <td>{formatAudienceMoney(player?.basePrice, { compact: true })}</td>
              </tr>
            </tbody>
          </table>
          <div className={s.poolRow}>
            <span><strong>{pool.sold}</strong> Sold</span>
            <span><strong>{pool.unsold}</strong> Unsold</span>
            <span><strong>{pool.available}</strong> Available</span>
          </div>
        </div>

        <div className={s.bidCol}>
          <div className={s.bidCircle}>
            <span className={s.bidCircleLabel}>Current bid</span>
            <BidAmountDisplay
              className={s.bidCircleAmt}
              amount={auction?.currentBid}
              formatAmount={(v) => formatAudienceMoney(v, { compact: true })}
              popToken={bidPopToken}
            />
          </div>
          {team?.logoUrl ? (
            <img className={s.teamLogo} src={resolveUrl(team.logoUrl)} alt="" />
          ) : null}
          <div className={s.teamName}>{auction?.highestBidderTeamName || 'Awaiting bid'}</div>
          {maxBid && (
            <div className={s.maxBid}>
              Max bid: {maxBid.squadFull ? 'Squad full' : formatAudienceMoney(maxBid.maxBid, { compact: true })}
            </div>
          )}
          <div className={s.sync}>{connectionKicker(transport, connected)}</div>
        </div>
      </div>
    </div>
  );
}
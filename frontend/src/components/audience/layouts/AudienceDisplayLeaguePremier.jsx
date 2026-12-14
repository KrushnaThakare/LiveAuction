import { Gavel, Radio } from 'lucide-react';
import { driveImg } from '../../../utils/driveImage';
import { resolveUrl } from '../../../utils/resolveUrl';
import { getRoleShortLabel } from '../../../utils/formatters';
import BidAmountDisplay from '../../overlay/BidAmountDisplay';
import AudiencePlayerPhoto from '../AudiencePlayerPhoto';
import AudienceVerdictPanel from '../AudienceVerdictPanel';
import { audiencePoolStats } from '../../../utils/audienceDisplayShared';
import { useAudienceUpNextPlayers } from '../../../hooks/useAudienceUpNextPlayers';
import s from './AudienceDisplayLeaguePremier.module.css';

function queuePhoto(player) {
  if (!player?.imageUrl) return null;
  return driveImg(player.imageUrl) || resolveUrl(player.imageUrl);
}

export default function AudienceDisplayLeaguePremier({
  tournamentId,
  title,
  logoSrc,
  player,
  auction,
  team,
  teams,
  config,
  playerPool,
  bidPopToken,
  status,
  money,
}) {
  const pool = audiencePoolStats([], playerPool);
  const showVerdict = status === 'SOLD' || status === 'UNSOLD';
  const teamLabel = auction?.highestBidderTeamName || '';
  const hasBidder = Boolean(teamLabel && (auction?.highestBidderTeamId || team?.id));
  const teamKey = `${auction?.highestBidderTeamId || ''}-${teamLabel}`;

  const { upNext, position } = useAudienceUpNextPlayers(
    tournamentId,
    player,
    playerPool,
    true,
  );

  const roleLabel = getRoleShortLabel(player?.role, config?.playerRoles);

  return (
    <div className={s.root}>
      <div className={s.ambient} aria-hidden />
      <header className={s.header}>
        <div className={s.brand}>
          {logoSrc ? (
            <img className={s.brandLogo} src={logoSrc} alt="" />
          ) : (
            <div className={s.brandIcon}><Gavel size={28} strokeWidth={2.2} /></div>
          )}
          <div>
            <p className={s.brandTitle}>Player Auction</p>
            <p className={s.brandSub}>{title}</p>
          </div>
          <span className={s.brandLaurel} aria-hidden>🏅</span>
        </div>
        <div className={s.headerStats}>
          <Stat label="Total players" value={pool.total} />
          <Stat label="Teams" value={teams?.length || 0} />
          <Stat label="Players sold" value={pool.sold} />
          <Stat label="Remaining" value={pool.available} />
        </div>
      </header>

      <div className={s.grid}>
        <aside className={s.sidebar}>
          <div className={s.livePill}>
            <span className={s.liveDot} />
            Live auction
          </div>
          <div className={s.currentBlock}>
            <p className={s.sideLabel}>Current player</p>
            <p className={s.currentIndex}>
              {position.total
                ? `${position.current} / ${position.total}`
                : '—'}
            </p>
            <div className={s.sideDivider} />
          </div>
          <p className={s.queueHeading}>Next in queue</p>
          <ul className={s.queueList}>
            {upNext.length ? upNext.map((p) => (
              <li key={p.id} className={s.queueCard}>
                <div className={s.queuePhoto}>
                  {queuePhoto(p) ? (
                    <img src={queuePhoto(p)} alt="" />
                  ) : (
                    <span>{String(p.name || '?')[0]}</span>
                  )}
                </div>
                <div>
                  <p className={s.queueName}>{p.name}</p>
                  <p className={s.queueRole}>{getRoleShortLabel(p.role, config?.playerRoles)}</p>
                </div>
              </li>
            )) : (
              <li className={s.queueEmpty}>No upcoming players listed</li>
            )}
          </ul>
        </aside>

        <section className={s.stage} aria-label="Player showcase">
          <div className={s.arch} aria-hidden />
          <div className={s.stageGlow} aria-hidden />
          <div className={s.podium} aria-hidden />
          <div className={s.portraitWrap} key={player?.id || player?.name}>
            <AudiencePlayerPhoto
              player={player}
              variant="portrait"
              sizes="large"
              frameClassName={s.portraitFrame}
            />
          </div>
          {!showVerdict ? (
            <div className={s.bidPlinth}>
              <Gavel size={22} className={s.bidIcon} aria-hidden />
              <span className={s.bidLabel}>Current bid</span>
              <BidAmountDisplay
                className={s.bidAmt}
                amount={auction?.currentBid}
                formatAmount={money}
                popToken={bidPopToken}
                align="center"
              />
            </div>
          ) : null}
        </section>

        <aside className={s.rightCol}>
          <div className={s.playerPanel}>
            <div className={s.playerPanelMain}>
              <h2 className={s.playerName}>{player?.name || '—'}</h2>
              <span className={s.roleBadge}>{roleLabel}</span>
            </div>
            <div className={s.baseBlock}>
              <span className={s.baseLabel}>Base price</span>
              <strong className={s.baseAmt}>{money(player?.basePrice)}</strong>
            </div>
          </div>

          <div className={s.teamPanel} key={showVerdict ? `v-${teamKey}` : teamKey}>
            {showVerdict ? (
              <AudienceVerdictPanel
                status={status}
                playerName={player?.name}
                teamName={auction?.highestBidderTeamName || team?.name}
                teamLogoUrl={team?.logoUrl}
                amount={auction?.currentBid}
                formatAmount={money}
              />
            ) : hasBidder ? (
              <div className={s.teamShowcase}>
                <div className={s.teamLogoWrap}>
                  {team?.logoUrl ? (
                    <img className={s.teamLogo} src={resolveUrl(team.logoUrl)} alt="" />
                  ) : (
                    <div className={s.teamLogoFb}>{teamLabel[0]}</div>
                  )}
                </div>
                <div className={s.teamCopy}>
                  <span className={s.teamKicker}>Bidding team</span>
                  <span className={s.teamName}>{teamLabel}</span>
                </div>
              </div>
            ) : (
              <div className={s.teamWaiting}>
                <span className={s.teamKicker}>Bidding team</span>
                <span className={s.teamName}>Waiting for first bid</span>
              </div>
            )}
          </div>
        </aside>
      </div>

      <footer className={s.footer}>
        <Radio size={14} />
        <span>{status}</span>
        <span className={s.footerMuted}>· Live auction display</span>
      </footer>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className={s.stat}>
      <span className={s.statLabel}>{label}</span>
      <strong className={s.statValue}>{value}</strong>
    </div>
  );
}
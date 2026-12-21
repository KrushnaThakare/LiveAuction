import { Gavel } from 'lucide-react';
import { resolveUrl } from '../../../utils/resolveUrl';
import { getRoleShortLabel } from '../../../utils/formatters';
import BidAmountDisplay from '../../overlay/BidAmountDisplay';
import AudiencePlayerPhoto from '../AudiencePlayerPhoto';
import AudienceVerdictPanel from '../AudienceVerdictPanel';
import { audiencePoolStats } from '../../../utils/audienceDisplayShared';
import s from './AudienceDisplayLeaguePremier.module.css';

const DEFAULT_STAGE_BG = '/audience-themes/league-premier/arena-stage.jpg';

function currentPlayerIndex(pool) {
  const sold = Number(pool.sold) || 0;
  const unsold = Number(pool.unsold) || 0;
  const avail = Number(pool.available) || 0;
  const total = sold + unsold + avail;
  const current = total ? Math.min(sold + unsold + 1, total) : 0;
  return { current, total };
}

export default function AudienceDisplayLeaguePremier({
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
  const position = currentPlayerIndex(pool);
  const showVerdict = status === 'SOLD' || status === 'UNSOLD';
  const teamLabel = auction?.highestBidderTeamName || '';
  const hasBidder = Boolean(teamLabel && (auction?.highestBidderTeamId || team?.id));
  const teamKey = `${auction?.highestBidderTeamId || ''}-${teamLabel}`;
  const roleLabel = getRoleShortLabel(player?.role, config?.playerRoles);

  const customBg = config?.overlayAudienceBackgroundUrl
    ? resolveUrl(config.overlayAudienceBackgroundUrl)
    : null;
  const stageStyle = {
    '--lp-stage-image': `url(${customBg || DEFAULT_STAGE_BG})`,
  };

  let teamBody;
  if (showVerdict) {
    teamBody = (
      <AudienceVerdictPanel
        status={status}
        playerName={player?.name}
        teamName={auction?.highestBidderTeamName || team?.name}
        teamLogoUrl={team?.logoUrl}
        amount={auction?.currentBid}
        formatAmount={money}
      />
    );
  } else if (hasBidder) {
    teamBody = (
      <div className={s.teamShowcase}>
        <div className={s.teamLogoBox}>
          {team?.logoUrl ? (
            <img className={s.teamLogo} src={resolveUrl(team.logoUrl)} alt="" />
          ) : (
            <div className={s.teamLogoFallback}>{teamLabel[0]}</div>
          )}
        </div>
        <div className={s.teamText}>
          <span className={s.teamLabel}>Bidding team</span>
          <span className={s.teamTitle}>{teamLabel}</span>
        </div>
      </div>
    );
  } else {
    teamBody = (
      <div className={s.teamShowcase}>
        <div className={s.teamLogoBox}>
          <div className={s.teamLogoPlaceholder} aria-hidden />
        </div>
        <div className={s.teamText}>
          <span className={s.teamLabel}>Bidding team</span>
          <span className={`${s.teamTitle} ${s.teamTitleMuted}`}>Waiting for first bid</span>
        </div>
      </div>
    );
  }

  return (
    <div className={s.root}>
      <h1 className={s.visuallyHidden}>Live auction — {player?.name || 'player'}</h1>

      <div className={s.stageScaler}>
        <div className={s.stage16x9} style={stageStyle}>
          <div className={s.stageReadability} aria-hidden />
          <div className={s.playerSpotlight} aria-hidden />

          <header className={s.topBar}>
            <div className={s.brand}>
              {logoSrc ? (
                <img className={s.brandLogo} src={logoSrc} alt="" />
              ) : (
                <div className={s.brandSeal}>
                  <Gavel size={22} strokeWidth={2.2} />
                </div>
              )}
              <div className={s.brandText}>
                <p className={s.brandTitle}>Player Auction</p>
                <p className={s.brandSub}>{title}</p>
              </div>
            </div>
            <div className={s.statsRow}>
              <Stat label="Total players" value={pool.total} />
              <Stat label="Teams" value={teams?.length || 0} />
              <Stat label="Players sold" value={pool.sold} />
              <Stat label="Players remaining" value={pool.available} />
            </div>
          </header>

          <aside className={s.leftRail}>
            <div className={s.leftSeal}>
              <Gavel size={28} strokeWidth={2} />
            </div>
            <div className={s.livePill}>
              <span className={s.liveDot} />
              Live auction
            </div>
            <div className={s.panelCard}>
              <p className={s.panelLabel}>Current player</p>
              <p className={s.currentFraction}>
                {position.total ? `${position.current} / ${position.total}` : '—'}
              </p>
            </div>
          </aside>

          <div className={s.portraitSlot} key={player?.id || player?.name}>
            <AudiencePlayerPhoto
              player={player}
              variant="portrait"
              sizes="large"
              frameClassName={s.portraitFrame}
            />
          </div>

          {!showVerdict ? (
            <div className={s.bidPlinth}>
              <Gavel size={18} className={s.bidIcon} aria-hidden />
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

          <div className={s.identityCard}>
            <div className={s.identityMain}>
              <h2 className={s.heroName}>{player?.name || '—'}</h2>
              <span className={s.roleCapsule}>{roleLabel}</span>
            </div>
            <div className={s.baseColumn}>
              <span className={s.baseKicker}>Base price</span>
              <strong className={s.baseValue}>{money(player?.basePrice)}</strong>
            </div>
          </div>

          <div className={s.teamCard} key={showVerdict ? `v-${teamKey}` : teamKey}>
            {teamBody}
          </div>
        </div>
      </div>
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

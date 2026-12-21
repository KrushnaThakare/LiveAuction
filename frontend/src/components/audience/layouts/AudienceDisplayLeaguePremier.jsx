import { Gavel, UserRound } from 'lucide-react';
import { driveImg } from '../../../utils/driveImage';
import { resolveUrl } from '../../../utils/resolveUrl';
import { getRoleShortLabel } from '../../../utils/formatters';
import { playerIdLabel } from '../../../utils/playerSearch';
import BidAmountDisplay from '../../overlay/BidAmountDisplay';
import { audiencePoolStats } from '../../../utils/audienceDisplayShared';
import LeaguePremierSoldCelebrate from '../LeaguePremierSoldCelebrate';
import LeaguePremierUnsoldCelebrate from '../LeaguePremierUnsoldCelebrate';
import s from './AudienceDisplayLeaguePremier.module.css';

const DEFAULT_STAGE_BG = '/audience-themes/league-premier/arena-stage.jpg';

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
  categorySlot,
  ageSlot,
  namePlate,
  status,
  money,
  audienceGavelEnabled = true,
  inlineVerdictCelebrate = null,
}) {
  const pool = audiencePoolStats([], playerPool);
  const isSold = status === 'SOLD';
  const isUnsold = status === 'UNSOLD';
  const teamLabel = auction?.highestBidderTeamName || '';
  const hasBidder = Boolean(teamLabel && (auction?.highestBidderTeamId || team?.id));
  const teamKey = `${auction?.highestBidderTeamId || ''}-${teamLabel}`;

  const celebrateActive = !audienceGavelEnabled && Boolean(inlineVerdictCelebrate?.key);
  const soldCelebrate = celebrateActive && inlineVerdictCelebrate?.type === 'SOLD' && isSold;
  const unsoldCelebrate = celebrateActive && inlineVerdictCelebrate?.type === 'UNSOLD' && isUnsold;
  const portraitSpin = soldCelebrate;

  const customBg = config?.overlayAudienceBackgroundUrl
    ? resolveUrl(config.overlayAudienceBackgroundUrl)
    : null;
  const stageStyle = {
    '--lp-stage-image': `url(${customBg || DEFAULT_STAGE_BG})`,
  };

  const photoSrc = player?.imageUrl
    ? (driveImg(player.imageUrl) || resolveUrl(player.imageUrl))
    : null;

  const detailRows = [
    { label: categorySlot?.label || 'Category', value: categorySlot?.value },
    { label: 'Role', value: getRoleShortLabel(player?.role, config?.playerRoles) },
    { label: 'Base price', value: money(player?.basePrice) },
    { label: ageSlot?.label || 'Detail', value: ageSlot?.value },
  ];

  return (
    <div className={s.root}>
      <h1 className={s.visuallyHidden}>Live auction — {player?.name || 'player'}</h1>

      <div className={s.stageScaler}>
        <div
          className={`${s.stage16x9} ${isUnsold && !unsoldCelebrate ? s.stageUnsoldMuted : ''}`}
          style={stageStyle}
        >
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
              <p className={s.brandTitle}>Player Auction</p>
            </div>

            <div className={s.tournamentBanner}>
              <span className={s.tournamentTitle}>{title}</span>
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

            <div className={s.nameCard}>
              <div className={s.nameCardStripe} aria-hidden />
              <div className={s.nameCardSlash} aria-hidden />
              <p className={s.nameCardLabel}>
                {player?.id ? playerIdLabel(player) : 'On auction'}
              </p>
              <h2 className={s.heroName}>
                {namePlate?.lead ? <span className={s.heroNameLead}>{namePlate.lead} </span> : null}
                <span className={s.heroNameTail}>{namePlate?.tail || player?.name || '—'}</span>
              </h2>
            </div>

            <ul className={s.detailList}>
              {detailRows.map((row) => (
                <li key={row.label} className={s.detailRow}>
                  <span className={s.detailLabel}>{row.label}</span>
                  <span className={s.detailValue} title={String(row.value || '')}>{row.value || '—'}</span>
                </li>
              ))}
            </ul>
          </aside>

          <div
            className={`${s.portraitSlot} ${portraitSpin ? s.portraitSpin : ''}`}
            key={player?.id || player?.name}
          >
            {photoSrc ? (
              <img className={s.portraitImg} src={photoSrc} alt={player?.name || 'Player'} />
            ) : (
              <p className={s.portraitFallback}><UserRound size={120} /></p>
            )}
          </div>

          {!isSold && !isUnsold ? (
            <div className={s.bidPlinth}>
              <Gavel size={20} className={s.bidIcon} aria-hidden />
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

          <div className={s.teamFloat} key={teamKey}>
            {isSold && hasBidder ? (
              <>
                <div className={s.teamLogoBare}>
                  {team?.logoUrl ? (
                    <img src={resolveUrl(team.logoUrl)} alt="" />
                  ) : (
                    <span>{teamLabel[0]}</span>
                  )}
                </div>
                <div className={s.teamBareText}>
                  <span className={s.teamBareKicker}>Winning team</span>
                  <span className={s.teamBareName}>{teamLabel}</span>
                </div>
              </>
            ) : hasBidder ? (
              <>
                <div className={s.teamLogoBare}>
                  {team?.logoUrl ? (
                    <img src={resolveUrl(team.logoUrl)} alt="" />
                  ) : (
                    <span>{teamLabel[0]}</span>
                  )}
                </div>
                <div className={s.teamBareText}>
                  <span className={s.teamBareKicker}>Bidding team</span>
                  <span className={s.teamBareName}>{teamLabel}</span>
                </div>
              </>
            ) : (
              <div className={s.teamBareText}>
                <span className={s.teamBareKicker}>Bidding team</span>
                <span className={s.teamBareMuted}>Waiting for first bid</span>
              </div>
            )}
          </div>

          <LeaguePremierSoldCelebrate
            active={soldCelebrate}
            amount={auction?.currentBid}
            formatAmount={money}
          />
          <LeaguePremierUnsoldCelebrate active={unsoldCelebrate} />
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
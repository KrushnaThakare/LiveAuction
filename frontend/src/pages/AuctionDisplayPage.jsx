import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Activity, BarChart3, Radio, Shield, Target, TrendingUp, Trophy, UserRound } from 'lucide-react';
import { useOverlayRealtime } from '../hooks/useOverlayRealtime';
import { useTimedPlayerStatsOverlay } from '../hooks/useTimedPlayerStatsOverlay';
import { useCinematicPlayerIntro } from '../hooks/useCinematicPlayerIntro';
import { useOverlayBidPop } from '../hooks/useOverlayBidPop';
import { resolveUrl } from '../utils/resolveUrl';
import { driveImg } from '../utils/driveImage';
import { playerIdLabel } from '../utils/playerSearch';
import { hasPlayerStats, statValue } from '../utils/playerStats';
import { AUDIENCE_DETAIL_SLOTS, buildDetailSlotDefs, resolvePlayerDetailSlots } from '../utils/playerDisplayExtras';
import { getAuctionDisplayName, getRoleShortLabel, formatSquadPickLabel } from '../utils/formatters';
import { splitNameForPlate } from '../utils/playerNamePlate';
import OverlayFullscreenButton from '../components/common/OverlayFullscreenButton';
import GavelOverlay from '../components/common/GavelOverlay';
import CinematicPlayerIntro from '../components/overlay/CinematicPlayerIntro';
import RecordBreakOverlay from '../components/overlay/RecordBreakOverlay';
import TournamentCountdownOverlay from '../components/overlay/TournamentCountdownOverlay';
import SquadFormationCeremony from '../components/overlay/SquadFormationCeremony';
import BidAmountDisplay from '../components/overlay/BidAmountDisplay';
import { useAuctionVerdictOverlay } from '../hooks/useAuctionVerdictOverlay';
import { useAudienceCountdown } from '../hooks/useAudienceCountdown';
import { useSquadFormationCeremony } from '../hooks/useSquadFormationCeremony';
import { CINEMATIC_INTRO_MS } from '../constants/cinematicIntroTiming';
import { GAVEL_SOLD_MS, GAVEL_UNSOLD_MS } from '../constants/gavelTiming';
import { resolveSquadSize } from '../utils/squadFormation';
import styles from './AuctionDisplay.module.css';
import { audienceDisplayStyle, overlayDisplayStyle } from '../utils/overlayDisplayTheme';
import TeamMaxBidStrip from '../components/overlay/TeamMaxBidStrip';
import AudienceDisplayStudioMenu from '../components/overlay/AudienceDisplayStudioMenu';
import AudienceSquadBoardLayer from '../components/overlay/AudienceSquadBoardLayer';
import TournamentLogoFlashLayer from '../components/overlay/TournamentLogoFlashLayer';
import { useAudienceDisplayShortcuts } from '../hooks/useAudienceDisplayShortcuts';

const money = (value) => `₹${Number(value || 0).toLocaleString('en-IN')}`;
const FALLBACK_DETAIL_SLOT = { label: 'Detail', value: '—' };

function safeDetailSlots(player, configuredFields) {
  try {
    const slots = resolvePlayerDetailSlots(
      player,
      buildDetailSlotDefs(configuredFields, AUDIENCE_DETAIL_SLOTS),
    );
    return [
      slots?.[0] || FALLBACK_DETAIL_SLOT,
      slots?.[1] || { label: 'Age', value: '—' },
    ];
  } catch (error) {
    console.error('[Audience Display] detail slot resolution failed', error);
    return [
      { label: 'Category', value: player?.category || player?.teamName || 'Open Pool' },
      { label: 'Age', value: player?.age || 'Auction Pool' },
    ];
  }
}

function PlayerStatsPanel({ player }) {
  if (!hasPlayerStats(player)) return null;
  const stats = [
    ['Matches', player.statsMatches, BarChart3],
    ['Runs', player.statsRuns, TrendingUp],
    ['Strike Rate', player.statsStrikeRate, Activity],
    ['Wickets', player.statsWickets, Target],
    ['Economy', player.statsEconomy, Shield],
    ['Average', player.statsAverage, Trophy],
  ];

  return (
    <div className={`${styles.glass} ${styles.statsPanel}`}>
      <div className={styles.statsTitle}>{player?.id ? playerIdLabel(player) : 'Player'} Stats</div>
      <div className={styles.statsPanelGrid}>
        {stats.map(([label, value, Icon]) => (
          <div key={label} className={styles.statsPanelItem}>
            <Icon size={18} />
            <span>{label}</span>
            <strong>{statValue(value)}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AuctionDisplayPage() {
  const [params] = useSearchParams();
  const tid = params.get('tournamentId');
  const token = params.get('token');
  const sponsor = params.get('sponsor') || 'Premium Auction Arena';
  const [audienceMode, setAudienceMode] = useState('audience');
  const [squadTeamIndex, setSquadTeamIndex] = useState(0);
  const { data, config, connected, transport } = useOverlayRealtime(tid, token, { includePlayers: true, studioOverlay: true });
  const ceremonyEnabled = config?.overlayShowSquadFormation === true;
  const squadSize = resolveSquadSize(config);

  const title = params.get('title') || getAuctionDisplayName(config, 'Auction Live');
  const auction = data?.auction;
  const player = auction?.currentPlayer;
  const teams = data?.teams || [];
  const { scalePercent } = useAudienceDisplayShortcuts({ onModeChange: setAudienceMode });

  const scaleFactor = Math.max(0.75, Math.min(1.5, scalePercent / 100));
  const scaleInnerStyle = scaleFactor === 1
    ? undefined
    : {
      transform: `scale(${scaleFactor})`,
      transformOrigin: 'top center',
      width: `${(100 / scaleFactor).toFixed(4)}%`,
      minHeight: `${(100 / scaleFactor).toFixed(4)}vh`,
    };

  useEffect(() => {
    if (audienceMode !== 'squadBoard' || teams.length < 2) return undefined;
    const onKey = (event) => {
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        setSquadTeamIndex((i) => (i + 1) % teams.length);
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        setSquadTeamIndex((i) => (i - 1 + teams.length) % teams.length);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [audienceMode, teams.length]);
  const team = teams.find(t => t.id === auction?.highestBidderTeamId || t.name === auction?.highestBidderTeamName);
  const status = auction?.status || 'IDLE';
  const liveText = status === 'ACTIVE' ? 'Auction Live' : status === 'SOLD' ? 'Sold' : status === 'UNSOLD' ? 'Unsold' : 'Auction Standby';
  const isResult = status === 'SOLD' || status === 'UNSOLD';
  const isSold = status === 'SOLD';
  const squadPickLabel = isSold ? formatSquadPickLabel(team?.playerCount) : null;
  const { soldOverlay, dismissOverlay } = useAuctionVerdictOverlay(auction, teams);
  const recordBreakEnabled = config?.overlayShowRecordBreak !== false;
  const [gavelDone, setGavelDone] = useState(false);
  const [recordBreakDone, setRecordBreakDone] = useState(false);
  const prevRecordFlagRef = useRef(false);
  const needsRecordBreak = soldOverlay?.verdict === 'SOLD'
    && soldOverlay?.isRecord
    && recordBreakEnabled;

  useEffect(() => {
    setGavelDone(false);
    setRecordBreakDone(false);
    prevRecordFlagRef.current = false;
  }, [soldOverlay?.sessionKey]);

  useEffect(() => {
    const isRecord = soldOverlay?.isRecord === true;
    if (isRecord && !prevRecordFlagRef.current && recordBreakEnabled) {
      setRecordBreakDone(false);
    }
    prevRecordFlagRef.current = isRecord;
  }, [recordBreakEnabled, soldOverlay?.isRecord]);

  const showGavel = Boolean(soldOverlay && !(gavelDone && needsRecordBreak));
  const showRecordBreak = Boolean(soldOverlay && needsRecordBreak && gavelDone && !recordBreakDone);
  const soldOverlayRef = useRef(soldOverlay);
  soldOverlayRef.current = soldOverlay;

  const {
    active: ceremonyActive,
    phase: ceremonyPhase,
    teamRoster,
    flyRequest,
    activeTeamId,
    saleSummary,
    newPlayerKey,
    sourceRef,
    registerNextSlot,
    beginCeremony,
    completeFly,
    flyDurationMs,
    exitDurationMs,
  } = useSquadFormationCeremony(ceremonyEnabled, teams, config?.playerRoles, squadSize);

  const soldSequenceActive = Boolean(soldOverlay) || showRecordBreak || (ceremonyEnabled && ceremonyActive);

  const handleGavelComplete = useCallback(() => {
    setGavelDone(true);
    const overlay = soldOverlayRef.current;
    const playRecord = overlay?.verdict === 'SOLD'
      && overlay?.isRecord
      && recordBreakEnabled;
    if (playRecord) return;
    if (ceremonyEnabled && overlay?.verdict === 'SOLD') {
      beginCeremony(overlay);
    }
    dismissOverlay();
  }, [beginCeremony, ceremonyEnabled, dismissOverlay, recordBreakEnabled]);

  const handleRecordBreakComplete = useCallback(() => {
    setRecordBreakDone(true);
    const overlay = soldOverlayRef.current;
    if (ceremonyEnabled && overlay?.verdict === 'SOLD') {
      beginCeremony(overlay);
    }
    dismissOverlay();
  }, [beginCeremony, ceremonyEnabled, dismissOverlay]);

  const { active: countdownActive, dismiss: dismissCountdown } = useAudienceCountdown(auction, tid);
  const [introForceKey, setIntroForceKey] = useState(0);

  const handleCountdownComplete = useCallback(() => {
    dismissCountdown();
    setAudienceMode('audience');
    if (config?.overlayShowCinematicIntro === true && auction?.cinematicIntroLive !== false && player) {
      setIntroForceKey((k) => k + 1);
    }
  }, [auction?.cinematicIntroLive, config?.overlayShowCinematicIntro, dismissCountdown, player]);

  const showResultLayer = isResult && !soldOverlay && !ceremonyActive;
  const ceremonyTeam = teams.find((t) => t.id === activeTeamId);
  const cinematicEnabled = config?.overlayShowCinematicIntro === true
    && auction?.cinematicIntroLive !== false
    && !soldSequenceActive;
  const bidPopEnabled = config?.overlayShowBidPop !== false;
  const bidPopToken = useOverlayBidPop(auction?.currentBid, auction?.sessionId, bidPopEnabled && status === 'ACTIVE');
  const { isPlaying: cinematicPlaying, sessionReady } = useCinematicPlayerIntro(
    auction?.sessionId,
    status,
    cinematicEnabled,
    CINEMATIC_INTRO_MS,
    introForceKey,
  );
  const showCinematicLayer = cinematicPlaying && Boolean(auction?.sessionId);
  const showStatsIntro = useTimedPlayerStatsOverlay(
    player,
    auction?.sessionId,
    config?.overlayShowPlayerStatsIntro !== false && sessionReady,
    config?.overlayPlayerStatsIntroMs || 5500
  );
  const [categorySlot, ageSlot] = safeDetailSlots(player, config?.overlayAudienceDetailFields);

  const screenStyle = audienceDisplayStyle(config, { includeBackground: true });
  const countdownBackgroundStyle = overlayDisplayStyle(config, { includeBackground: true });
  const logoSrc = config?.logoUrl ? resolveUrl(config.logoUrl) : null;
  const namePlate = splitNameForPlate(player?.name);

  return (
    <main
      className={`${styles.screen} ${isResult ? styles.resultMode : ''} ${status === 'UNSOLD' ? styles.unsoldMode : ''} ${showCinematicLayer ? styles.cinematicMode : ''}`}
      style={screenStyle}
    >
      <OverlayFullscreenButton />
      <AudienceDisplayStudioMenu
        mode={audienceMode}
        onModeChange={setAudienceMode}
        teamCount={teams.length}
        teamIndex={squadTeamIndex}
        scalePercent={scalePercent}
        onPrevTeam={() => setSquadTeamIndex((i) => (teams.length ? (i - 1 + teams.length) % teams.length : 0))}
        onNextTeam={() => setSquadTeamIndex((i) => (teams.length ? (i + 1) % teams.length : 0))}
      />
      <div className={styles.scaleViewport}>
      <div className={styles.scaleInner} style={scaleInnerStyle}>
      {!data && transport === 'connecting' && (
        <div className={styles.bootState}>
          <div className={styles.bootPulse} />
          <div>Connecting Audience Display…</div>
        </div>
      )}
      <div className={`${styles.shell} ${showCinematicLayer ? styles.shellDuringCinematic : ''} ${audienceMode === 'squadBoard' || audienceMode === 'tournamentLogo' ? styles.shellHidden : ''}`}>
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
          <div className={styles.sponsor}>{sponsor}</div>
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
      </div>

      {showResultLayer && (
        <section className={styles.resultLayer}>
          <div className={`${styles.resultBursts} ${status === 'UNSOLD' ? styles.unsoldBursts : ''}`} />
          <div className={styles.resultCard}>
            <div className={styles.resultKicker}>Auction Result</div>
            <div className={styles.resultTitle}>{status}</div>
            <div className={styles.resultPlayer}>{player?.name || 'Player'}</div>
            {status === 'SOLD' ? (
              <>
                <div className={styles.resultTeam}>
                  {team?.logoUrl ? (
                    <img className={styles.resultTeamLogo} src={resolveUrl(team.logoUrl)} alt={team.name} />
                  ) : (
                    <div className={styles.resultTeamLogoFallback}>
                      {(auction?.highestBidderTeamName || 'W')[0]}
                    </div>
                  )}
                  <span>
                    {auction?.highestBidderTeamName || 'Winning Team'}
                    {squadPickLabel && <small className={styles.resultSquadPick}>{squadPickLabel} in Squad</small>}
                  </span>
                </div>
                <BidAmountDisplay
                  className={styles.resultAmount}
                  amount={auction?.currentBid}
                  formatAmount={money}
                  align="center"
                />
              </>
            ) : (
              <div className={styles.resultSubcopy}>Returns to the auction pool</div>
            )}
          </div>
        </section>
      )}

      {showGavel && (
        <GavelOverlay
          key={soldOverlay.sessionKey}
          verdict={soldOverlay.verdict}
          name={soldOverlay.name}
          team={soldOverlay.team}
          teamLogo={soldOverlay.teamLogo}
          amount={soldOverlay.amount}
          squadPick={soldOverlay.squadPick}
          duration={soldOverlay.verdict === 'SOLD' ? GAVEL_SOLD_MS : GAVEL_UNSOLD_MS}
          onComplete={soldOverlay.verdict === 'SOLD' ? handleGavelComplete : dismissOverlay}
        />
      )}

      {showRecordBreak && (
        <RecordBreakOverlay
          key={`record-${soldOverlay.sessionKey}`}
          name={soldOverlay.name}
          team={soldOverlay.team}
          teamLogo={soldOverlay.teamLogo}
          amount={soldOverlay.amount}
          previousRecord={soldOverlay.previousRecord}
          playerImageUrl={soldOverlay.playerImageUrl}
          onComplete={handleRecordBreakComplete}
        />
      )}

      {ceremonyEnabled && ceremonyActive && ceremonyTeam && (
        <SquadFormationCeremony
          team={ceremonyTeam}
          filledPlayers={teamRoster[ceremonyTeam.id] || []}
          squadSize={squadSize}
          saleSummary={saleSummary}
          phase={ceremonyPhase}
          newPlayerKey={newPlayerKey}
          flyRequest={flyRequest}
          flyDurationMs={flyDurationMs}
          exitDurationMs={exitDurationMs}
          registerNextSlot={registerNextSlot}
          sourceRef={sourceRef}
          onFlyComplete={completeFly}
        />
      )}

      {countdownActive && (
        <TournamentCountdownOverlay
          key={countdownActive.id}
          tournamentName={config?.auctionDisplayName || config?.tournamentName || title}
          logoUrl={config?.logoUrl}
          countdownSeconds={countdownActive.seconds}
          backgroundStyle={countdownBackgroundStyle}
          onComplete={handleCountdownComplete}
        />
      )}

      {showCinematicLayer && (
        <CinematicPlayerIntro
          player={player}
          playerRoles={config?.playerRoles}
          scene={auction?.sessionId}
        />
      )}

      {audienceMode !== 'squadBoard' && (
        <TeamMaxBidStrip teams={teams} auction={auction} config={config} />
      )}

      {audienceMode === 'squadBoard' && (
        <AudienceSquadBoardLayer
          teams={teams}
          config={config}
          auction={auction}
          teamIndex={squadTeamIndex}
          setTeamIndex={setSquadTeamIndex}
        />
      )}

      {audienceMode === 'tournamentLogo' && (
        <TournamentLogoFlashLayer config={config} title={title} variant="audience" />
      )}
      </div>
      </div>
    </main>
  );
}

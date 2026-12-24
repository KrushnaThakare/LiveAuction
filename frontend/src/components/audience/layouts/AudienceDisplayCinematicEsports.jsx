import { useMemo } from 'react';
import { useStageTransition } from '../../../hooks/useStageTransition';
import { audiencePoolStats } from '../../../utils/audienceDisplayShared';
import { splitNameForPlate } from '../../../utils/playerNamePlate';
import { resolveUrl } from '../../../utils/resolveUrl';
import AuctionHeader from '../cinematic/AuctionHeader';
import AuctionResultOverlay from '../cinematic/AuctionResultOverlay';
import BottomInformationBar from '../cinematic/BottomInformationBar';
import CinematicBackground from '../cinematic/CinematicBackground';
import CurrentBidPanel from '../cinematic/CurrentBidPanel';
import LeadingTeamPanel from '../cinematic/LeadingTeamPanel';
import PlayerInformationPanel from '../cinematic/PlayerInformationPanel';
import PlayerShowcase from '../cinematic/PlayerShowcase';
import StagePodium from '../cinematic/StagePodium';
import WaitingScreen from '../cinematic/WaitingScreen';
import s from '../cinematic/cinematic.module.css';

const DEFAULT_BACKGROUND = '/audience-themes/cinematic-esports/stadium.webp';
const STAGE_EXIT_MS = 450;
const ON_STAGE = { ACTIVE: 'active', SOLD: 'sold', UNSOLD: 'unsold' };
const STATUS_TEXT = { waiting: 'Standby', active: 'Bidding open', sold: 'Sold', unsold: 'Unsold' };

export default function AudienceDisplayCinematicEsports({
  title,
  logoSrc,
  sponsorImageUrl,
  player,
  auction,
  team,
  teams,
  config,
  playerPool,
  bidPopToken,
  money,
}) {
  const liveState = (player && ON_STAGE[auction?.status]) || 'waiting';
  const liveKey = liveState === 'waiting' ? 'waiting' : `${auction.sessionId}:${player.id}`;
  const live = useMemo(() => ({ state: liveState, player, auction, team }), [liveState, player, auction, team]);
  const { view, viewKey, leaving } = useStageTransition(liveKey, live, STAGE_EXIT_MS);

  const { state } = view;
  const waiting = state === 'waiting';
  const closed = state === 'sold' || state === 'unsold';
  const isTopSale = state === 'sold'
    && config?.overlayShowRecordBreak !== false
    && audiencePoolStats([], playerPool).sold > 1
    && Number(view.auction.currentBid) > Number(view.player.basePrice || 0)
    && Number(view.auction.currentBid) >= Number(view.auction.tournamentHighestSoldBid || Infinity);

  return (
    <div className={s.root} data-state={leaving ? 'changing' : state}>
      <CinematicBackground imageUrl={resolveUrl(config?.overlayAudienceBackgroundUrl) || DEFAULT_BACKGROUND} />
      <div className={s.stage}>
        <div className={s.spotlight} aria-hidden />
        <div className={s.spotlightGold} aria-hidden />
        <div className={s.spotlightRed} aria-hidden />
        <StagePodium />

        <div key={viewKey} className={`${s.scene} ${leaving ? s.sceneLeaving : ''}`}>
          {waiting ? <WaitingScreen title={title} logoSrc={logoSrc} /> : (
            <>
              <PlayerShowcase player={view.player} />
              <PlayerInformationPanel
                player={view.player}
                namePlate={splitNameForPlate(view.player.name)}
                config={config}
                money={money}
              />
              <div className={`${s.rightColumn} ${closed ? s.rightColumnClosed : ''}`} aria-hidden={closed}>
                <CurrentBidPanel auction={view.auction} money={money} bidPopToken={bidPopToken} />
                {state === 'unsold' ? null : (
                  <LeadingTeamPanel auction={view.auction} team={view.team} money={money} />
                )}
              </div>
              {closed ? (
                <AuctionResultOverlay
                  key={state}
                  sold={state === 'sold'}
                  auction={view.auction}
                  team={view.team}
                  money={money}
                  isTopSale={isTopSale}
                />
              ) : null}
            </>
          )}
        </div>

        {waiting ? null : (
          <AuctionHeader
            title={title}
            logoSrc={logoSrc}
            live={state === 'active'}
            sponsorName={config?.overlayAudienceSponsorName}
            sponsorImageUrl={sponsorImageUrl}
          />
        )}
        <BottomInformationBar status={STATUS_TEXT[state]} teams={teams} auction={auction} config={config} />
      </div>
    </div>
  );
}

import { useMemo } from 'react';
import { usePrepareCutouts } from '../../../hooks/usePlayerCutout';
import { useStageTransition } from '../../../hooks/useStageTransition';
import { audiencePoolStats } from '../../../utils/audienceDisplayShared';
import { splitNameForPlate } from '../../../utils/playerNamePlate';
import { resolveUrl } from '../../../utils/resolveUrl';
import GlowingPodium from '../pro/GlowingPodium';
import AuctionPanelPro from '../pro/AuctionPanelPro';
import BottomStripPro from '../pro/BottomStripPro';
import HeaderPro from '../pro/HeaderPro';
import PlayerInfoPanelPro from '../pro/PlayerInfoPanelPro';
import PlayerShowcasePro from '../pro/PlayerShowcasePro';
import ResultOverlayPro from '../pro/ResultOverlayPro';
import ProBackground from '../pro/ProBackground';
import WaitingScreenPro from '../pro/WaitingScreenPro';
import s from '../pro/pro.module.css';

const DEFAULT_BACKGROUND = '/audience-themes/cinematic-esports-pro/stadium.webp';
const STAGE_EXIT_MS = 450;
const ON_STAGE = { ACTIVE: 'active', SOLD: 'sold', UNSOLD: 'unsold' };
const STATUS_TEXT = { waiting: 'Standby', active: 'Bidding open', sold: 'Sold', unsold: 'Unsold' };

/**
 * Cinematic Esports Pro — floating player over a glowing podium.
 * SOLD / UNSOLD are held by this layout until the next player (see ResultOverlayPro).
 */
export default function AudienceDisplayCinematicEsportsPro({
  tournamentId,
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

  const cutoutEnabled = config?.overlayAudiencePlayerCutout !== false;
  usePrepareCutouts(cutoutEnabled ? tournamentId : null);

  const waiting = view.state === 'waiting';
  const closed = view.state === 'sold' || view.state === 'unsold';
  const isTopSale = view.state === 'sold'
    && config?.overlayShowRecordBreak !== false
    && audiencePoolStats([], playerPool).sold > 1
    && Number(view.auction.currentBid) > Number(view.player.basePrice || 0)
    && Number(view.auction.currentBid) >= Number(view.auction.tournamentHighestSoldBid || Infinity);

  return (
    <div className={s.root} data-state={leaving ? 'changing' : view.state}>
      <ProBackground imageUrl={resolveUrl(config?.overlayAudienceBackgroundUrl) || DEFAULT_BACKGROUND} />
      <div className={s.stage}>
        <div className={s.spotlight} aria-hidden />
        <div className={s.spotlightGold} aria-hidden />
        <div className={s.spotlightRed} aria-hidden />
        <GlowingPodium />

        <div key={viewKey} className={`${s.scene} ${leaving ? s.sceneLeaving : ''}`}>
          {waiting ? (
            <WaitingScreenPro title={title} logoSrc={logoSrc} />
          ) : (
            <>
              <PlayerShowcasePro
                player={view.player}
                sold={view.state === 'sold'}
                team={view.team}
                teamName={view.auction?.highestBidderTeamName}
                cutoutEnabled={cutoutEnabled}
              />
              <PlayerInfoPanelPro
                player={view.player}
                namePlate={splitNameForPlate(view.player.name)}
                config={config}
                money={money}
              />
              <AuctionPanelPro
                auction={view.auction}
                team={view.team}
                money={money}
                bidPopToken={bidPopToken}
                closed={closed}
              />
              {closed ? (
                <ResultOverlayPro
                  key={view.state}
                  sold={view.state === 'sold'}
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
          <HeaderPro
            title={title}
            logoSrc={logoSrc}
            live={view.state === 'active'}
            sponsorName={config?.overlayAudienceSponsorName}
            sponsorImageUrl={sponsorImageUrl}
          />
        )}
        <BottomStripPro status={STATUS_TEXT[view.state]} teams={teams} auction={auction} config={config} />
      </div>
    </div>
  );
}

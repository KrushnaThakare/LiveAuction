import { useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useOverlayRealtime } from '../hooks/useOverlayRealtime';
import { useAudienceCountdown } from '../hooks/useAudienceCountdown';
import { overlayDisplayStyle } from '../utils/overlayDisplayTheme';
import { getAuctionDisplayName } from '../utils/formatters';
import OverlayFullscreenButton from '../components/common/OverlayFullscreenButton';
import TournamentCountdownOverlay from '../components/overlay/TournamentCountdownOverlay';

/** OBS source — listens for auction-desk countdown trigger; uses Display Studio background. */
export default function OverlayCountdownPage() {
  const [params] = useSearchParams();
  const tid = params.get('tournamentId');
  const token = params.get('token');
  const { data, config } = useOverlayRealtime(tid, token, { studioOverlay: true });
  const auction = data?.auction;
  const { active: countdownActive, dismiss: dismissCountdown } = useAudienceCountdown(auction, tid);
  const screenStyle = overlayDisplayStyle(config, { includeBackground: true });
  const title = getAuctionDisplayName(config, 'Tournament');

  const handleComplete = useCallback(() => {
    dismissCountdown();
  }, [dismissCountdown]);

  return (
    <main style={{ ...screenStyle, minHeight: '100vh', backgroundColor: '#02040b' }}>
      <OverlayFullscreenButton />
      {!countdownActive && (
        <div style={{
          position: 'fixed',
          inset: 0,
          display: 'grid',
          placeItems: 'center',
          color: 'rgba(255,255,255,0.35)',
          fontSize: '0.9rem',
          letterSpacing: '0.2em',
          textTransform: 'uppercase',
          pointerEvents: 'none',
        }}>
          Countdown standby · trigger from Live Auction
        </div>
      )}
      {countdownActive && (
        <TournamentCountdownOverlay
          key={countdownActive.id}
          tournamentName={title}
          logoUrl={config?.logoUrl}
          countdownSeconds={countdownActive.seconds}
          backgroundStyle={screenStyle}
          onComplete={handleComplete}
        />
      )}
    </main>
  );
}
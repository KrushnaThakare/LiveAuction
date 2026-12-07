import { useSearchParams } from 'react-router-dom';
import { useOverlayRealtime } from '../hooks/useOverlayRealtime';
import OverlayFullscreenButton from '../components/common/OverlayFullscreenButton';
import TournamentLogoFlashLayer from '../components/overlay/TournamentLogoFlashLayer';

export default function OverlayTournamentLogoPage() {
  const [params] = useSearchParams();
  const tid = params.get('tournamentId');
  const token = params.get('token');
  const { config } = useOverlayRealtime(tid, token, { studioOverlay: true });

  if (!config) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', color: '#94a3b8' }}>
        Connecting tournament logo overlay…
      </div>
    );
  }

  return (
    <>
      <OverlayFullscreenButton />
      <TournamentLogoFlashLayer config={config} />
    </>
  );
}
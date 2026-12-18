import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import AudienceDisplay from '../components/overlay/audienceDisplayPrototype/AudienceDisplay';
import {
  DEMO_TEAMS,
  buildPrototypeScene,
  resolvePrototypeAuctionStatus,
} from '../data/audienceDisplayPrototypeDemo';
import pageStyles from '../components/overlay/audienceDisplayPrototype/AudienceDisplayPrototype.module.css';

const DESIGN_WIDTH = 1920;
const DESIGN_HEIGHT = 1080;

function initialScale() {
  if (typeof window === 'undefined') return 1;
  return Math.min(window.innerWidth / DESIGN_WIDTH, window.innerHeight / DESIGN_HEIGHT);
}

function PrototypeCanvas({ stateKey, demo }) {
  const baseScene = useMemo(() => buildPrototypeScene(stateKey), [stateKey]);
  const [scene, setScene] = useState(baseScene);
  const [bidPopToken, setBidPopToken] = useState(0);
  const [teamHighlight, setTeamHighlight] = useState(false);

  useEffect(() => {
    const status = resolvePrototypeAuctionStatus(stateKey);
    if (!demo || status !== 'ACTIVE') return undefined;

    let bump = 0;
    const interval = setInterval(() => {
      bump += 1;
      const swapTeam = bump % 3 === 0;
      setScene((current) => {
        const prevTeamId = current.team?.id;
        const prevIdx = DEMO_TEAMS.findIndex((t) => t.id === prevTeamId);
        const idx = swapTeam ? (prevIdx + 1 + DEMO_TEAMS.length) % DEMO_TEAMS.length : Math.max(prevIdx, 0);
        const team = DEMO_TEAMS[idx];
        if (swapTeam) {
          setTeamHighlight(true);
          setTimeout(() => setTeamHighlight(false), 650);
        }
        return {
          ...current,
          team,
          auction: {
            ...current.auction,
            status: 'ACTIVE',
            currentBid: (current.auction.currentBid || 1250000) + 50000,
            highestBidderTeamId: team.id,
            highestBidderTeamName: team.name,
            bidRevision: (current.auction.bidRevision || 0) + 1,
          },
        };
      });
      setBidPopToken((t) => t + 1);
    }, 2800);

    return () => clearInterval(interval);
  }, [demo, stateKey]);

  const waitingNote = scene.auction?.status === 'IDLE';

  return (
    <>
      <AudienceDisplay
        tournament={scene.tournament}
        player={scene.player}
        auction={scene.auction}
        team={scene.team}
        bidPopToken={bidPopToken}
        teamHighlight={teamHighlight}
        entering
      />
      {waitingNote ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'none',
            zIndex: 5,
          }}
        >
          <p
            style={{
              fontSize: '2.5rem',
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              color: 'rgba(226,232,240,0.35)',
              fontFamily: 'Oswald, sans-serif',
            }}
          >
            Awaiting next player
          </p>
        </div>
      ) : null}
    </>
  );
}

export default function OverlayAudienceDisplayPrototypePage() {
  const [params] = useSearchParams();
  const chrome = params.get('chrome') !== '0';
  const stateKey = (params.get('state') || 'live').toLowerCase();
  const demo = params.get('demo') === '1';
  const [scale, setScale] = useState(initialScale);

  useEffect(() => {
    const onResize = () => setScale(initialScale());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    document.documentElement.classList.add('overlay-html');
    return () => document.documentElement.classList.remove('overlay-html');
  }, []);

  return (
    <div className={pageStyles.pageRoot}>
      <div
        className={pageStyles.scaleHost}
        style={{ transform: `scale(${scale})`, position: 'relative', width: DESIGN_WIDTH, height: DESIGN_HEIGHT }}
      >
        <PrototypeCanvas key={`${stateKey}-${demo}`} stateKey={stateKey} demo={demo} />
      </div>
      {chrome ? (
        <p className={pageStyles.chromeHint}>
          Prototype · state=
          {stateKey}
          {demo ? ' · demo bid bump on' : ''}
          {' · '}
          <code>?chrome=0&amp;state=live|sold|unsold|waiting&amp;demo=1</code>
        </p>
      ) : null}
    </div>
  );
}
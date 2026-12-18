import { useEffect, useState } from 'react';
import PlayerInfoRibbon from '../components/overlay/playerRibbon/PlayerInfoRibbon';

/**
 * Isolated visual prototype — does NOT connect to auction realtime.
 * Open: /overlay/prototype/player-ribbon
 * Optional: ?demo=1 cycles bid bumps; ?chrome=0 hides review controls.
 */
const DUMMY_PLAYERS = [
  {
    key: 'p1',
    playerName: 'Pankaj Patil',
    playerImage: '/samples/sample-portrait-square.svg',
    basePrice: 5000,
    currentBid: 27000,
    currency: '₹',
    biddingStatus: 'bidding',
  },
  {
    key: 'p2',
    playerName: 'Arjun Deshmukh',
    playerImage: '/samples/sample-portrait-tall.svg',
    basePrice: 10000,
    currentBid: 45000,
    currency: '₹',
    biddingStatus: 'bidding',
  },
];

const studio = {
  minHeight: '100vh',
  width: '100vw',
  margin: 0,
  overflow: 'hidden',
  position: 'relative',
  background:
    'radial-gradient(ellipse 80% 60% at 50% 35%, #152238 0%, #070b12 55%, #030508 100%)',
  fontFamily: 'Inter, Rajdhani, system-ui, sans-serif',
};

const floorGlow = {
  position: 'absolute',
  left: '10%',
  right: '10%',
  bottom: '8%',
  height: '18%',
  background: 'radial-gradient(ellipse at center, rgba(80,110,160,0.18), transparent 70%)',
  pointerEvents: 'none',
};

const dock = {
  position: 'fixed',
  left: '50%',
  bottom: 'clamp(28px, 4.5vh, 64px)',
  transform: 'translateX(-50%)',
  width: 'min(94vw, 1540px)',
  zIndex: 3,
};

const chrome = {
  position: 'fixed',
  top: 16,
  left: 16,
  zIndex: 10,
  display: 'flex',
  flexWrap: 'wrap',
  gap: 8,
  maxWidth: '92vw',
};

const btn = {
  appearance: 'none',
  border: '1px solid rgba(197,206,217,0.35)',
  background: 'rgba(8,14,24,0.75)',
  color: '#e8eef6',
  fontSize: 12,
  fontWeight: 700,
  letterSpacing: '0.06em',
  textTransform: 'uppercase',
  padding: '8px 12px',
  cursor: 'pointer',
  backdropFilter: 'blur(6px)',
};

const label = {
  position: 'fixed',
  top: 16,
  right: 16,
  zIndex: 10,
  fontSize: 11,
  fontWeight: 800,
  letterSpacing: '0.16em',
  textTransform: 'uppercase',
  color: 'rgba(197,206,217,0.55)',
};

export default function OverlayPlayerRibbonPrototypePage() {
  const params = typeof window !== 'undefined'
    ? new URLSearchParams(window.location.search)
    : new URLSearchParams();
  const demo = params.get('demo') === '1';
  const hideChrome = params.get('chrome') === '0';

  const [idx, setIdx] = useState(0);
  const [exiting, setExiting] = useState(false);
  const [bid, setBid] = useState(DUMMY_PLAYERS[0].currentBid);
  const [status, setStatus] = useState(DUMMY_PLAYERS[0].biddingStatus);
  const player = DUMMY_PLAYERS[idx];

  useEffect(() => {
    if (!demo) return undefined;
    const id = window.setInterval(() => {
      setBid((b) => b + 1000);
    }, 2800);
    return () => window.clearInterval(id);
  }, [demo, idx]);

  const swapPlayer = () => {
    setExiting(true);
    window.setTimeout(() => {
      const next = (idx + 1) % DUMMY_PLAYERS.length;
      const nextPlayer = DUMMY_PLAYERS[next];
      setIdx(next);
      setBid(nextPlayer.currentBid);
      setStatus(nextPlayer.biddingStatus);
      setExiting(false);
    }, 420);
  };

  return (
    <div style={studio}>
      <div style={floorGlow} aria-hidden />
      {!hideChrome && (
        <>
          <div style={label}>Prototype · Player info ribbon</div>
          <div style={chrome}>
            <button type="button" style={btn} onClick={() => setBid((b) => b + 2000)}>
              Bump bid
            </button>
            <button type="button" style={btn} onClick={swapPlayer}>
              Next player
            </button>
            <button
              type="button"
              style={btn}
              onClick={() => setStatus((st) => (st === 'bidding' ? 'idle' : 'bidding'))}
            >
              Toggle bidding
            </button>
            <button type="button" style={btn} onClick={() => setStatus('sold')}>
              Sold
            </button>
            <a href="?demo=1" style={{ ...btn, textDecoration: 'none' }}>
              Auto demo
            </a>
          </div>
        </>
      )}

      <div style={dock}>
        <PlayerInfoRibbon
          key={exiting ? `exit-${player.key}` : player.key}
          playerKey={player.key}
          playerName={player.playerName}
          playerImage={player.playerImage}
          basePrice={player.basePrice}
          currentBid={bid}
          currency={player.currency}
          biddingStatus={status}
          exiting={exiting}
        />
      </div>
    </div>
  );
}

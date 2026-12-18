import { useEffect, useState } from 'react';
import PlayerInfoRibbon from '../components/overlay/playerRibbon/PlayerInfoRibbon';

/**
 * Isolated visual prototype — does NOT connect to auction realtime.
 * /overlay/prototype/player-ribbon
 * ?demo=1       auto bid bumps (LIVE only)
 * ?chrome=0     hide review chrome
 * ?state=sold   start in SOLD
 * ?compare=1    LIVE + SOLD side-by-side
 */

const LIVE_SAMPLE = {
  key: 'live',
  playerName: 'Pankaj Patil',
  playerImage: '/samples/sample-portrait-square.svg',
  basePrice: 5000,
  currentBid: 27000,
  currency: '₹',
  biddingStatus: 'LIVE',
};

const SOLD_SAMPLE = {
  key: 'sold',
  playerName: 'Pankaj Patil',
  playerImage: '/samples/sample-portrait-square.svg',
  basePrice: 5000,
  currentBid: 85000,
  soldPrice: 85000,
  buyingTeamName: 'Sidharth Nagar Kings',
  currency: '₹',
  biddingStatus: 'SOLD',
};

const ALT_PLAYER = {
  key: 'alt',
  playerName: 'Arjun Deshmukh',
  playerImage: '/samples/sample-portrait-tall.svg',
  basePrice: 10000,
  currentBid: 45000,
  soldPrice: 62000,
  buyingTeamName: 'North Zone United',
  currency: '₹',
};

const page = {
  minHeight: '100vh',
  width: '100vw',
  margin: 0,
  overflow: 'hidden',
  position: 'relative',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  background:
    'radial-gradient(ellipse 70% 55% at 50% 42%, #1a3360 0%, #0a1428 42%, #04070e 100%)',
  fontFamily: 'Rajdhani, Inter, system-ui, sans-serif',
};

const stageWrap = {
  width: '100%',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 48,
  padding: '0 24px',
  boxSizing: 'border-box',
};

const ribbonSlot = {
  width: '100%',
  maxWidth: 1480,
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
};

const compareRow = {
  width: '100%',
  maxWidth: 1480,
  display: 'flex',
  flexDirection: 'column',
  gap: 56,
  alignItems: 'center',
};

const chrome = {
  position: 'fixed',
  top: 16,
  left: '50%',
  transform: 'translateX(-50%)',
  zIndex: 10,
  display: 'flex',
  flexWrap: 'wrap',
  justifyContent: 'center',
  gap: 8,
  maxWidth: '94vw',
};

const btn = {
  appearance: 'none',
  border: '1px solid rgba(215,224,236,0.4)',
  background: 'rgba(8,16,32,0.82)',
  color: '#f4f7fb',
  fontSize: 12,
  fontWeight: 700,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  padding: '8px 12px',
  cursor: 'pointer',
  backdropFilter: 'blur(8px)',
};

const btnActive = {
  ...btn,
  border: '1px solid rgba(255,45,74,0.75)',
  boxShadow: '0 0 14px rgba(255,45,74,0.35)',
};

const btnSold = {
  ...btn,
  border: '1px solid rgba(245,197,66,0.75)',
  boxShadow: '0 0 14px rgba(245,197,66,0.3)',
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
  color: 'rgba(215,224,236,0.55)',
};

const caption = {
  margin: 0,
  fontSize: 11,
  fontWeight: 800,
  letterSpacing: '0.2em',
  textTransform: 'uppercase',
  color: 'rgba(215,224,236,0.5)',
  textAlign: 'center',
};

export default function OverlayPlayerRibbonPrototypePage() {
  const params = typeof window !== 'undefined'
    ? new URLSearchParams(window.location.search)
    : new URLSearchParams();
  const demo = params.get('demo') === '1';
  const hideChrome = params.get('chrome') === '0';
  const compare = params.get('compare') === '1';
  const startSold = String(params.get('state') || '').toLowerCase() === 'sold';

  const [playerIdx, setPlayerIdx] = useState(0);
  const [status, setStatus] = useState(startSold ? 'SOLD' : 'LIVE');
  const [bid, setBid] = useState(LIVE_SAMPLE.currentBid);
  const [exiting, setExiting] = useState(false);

  const base = playerIdx === 0 ? LIVE_SAMPLE : { ...LIVE_SAMPLE, ...ALT_PLAYER, key: ALT_PLAYER.key };
  const soldMeta = playerIdx === 0 ? SOLD_SAMPLE : { ...SOLD_SAMPLE, ...ALT_PLAYER, key: `sold-${ALT_PLAYER.key}` };

  useEffect(() => {
    if (!demo || status !== 'LIVE' || compare) return undefined;
    const id = window.setInterval(() => setBid((b) => b + 1000), 2800);
    return () => window.clearInterval(id);
  }, [demo, status, compare]);

  const goLive = () => {
    setStatus('LIVE');
    setBid(base.currentBid);
  };

  const goSold = () => {
    setStatus('SOLD');
    setBid(soldMeta.soldPrice);
  };

  const swapPlayer = () => {
    setExiting(true);
    window.setTimeout(() => {
      const next = playerIdx === 0 ? 1 : 0;
      setPlayerIdx(next);
      const nextBase = next === 0 ? LIVE_SAMPLE : ALT_PLAYER;
      const nextSold = next === 0 ? SOLD_SAMPLE : ALT_PLAYER;
      setBid(status === 'SOLD' ? nextSold.soldPrice : nextBase.currentBid);
      setExiting(false);
    }, 400);
  };

  const liveRibbon = (
    <PlayerInfoRibbon
      key={`live-${base.key}-${exiting ? 'x' : 'i'}`}
      playerKey={base.key}
      playerName={base.playerName}
      playerImage={base.playerImage}
      basePrice={base.basePrice}
      currentBid={bid}
      currency={base.currency}
      biddingStatus="LIVE"
      exiting={exiting && status === 'LIVE'}
    />
  );

  const soldRibbon = (
    <PlayerInfoRibbon
      key={`sold-${soldMeta.key}`}
      playerKey={soldMeta.key}
      playerName={soldMeta.playerName}
      playerImage={soldMeta.playerImage}
      basePrice={soldMeta.basePrice}
      currentBid={soldMeta.soldPrice}
      soldPrice={soldMeta.soldPrice}
      buyingTeamName={soldMeta.buyingTeamName}
      currency={soldMeta.currency}
      biddingStatus="SOLD"
    />
  );

  const singleRibbon = status === 'SOLD' ? (
    <PlayerInfoRibbon
      key={`single-${base.key}-sold-${exiting ? 'x' : 'i'}`}
      playerKey={base.key}
      playerName={base.playerName}
      playerImage={base.playerImage}
      basePrice={base.basePrice}
      currentBid={bid}
      soldPrice={soldMeta.soldPrice}
      buyingTeamName={soldMeta.buyingTeamName}
      currency={base.currency}
      biddingStatus="SOLD"
      exiting={exiting}
    />
  ) : (
    <PlayerInfoRibbon
      key={`single-${base.key}-live-${exiting ? 'x' : 'i'}`}
      playerKey={base.key}
      playerName={base.playerName}
      playerImage={base.playerImage}
      basePrice={base.basePrice}
      currentBid={bid}
      currency={base.currency}
      biddingStatus="LIVE"
      exiting={exiting}
    />
  );

  return (
    <div style={page}>
      {!hideChrome && (
        <>
          <div style={label}>Prototype · Player info ribbon v2</div>
          <div style={chrome}>
            <button type="button" style={status === 'LIVE' && !compare ? btnActive : btn} onClick={goLive}>
              Live
            </button>
            <button type="button" style={status === 'SOLD' && !compare ? btnSold : btn} onClick={goSold}>
              Sold
            </button>
            <button type="button" style={btn} onClick={() => setBid((b) => b + 2000)} disabled={status !== 'LIVE' || compare}>
              Bump bid
            </button>
            <button type="button" style={btn} onClick={swapPlayer}>
              Next player
            </button>
            <a href="?compare=1" style={{ ...btn, textDecoration: 'none' }}>
              Compare
            </a>
            <a href="?demo=1" style={{ ...btn, textDecoration: 'none' }}>
              Auto demo
            </a>
            <a href="?chrome=0" style={{ ...btn, textDecoration: 'none' }}>
              Clean
            </a>
          </div>
        </>
      )}

      <div style={stageWrap}>
        {compare ? (
          <div style={compareRow}>
            <div style={{ ...ribbonSlot, flexDirection: 'column', gap: 12 }}>
              <p style={caption}>Live bidding</p>
              {liveRibbon}
            </div>
            <div style={{ ...ribbonSlot, flexDirection: 'column', gap: 12 }}>
              <p style={caption}>Sold</p>
              {soldRibbon}
            </div>
          </div>
        ) : (
          <div style={ribbonSlot}>{singleRibbon}</div>
        )}
      </div>
    </div>
  );
}

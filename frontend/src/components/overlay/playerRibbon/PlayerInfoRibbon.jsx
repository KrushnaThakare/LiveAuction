import { useEffect, useId, useRef, useState } from 'react';
import s from './PlayerInfoRibbon.module.css';

const DEFAULT_CURRENCY = '₹';

function formatMoney(value, currency = DEFAULT_CURRENCY) {
  const n = Number(value || 0);
  return `${currency}${n.toLocaleString('en-IN')}`;
}

function normalizeStatus(biddingStatus) {
  const raw = String(biddingStatus || 'idle').trim().toUpperCase();
  if (raw === 'LIVE' || raw === 'BIDDING' || raw === 'ACTIVE') return 'LIVE';
  if (raw === 'SOLD') return 'SOLD';
  if (raw === 'UNSOLD') return 'UNSOLD';
  return 'IDLE';
}

function SegmentedRing({ mode, uid }) {
  const metalId = `${uid}-metal`;
  const glowId = `${uid}-glow`;
  const isLive = mode === 'LIVE';
  const isSold = mode === 'SOLD';

  const segments = [
    { r: 46.2, dashes: '6.8 3.6', stroke: isSold ? '#ffe08a' : '#e8eef8', width: 1.5, opacity: 0.98 },
    { r: 42.6, dashes: '2.8 2.4', stroke: '#071428', width: 2.4, opacity: 1 },
    {
      r: 39.4,
      dashes: '5.2 3.2',
      stroke: isSold ? '#2ee59d' : isLive ? '#ff2d4a' : '#9eb0c8',
      width: 1.35,
      opacity: isLive || isSold ? 0.95 : 0.55,
    },
    { r: 48.4, dashes: '1.8 5.8', stroke: isSold ? '#f5c542' : '#ff6a2a', width: 0.9, opacity: 0.85 },
  ];

  return (
    <svg
      className={`${s.ringSvg} ${isLive ? s.live : ''} ${isSold ? s.sold : ''}`}
      viewBox="0 0 100 100"
      aria-hidden
    >
      <defs>
        <linearGradient id={metalId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="40%" stopColor={isSold ? '#ffe08a' : '#c8d4e4'} />
          <stop offset="100%" stopColor={isSold ? '#d4a017' : '#6d7f96'} />
        </linearGradient>
        <radialGradient id={glowId} cx="50%" cy="45%" r="55%">
          <stop offset="68%" stopColor="rgba(0,0,0,0)" />
          <stop
            offset="100%"
            stopColor={isSold ? 'rgba(245,197,66,0.5)' : isLive ? 'rgba(255,45,74,0.48)' : 'rgba(120,170,255,0.28)'}
          />
        </radialGradient>
      </defs>
      <circle cx="50" cy="50" r="49" fill={`url(#${glowId})`} />
      <circle cx="50" cy="50" r="47.5" fill="none" stroke={`url(#${metalId})`} strokeWidth="2" opacity="0.95" />
      {segments.map((seg, i) => (
        <circle
          key={i}
          cx="50"
          cy="50"
          r={seg.r}
          fill="none"
          stroke={seg.stroke}
          strokeWidth={seg.width}
          strokeDasharray={seg.dashes}
          opacity={seg.opacity}
          transform={`rotate(${i * 14} 50 50)`}
        />
      ))}
      {[0, 90, 180, 270].map((deg) => (
        <line
          key={deg}
          x1="50"
          y1="2.6"
          x2="50"
          y2="8.2"
          stroke={isSold ? '#ffe08a' : isLive ? '#ff2d4a' : '#f4f7fb'}
          strokeWidth="1.6"
          opacity="0.95"
          transform={`rotate(${deg} 50 50)`}
        />
      ))}
    </svg>
  );
}

/**
 * Presentational lower-third player info ribbon (prototype).
 *
 * @param {string} playerName
 * @param {string|null} playerImage
 * @param {number|string} basePrice
 * @param {number|string} currentBid
 * @param {string} [currency='₹']
 * @param {'LIVE'|'SOLD'|'UNSOLD'|'IDLE'|string} [biddingStatus='LIVE']
 * @param {number|string} [soldPrice] — final price when SOLD (falls back to currentBid)
 * @param {string} [buyingTeamName] — winning team when SOLD
 * @param {string} [teamName] — alias for buyingTeamName
 * @param {string|number} [playerKey]
 * @param {boolean} [exiting]
 * @param {string} [className]
 */
export default function PlayerInfoRibbon({
  playerName = 'Waiting for player',
  playerImage = null,
  basePrice = 0,
  currentBid = 0,
  currency = DEFAULT_CURRENCY,
  biddingStatus = 'LIVE',
  soldPrice,
  buyingTeamName,
  teamName,
  playerKey,
  exiting = false,
  className = '',
}) {
  const uid = useId().replace(/:/g, '');
  const mode = normalizeStatus(biddingStatus);
  const isLive = mode === 'LIVE';
  const isSold = mode === 'SOLD';
  const isUnsold = mode === 'UNSOLD';
  const winner = buyingTeamName || teamName || '';
  const finalPrice = soldPrice != null ? soldPrice : currentBid;

  const [bidFlash, setBidFlash] = useState(false);
  const [bidPopKey, setBidPopKey] = useState(0);
  const prevBid = useRef(null);

  useEffect(() => {
    if (prevBid.current == null) {
      prevBid.current = currentBid;
      return undefined;
    }
    if (Number(prevBid.current) === Number(currentBid)) return undefined;
    prevBid.current = currentBid;
    const start = window.setTimeout(() => {
      setBidFlash(true);
      setBidPopKey((k) => k + 1);
    }, 0);
    const end = window.setTimeout(() => setBidFlash(false), 560);
    return () => {
      window.clearTimeout(start);
      window.clearTimeout(end);
    };
  }, [currentBid]);

  let rightKicker = 'Current bid';
  let rightAmount = formatMoney(currentBid, currency);
  let statusHint = 'Stand by';
  if (isLive) {
    statusHint = 'Live bidding';
  } else if (isSold) {
    rightKicker = 'Sold for';
    rightAmount = formatMoney(finalPrice, currency);
    statusHint = 'Sold';
  } else if (isUnsold) {
    rightKicker = 'Result';
    rightAmount = 'UNSOLD';
    statusHint = 'Unsold';
  }

  const rootClass = [
    s.root,
    isLive ? s.isLive : '',
    isSold ? s.isSold : '',
    exiting ? s.exit : s.enter,
    className,
  ].filter(Boolean).join(' ');

  const rightClass = [
    s.side,
    s.sideRight,
    isLive ? s.live : '',
    isSold ? s.sold : '',
    isUnsold ? s.unsold : '',
    bidFlash && isLive ? s.bidFlash : '',
  ].filter(Boolean).join(' ');

  return (
    <div
      className={rootClass}
      aria-live="polite"
      data-status={mode}
      data-player-key={playerKey ?? undefined}
    >
      <div className={s.stage}>
        <div className={s.ribbonBar} aria-hidden />

        <div className={`${s.side} ${s.sideLeft}`}>
          <span className={s.kicker}>Base price</span>
          <strong className={s.amount}>{formatMoney(basePrice, currency)}</strong>
        </div>

        <div className={s.center}>
          <div className={s.portraitStack}>
            <SegmentedRing mode={mode} uid={uid} />
            <div className={s.photoDisc}>
              {playerImage ? (
                <img src={playerImage} alt="" />
              ) : (
                <div className={s.photoFallback}>{(playerName || '?').trim().charAt(0) || '?'}</div>
              )}
              <div className={s.photoGloss} aria-hidden />
            </div>
          </div>
          <div className={s.namePlate}>
            <h2 className={s.playerName} title={playerName}>{playerName}</h2>
            <div
              className={`${s.statusHint} ${isLive ? s.live : ''} ${isSold ? s.sold : ''}`}
            >
              {statusHint}
            </div>
          </div>
        </div>

        <div className={rightClass}>
          {isSold && <span className={s.soldBadge}>Sold</span>}
          <span className={s.kicker}>{rightKicker}</span>
          <div className={s.bidAmountWrap}>
            <strong key={bidPopKey} className={`${s.bidAmount} ${bidPopKey > 0 && isLive ? s.bidPop : ''}`}>
              {rightAmount}
            </strong>
            {isSold && winner ? (
              <div className={s.teamName} title={winner}>{winner}</div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

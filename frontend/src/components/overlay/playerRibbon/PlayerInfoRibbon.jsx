import { useEffect, useRef, useState } from 'react';
import s from './PlayerInfoRibbon.module.css';

const DEFAULT_CURRENCY = '₹';

function formatMoney(value, currency = DEFAULT_CURRENCY) {
  const n = Number(value || 0);
  const formatted = n.toLocaleString('en-IN');
  return `${currency}${formatted}`;
}

function SegmentedRing({ active }) {
  /* Concentric segmented rings — navy / silver / subtle red accents */
  const segments = [
    { r: 46, dashes: '7 4.2', stroke: active ? '#c5ced9' : '#9aa6b8', width: 1.35, opacity: 0.95 },
    { r: 42.5, dashes: '3.2 2.8', stroke: '#0a1628', width: 2.1, opacity: 1 },
    { r: 39.2, dashes: '5.5 3.5', stroke: active ? '#c41e3a' : '#8a96a8', width: 1.1, opacity: active ? 0.85 : 0.55 },
    { r: 48.2, dashes: '2 6.5', stroke: '#e8eef6', width: 0.7, opacity: 0.7 },
  ];

  return (
    <svg className={`${s.ringSvg} ${active ? s.active : ''}`} viewBox="0 0 100 100" aria-hidden>
      <defs>
        <linearGradient id="pirRingMetal" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f2f5f9" />
          <stop offset="45%" stopColor="#a8b4c4" />
          <stop offset="100%" stopColor="#6d7a8c" />
        </linearGradient>
        <radialGradient id="pirRingGlow" cx="50%" cy="45%" r="55%">
          <stop offset="70%" stopColor="rgba(196,30,58,0)" />
          <stop offset="100%" stopColor={active ? 'rgba(196,30,58,0.35)' : 'rgba(197,206,217,0.18)'} />
        </radialGradient>
      </defs>
      <circle cx="50" cy="50" r="49" fill="url(#pirRingGlow)" />
      <circle
        cx="50"
        cy="50"
        r="47.4"
        fill="none"
        stroke="url(#pirRingMetal)"
        strokeWidth="1.6"
        opacity="0.9"
      />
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
          strokeLinecap="butt"
          opacity={seg.opacity}
          transform={`rotate(${i * 12} 50 50)`}
        />
      ))}
      {[0, 90, 180, 270].map((deg) => (
        <line
          key={deg}
          x1="50"
          y1="3.2"
          x2="50"
          y2="7.8"
          stroke={active && deg === 0 ? '#e8364f' : '#e8eef6'}
          strokeWidth="1.4"
          opacity="0.85"
          transform={`rotate(${deg} 50 50)`}
        />
      ))}
    </svg>
  );
}

/**
 * Presentational lower-third player info ribbon.
 * Props mirror the eventual live API shape — prototype uses dummy values.
 *
 * @param {string} playerName
 * @param {string|null} playerImage
 * @param {number|string} basePrice
 * @param {number|string} currentBid
 * @param {string} [currency='₹']
 * @param {'idle'|'bidding'|'sold'|'unsold'|string} [biddingStatus='idle']
 * @param {string|number} [playerKey] — change remounts enter animation
 * @param {boolean} [exiting] — controlled exit (optional)
 * @param {string} [className]
 */
export default function PlayerInfoRibbon({
  playerName = 'Waiting for player',
  playerImage = null,
  basePrice = 0,
  currentBid = 0,
  currency = DEFAULT_CURRENCY,
  biddingStatus = 'idle',
  playerKey,
  exiting = false,
  className = '',
}) {
  const isActive = biddingStatus === 'bidding' || biddingStatus === 'ACTIVE' || biddingStatus === 'active';
  const isSold = biddingStatus === 'sold' || biddingStatus === 'SOLD';
  const isUnsold = biddingStatus === 'unsold' || biddingStatus === 'UNSOLD';

  const [bidFlash, setBidFlash] = useState(false);
  const [bidPopKey, setBidPopKey] = useState(0);
  const prevBid = useRef(null);

  // Bid bump → brief highlight via timeout (external timer), skip first paint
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

  const bidLabel = isSold ? 'Sold for' : isUnsold ? 'Result' : 'Current bid';
  const bidDisplay = isUnsold ? 'UNSOLD' : formatMoney(currentBid, currency);
  const statusHint = isSold
    ? 'Sold'
    : isUnsold
      ? 'Unsold'
      : isActive
        ? 'Live bidding'
        : 'Stand by';

  const rootClass = [
    s.root,
    exiting ? s.exit : s.enter,
    className,
  ].filter(Boolean).join(' ');

  return (
    <div
      className={rootClass}
      aria-live="polite"
      data-status={biddingStatus}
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
            <SegmentedRing active={isActive} />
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
            <div className={`${s.statusHint} ${isActive ? s.live : ''}`}>{statusHint}</div>
          </div>
        </div>

        <div
          className={[
            s.side,
            s.sideRight,
            isActive || isSold ? s.active : '',
            bidFlash ? s.bidFlash : '',
          ].filter(Boolean).join(' ')}
        >
          <span className={s.kicker}>{bidLabel}</span>
          <div className={s.bidAmountWrap}>
            <strong key={bidPopKey} className={`${s.bidAmount} ${bidPopKey > 0 ? s.bidPop : ''}`}>
              {bidDisplay}
            </strong>
          </div>
        </div>
      </div>
    </div>
  );
}

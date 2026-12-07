import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { resolveUrl } from '../../utils/resolveUrl';
import {
  playCountdownAmbience,
  playCountdownPulse,
  playGoExplosion,
} from '../../utils/overlayAudio';
import styles from './TournamentCountdownOverlay.module.css';

const FLIP_MS = 4800;
const GO_MS = 1600;

export default function TournamentCountdownOverlay({
  tournamentName = 'Tournament',
  logoUrl,
  countdownSeconds = 5,
  backgroundStyle,
  onComplete,
}) {
  const [phase, setPhase] = useState('flip');
  const [count, setCount] = useState(null);
  const [goVisible, setGoVisible] = useState(false);
  const logoSrc = logoUrl ? resolveUrl(logoUrl) : null;
  const finishedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const finish = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    onCompleteRef.current?.();
  }, []);

  const numbers = useMemo(() => {
    const n = Math.max(5, Math.min(15, countdownSeconds));
    return Array.from({ length: n }, (_, i) => n - i);
  }, [countdownSeconds]);

  const countIndex = count == null ? -1 : numbers.indexOf(count);
  const logoScaleClass = countIndex >= 0
    ? styles[`logoSize${Math.min(countIndex + 1, 5)}`]
    : phase === 'flip' ? styles.logoSizeFlip : '';

  useEffect(() => {
    finishedRef.current = false;
    playCountdownAmbience();
    const tWelcome = setTimeout(() => setPhase('flip'), 300);
    const tCount = setTimeout(() => {
      setPhase('count');
      setCount(numbers[0]);
      playCountdownPulse();
    }, FLIP_MS);
    return () => {
      clearTimeout(tWelcome);
      clearTimeout(tCount);
    };
  }, [numbers]);

  useEffect(() => {
    const maxMs = FLIP_MS + numbers.length * 1000 + GO_MS + 2000;
    const failSafe = setTimeout(finish, maxMs);
    return () => clearTimeout(failSafe);
  }, [numbers.length, finish]);

  useEffect(() => {
    if (phase !== 'count' || count == null) return undefined;
    if (count <= 0) {
      setGoVisible(true);
      playGoExplosion();
      const done = setTimeout(finish, GO_MS);
      return () => clearTimeout(done);
    }
    const idx = numbers.indexOf(count);
    const timer = setTimeout(() => {
      const next = numbers[idx + 1];
      if (next == null) {
        setCount(0);
        return;
      }
      setCount(next);
      playCountdownPulse();
    }, 1000);
    return () => clearTimeout(timer);
  }, [count, numbers, finish, phase]);

  return (
    <div className={`${styles.overlay} ${styles[phase]} ${goVisible ? styles.goPhase : ''}`} aria-hidden="true">
      <div className={styles.backdrop} style={backgroundStyle} />
      <div className={styles.backdropShade} />
      <div className={styles.particles} />
      <div className={styles.zoom} />

      <div className={styles.contentStack}>
        <header className={styles.welcomeBlock}>
          <div className={styles.welcomeKicker}>WELCOME TO</div>
          <div className={styles.tournamentName}>{tournamentName}</div>
        </header>

        {logoSrc && !goVisible && (
          <div className={styles.coinScene}>
            <div className={`${styles.coin} ${phase === 'flip' ? styles.coinFlipping : logoScaleClass}`}>
              <div className={styles.coinFace}>
                <img src={logoSrc} alt="" />
              </div>
              <div className={`${styles.coinFace} ${styles.coinBack}`}>
                <img src={logoSrc} alt="" />
              </div>
            </div>
            <div className={styles.logoGlow} />
          </div>
        )}

        {phase === 'count' && count > 0 && !goVisible && (
          <>
            <div className={styles.beginText}>LET THE AUCTION BEGIN</div>
            <div key={count} className={styles.countBlock}>
              <div className={styles.countGlow} />
              <div className={styles.countNumber}>{count}</div>
              <div className={styles.countBurst} />
            </div>
          </>
        )}

        {goVisible && (
          <div className={styles.goBlock}>
            <div className={styles.goText}>GO!!</div>
            <button type="button" className={styles.continueBtn} onClick={finish}>
              Start auction
            </button>
            <div className={styles.goParticles}>
              {Array.from({ length: 24 }, (_, i) => (
                <span
                  key={i}
                  style={{
                    left: `${10 + (i * 7) % 80}%`,
                    top: `${15 + (i * 11) % 70}%`,
                    background: i % 3 === 0 ? '#ffd76a' : i % 3 === 1 ? '#3b82f6' : '#fff',
                    animationDelay: `${(i % 5) * 0.05}s`,
                  }}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
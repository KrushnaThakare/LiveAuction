import { useEffect, useRef, useState } from 'react';
import { formatCurrency } from '../../utils/formatters';

/**
 * Cinematic gavel overlay — uses the real gavel PNG image.
 *
 * Animation timeline:
 *   0ms    — Overlay fades in, gavel already raised (pre-cocked position)
 *   100ms  — Gavel strikes down fast (gavelStrike)
 *   650ms  — Impact flash + ripple rings burst from contact point
 *   800ms  — Verdict text slams in (verdictSlam)
 *   1100ms — Player name + details slide up
 *   duration-600ms — Overlay starts fading out
 *
 * Props:
 *   verdict   'SOLD' | 'UNSOLD'
 *   name      player name
 *   team      winning team name (SOLD only)
 *   teamLogo  absolute URL of team logo (SOLD only)
 *   amount    final bid amount (SOLD only)
 *   squadPick squad position label e.g. "10th Player" (SOLD only)
 *   duration  total display time in ms (default 5500)
 *   large     LED / audience display scale (fills more of the screen)
 *   onRevealResult optional callback when fade begins (reveal sold stamp underneath)
 *   onComplete optional callback when overlay finishes
 */
const DEFAULT_GAVEL_THEME = {
  soldAccent: '#10b981',
  unsoldAccent: '#ef4444',
  soldBg: 'radial-gradient(ellipse at center, rgba(0,30,15,0.97) 0%, rgba(0,8,4,0.98) 100%)',
  unsoldBg: 'radial-gradient(ellipse at center, rgba(30,0,0,0.97) 0%, rgba(8,0,0,0.98) 100%)',
  confetti: ['#fbbf24', '#10b981', '#ffffff'],
  trophyGold: '#fbbf24',
};

function hexToRgb(hex) {
  const h = String(hex || '').replace('#', '');
  if (h.length !== 6) return '16,185,129';
  const n = parseInt(h, 16);
  return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
}

function overlaySizes(large, isSold, showDetails, showVerdict) {
  if (!large) {
    return {
      gavel: 'min(260px,50vw)',
      gavelMarginBottom: '-8px',
      flash: 60,
      ripple: 50,
      rippleBorder: '2.5px solid',
      verdict: 'clamp(3.5rem, 13vw, 8rem)',
      name: 'clamp(1.4rem, 5vw, 3rem)',
      detailsGap: 18,
      detailsMarginTop: 20,
      logo: 'clamp(148px, 30vw, 240px)',
      logoLetter: 'clamp(3rem, 10vw, 5rem)',
      trophy: 'clamp(42px, 8vw, 56px)',
      trophyFont: 'clamp(1.2rem, 3vw, 1.6rem)',
      team: 'clamp(1.5rem, 5.5vw, 2.8rem)',
      squad: 'clamp(1rem, 3.2vw, 1.6rem)',
      amount: 'clamp(1.8rem, 6vw, 3.2rem)',
      unsoldSub: 'clamp(0.85rem, 2vw, 1rem)',
      pad: '0 20px',
      confettiLg: 10,
      confettiSm: 7,
      soldRow: false,
      raiseAnim: 'gavelRaise 0.12s ease-out forwards',
      strikeAnim: 'gavelStrike 0.45s cubic-bezier(0.55,0,1,0.45) forwards',
    };
  }

  const gavel = !isSold
    ? (showDetails ? 'min(48vh, 50vw)' : 'min(68vh, 64vw)')
    : showDetails
      ? 'min(30vh, 32vw)'
      : showVerdict
        ? 'min(36vh, 38vw)'
        : 'min(68vh, 64vw)';

  return {
    gavel,
    gavelMarginBottom: '0.2vh',
    flash: 'min(12vh, 11vw)',
    ripple: 'min(10vh, 9vw)',
    rippleBorder: '0.5vh solid',
    verdict: isSold ? 'clamp(5.4rem, 18vw, 20vh)' : 'clamp(5.8rem, 20vw, 22vh)',
    name: isSold ? 'clamp(2.4rem, 7vw, 7vh)' : 'clamp(2.8rem, 8vw, 8.6vh)',
    detailsGap: '1.2vh',
    detailsMarginTop: '1.4vh',
    logo: 'min(26vh, 24vw)',
    logoLetter: 'clamp(4.4rem, 11vw, 13vh)',
    trophy: 'min(7.6vh, 7vw)',
    trophyFont: 'clamp(1.8rem, 3.6vw, 3.8vh)',
    team: 'clamp(2.4rem, 6.2vw, 6vh)',
    squad: 'clamp(1.5rem, 3.8vw, 3.6vh)',
    amount: 'clamp(2.8rem, 7.6vw, 7.8vh)',
    unsoldSub: 'clamp(1.6rem, 4.2vw, 4.6vh)',
    pad: '1.4vh 3vw',
    confettiLg: '1.8vh',
    confettiSm: '1.25vh',
    soldRow: true,
    raiseAnim: 'gavelRaiseLg 0.12s ease-out forwards',
    strikeAnim: 'gavelStrikeLg 0.45s cubic-bezier(0.55,0,1,0.45) forwards',
  };
}

export default function GavelOverlay({
  verdict,
  name,
  team,
  teamLogo,
  amount,
  squadPick,
  duration = 5500,
  gavelTheme,
  large = false,
  onRevealResult,
  onComplete,
}) {
  const isSold = verdict === 'SOLD';
  const theme = { ...DEFAULT_GAVEL_THEME, ...gavelTheme };

  const accent = isSold ? theme.soldAccent : theme.unsoldAccent;
  const accentRgb = hexToRgb(accent);
  const bg = isSold ? theme.soldBg : theme.unsoldBg;
  const trophyGold = theme.trophyGold || '#fbbf24';
  const confettiColors = Array.isArray(theme.confetti) && theme.confetti.length
    ? theme.confetti
    : DEFAULT_GAVEL_THEME.confetti;

  // Phase states
  const [phase, setPhase]         = useState('raise');   // raise → strike → verdict → details → exit
  const [showRipple, setRipple]   = useState(false);
  const [showVerdict, setVerdict] = useState(false);
  const [showDetails, setDetails] = useState(false);
  const [exiting, setExiting]     = useState(false);
  const onCompleteRef = useRef(onComplete);
  const onRevealResultRef = useRef(onRevealResult);
  onCompleteRef.current = onComplete;
  onRevealResultRef.current = onRevealResult;

  const size = overlaySizes(large, isSold, showDetails, showVerdict);

  useEffect(() => {
    // 100ms: gavel swings down
    const t1 = setTimeout(() => setPhase('strike'), 100);
    // 650ms: impact effects
    const t2 = setTimeout(() => { setRipple(true);   setPhase('impact'); },  650);
    // 800ms: verdict text
    const t3 = setTimeout(() => setVerdict(true), 850);
    // 1200ms: player name + details
    const t4 = setTimeout(() => setDetails(true), 1200);
    // Hold full celebration, then brief fade at the end
    const fadeMs = Math.max(900, duration - 500);
    const t5 = setTimeout(() => {
      setExiting(true);
    }, fadeMs);
    const finish = () => onCompleteRef.current?.();
    const t6 = setTimeout(finish, duration);
    const failSafe = setTimeout(finish, duration + 500);

    return () => [t1, t2, t3, t4, t5, t6, failSafe].forEach(clearTimeout);
  }, [duration]);

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 60,
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        background: bg,
        backdropFilter: 'blur(14px)',
        opacity: exiting ? 0 : 1,
        transition: exiting ? 'opacity 0.6s ease-out' : 'opacity 0.25s ease-in',
        animation: 'overlayFadeIn 0.25s ease-in forwards',
        overflow: 'hidden',
        padding: large ? '2.5vh 3vw' : 0,
        boxSizing: 'border-box',
      }}
    >
      {/* Ambient glow blob */}
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        background: `radial-gradient(ellipse 70% 50% at 50% 58%, rgba(${accentRgb},0.16) 0%, transparent 72%)`,
        transition: 'opacity 0.4s',
        opacity: showRipple ? 1 : 0,
      }} />

      {/* ── GAVEL IMAGE ──────────────────────────────────────── */}
      <div style={{
        position: 'relative',
        width: size.gavel,
        height: size.gavel,
        marginBottom: size.gavelMarginBottom,
        zIndex: 2,
        transition: large ? 'width 0.35s ease, height 0.35s ease' : undefined,
        flexShrink: 0,
      }}>
        <img
          src="/gavel.png"
          alt="Gavel"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            transformOrigin: '75% 80%',   // pivot near the base contact point
            animation: phase === 'raise'
              ? size.raiseAnim
              : phase === 'strike' || phase === 'impact'
              ? size.strikeAnim
              : 'none',
            filter: `drop-shadow(0 8px 24px rgba(${accentRgb},${showRipple ? 0.5 : 0.1}))`,
            transition: 'filter 0.3s ease',
          }}
        />

        {/* Impact burst — appears at the base contact point */}
        {showRipple && (
          <>
            {/* Starburst flash */}
            <div style={{
              position: 'absolute',
              bottom: '12%', left: '50%',
              transform: 'translateX(-50%)',
              width: size.flash, height: size.flash,
              borderRadius: '50%',
              background: `radial-gradient(circle, rgba(${accentRgb},1) 0%, rgba(${accentRgb},0) 70%)`,
              animation: 'impactFlash 0.55s ease-out forwards',
              zIndex: 3,
            }} />
            {/* Ripple rings */}
            {[0, 0.12, 0.24].map((delay, i) => (
              <div key={i} style={{
                position: 'absolute',
                bottom: '14%', left: '50%',
                transform: 'translateX(-50%)',
                width: size.ripple, height: size.ripple,
                borderRadius: '50%',
                border: `${size.rippleBorder} rgba(${accentRgb},0.8)`,
                animation: `impactRipple 0.7s ease-out ${delay}s forwards`,
                opacity: 0,
                zIndex: 3,
              }} />
            ))}
          </>
        )}
      </div>

      {/* ── VERDICT TEXT ────────────────────────────────────────── */}
      <div style={{
        position: 'relative',
        zIndex: 4,
        textAlign: 'center',
        padding: size.pad,
        width: large ? 'min(96vw, 100%)' : undefined,
        maxWidth: '100%',
      }}>

        {showVerdict && (
          <div
            className="animate-verdict-slam"
            style={{
              fontFamily: "'Inter', sans-serif",
              fontWeight: 900,
              fontSize: size.verdict,
              letterSpacing: large ? '0.06em' : '0.05em',
              textTransform: 'uppercase',
              color: accent,
              textShadow: `0 0 40px rgba(${accentRgb},0.8), 0 0 80px rgba(${accentRgb},0.4), 0 4px 0 rgba(0,0,0,0.5)`,
              lineHeight: 1,
            }}
          >
            {isSold ? 'SOLD!' : 'UNSOLD'}
          </div>
        )}

        {/* Player name */}
        {showDetails && (
          <div
            className="animate-detail-up"
            style={{
              fontWeight: 900,
              fontSize: size.name,
              color: 'white',
              marginTop: '0.3em',
              textShadow: '0 2px 12px rgba(0,0,0,0.6)',
              animationDelay: '0s',
              animationFillMode: 'both',
              lineHeight: 1.1,
              overflowWrap: 'anywhere',
            }}
          >
            {name}
          </div>
        )}

        {/* SOLD details — grand team reveal */}
        {showDetails && isSold && (
          <div
            className="animate-detail-up"
            style={{
              display: 'flex',
              flexDirection: size.soldRow ? 'row' : 'column',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'center',
              gap: size.soldRow ? '3.2vw' : size.detailsGap,
              marginTop: size.detailsMarginTop,
              animationDelay: '0.12s',
              animationFillMode: 'both',
            }}
          >
            {/* Confetti burst */}
            <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden', zIndex: 0 }}>
              {[
                { left: '18%', top: '22%', dx: '-80px', dy: '120px', delay: 0 },
                { left: '82%', top: '24%', dx: '90px',  dy: '140px', delay: 0.05 },
                { left: '12%', top: '48%', dx: '-60px', dy: '100px', delay: 0.1 },
                { left: '88%', top: '50%', dx: '70px',  dy: '110px', delay: 0.08 },
                { left: '28%', top: '18%', dx: '-40px', dy: '160px', delay: 0.15 },
                { left: '72%', top: '20%', dx: '50px',  dy: '150px', delay: 0.12 },
                { left: '50%', top: '14%', dx: '0px',   dy: '180px', delay: 0.06 },
                { left: '38%', top: '62%', dx: '-100px',dy: '80px',  delay: 0.18 },
                { left: '62%', top: '60%', dx: '100px', dy: '90px',  delay: 0.14 },
                { left: '8%',  top: '35%', dx: '-110px',dy: '130px', delay: 0.2 },
                { left: '92%', top: '38%', dx: '110px', dy: '125px', delay: 0.16 },
                { left: '50%', top: '70%', dx: '20px',  dy: '60px',  delay: 0.22 },
              ].map((p, i) => (
                <span
                  key={i}
                  style={{
                    position: 'absolute',
                    left: p.left,
                    top: p.top,
                    width: i % 3 === 0 ? size.confettiLg : size.confettiSm,
                    height: i % 3 === 0 ? size.confettiLg : size.confettiSm,
                    borderRadius: i % 2 === 0 ? '50%' : 2,
                    background: confettiColors[i % confettiColors.length],
                    boxShadow: `0 0 10px ${confettiColors[i % confettiColors.length]}`,
                    ['--dx']: p.dx,
                    ['--dy']: p.dy,
                    animation: `confettiBurst 1.4s ease-out ${p.delay + 0.9}s forwards`,
                    opacity: 0,
                  }}
                />
              ))}
            </div>

            {/* Team logo hero */}
            <div style={{ position: 'relative', zIndex: 2, marginTop: size.soldRow ? 0 : 8 }}>
              {/* Pulsing glow halo */}
              <div style={{
                position: 'absolute',
                inset: '-18%',
                borderRadius: '50%',
                background: `radial-gradient(circle, rgba(${accentRgb},0.45) 0%, rgba(${accentRgb},0) 70%)`,
                animation: 'logoGlowPulse 2.4s ease-in-out infinite',
                pointerEvents: 'none',
              }} />

              {/* Rotating ring */}
              <div
                className="animate-team-logo"
                style={{
                  position: 'relative',
                  width: size.logo,
                  height: size.logo,
                  borderRadius: '50%',
                  padding: large ? '0.7vh' : 5,
                  background: `conic-gradient(from 0deg, ${accent}, ${trophyGold}, #fff, ${accent})`,
                  boxShadow: `0 0 50px rgba(${accentRgb},0.55), 0 0 100px rgba(${accentRgb},0.25)`,
                }}
              >
                <div style={{
                  position: 'absolute',
                  inset: -4,
                  borderRadius: '50%',
                  background: `conic-gradient(from 0deg, transparent, rgba(${accentRgb},0.35), transparent, rgba(251,191,36,0.35), transparent)`,
                  animation: 'logoRingSpin 4s linear infinite',
                  pointerEvents: 'none',
                }} />

                <div style={{
                  position: 'relative',
                  width: '100%',
                  height: '100%',
                  borderRadius: '50%',
                  overflow: 'hidden',
                  background: 'rgba(0,0,0,0.35)',
                  border: large ? '0.45vh solid rgba(255,255,255,0.22)' : '4px solid rgba(255,255,255,0.22)',
                  boxShadow: 'inset 0 0 30px rgba(0,0,0,0.45)',
                }}>
                  {teamLogo ? (
                    <img
                      src={teamLogo}
                      alt={team}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  ) : (
                    <div style={{
                      width: '100%', height: '100%',
                      display: 'grid', placeItems: 'center',
                      fontSize: size.logoLetter,
                      fontWeight: 900, color: trophyGold,
                    }}>
                      {(team || '?')[0]}
                    </div>
                  )}

                  {/* Shine sweep */}
                  <div style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'linear-gradient(105deg, transparent 35%, rgba(255,255,255,0.55) 50%, transparent 65%)',
                    animation: 'logoShineSweep 1.8s ease-in-out 1.1s forwards',
                    pointerEvents: 'none',
                  }} />
                </div>
              </div>

              {/* Trophy badge */}
              <div style={{
                position: 'absolute',
                bottom: large ? '-0.6vh' : -6,
                right: large ? '-0.6vh' : -6,
                width: size.trophy,
                height: size.trophy,
                borderRadius: '50%',
                background: `linear-gradient(135deg, ${trophyGold}, #f59e0b)`,
                border: large ? '0.35vh solid rgba(255,255,255,0.85)' : '3px solid rgba(255,255,255,0.85)',
                display: 'grid',
                placeItems: 'center',
                fontSize: size.trophyFont,
                boxShadow: '0 4px 20px rgba(251,191,36,0.6)',
                animation: 'teamLogoReveal 0.7s cubic-bezier(0.175, 0.885, 0.32, 1.275) 0.5s both',
              }}>
                🏆
              </div>
            </div>

            <div style={{
              position: 'relative',
              zIndex: 2,
              display: 'flex',
              flexDirection: 'column',
              alignItems: size.soldRow ? 'flex-start' : 'center',
              gap: size.soldRow ? '1vh' : size.detailsGap,
              textAlign: size.soldRow ? 'left' : 'center',
              minWidth: 0,
            }}>
              <p
                className="animate-team-name"
                style={{
                  fontWeight: 900,
                  fontSize: size.team,
                  color: trophyGold,
                  letterSpacing: '0.02em',
                  textTransform: 'uppercase',
                  margin: 0,
                  lineHeight: 1.1,
                  overflowWrap: 'anywhere',
                }}
              >
                {team}
              </p>

              {squadPick && (
                <p
                  className="animate-detail-up"
                  style={{
                    fontWeight: 900,
                    fontSize: size.squad,
                    color: '#ffffff',
                    letterSpacing: '0.14em',
                    textTransform: 'uppercase',
                    margin: size.soldRow ? 0 : '4px 0 0',
                    textShadow: `0 0 20px rgba(${accentRgb},0.45)`,
                    animationDelay: '0.22s',
                    animationFillMode: 'both',
                  }}
                >
                  {squadPick} in Squad
                </p>
              )}

              <p
                className="animate-amount-pop"
                style={{
                  fontWeight: 900,
                  fontSize: size.amount,
                  color: accent,
                  textShadow: `0 0 30px rgba(${accentRgb},0.7), 0 0 60px rgba(${accentRgb},0.3)`,
                  margin: 0,
                  animationDelay: '0.35s',
                  animationFillMode: 'both',
                  lineHeight: 1,
                }}
              >
                {formatCurrency(amount)}
              </p>
            </div>
          </div>
        )}

        {/* UNSOLD subtitle */}
        {showDetails && !isSold && (
          <div
            className="animate-detail-up"
            style={{
              color: large ? 'rgba(255,255,255,0.72)' : 'rgba(255,255,255,0.45)',
              fontWeight: large ? 700 : 500,
              fontSize: size.unsoldSub,
              marginTop: '0.6em',
              animationDelay: '0.1s',
              animationFillMode: 'both',
              letterSpacing: large ? '0.08em' : undefined,
              textTransform: large ? 'uppercase' : undefined,
            }}
          >
            Will go to re-auction
          </div>
        )}
      </div>
    </div>
  );
}

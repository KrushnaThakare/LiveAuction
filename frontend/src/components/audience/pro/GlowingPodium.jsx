import s from './pro.module.css';

const TIERS = [
  { rx: 472, ry: 66, y: 142, depth: 34 },
  { rx: 398, ry: 54, y: 114, depth: 26 },
  { rx: 322, ry: 43, y: 92, depth: 20, glow: true },
];

function sidePath({ rx, ry, y, depth }) {
  return `M${500 - rx} ${y} v${depth} a${rx} ${ry} 0 0 0 ${rx * 2} 0 v${-depth} a${rx} ${ry} 0 0 1 ${-rx * 2} 0z`;
}

/** Three-tier metallic podium: travelling gold/violet light arcs, bright rims, surface sweep and under-glow. */
export default function GlowingPodium() {
  return (
    <div className={s.podiumWrap} aria-hidden>
      <div className={s.podiumPool} />
      <svg className={s.podiumSvg} viewBox="0 0 1000 220" aria-hidden>
        <defs>
          <linearGradient id="proPodiumSide" x1="0" x2="1">
            <stop offset="0" stopColor="#05060c" />
            <stop offset="0.2" stopColor="#232747" />
            <stop offset="0.37" stopColor="#6a6584" />
            <stop offset="0.47" stopColor="#1c1f33" />
            <stop offset="0.63" stopColor="#121525" />
            <stop offset="0.78" stopColor="#4b5177" />
            <stop offset="0.9" stopColor="#171a2c" />
            <stop offset="1" stopColor="#05060c" />
          </linearGradient>
          <radialGradient id="proPodiumTop" cx="0.5" cy="0.32" r="0.68">
            <stop offset="0" stopColor="#4b3f73" />
            <stop offset="0.45" stopColor="#22223e" />
            <stop offset="1" stopColor="#0b0d19" />
          </radialGradient>
          <linearGradient id="proPodiumRim" x1="0" x2="1">
            <stop offset="0" stopColor="#7a5519" />
            <stop offset="0.28" stopColor="#ffe9b0" />
            <stop offset="0.5" stopColor="#d29c33" />
            <stop offset="0.72" stopColor="#ffdf95" />
            <stop offset="1" stopColor="#7a5519" />
          </linearGradient>
          <linearGradient id="proPodiumGlow" x1="0" x2="1">
            <stop offset="0" stopColor="#9d6bff" />
            <stop offset="0.5" stopColor="#ffd98a" />
            <stop offset="1" stopColor="#6d9dff" />
          </linearGradient>
        </defs>

        {TIERS.map((tier) => (
          <g key={tier.rx}>
            <path d={sidePath(tier)} fill="url(#proPodiumSide)" />
            <path
              d={`M${500 - tier.rx} ${tier.y + tier.depth} a${tier.rx} ${tier.ry} 0 0 0 ${tier.rx * 2} 0`}
              fill="none"
              stroke="url(#proPodiumGlow)"
              strokeWidth="2.4"
              opacity="0.55"
            />
            <ellipse cx="500" cy={tier.y} rx={tier.rx} ry={tier.ry} fill="url(#proPodiumTop)" stroke="url(#proPodiumRim)" strokeWidth={tier.glow ? 2.6 : 1.5} />
          </g>
        ))}

        <ellipse className={s.podiumGlowRing} cx="500" cy="92" rx="322" ry="43" />
        <ellipse className={`${s.podiumArc} ${s.podiumArcGold}`} cx="500" cy="92" rx="322" ry="43" pathLength="100" />
        <ellipse className={`${s.podiumArc} ${s.podiumArcViolet}`} cx="500" cy="92" rx="322" ry="43" pathLength="100" />
        <ellipse className={`${s.podiumArc} ${s.podiumArcBlue}`} cx="500" cy="114" rx="398" ry="54" pathLength="100" />
      </svg>
      <div className={s.podiumSweepMask}><div className={s.podiumSweep} /></div>
    </div>
  );
}

import s from './cinematic.module.css';

const TIERS = [
  { rx: 470, ry: 74, y: 128, depth: 34, light: 'alt' },
  { rx: 400, ry: 62, y: 98, depth: 26, light: 'main' },
  { rx: 330, ry: 50, y: 74, depth: 20 },
];

function sidePath({ rx, ry, y, depth }) {
  return `M${500 - rx} ${y} v${depth} a${rx} ${ry} 0 0 0 ${rx * 2} 0 v${-depth} a${rx} ${ry} 0 0 1 ${-rx * 2} 0z`;
}

export default function StagePodium() {
  return (
    <svg className={s.podium} viewBox="0 0 1000 250" aria-hidden>
      <defs>
        <linearGradient id="cePodiumSide" x1="0" x2="1">
          <stop offset="0" stopColor="#05060c" />
          <stop offset="0.2" stopColor="#1b1f33" />
          <stop offset="0.36" stopColor="#5a5f7c" />
          <stop offset="0.46" stopColor="#191c2e" />
          <stop offset="0.62" stopColor="#10131f" />
          <stop offset="0.76" stopColor="#434a6b" />
          <stop offset="0.88" stopColor="#141726" />
          <stop offset="1" stopColor="#05060c" />
        </linearGradient>
        <radialGradient id="cePodiumTop" cx="0.5" cy="0.35" r="0.65">
          <stop offset="0" stopColor="#3b3659" />
          <stop offset="0.45" stopColor="#1a1b2f" />
          <stop offset="1" stopColor="#0a0c16" />
        </radialGradient>
        <linearGradient id="cePodiumRim" x1="0" x2="1">
          <stop offset="0" stopColor="#6d4a14" />
          <stop offset="0.3" stopColor="#ffe6a8" />
          <stop offset="0.5" stopColor="#c98f2c" />
          <stop offset="0.74" stopColor="#ffdf95" />
          <stop offset="1" stopColor="#6d4a14" />
        </linearGradient>
        <radialGradient id="cePodiumPool">
          <stop offset="0" stopColor="#7d49c9" stopOpacity="0.5" />
          <stop offset="1" stopColor="#7d49c9" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx="500" cy="172" rx="500" ry="76" fill="url(#cePodiumPool)" />
      {TIERS.map((tier, index) => (
        <g key={tier.rx}>
          <path d={sidePath(tier)} fill="url(#cePodiumSide)" />
          <path
            d={`M${500 - tier.rx} ${tier.y + tier.depth} a${tier.rx} ${tier.ry} 0 0 0 ${tier.rx * 2} 0`}
            fill="none"
            stroke="#9d6bff"
            strokeOpacity={0.5 + index * 0.12}
            strokeWidth="2"
          />
          <ellipse
            cx="500"
            cy={tier.y}
            rx={tier.rx}
            ry={tier.ry}
            fill="url(#cePodiumTop)"
            stroke="url(#cePodiumRim)"
            strokeWidth={index === 2 ? 3 : 1.6}
          />
          {tier.light ? (
            <ellipse
              className={`${s.podiumLight} ${tier.light === 'alt' ? s.podiumLightAlt : ''}`}
              cx="500"
              cy={tier.y}
              rx={tier.rx - 34}
              ry={tier.ry - 6}
              pathLength="100"
            />
          ) : null}
        </g>
      ))}
      <ellipse cx="500" cy="74" rx="250" ry="37" fill="none" stroke="#8f7ad0" strokeOpacity="0.35" strokeWidth="1.2" />
    </svg>
  );
}

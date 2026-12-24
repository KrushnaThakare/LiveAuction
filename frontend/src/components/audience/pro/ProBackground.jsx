import s from './pro.module.css';

// Deterministic motes: [left %, size cqw, delay s, duration s, hue]
const MOTES = [
  [22, 0.22, 0, 11, 'gold'], [31, 0.16, 2.3, 13, 'white'], [38, 0.26, 4.1, 10, 'purple'],
  [46, 0.15, 1.2, 12, 'white'], [54, 0.2, 5.4, 11, 'gold'], [61, 0.16, 3.2, 14, 'purple'],
  [68, 0.24, 0.7, 12, 'white'], [74, 0.15, 4.8, 10, 'gold'], [81, 0.2, 2.8, 13, 'purple'],
  [42, 0.13, 6.1, 11, 'gold'], [58, 0.14, 1.9, 12, 'white'], [27, 0.17, 5.9, 14, 'purple'],
];

/** Stadium plate with slow camera drift, floodlight shafts, floor sheen and dust motes. */
export default function ProBackground({ imageUrl }) {
  return (
    <div className={s.backdrop} aria-hidden>
      <div className={s.platePan}>
        <div className={s.plate} style={{ backgroundImage: `url("${imageUrl}")` }} />
      </div>
      <div className={`${s.shaft} ${s.shaftLeft}`} />
      <div className={`${s.shaft} ${s.shaftRight}`} />
      <div className={s.haze} />
      <div className={s.motes}>
        {MOTES.map(([left, size, delay, duration, hue], i) => (
          <i
            key={i}
            className={s[`mote_${hue}`]}
            style={{ left: `${left}%`, width: `${size}cqw`, height: `${size}cqw`, animationDelay: `${delay}s`, animationDuration: `${duration}s` }}
          />
        ))}
      </div>
      <div className={s.floorSheen} />
      <div className={s.dimmer} />
      <div className={s.vignette} />
    </div>
  );
}

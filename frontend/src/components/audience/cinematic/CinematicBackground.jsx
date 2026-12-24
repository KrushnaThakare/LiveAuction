import s from './cinematic.module.css';

/** Stadium plate plus light layers. State changes only cross-fade opacity, so nothing repaints per bid. */
export default function CinematicBackground({ imageUrl }) {
  return (
    <div className={s.backdrop} aria-hidden>
      <div className={s.plate} style={{ backgroundImage: `url("${imageUrl}")` }} />
      <div className={`${s.beam} ${s.beamLeft}`} />
      <div className={`${s.beam} ${s.beamRight}`} />
      <div className={s.haze} />
      <div className={s.dimmer} />
      <div className={s.vignette} />
    </div>
  );
}

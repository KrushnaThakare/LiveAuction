import { Trophy } from 'lucide-react';
import { fitText } from './fitText';
import s from './cinematic.module.css';

export default function WaitingScreen({ title, logoSrc }) {
  return (
    <section className={s.waiting}>
      {logoSrc
        ? <img className={s.waitingLogo} src={logoSrc} alt="" />
        : <span className={s.waitingSeal}><Trophy aria-hidden /></span>}
      <h1 className={s.waitingTitle} style={{ fontSize: fitText(title.length, 74, 5.4, 0.68) }}>{title}</h1>
      <p className={s.waitingNote}>Next player coming up</p>
    </section>
  );
}

import { playerIdLabel } from '../../../utils/playerSearch';
import { cinematicPlayerFields } from '../../../utils/cinematicPlayerFields';
import { fitText } from './fitText';
import s from './cinematic.module.css';

export default function PlayerInformationPanel({ player, namePlate, config, money }) {
  const { lead, tail } = namePlate;
  const mainName = tail || lead;
  const longestWord = Math.max(...mainName.split(/\s+/).map((word) => word.length));

  return (
    <aside className={`${s.panel} ${s.infoPanel}`}>
      <p className={s.kicker}>{playerIdLabel(player)}</p>
      <h1 className={s.playerName}>
        {tail ? <span className={s.playerNameLead}>{lead}</span> : null}
        <span className={s.playerNameMain} style={{ fontSize: fitText(longestWord, 20.5, 3.7, 0.76) }}>
          {mainName}
        </span>
      </h1>
      <dl className={s.fields}>
        {cinematicPlayerFields(player, config, money).map((field) => (
          <div key={field.label} className={field.highlight ? s.fieldHighlight : undefined}>
            <dt>{field.label}</dt>
            <dd title={field.value}>{field.value}</dd>
          </div>
        ))}
      </dl>
    </aside>
  );
}

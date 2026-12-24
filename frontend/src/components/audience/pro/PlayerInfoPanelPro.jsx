import { playerIdLabel } from '../../../utils/playerSearch';
import { cinematicPlayerFields } from '../../../utils/cinematicPlayerFields';
import { fitTextPro } from './fitTextPro';
import s from './pro.module.css';

export default function PlayerInfoPanelPro({ player, namePlate, config, money }) {
  const { lead, tail } = namePlate;
  const mainName = tail || lead;
  const longestWord = Math.max(...mainName.split(/\s+/).map((word) => word.length));

  const fields = cinematicPlayerFields(player, config, money);
  let density = '';
  if (fields.length <= 2) density = s.fieldsFew;
  else if (fields.length > 4) density = s.fieldsMany;

  return (
    <aside className={`${s.panel} ${s.infoPanel}`}>
      <div className={s.panelHead}>
        <p className={s.kicker}>{playerIdLabel(player)}</p>
        <h1 className={s.playerName}>
          {tail ? <span className={s.playerNameLead}>{lead}</span> : null}
          <span className={s.playerNameMain} style={{ fontSize: fitTextPro(longestWord, 22, 3.9, 0.76) }}>
            {mainName}
          </span>
        </h1>
      </div>
      <div className={s.panelDivider} aria-hidden />
      <dl className={`${s.fields} ${density}`}>
        {fields.map((field) => (
          <div key={field.label} className={field.highlight ? s.fieldHighlight : undefined}>
            <dt>{field.label}</dt>
            <dd title={field.value}>{field.value}</dd>
          </div>
        ))}
      </dl>
    </aside>
  );
}

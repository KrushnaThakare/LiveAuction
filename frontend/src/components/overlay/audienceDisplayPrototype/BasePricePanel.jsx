import styles from './AudienceDisplayPrototype.module.css';

export default function BasePricePanel({ amount, formatAmount }) {
  return (
    <div className={styles.glassPanel}>
      <span className={styles.panelLabel}>Base price</span>
      <strong className={styles.panelValueMuted}>{formatAmount(amount)}</strong>
    </div>
  );
}
import BidAmountDisplay from '../BidAmountDisplay';
import styles from './AudienceDisplayPrototype.module.css';

export default function CurrentBidPanel({ amount, formatAmount, popToken, visible }) {
  if (!visible) return null;

  return (
    <div className={`${styles.bidPanel} ${styles.glassPanelGold}`}>
      <span className={styles.panelLabel}>Current bid</span>
      <BidAmountDisplay
        className={styles.bidPanelAmount}
        amount={amount}
        formatAmount={formatAmount}
        popToken={popToken}
        align="center"
      />
    </div>
  );
}
import AudiencePlayerPhoto from '../../audience/AudiencePlayerPhoto';
import styles from './AudienceDisplayPrototype.module.css';

export default function ActivePlayerProfile({ player, entering }) {
  return (
    <div className={`${styles.playerProfile} ${entering ? styles.enterPhoto : ''}`}>
      <div className={styles.photoHalo} aria-hidden />
      <AudiencePlayerPhoto
        player={player}
        variant="portrait"
        sizes="large"
        frameClassName={styles.playerPhotoFrame}
      />
    </div>
  );
}
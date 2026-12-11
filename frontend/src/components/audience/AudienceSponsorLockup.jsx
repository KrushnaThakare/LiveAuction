import { resolveUrl } from '../../utils/resolveUrl';
import s from './AudienceSponsorLockup.module.css';

/**
 * Sponsor row: image lockup when uploaded in Display Studio, else text label.
 */
export default function AudienceSponsorLockup({
  sponsorName,
  sponsorImageUrl,
  className = '',
  variant = 'default',
  tag = 'Main sponsor',
}) {
  const imgSrc = sponsorImageUrl ? resolveUrl(sponsorImageUrl) : null;
  const name = (sponsorName || '').trim() || 'Sponsor';

  if (imgSrc) {
    return (
      <div className={`${s.lockup} ${s.lockupWithImage} ${s[`variant_${variant}`] || ''} ${className}`}>
        {tag ? <span className={s.tag}>{tag}</span> : null}
        <div className={s.imageRow}>
          <img className={s.image} src={imgSrc} alt={name} />
          <strong className={s.name}>{name}</strong>
        </div>
      </div>
    );
  }

  return (
    <div className={`${s.textLockup} ${s[`variant_${variant}`] || ''} ${className}`}>
      {tag ? <span className={s.tag}>{tag}</span> : null}
      <strong className={s.name}>{name}</strong>
    </div>
  );
}
import { Trophy } from 'lucide-react';
import { resolveUrl } from '../../../utils/resolveUrl';
import s from './cinematic.module.css';

export default function AuctionHeader({ title, logoSrc, live, sponsorName, sponsorImageUrl }) {
  return (
    <header className={s.header}>
      <div className={s.brand}>
        {logoSrc ? (
          <img className={s.brandLogo} src={logoSrc} alt="" />
        ) : (
          <span className={s.brandSeal}><Trophy aria-hidden /></span>
        )}
        <div className={s.brandText}>
          <p className={s.brandTitle}>{title}</p>
          <p className={s.brandKicker}>
            {live ? <span className={s.live}><i aria-hidden />Live</span> : null}
            Player auction
          </p>
        </div>
      </div>
      {sponsorImageUrl || sponsorName ? (
        <div className={s.sponsor}>
          {sponsorImageUrl ? <img src={resolveUrl(sponsorImageUrl)} alt={sponsorName || 'Sponsor'} /> : sponsorName}
        </div>
      ) : null}
    </header>
  );
}

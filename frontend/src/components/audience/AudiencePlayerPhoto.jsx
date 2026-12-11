import { UserRound } from 'lucide-react';
import { driveImg } from '../../utils/driveImage';
import { resolveUrl } from '../../utils/resolveUrl';
import s from './AudiencePlayerPhoto.module.css';

/**
 * Player photo frame — always object-fit: contain (no face crop).
 * @param {'portrait' | 'circle' | 'panel'} variant
 */
export default function AudiencePlayerPhoto({
  player,
  variant = 'portrait',
  className = '',
  frameClassName = '',
  sizes = 'large',
}) {
  const src = player?.imageUrl
    ? (driveImg(player.imageUrl) || resolveUrl(player.imageUrl))
    : null;

  return (
    <div className={`${s.frame} ${s[variant]} ${s[sizes]} ${frameClassName} ${className}`}>
      {src ? (
        <img className={s.img} src={src} alt={player?.name || 'Player'} />
      ) : (
        <div className={s.fallback} aria-hidden>
          <UserRound size={variant === 'circle' ? 80 : 120} />
        </div>
      )}
    </div>
  );
}
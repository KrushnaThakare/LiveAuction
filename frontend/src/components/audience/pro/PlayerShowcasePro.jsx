import { UserRound } from 'lucide-react';
import { useImageAnalysis } from '../../../hooks/useImageAnalysis';
import { driveImg } from '../../../utils/driveImage';
import { resolveUrl } from '../../../utils/resolveUrl';
import s from './pro.module.css';

/**
 * The player floats above the podium: a slow bob and 3D tilt drift on the figure,
 * with the contact shadow shrinking as they rise. Cutouts stand free; photos get a deep 3D frame.
 */
export default function PlayerShowcasePro({ player }) {
  const src = player?.imageUrl ? (driveImg(player.imageUrl) || resolveUrl(player.imageUrl)) : null;
  const photo = useImageAnalysis(src);
  const name = player?.name || 'Player';

  if (photo.status === 'loading') return <div className={s.showcase} />;

  const figureClass = `${s.figure} ${photo.status === 'ready' && photo.cutout ? '' : s.figureFramedWrap}`;
  const content = photo.status !== 'ready' ? (
    <div className={`${s.frame3d} ${s.frameEmpty}`} role="img" aria-label={`${name}, photo unavailable`}>
      <UserRound aria-hidden />
    </div>
  ) : photo.cutout ? (
    <img
      className={s.cutoutImg}
      src={src}
      alt={name}
      crossOrigin={photo.cors ? 'anonymous' : undefined}
      style={{ '--trim': `${(photo.trimBottom * 100).toFixed(2)}%` }}
    />
  ) : (
    <div className={s.frame3d}>
      <img src={src} alt={name} crossOrigin={photo.cors ? 'anonymous' : undefined} />
    </div>
  );

  return (
    <div className={s.showcase}>
      <div className={s.pillar} aria-hidden />
      <div className={figureClass}>
        <div className={s.floatWrap}>
          <div className={`${s.floatTilt} ${photo.cutout && photo.cropped ? s.isCropped : ''}`}>{content}</div>
        </div>
        <div className={s.contactShadow} aria-hidden />
      </div>
    </div>
  );
}

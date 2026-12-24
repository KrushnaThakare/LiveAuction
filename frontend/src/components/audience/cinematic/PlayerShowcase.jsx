import { UserRound } from 'lucide-react';
import { useImageAnalysis } from '../../../hooks/useImageAnalysis';
import { driveImg } from '../../../utils/driveImage';
import { resolveUrl } from '../../../utils/resolveUrl';
import s from './cinematic.module.css';

/**
 * Transparent images stand on the podium; ordinary photographs get a portrait frame.
 * The photo is never cropped or stretched in either mode.
 */
export default function PlayerShowcase({ player }) {
  const src = player?.imageUrl ? (driveImg(player.imageUrl) || resolveUrl(player.imageUrl)) : null;
  const photo = useImageAnalysis(src);
  const name = player?.name || 'Player';

  if (photo.status === 'loading') return <div className={s.showcase} />;

  if (photo.status !== 'ready') {
    return (
      <div className={s.showcase}>
        <div className={`${s.figure} ${s.figureFramed}`}>
          <div className={`${s.frame} ${s.frameEmpty}`} role="img" aria-label={`${name}, photo unavailable`}>
            <UserRound aria-hidden />
          </div>
        </div>
      </div>
    );
  }

  const img = <img src={src} alt={name} crossOrigin={photo.cors ? 'anonymous' : undefined} />;

  return (
    <div className={s.showcase}>
      <div className={s.contactShadow} aria-hidden />
      {photo.cutout ? (
        <div
          className={`${s.figure} ${s.figureCutout} ${photo.cropped ? s.figureCropped : ''}`}
          style={{ '--trim': `${(photo.trimBottom * 100).toFixed(2)}%` }}
        >
          {img}
        </div>
      ) : (
        <div className={`${s.figure} ${s.figureFramed}`}>
          <div className={s.frame}>{img}</div>
        </div>
      )}
    </div>
  );
}

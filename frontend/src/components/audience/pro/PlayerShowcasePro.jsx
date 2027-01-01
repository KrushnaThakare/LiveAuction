import { useState } from 'react';
import { UserRound } from 'lucide-react';
import { useImageAnalysis } from '../../../hooks/useImageAnalysis';
import { playerPhotoUrl } from '../../../utils/playerCutout';
import TeamCrestPro from './TeamCrestPro';
import s from './pro.module.css';

const THICKNESS = [1, 2, 3, 4];

/** Player with the background removed, sized to stand on the podium without leaving the centre column. */
function CutoutFigure({ cutout, name, sold, onImageLoad, onImageError }) {
  const ratio = cutout.height / cutout.width;
  const style = {
    height: `min(68cqh, ${(33 * ratio).toFixed(2)}cqw)`,
    aspectRatio: `${cutout.width} / ${cutout.height}`,
    '--fade-bottom': cutout.fadeBottom ? '16%' : '0%',
  };
  return (
    <div className={`${s.turntable} ${sold ? s.turntableSpin : ''}`} style={style}>
      {sold ? <img className={s.cutoutBack} src={cutout.url} alt="" aria-hidden /> : null}
      {sold ? THICKNESS.map((layer) => (
        <img key={layer} className={s.cutoutDepth} src={cutout.url} alt="" aria-hidden style={{ '--layer': layer }} />
      )) : null}
      <div className={s.cutoutFront}>
        <img src={cutout.url} alt={name} onLoad={onImageLoad} onError={onImageError} />
      </div>
    </div>
  );
}

function FramedFigure({ children, sold, team, teamName }) {
  return (
    <div className={`${s.turntable} ${sold ? s.turntableSpin : ''}`}>
      <div className={s.frame3d}>{children}</div>
      {sold ? (
        <div className={s.frameBack} aria-hidden>
          <TeamCrestPro name={teamName} logoUrl={team?.logoUrl} className={s.frameBackCrest} />
        </div>
      ) : null}
    </div>
  );
}

/**
 * The player floats above the podium. Shows the cutout saved from the Players page, or the photo
 * itself in a 3D frame. Nothing is processed here, so the live display stays light.
 */
export default function PlayerShowcasePro({ player, sold, team, teamName, cutoutEnabled = true }) {
  const src = playerPhotoUrl(player?.imageUrl);
  const savedUrl = cutoutEnabled ? playerPhotoUrl(player?.cutoutImageUrl) : null;
  const [failedUrl, setFailedUrl] = useState(null);
  const [size, setSize] = useState({ url: null, width: 3, height: 4 });
  const usableSavedUrl = savedUrl === failedUrl ? null : savedUrl;
  const photo = useImageAnalysis(usableSavedUrl ? null : src);
  const name = player?.name || 'Player';

  // Photos uploaded with a transparent background need no saved cutout.
  const cutoutUrl = usableSavedUrl || (cutoutEnabled && photo.cutout ? src : null);
  let mode = 'pending';
  if (cutoutUrl) mode = 'cutout';
  else if (photo.status === 'empty' || photo.status === 'error') mode = 'missing';
  else if (photo.status === 'ready') mode = 'framed';

  const { width, height } = size.url === cutoutUrl ? size : { width: 3, height: 4 };
  const handleCutoutLoad = (e) => {
    const { naturalWidth, naturalHeight } = e.currentTarget;
    if (naturalWidth > 0 && naturalHeight > 0) {
      setSize({ url: cutoutUrl, width: naturalWidth, height: naturalHeight });
    }
  };

  return (
    <div className={s.showcase}>
      <div className={s.pillar} aria-hidden />
      {mode === 'pending' ? null : (
        <div key={mode} className={s.figure} data-photo={mode}>
          <div className={s.floatWrap}>
            {mode === 'cutout' ? (
              <CutoutFigure
                cutout={{ url: cutoutUrl, width, height, fadeBottom: Boolean(usableSavedUrl) || photo.cropped }}
                name={name}
                sold={sold}
                onImageLoad={handleCutoutLoad}
                onImageError={() => setFailedUrl(cutoutUrl)}
              />
            ) : (
              <FramedFigure sold={sold} team={team} teamName={teamName}>
                {mode === 'framed' ? (
                  <img src={src} alt={name} crossOrigin={photo.cors ? 'anonymous' : undefined} />
                ) : (
                  <div className={s.frameEmpty} role="img" aria-label={`${name}, photo unavailable`}>
                    <UserRound aria-hidden />
                  </div>
                )}
              </FramedFigure>
            )}
          </div>
          <div className={s.contactShadow} aria-hidden />
        </div>
      )}
    </div>
  );
}

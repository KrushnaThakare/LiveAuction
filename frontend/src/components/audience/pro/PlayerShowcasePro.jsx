import { useState } from 'react';
import { UserRound } from 'lucide-react';
import { useImageAnalysis } from '../../../hooks/useImageAnalysis';
import { usePlayerCutout } from '../../../hooks/usePlayerCutout';
import { playerPhotoUrl } from '../../../utils/playerCutout';
import TeamCrestPro from './TeamCrestPro';
import s from './pro.module.css';

const THICKNESS = [1, 2, 3, 4];

/** Player with the background removed, sized to stand on the podium without leaving the centre column. */
function CutoutFigure({ cutout, name, sold, onImageLoad }) {
  const ratio = cutout.height / cutout.width;
  const style = {
    height: `min(68cqh, ${(33 * ratio).toFixed(2)}cqw)`,
    aspectRatio: `${cutout.width} / ${cutout.height}`,
    '--fade-bottom': cutout.fadeBottom ? '16%' : '0%',
    '--fade-left': cutout.fadeLeft ? '12%' : '0%',
    '--fade-right': cutout.fadeRight ? '12%' : '0%',
  };
  return (
    <div className={`${s.turntable} ${sold ? s.turntableSpin : ''}`} style={style}>
      {sold ? <img className={s.cutoutBack} src={cutout.url} alt="" aria-hidden /> : null}
      {sold ? THICKNESS.map((layer) => (
        <img key={layer} className={s.cutoutDepth} src={cutout.url} alt="" aria-hidden style={{ '--layer': layer }} />
      )) : null}
      <div className={s.cutoutFront}>
        <img src={cutout.url} alt={name} onLoad={onImageLoad} />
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
 * The player floats above the podium with the photo background removed. Uses the pre-built
 * cutout saved from the Players page when available; falls back to on-device removal or a 3D frame.
 */
export default function PlayerShowcasePro({ player, sold, team, teamName, cutoutEnabled = true }) {
  const src = playerPhotoUrl(player?.imageUrl);
  const prebuiltUrl = cutoutEnabled ? playerPhotoUrl(player?.cutoutImageUrl) : null;
  const [prebuiltSize, setPrebuiltSize] = useState({ url: null, width: 3, height: 4 });
  const photo = useImageAnalysis(prebuiltUrl ? null : src);
  const { status, cutout } = usePlayerCutout(cutoutEnabled && !prebuiltUrl ? src : null);
  const name = player?.name || 'Player';

  let mode = 'pending';
  let activeCutout = cutout;
  if (prebuiltUrl) {
    mode = 'cutout';
    const dims = prebuiltSize.url === prebuiltUrl ? prebuiltSize : { width: 3, height: 4 };
    activeCutout = { url: prebuiltUrl, width: dims.width, height: dims.height, fadeBottom: true };
  } else if (cutoutEnabled && status === 'cutout') {
    mode = 'cutout';
  } else if (photo.status === 'empty' || photo.status === 'error') {
    mode = 'missing';
  } else if ((!cutoutEnabled || status === 'none') && photo.status === 'ready') {
    mode = 'framed';
  }

  const handlePrebuiltLoad = prebuiltUrl
    ? (e) => {
      const { naturalWidth, naturalHeight } = e.currentTarget;
      if (naturalWidth > 0 && naturalHeight > 0) {
        setPrebuiltSize({ url: prebuiltUrl, width: naturalWidth, height: naturalHeight });
      }
    }
    : undefined;

  return (
    <div className={s.showcase}>
      <div className={s.pillar} aria-hidden />
      {mode === 'pending' ? null : (
        <div key={mode} className={s.figure} data-photo={mode}>
          <div className={s.floatWrap}>
            {mode === 'cutout' ? (
              <CutoutFigure cutout={activeCutout} name={name} sold={sold} onImageLoad={handlePrebuiltLoad} />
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

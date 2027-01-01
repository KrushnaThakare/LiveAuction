import { ImageOff, Sparkles } from 'lucide-react';
import Modal from '../common/Modal';
import { playerPhotoUrl } from '../../utils/playerCutout';

const STAGE = 'radial-gradient(circle at 50% 30%, #3b2a7a, #120a2e)';

function photoState(player) {
  if (player.cutoutImageUrl) return 'Cutout';
  return player.cutoutImageUrl === '' ? 'Framed photo' : 'Not built';
}

/** Every player as the Cinematic Esports Pro display will show them, so bad cutouts are caught before the auction. */
export default function CutoutReviewModal({ isOpen, onClose, players, progressText, onBuild, onUseFramed }) {
  const withPhoto = players.filter((p) => p.imageUrl);
  const saved = withPhoto.filter((p) => p.cutoutImageUrl);
  const busy = Boolean(progressText);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Review Cutouts" size="xl">
      <div className="flex items-center justify-between gap-3 flex-wrap mb-4">
        <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
          {progressText || `${saved.length} of ${withPhoto.length} players have a cutout. The rest appear in a photo frame.`}
        </p>
        {saved.length > 0 && (
          <button
            type="button"
            className="btn-secondary"
            disabled={busy}
            onClick={() => {
              if (window.confirm(`Rebuild ${saved.length} saved cutout(s)? This can take a while. Keep this page open.`)) onBuild(saved);
            }}
          >
            <Sparkles size={15} />
            Rebuild all
          </button>
        )}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 overflow-y-auto pr-1" style={{ maxHeight: '65vh' }}>
        {withPhoto.map((player) => (
          <div key={player.id} className="rounded-xl overflow-hidden" style={{ border: '1px solid var(--color-border)' }}>
            <div className="h-40 flex items-end justify-center" style={{ background: STAGE }}>
              <img
                src={playerPhotoUrl(player.cutoutImageUrl || player.imageUrl)}
                alt={player.name}
                loading="lazy"
                className={player.cutoutImageUrl ? 'h-full w-full object-contain object-bottom' : 'h-32 w-24 mb-4 rounded-lg object-cover'}
              />
            </div>
            <div className="p-2">
              <p className="text-sm font-semibold truncate" style={{ color: 'var(--color-text-primary)' }}>{player.name}</p>
              <p className="text-xs mb-2" style={{ color: 'var(--color-text-secondary)' }}>{photoState(player)}</p>
              <div className="flex gap-2">
                <button type="button" className="btn-secondary !px-2 !py-1 text-xs" disabled={busy} onClick={() => onBuild([player])}>
                  <Sparkles size={12} />
                  {player.cutoutImageUrl ? 'Rebuild' : 'Cut out'}
                </button>
                {player.cutoutImageUrl !== '' && (
                  <button type="button" className="btn-secondary !px-2 !py-1 text-xs" disabled={busy} onClick={() => onUseFramed(player)}>
                    <ImageOff size={12} />
                    Use photo
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </Modal>
  );
}

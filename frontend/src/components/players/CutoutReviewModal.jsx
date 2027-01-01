import { useState } from 'react';
import { ImageOff, Sparkles } from 'lucide-react';
import Modal from '../common/Modal';
import { playerPhotoUrl } from '../../utils/playerCutout';

const STAGE = 'radial-gradient(circle at 50% 30%, #3b2a7a, #120a2e)';

function photoState(player) {
  if (player.cutoutImageUrl) return 'cutout';
  return player.cutoutImageUrl === '' ? 'framed' : 'pending';
}

const STATE_LABEL = {
  cutout: 'Cutout',
  framed: 'Framed photo',
  pending: 'Not built',
};

/** Every player in one scrollable grid as the Cinematic Esports Pro display will show them. */
export default function CutoutReviewModal({ isOpen, onClose, players, progressText, onBuild, onUseFramed }) {
  const [filter, setFilter] = useState('all');
  const withPhoto = players.filter((p) => p.imageUrl);
  const counts = {
    all: withPhoto.length,
    cutout: withPhoto.filter((p) => photoState(p) === 'cutout').length,
    framed: withPhoto.filter((p) => photoState(p) === 'framed').length,
    pending: withPhoto.filter((p) => photoState(p) === 'pending').length,
  };
  const visible = filter === 'all' ? withPhoto : withPhoto.filter((p) => photoState(p) === filter);
  const busy = Boolean(progressText);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Review Cutouts" size="xl">
      <div className="flex items-center justify-between gap-3 flex-wrap mb-3">
        <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
          {progressText || `${counts.cutout} of ${counts.all} players have a cutout. Scroll through and switch any bad cutout to the framed photo.`}
        </p>
        {counts.cutout > 0 && (
          <button
            type="button"
            className="btn-secondary"
            disabled={busy}
            onClick={() => {
              const saved = withPhoto.filter((p) => p.cutoutImageUrl);
              if (window.confirm(`Rebuild ${saved.length} saved cutout(s)? Keep this page open until it finishes.`)) onBuild(saved);
            }}
          >
            <Sparkles size={15} />
            Rebuild all
          </button>
        )}
      </div>

      <div className="flex items-center gap-2 flex-wrap mb-4">
        {[
          ['all', `All (${counts.all})`],
          ['cutout', `Cutouts (${counts.cutout})`],
          ['framed', `Framed (${counts.framed})`],
          ['pending', `Not built (${counts.pending})`],
        ].map(([key, label]) => (
          <button
            key={key}
            type="button"
            className={filter === key ? 'btn-primary !px-3 !py-1 text-xs' : 'btn-secondary !px-3 !py-1 text-xs'}
            onClick={() => setFilter(key)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 overflow-y-auto pr-1" style={{ maxHeight: '65vh' }}>
        {visible.map((player) => {
          const state = photoState(player);
          const isCutout = state === 'cutout';
          return (
            <div key={player.id} className="rounded-xl overflow-hidden" style={{ border: '1px solid var(--color-border)' }}>
              <div className="relative h-40 flex items-end justify-center" style={{ background: STAGE }}>
                <span
                  className="absolute top-2 right-2 px-2 py-0.5 rounded-full text-[11px] font-medium"
                  style={{
                    backgroundColor: isCutout ? 'rgba(34, 197, 94, 0.22)' : 'rgba(255, 255, 255, 0.14)',
                    color: isCutout ? '#86efac' : '#e2e8f0',
                    border: '1px solid rgba(255, 255, 255, 0.16)',
                  }}
                >
                  {STATE_LABEL[state]}
                </span>
                <img
                  src={playerPhotoUrl(player.cutoutImageUrl || player.imageUrl)}
                  alt={player.name}
                  loading="lazy"
                  className={isCutout ? 'h-full w-full object-contain object-bottom' : 'h-32 w-24 mb-4 rounded-lg object-cover'}
                />
              </div>
              <div className="p-2">
                <p className="text-sm font-semibold truncate mb-2" style={{ color: 'var(--color-text-primary)' }}>{player.name}</p>
                <div className="flex gap-2">
                  <button type="button" className="btn-secondary !px-2 !py-1 text-xs" disabled={busy} onClick={() => onBuild([player])}>
                    <Sparkles size={12} />
                    {isCutout ? 'Rebuild' : 'Cut out'}
                  </button>
                  {state !== 'framed' && (
                    <button type="button" className="btn-secondary !px-2 !py-1 text-xs" disabled={busy} onClick={() => onUseFramed(player)}>
                      <ImageOff size={12} />
                      Use photo
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </Modal>
  );
}

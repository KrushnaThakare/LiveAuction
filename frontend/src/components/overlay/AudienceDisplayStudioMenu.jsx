import { useState } from 'react';
import { LayoutGrid, Monitor, ChevronLeft, ChevronRight, Image, Timer } from 'lucide-react';
import styles from './AudienceDisplayStudioMenu.module.css';

export default function AudienceDisplayStudioMenu({
  mode,
  onModeChange,
  teamCount = 0,
  teamIndex = 0,
  onPrevTeam,
  onNextTeam,
  scalePercent = 100,
}) {
  const [open, setOpen] = useState(false);
  const squadMode = mode === 'squadBoard';
  const logoMode = mode === 'tournamentLogo';

  const pickMode = (next) => {
    onModeChange(next);
    setOpen(false);
  };

  return (
    <div className={`${styles.host} ${open ? styles.hostOpen : ''}`}>
      <button
        type="button"
        className={styles.trigger}
        title="Display options"
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((v) => !v)}
      >
        <LayoutGrid size={22} />
      </button>
      {open && (
        <div className={styles.panel} role="menu">
          <p className={styles.panelTitle}>Studio</p>
          <p className={styles.panelHint}>
            Keys: <kbd>1</kbd> audience · <kbd>2</kbd> squad board · <kbd>3</kbd> logo
            {scalePercent !== 100 ? ` · scale ${scalePercent}%` : ''}
          </p>
          <p className={styles.panelHint}>
            This window zoom: <kbd>⌥ Option</kbd> or <kbd>Ctrl</kbd> + <kbd>+</kbd>/<kbd>−</kbd>, or <kbd>[</kbd> / <kbd>]</kbd>
            · reset <kbd>⌥</kbd>+<kbd>0</kbd> or <kbd>Ctrl</kbd>+<kbd>0</kbd>
          </p>
          <p className={styles.panelHint}>
            Do not use <kbd>⌘ Cmd</kbd>+zoom — it changes every tab on ktauction.in (browser behaviour).
          </p>
          {mode === 'audience' && (
            <>
              <button type="button" className={styles.actionBtn} onClick={() => pickMode('squadBoard')}>
                <LayoutGrid size={16} />
                Team squad board
              </button>
              <button type="button" className={styles.actionBtn} onClick={() => pickMode('tournamentLogo')}>
                <Image size={16} />
                Tournament logo (flash)
              </button>
              <p className={styles.panelHint}>
                Countdown runs automatically when you trigger it from Live Auction. Uses Display Studio background.
              </p>
            </>
          )}
          {squadMode && (
            <>
              <button type="button" className={styles.actionBtn} onClick={() => pickMode('audience')}>
                <Monitor size={16} />
                Back to audience display
              </button>
              {teamCount > 1 && (
                <div className={styles.navRow}>
                  <button type="button" className={styles.iconBtn} onClick={onPrevTeam} aria-label="Previous team">
                    <ChevronLeft size={18} />
                  </button>
                  <span className={styles.teamCounter}>
                    {teamIndex + 1} / {teamCount}
                  </span>
                  <button type="button" className={styles.iconBtn} onClick={onNextTeam} aria-label="Next team">
                    <ChevronRight size={18} />
                  </button>
                </div>
              )}
            </>
          )}
          {logoMode && (
            <>
              <button type="button" className={styles.actionBtn} onClick={() => pickMode('audience')}>
                <Monitor size={16} />
                Back to audience display
              </button>
              <p className={styles.panelHint}>
                <Timer size={12} className="inline mr-1" />
                OBS: use Broadcast → Countdown Scene for a dedicated browser source.
              </p>
            </>
          )}
        </div>
      )}
    </div>
  );
}
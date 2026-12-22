import React, { useRef } from 'react';
import { CanvasData } from '../types';
import { formatCheckInDate } from '../lib/canvasData';

interface OutroScreenProps {
  data: CanvasData;
  onBack: () => void;
  onReset: () => void;
  onOpenWallpaper: () => void;
  onOpenVisionBoard: () => void;
  onDownloadImages: () => void;
  onPrint: () => void;
  onBackup: () => void;
  onImportFile: (file: File) => void;
  isExporting: boolean;
  saveError: boolean;
}

const OutroScreen: React.FC<OutroScreenProps> = ({
  data,
  onBack,
  onReset,
  onOpenWallpaper,
  onOpenVisionBoard,
  onDownloadImages,
  onPrint,
  onBackup,
  onImportFile,
  isExporting,
  saveError,
}) => {
  const fileRef = useRef<HTMLInputElement>(null);
  const priorities = data.priorities
    .map((p, i) => ({ text: p.trim(), step: (data.prioritySteps[i] || '').trim() }))
    .filter((p) => p.text);

  const primaryBtn =
    'w-full bg-accent text-onAccent px-8 py-4 rounded-full hand-title text-2xl hover:opacity-90 transition-all shadow-lg flex items-center justify-center gap-2';
  const secondaryBtn =
    'w-full bg-card border-2 border-line text-ink px-8 py-4 rounded-full hand-title text-2xl hover:bg-cardMuted transition-all flex items-center justify-center gap-2';

  return (
    <div className="flex flex-col items-center min-h-screen p-6 sm:p-8 animate-fadeIn no-print">
      <main className="max-w-xl w-full my-auto bg-card text-ink p-8 sm:p-12 rough-border shadow-2xl relative">
        <h2 className="hand-title text-5xl font-bold mb-3 text-center">Your year is waiting.</h2>
        <p className="text-lg text-inkMuted mb-8 italic text-center">
          “You don’t need to rush. This is your year. You can return to this canvas anytime.”
        </p>

        {(data.theme.trim() || priorities.length > 0 || data.checkIn.question.trim()) && (
          <div className="bg-cardMuted rounded-2xl p-6 mb-8 text-left space-y-4">
            {data.theme.trim() && (
              <p className="text-center">
                <span className="block text-xs font-bold uppercase tracking-[0.3em] text-inkMuted">
                  Theme of my year
                </span>
                <span className="handwritten text-5xl font-bold marker-highlight">
                  {data.theme.trim()}
                </span>
              </p>
            )}
            {priorities.length > 0 && (
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.3em] text-inkMuted mb-2">
                  My priorities
                </p>
                <ol className="space-y-2">
                  {priorities.map((p, i) => (
                    <li key={i} className="handwritten text-2xl leading-snug">
                      {i + 1}. {p.text}
                      {p.step && (
                        <span className="block text-lg text-inkMuted ml-6">
                          First step this week: {p.step}
                        </span>
                      )}
                    </li>
                  ))}
                </ol>
              </div>
            )}
            <p className="text-sm text-inkMuted">
              <span className="font-bold text-ink">90-day check-in:</span>{' '}
              {formatCheckInDate(data.checkIn.date)}
              {data.checkIn.question.trim() && (
                <span className="block handwritten text-xl text-ink mt-1">
                  “{data.checkIn.question.trim()}”
                </span>
              )}
            </p>
          </div>
        )}

        <div className="space-y-3">
          <button type="button" onClick={onOpenVisionBoard} className={primaryBtn}>
            🖥️ Create Vision Board Wallpaper
          </button>
          <button
            type="button"
            onClick={onDownloadImages}
            disabled={isExporting}
            className={`${secondaryBtn} ${isExporting ? 'opacity-60 cursor-wait' : ''}`}
          >
            {isExporting ? 'Generating your pages…' : 'Download Year Pages (5 Images)'}
          </button>
          <button type="button" onClick={onOpenWallpaper} className={secondaryBtn}>
            Use as Wallpaper
          </button>
          <button type="button" onClick={onPrint} className={secondaryBtn}>
            Print / Save as PDF
          </button>
          <button type="button" onClick={onBackup} className={secondaryBtn}>
            Download Backup (JSON)
          </button>
          <button type="button" onClick={onBack} className={secondaryBtn}>
            Continue Editing
          </button>
        </div>

        <div className="mt-10 pt-6 border-t border-line flex flex-col items-center gap-3">
          {saveError ? (
            <p className="text-sm font-medium text-danger text-center" role="alert">
              This browser could not save your canvas (storage may be full).
              Download a backup now so you don’t lose it.
            </p>
          ) : (
            <p className="text-sm text-inkMuted text-center">
              Saved on this device. A backup file keeps your canvas safe if you
              clear browser data or switch devices.
            </p>
          )}
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="text-xs font-medium text-inkMuted underline hover:text-ink"
            >
              Restore a backup
            </button>
            <button
              type="button"
              onClick={onReset}
              className="text-xs font-medium text-danger underline hover:opacity-80"
            >
              Delete all data &amp; start over
            </button>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            aria-label="Restore a YearCanvas backup file"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = '';
              if (file) onImportFile(file);
            }}
          />
        </div>
      </main>

      <p className="mt-10 text-inkMuted italic font-medium max-w-md text-center">
        May your year be filled with the things that give you energy and light.
      </p>
    </div>
  );
};

export default OutroScreen;

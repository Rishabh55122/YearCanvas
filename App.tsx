import React, { useEffect, useMemo, useState } from 'react';
import { AppState, CanvasData, CanvasStyle } from './types';
import { BORDER_PRESETS, STYLE_PRESETS, TYPOGRAPHY_PRESETS, getInitialData } from './constants';
import IntroScreen from './components/IntroScreen';
import Canvas from './components/Canvas';
import OutroScreen from './components/OutroScreen';
import StyleSelector from './components/StyleSelector';
import WallpaperGenerator, { tokenVars } from './components/WallpaperGenerator';
import VisionBoard from './components/VisionBoard';
import { ExportBundle } from './components/ExportBundle';
import {
  STORAGE_KEY,
  computeProgress,
  hasMeaningfulData,
  makeBackup,
  migrateCanvasData,
  parseBackup,
} from './lib/canvasData';

function loadInitialData(): CanvasData {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return migrateCanvasData(JSON.parse(saved));
  } catch (err) {
    console.error('Failed to load saved canvas', err);
  }
  return getInitialData();
}

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.INTRO);
  const [data, setData] = useState<CanvasData>(loadInitialData);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [resetGoesToCanvas, setResetGoesToCanvas] = useState(false);
  const [isStylePanelOpen, setIsStylePanelOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  const [notice, setNotice] = useState('');
  const [finishWarning, setFinishWarning] = useState<string[] | null>(null);
  const [pendingImport, setPendingImport] = useState<CanvasData | null>(null);
  const [visionBackTo, setVisionBackTo] = useState<AppState>(AppState.INTRO);

  const progress = useMemo(() => computeProgress(data), [data]);

  // Each screen starts at the top (canvas scroll shouldn't carry over).
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [appState]);
  const hasSaved = useMemo(() => hasMeaningfulData(data), [data]);

  // Persist on every change; surface failures instead of losing work silently.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      setSaveError(false);
      setSavedAt(new Date());
    } catch (err) {
      console.error('Failed to save canvas', err);
      setSaveError(true);
    }
  }, [data]);

  // Apply theme tokens to the document.
  useEffect(() => {
    const { preset, typography, borderStyle } = data.style;
    const tokens = STYLE_PRESETS[preset];
    const fonts = TYPOGRAPHY_PRESETS[typography];
    const root = document.documentElement;
    const vars = tokenVars(tokens) as Record<string, string>;
    for (const [name, value] of Object.entries(vars)) {
      root.style.setProperty(name, value);
    }
    root.style.setProperty('--heading-font', fonts.heading);
    root.style.setProperty('--body-font', fonts.body);
    root.style.setProperty('--border-radius', BORDER_PRESETS[borderStyle]);
    root.style.setProperty('--border-width', borderStyle === 'minimal' ? '1px' : '2px');
    root.style.colorScheme = tokens.dark ? 'dark' : 'light';
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', tokens.bg);
  }, [data.style]);

  const handleUpdateData = (newData: Partial<CanvasData>) =>
    setData((prev) => ({ ...prev, ...newData }));

  const handleUpdateStyle = (newStyle: CanvasStyle) =>
    setData((prev) => ({ ...prev, style: newStyle }));

  const resetCanvas = () => {
    setData(getInitialData());
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* the save effect will rewrite a fresh empty canvas */
    }
    setShowResetConfirm(false);
    setAppState(resetGoesToCanvas ? AppState.CANVAS : AppState.INTRO);
    setResetGoesToCanvas(false);
  };

  const requestStartFresh = () => {
    if (!hasSaved) {
      setAppState(AppState.CANVAS);
      return;
    }
    setResetGoesToCanvas(true);
    setShowResetConfirm(true);
  };

  const handleFinish = () => {
    // Soft guidance only: name what's still empty, never block finishing.
    if (progress.emptySections.length > 0) {
      setFinishWarning(progress.emptySections);
    } else {
      setAppState(AppState.OUTRO);
    }
  };

  /**
   * Open the vision board, seeding it from the canvas the first time:
   * theme word, priorities, and any photo anchors already chosen.
   * Standalone use (from the intro) works with an empty canvas too.
   */
  const openVisionBoard = (from: AppState) => {
    setVisionBackTo(from);
    setData((prev) => {
      const board = prev.visionBoard;
      const patch = { ...board };
      if (!patch.themeText.trim() && prev.theme.trim()) patch.themeText = prev.theme.trim();
      if (patch.prioritiesText.every((p) => !p.trim()) && prev.priorities.some((p) => p.trim())) {
        patch.prioritiesText = patch.prioritiesText.map((_, i) => (prev.priorities[i] || '').trim());
      }
      if (patch.slots.every((slot) => !slot.image)) {
        const anchorImages = [
          prev.themeAnchor,
          ...prev.priorityAnchors,
          ...prev.lifeAreas.map((a) => a.anchor),
          prev.letterAnchor,
        ]
          .filter((a) => a?.type === 'image')
          .map((a) => a!.value);
        if (anchorImages.length) {
          patch.slots = patch.slots.map((slot, i) =>
            anchorImages[i] ? { ...slot, image: anchorImages[i] } : slot,
          );
        }
      }
      return { ...prev, visionBoard: patch };
    });
    setAppState(AppState.VISION);
  };

  const handleBackup = () => {
    const blob = new Blob([JSON.stringify(makeBackup(data), null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `yearcanvas-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setNotice('Backup downloaded. Keep it somewhere safe.');
  };

  const handleImportFile = async (file: File) => {
    try {
      const text = await file.text();
      const imported = parseBackup(text);
      if (!imported) {
        setNotice('That file doesn’t look like a YearCanvas backup, so nothing was changed.');
        return;
      }
      if (hasSaved) {
        setPendingImport(imported);
      } else {
        setData(imported);
        setAppState(AppState.CANVAS);
        setNotice('Backup restored. Welcome back to your canvas.');
      }
    } catch (err) {
      console.error('Backup import failed', err);
      setNotice('That backup file could not be read, so nothing was changed.');
    }
  };

  const confirmImport = () => {
    if (!pendingImport) return;
    setData(pendingImport);
    setPendingImport(null);
    setAppState(AppState.CANVAS);
    setNotice('Backup restored. Your previous canvas was replaced.');
  };

  const modalShell = (label: string, children: React.ReactNode) => (
    <div
      className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-[rgba(0,0,0,0.45)] backdrop-blur-sm no-print animate-fadeIn"
      role="dialog"
      aria-modal="true"
      aria-label={label}
    >
      <div className="bg-card text-ink p-8 rough-border max-w-md w-full shadow-2xl">{children}</div>
    </div>
  );

  return (
    <div className="min-h-screen bg-paper text-ink paper-texture canvas-container">
      {notice && (
        <div
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[400] bg-card text-ink border border-line shadow-2xl rounded-2xl px-5 py-3 flex items-center gap-4 max-w-[92vw] no-print animate-fadeIn"
          role="status"
        >
          <p className="text-sm font-medium">{notice}</p>
          <button
            type="button"
            onClick={() => setNotice('')}
            aria-label="Dismiss message"
            className="text-inkMuted hover:text-ink shrink-0"
          >
            ×
          </button>
        </div>
      )}

      {appState === AppState.INTRO && (
        <IntroScreen
          hasSaved={hasSaved}
          savedPercent={progress.percent}
          onContinue={() => setAppState(AppState.CANVAS)}
          onStartFresh={requestStartFresh}
          onImportFile={handleImportFile}
          onOpenVisionBoard={() => openVisionBoard(AppState.INTRO)}
        />
      )}

      {(appState === AppState.CANVAS ||
        appState === AppState.OUTRO ||
        appState === AppState.WALLPAPER) && (
        <div className={appState === AppState.CANVAS ? 'block' : 'hidden print:block'}>
          <Canvas
            data={data}
            onUpdate={handleUpdateData}
            onFinish={handleFinish}
            onReset={() => {
              setResetGoesToCanvas(false);
              setShowResetConfirm(true);
            }}
            onOpenStyles={() => setIsStylePanelOpen(true)}
            saveError={saveError}
            savedAt={savedAt}
          />
        </div>
      )}

      {appState === AppState.OUTRO && (
        <OutroScreen
          data={data}
          onBack={() => setAppState(AppState.CANVAS)}
          onReset={() => {
            setResetGoesToCanvas(false);
            setShowResetConfirm(true);
          }}
          onOpenWallpaper={() => setAppState(AppState.WALLPAPER)}
          onOpenVisionBoard={() => openVisionBoard(AppState.OUTRO)}
          onDownloadImages={() => setIsExporting(true)}
          onPrint={() => window.print()}
          onBackup={handleBackup}
          onImportFile={handleImportFile}
          isExporting={isExporting}
          saveError={saveError}
        />
      )}

      {appState === AppState.WALLPAPER && (
        <WallpaperGenerator data={data} onClose={() => setAppState(AppState.OUTRO)} />
      )}

      {appState === AppState.VISION && (
        <VisionBoard
          data={data}
          onUpdate={handleUpdateData}
          onBack={() => setAppState(visionBackTo)}
          backLabel={visionBackTo === AppState.OUTRO ? 'Back to finish' : 'Back to start'}
          saveError={saveError}
        />
      )}

      {isExporting && (
        <ExportBundle
          data={data}
          onComplete={() => setIsExporting(false)}
          onError={(message) => setNotice(message)}
        />
      )}

      {isStylePanelOpen && (
        <>
          <div
            className="fixed inset-0 bg-[rgba(0,0,0,0.25)] z-[90] no-print"
            onClick={() => setIsStylePanelOpen(false)}
            aria-hidden="true"
          />
          <StyleSelector
            currentStyle={data.style}
            onUpdate={handleUpdateStyle}
            onClose={() => setIsStylePanelOpen(false)}
          />
        </>
      )}

      {finishWarning &&
        modalShell(
          'A few sections are still empty',
          <>
            <h3 className="hand-title text-3xl font-bold mb-3">A few sections are still empty</h3>
            <p className="text-inkMuted mb-4">
              That’s completely fine — a half-filled canvas you return to beats a perfect one you
              abandon. These are still blank:
            </p>
            <ul className="list-disc pl-6 mb-6 space-y-1 font-medium">
              {finishWarning.map((label) => (
                <li key={label}>{label}</li>
              ))}
            </ul>
            <div className="flex flex-col gap-3">
              <button
                type="button"
                onClick={() => {
                  setFinishWarning(null);
                  setAppState(AppState.OUTRO);
                }}
                className="w-full bg-accent text-onAccent py-3 rounded-full hand-title text-xl hover:opacity-90 transition-opacity"
              >
                Finish anyway
              </button>
              <button
                type="button"
                onClick={() => setFinishWarning(null)}
                className="w-full border-2 border-line text-ink py-3 rounded-full hand-title text-xl hover:bg-cardMuted transition-colors"
              >
                Keep filling
              </button>
            </div>
          </>,
        )}

      {pendingImport &&
        modalShell(
          'Replace your current canvas?',
          <>
            <h3 className="hand-title text-3xl font-bold mb-3">Replace your current canvas?</h3>
            <p className="text-inkMuted mb-8">
              Restoring this backup will replace the canvas currently saved on this device. This
              cannot be undone. Download a backup of the current canvas first if you want to keep
              both.
            </p>
            <div className="flex flex-col gap-3">
              <button
                type="button"
                onClick={confirmImport}
                className="w-full bg-accent text-onAccent py-3 rounded-full hand-title text-xl hover:opacity-90 transition-opacity"
              >
                Yes, restore the backup
              </button>
              <button
                type="button"
                onClick={() => setPendingImport(null)}
                className="w-full border-2 border-line text-ink py-3 rounded-full hand-title text-xl hover:bg-cardMuted transition-colors"
              >
                Keep my current canvas
              </button>
            </div>
          </>,
        )}

      {showResetConfirm &&
        modalShell(
          'Are you sure?',
          <>
            <h3 className="hand-title text-3xl font-bold mb-3">Are you sure?</h3>
            <p className="text-inkMuted mb-8">
              This will permanently clear your entire canvas on this device. You cannot undo this.
              If you might want it later, download a backup first from the finish screen.
            </p>
            <div className="flex flex-col gap-3">
              <button
                type="button"
                onClick={resetCanvas}
                className="w-full bg-danger text-onDanger py-3 rounded-full hand-title text-xl hover:opacity-90 transition-opacity"
              >
                Yes, clear everything
              </button>
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="w-full border-2 border-line text-ink py-3 rounded-full hand-title text-xl hover:bg-cardMuted transition-colors"
              >
                No, keep my plan
              </button>
            </div>
          </>,
        )}
    </div>
  );
};

export default App;

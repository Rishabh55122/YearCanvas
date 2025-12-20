
import React, { useState, useEffect } from 'react';
import { AppState, CanvasData, CanvasStyle } from './types';
import { getInitialData, STYLE_PRESETS, TYPOGRAPHY_PRESETS, BORDER_PRESETS } from './constants';
import IntroScreen from './components/IntroScreen';
import Canvas from './components/Canvas';
import OutroScreen from './components/OutroScreen';
import StyleSelector from './components/StyleSelector';
import WallpaperGenerator from './components/WallpaperGenerator';
import { ExportBundle } from './components/ExportBundle';

const STORAGE_KEY = 'yearly_canvas_data';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.INTRO);
  const [data, setData] = useState<CanvasData>(getInitialData());
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [isStylePanelOpen, setIsStylePanelOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  // Load data on mount
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setData(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load saved data", e);
      }
    }
  }, []);

  // Save data whenever it changes
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  // Apply Styles to Document Variables
  useEffect(() => {
    const { preset, typography, borderStyle } = data.style;
    const colors = STYLE_PRESETS[preset];
    const fonts = TYPOGRAPHY_PRESETS[typography];
    const borderRadius = BORDER_PRESETS[borderStyle];

    const root = document.documentElement;
    root.style.setProperty('--bg-paper', colors.bg);
    root.style.setProperty('--text-main', colors.text);
    root.style.setProperty('--border-color', colors.border);
    root.style.setProperty('--accent-color', colors.accent);
    root.style.setProperty('--heading-font', fonts.heading);
    root.style.setProperty('--body-font', fonts.body);
    root.style.setProperty('--border-radius', borderRadius);
    root.style.setProperty('--border-width', borderStyle === 'minimal' ? '1px' : '2px');
  }, [data.style]);

  const handleUpdateData = (newData: Partial<CanvasData>) => {
    setData(prev => ({ ...prev, ...newData }));
  };

  const handleUpdateStyle = (newStyle: CanvasStyle) => {
    setData(prev => ({ ...prev, style: newStyle }));
  };

  const resetCanvas = () => {
    setData(getInitialData());
    localStorage.removeItem(STORAGE_KEY);
    setAppState(AppState.INTRO);
    setShowResetConfirm(false);
  };

  const handleStart = () => setAppState(AppState.CANVAS);
  const handleFinish = () => setAppState(AppState.OUTRO);
  const handleBackToCanvas = () => setAppState(AppState.CANVAS);
  const handleOpenWallpaper = () => setAppState(AppState.WALLPAPER);
  const handleCloseWallpaper = () => setAppState(AppState.OUTRO);
  const handleTriggerExport = () => setIsExporting(true);

  return (
    <div className="min-h-screen paper-texture selection:bg-yellow-200 canvas-container">
      {appState === AppState.INTRO && <IntroScreen onStart={handleStart} />}
      
      {(appState === AppState.CANVAS || appState === AppState.OUTRO || appState === AppState.WALLPAPER) && (
        <div className={(appState === AppState.OUTRO || appState === AppState.WALLPAPER) ? 'hidden print:block' : 'block'}>
          <Canvas 
            data={data} 
            onUpdate={handleUpdateData} 
            onFinish={handleFinish} 
            onReset={() => setShowResetConfirm(true)} 
            onOpenStyles={() => setIsStylePanelOpen(true)}
          />
        </div>
      )}

      {appState === AppState.OUTRO && (
        <div className="no-print">
          <OutroScreen 
            onBack={handleBackToCanvas} 
            onReset={() => setShowResetConfirm(true)} 
            onOpenWallpaper={handleOpenWallpaper}
            onDownloadImages={handleTriggerExport}
            isExporting={isExporting}
          />
        </div>
      )}

      {appState === AppState.WALLPAPER && (
        <WallpaperGenerator data={data} onClose={handleCloseWallpaper} />
      )}

      {/* Hidden Export Engine */}
      {isExporting && (
        <ExportBundle data={data} onComplete={() => setIsExporting(false)} />
      )}

      {/* Style Sidebar */}
      {isStylePanelOpen && (
        <>
          <div className="fixed inset-0 bg-black/10 z-[90] no-print" onClick={() => setIsStylePanelOpen(false)} />
          <StyleSelector 
            currentStyle={data.style} 
            onUpdate={handleUpdateStyle} 
            onClose={() => setIsStylePanelOpen(false)} 
          />
        </>
      )}

      {/* Custom Reset Modal */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm no-print animate-fadeIn">
          <div className="bg-white p-8 rough-border max-sm w-full shadow-2xl transform -rotate-1">
            <h3 className="hand-title text-3xl font-bold mb-4 text-gray-800">Are you sure?</h3>
            <p className="text-gray-600 mb-8">This will permanently clear your entire planning ritual. You cannot undo this.</p>
            <div className="flex flex-col gap-3">
              <button 
                onClick={resetCanvas}
                className="w-full bg-red-500 text-white py-3 rounded-full hand-title text-xl hover:bg-red-600 transition-colors"
              >
                Yes, Clear Everything
              </button>
              <button 
                onClick={() => setShowResetConfirm(false)}
                className="w-full border-2 border-gray-200 text-gray-500 py-3 rounded-full hand-title text-xl hover:bg-gray-50 transition-colors"
              >
                No, Keep My Plan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;

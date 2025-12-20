
import React, { useState } from 'react';

interface OutroScreenProps {
  onBack: () => void;
  onReset: () => void;
  onOpenWallpaper: () => void;
  onDownloadImages: () => void;
  isExporting: boolean;
}

const OutroScreen: React.FC<OutroScreenProps> = ({ onBack, onReset, onOpenWallpaper, onDownloadImages, isExporting }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-8 text-center animate-fadeIn no-print">
      <div className="max-w-xl bg-white p-12 rough-border shadow-2xl relative">
        <div className="absolute -top-6 -left-6 transform -rotate-12">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" className="text-yellow-400">
            <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        
        <h2 className="hand-title text-5xl font-bold mb-6">Your Plan is Ready</h2>
        
        <p className="text-xl text-gray-600 mb-10 italic">
          “You don’t need to rush. This is your year. You can return to this canvas anytime.”
        </p>
        
        <div className="space-y-4">
          <button 
            onClick={onDownloadImages}
            disabled={isExporting}
            className={`w-full bg-gray-900 text-white px-8 py-4 rounded-full hand-title text-2xl hover:bg-black transition-all shadow-lg flex items-center justify-center gap-2 ${isExporting ? 'opacity-50 cursor-wait' : ''}`}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            {isExporting ? 'Generating Bundle...' : 'Download Year Pages (5 Images)'}
          </button>

          <button 
            onClick={onOpenWallpaper}
            className="w-full bg-white border-2 border-gray-100 text-gray-800 px-8 py-4 rounded-full hand-title text-2xl hover:bg-gray-50 transition-all flex items-center justify-center gap-2"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="2" width="14" height="20" rx="2" ry="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>
            Use as Wallpaper
          </button>
          
          <button 
            onClick={onBack}
            className="w-full border-2 border-gray-800 text-gray-800 px-8 py-4 rounded-full hand-title text-2xl hover:bg-gray-50 transition-all"
          >
            Continue Editing
          </button>
        </div>

        <div className="mt-12 pt-8 border-t border-gray-100 flex flex-col items-center">
          <p className="text-sm text-gray-400 mb-4">Everything is saved locally on your device.</p>
          <button onClick={onReset} className="text-xs text-red-300 hover:text-red-500">Delete all data & start over</button>
        </div>
      </div>
      
      <div className="mt-12 text-gray-400 italic font-medium max-w-md">
        May your year be filled with the things that give you energy and light.
      </div>
    </div>
  );
};

export default OutroScreen;

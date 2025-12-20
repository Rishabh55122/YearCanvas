
import React from 'react';
import { CanvasStyle, ThemePreset } from '../types';
import { STYLE_PRESETS, TYPOGRAPHY_PRESETS, BORDER_PRESETS } from '../constants';

interface StyleSelectorProps {
  currentStyle: CanvasStyle;
  onUpdate: (style: CanvasStyle) => void;
  onClose: () => void;
}

const StyleSelector: React.FC<StyleSelectorProps> = ({ currentStyle, onUpdate, onClose }) => {
  const presets: ThemePreset[] = ['warm', 'cool', 'earthy', 'night', 'playful'];
  const typos: CanvasStyle['typography'][] = ['handwritten', 'serif', 'modern', 'sketch'];
  const borders: CanvasStyle['borderStyle'][] = ['rough', 'clean', 'sketchy', 'minimal'];

  return (
    <div className="fixed right-0 top-0 h-screen w-80 bg-white shadow-2xl z-[100] p-6 border-l overflow-y-auto no-print animate-slideInRight">
      <div className="flex justify-between items-center mb-8">
        <h3 className="hand-title text-3xl font-bold text-gray-800">Canvas Style</h3>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
        </button>
      </div>

      <div className="space-y-8">
        {/* Colors */}
        <section>
          <h4 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4">Color Tone</h4>
          <div className="grid grid-cols-1 gap-3">
            {presets.map(p => (
              <button
                key={p}
                onClick={() => onUpdate({ ...currentStyle, preset: p })}
                className={`flex items-center gap-3 p-3 rounded-xl border-2 transition-all ${currentStyle.preset === p ? 'border-gray-800 ring-2 ring-gray-100' : 'border-gray-100'}`}
              >
                <div className="w-8 h-8 rounded-full border border-gray-200" style={{ backgroundColor: STYLE_PRESETS[p].bg }}></div>
                <span className="capitalize font-medium text-gray-700">{p} Reflection</span>
              </button>
            ))}
          </div>
        </section>

        {/* Typography */}
        <section>
          <h4 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4">Typography</h4>
          <div className="space-y-3">
            {typos.map(t => (
              <button
                key={t}
                onClick={() => onUpdate({ ...currentStyle, typography: t })}
                className={`w-full text-left p-3 rounded-xl border-2 transition-all ${currentStyle.typography === t ? 'border-gray-800 ring-2 ring-gray-100' : 'border-gray-100'}`}
                style={{ fontFamily: TYPOGRAPHY_PRESETS[t].heading }}
              >
                <span className="text-lg">{t.charAt(0).toUpperCase() + t.slice(1)}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Border Style */}
        <section>
          <h4 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4">Structure Style</h4>
          <div className="grid grid-cols-2 gap-3">
            {borders.map(b => (
              <button
                key={b}
                onClick={() => onUpdate({ ...currentStyle, borderStyle: b })}
                className={`p-3 rounded-xl border-2 transition-all text-center ${currentStyle.borderStyle === b ? 'border-gray-800 ring-2 ring-gray-100' : 'border-gray-100'}`}
              >
                <div 
                  className="w-full h-8 border-2 border-gray-300 mx-auto mb-2" 
                  style={{ borderRadius: BORDER_PRESETS[b], borderWidth: b === 'minimal' ? '1px' : '2px' }}
                ></div>
                <span className="text-xs font-medium text-gray-600">{b}</span>
              </button>
            ))}
          </div>
        </section>
      </div>

      <div className="mt-12 pt-6 border-t text-center">
        <button 
          onClick={() => onUpdate({ preset: 'warm', typography: 'handwritten', borderStyle: 'rough' })}
          className="text-xs text-gray-400 hover:text-gray-600"
        >
          Reset to default
        </button>
      </div>
    </div>
  );
};

export default StyleSelector;

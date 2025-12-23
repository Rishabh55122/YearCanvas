
import React from 'react';
import { CanvasStyle, ThemePreset } from '../types';
import { STYLE_PRESETS, TYPOGRAPHY_PRESETS, BORDER_PRESETS } from '../constants';

interface StyleSelectorProps {
  currentStyle: CanvasStyle;
  onUpdate: (style: CanvasStyle) => void;
  onClose: () => void;
}

const StyleSelector: React.FC<StyleSelectorProps> = ({ currentStyle, onUpdate, onClose }) => {
  const classicPresets: ThemePreset[] = ['warm', 'cool', 'earthy', 'night', 'playful'];
  const powerPresets: ThemePreset[] = ['shadow', 'resolve', 'limit', 'calm'];
  
  const powerPresetDetails: Record<string, { label: string, desc: string, typo: CanvasStyle['typography'], border: CanvasStyle['borderStyle'] }> = {
    shadow: { label: 'Shadow Ascension', desc: 'Discipline, growth, silent power.', typo: 'power', border: 'clean' },
    resolve: { label: 'Way of Resolve', desc: 'Purpose, patience, inner balance.', typo: 'calligraphy', border: 'thick' },
    limit: { label: 'Limit Break', desc: 'Momentum, breakthrough energy.', typo: 'power', border: 'thick' },
    calm: { label: 'Calm Before Power', desc: 'Focus, preparation, clarity.', typo: 'modern', border: 'minimal' }
  };

  const typos: CanvasStyle['typography'][] = ['handwritten', 'serif', 'modern', 'sketch', 'power', 'calligraphy'];
  const borders: CanvasStyle['borderStyle'][] = ['rough', 'clean', 'sketchy', 'minimal', 'thick'];

  return (
    <div className="fixed right-0 top-0 h-screen w-80 bg-white shadow-2xl z-[100] p-6 border-l overflow-y-auto no-print animate-slideInRight">
      <div className="flex justify-between items-center mb-8">
        <h3 className="hand-title text-3xl font-bold text-gray-800">Canvas Style</h3>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
        </button>
      </div>

      <div className="space-y-8">
        {/* Power Themes */}
        <section>
          <h4 className="text-[10px] font-bold uppercase tracking-widest text-red-500 mb-1">Power Themes</h4>
          <p className="text-[9px] text-gray-400 mb-4 italic">Anime-inspired energy & transformation.</p>
          <div className="grid grid-cols-1 gap-3">
            {powerPresets.map(p => (
              <button
                key={p}
                onClick={() => {
                  const details = powerPresetDetails[p];
                  onUpdate({ ...currentStyle, preset: p, typography: details.typo, borderStyle: details.border });
                }}
                className={`flex flex-col p-3 rounded-xl border-2 text-left transition-all ${currentStyle.preset === p ? 'border-red-500 bg-red-50/20' : 'border-gray-100'}`}
              >
                <div className="flex items-center gap-2 mb-1">
                   <div className="w-4 h-4 rounded-full border border-gray-200" style={{ backgroundColor: STYLE_PRESETS[p].bg }}></div>
                   <span className="font-bold text-xs text-gray-800">{powerPresetDetails[p].label}</span>
                </div>
                <span className="text-[10px] text-gray-400 leading-tight">{powerPresetDetails[p].desc}</span>
              </button>
            ))}
          </div>
          <p className="mt-3 text-[10px] text-gray-400 bg-gray-50 p-2 rounded italic">
            "Choose energy that supports you, not pressures you."
          </p>
        </section>

        {/* Classic Colors */}
        <section>
          <h4 className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-4">Classic Rituals</h4>
          <div className="grid grid-cols-1 gap-2">
            {classicPresets.map(p => (
              <button
                key={p}
                onClick={() => onUpdate({ ...currentStyle, preset: p })}
                className={`flex items-center gap-3 p-3 rounded-xl border-2 transition-all ${currentStyle.preset === p ? 'border-gray-800 ring-2 ring-gray-100' : 'border-gray-100'}`}
              >
                <div className="w-6 h-6 rounded-full border border-gray-200" style={{ backgroundColor: STYLE_PRESETS[p].bg }}></div>
                <span className="capitalize text-xs font-medium text-gray-700">{p} Mood</span>
              </button>
            ))}
          </div>
        </section>

        {/* Typography */}
        <section>
          <h4 className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-4">Typography</h4>
          <div className="grid grid-cols-2 gap-2">
            {typos.map(t => (
              <button
                key={t}
                onClick={() => onUpdate({ ...currentStyle, typography: t })}
                className={`w-full text-center p-2 rounded-xl border-2 transition-all ${currentStyle.typography === t ? 'border-gray-800 ring-2 ring-gray-100' : 'border-gray-100'}`}
                style={{ fontFamily: TYPOGRAPHY_PRESETS[t].heading }}
              >
                <span className="text-sm truncate block">{t.charAt(0).toUpperCase() + t.slice(1)}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Border Style */}
        <section>
          <h4 className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-4">Box Structure</h4>
          <div className="grid grid-cols-3 gap-2">
            {borders.map(b => (
              <button
                key={b}
                onClick={() => onUpdate({ ...currentStyle, borderStyle: b })}
                className={`p-2 rounded-xl border-2 transition-all text-center ${currentStyle.borderStyle === b ? 'border-gray-800 ring-2 ring-gray-100' : 'border-gray-100'}`}
              >
                <div 
                  className="w-full h-4 border-2 border-gray-300 mx-auto mb-1" 
                  style={{ borderRadius: BORDER_PRESETS[b], borderWidth: b === 'minimal' ? '1px' : '2px' }}
                ></div>
                <span className="text-[8px] font-bold text-gray-600 capitalize">{b}</span>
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

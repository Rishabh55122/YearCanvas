import React, { useEffect } from 'react';
import { CanvasStyle, ThemePreset } from '../types';
import { STYLE_PRESETS, THEME_LABELS, TYPOGRAPHY_PRESETS, BORDER_PRESETS } from '../constants';

interface StyleSelectorProps {
  currentStyle: CanvasStyle;
  onUpdate: (style: CanvasStyle) => void;
  onClose: () => void;
}

const POWER_PRESETS: ThemePreset[] = ['shadow', 'resolve', 'limit', 'calm'];
const CLASSIC_PRESETS: ThemePreset[] = ['warm', 'cool', 'earthy', 'night', 'playful'];

const POWER_DEFAULTS: Record<string, { typo: CanvasStyle['typography']; border: CanvasStyle['borderStyle'] }> = {
  shadow: { typo: 'power', border: 'clean' },
  resolve: { typo: 'calligraphy', border: 'thick' },
  limit: { typo: 'power', border: 'thick' },
  calm: { typo: 'modern', border: 'minimal' },
};

const StyleSelector: React.FC<StyleSelectorProps> = ({ currentStyle, onUpdate, onClose }) => {
  const typos: CanvasStyle['typography'][] = [
    'handwritten', 'serif', 'modern', 'sketch', 'power', 'calligraphy',
  ];
  const borders: CanvasStyle['borderStyle'][] = ['rough', 'clean', 'sketchy', 'minimal', 'thick'];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const swatch = (preset: ThemePreset) => {
    const t = STYLE_PRESETS[preset];
    return (
      <span
        className="flex shrink-0 overflow-hidden rounded-full border border-line w-9 h-9"
        aria-hidden="true"
      >
        <span className="flex-1" style={{ backgroundColor: t.bg }} />
        <span className="flex-1" style={{ backgroundColor: t.surfaceMuted }} />
        <span className="flex-1" style={{ backgroundColor: t.accent }} />
      </span>
    );
  };

  const presetButton = (preset: ThemePreset, onPick: () => void) => {
    const selected = currentStyle.preset === preset;
    return (
      <button
        key={preset}
        type="button"
        onClick={onPick}
        aria-pressed={selected}
        className={`flex items-center gap-3 p-3 rounded-xl border-2 text-left transition-all w-full ${
          selected ? 'border-accent bg-cardMuted' : 'border-line hover:border-inkMuted'
        }`}
      >
        {swatch(preset)}
        <span className="min-w-0">
          <span className="block font-bold text-sm text-ink">{THEME_LABELS[preset].label}</span>
          <span className="block text-xs text-inkMuted leading-tight">
            {THEME_LABELS[preset].desc}
          </span>
        </span>
      </button>
    );
  };

  return (
    <div
      className="fixed right-0 top-0 h-full w-80 max-w-[90vw] bg-card text-ink shadow-2xl z-[100] p-6 border-l border-line overflow-y-auto no-print animate-slideInRight"
      role="dialog"
      aria-label="Canvas style"
    >
      <div className="flex justify-between items-center mb-8">
        <h3 className="hand-title text-3xl font-bold">Canvas Style</h3>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close style panel"
          className="text-inkMuted hover:text-ink"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="space-y-8">
        <section aria-label="Classic themes">
          <h4 className="text-xs font-bold uppercase tracking-widest text-inkMuted mb-4">
            Classic Rituals
          </h4>
          <div className="grid grid-cols-1 gap-2">
            {CLASSIC_PRESETS.map((p) =>
              presetButton(p, () => onUpdate({ ...currentStyle, preset: p })),
            )}
          </div>
        </section>

        <section aria-label="Power themes">
          <h4 className="text-xs font-bold uppercase tracking-widest text-inkMuted mb-1">
            Power Themes
          </h4>
          <p className="text-xs text-inkMuted mb-4 italic">Energy for transformation years.</p>
          <div className="grid grid-cols-1 gap-2">
            {POWER_PRESETS.map((p) =>
              presetButton(p, () => {
                const d = POWER_DEFAULTS[p];
                onUpdate({ ...currentStyle, preset: p, typography: d.typo, borderStyle: d.border });
              }),
            )}
          </div>
          <p className="mt-3 text-xs text-inkMuted bg-cardMuted p-2 rounded italic">
            “Choose energy that supports you, not pressures you.”
          </p>
        </section>

        <section aria-label="Typography">
          <h4 className="text-xs font-bold uppercase tracking-widest text-inkMuted mb-4">
            Typography
          </h4>
          <div className="grid grid-cols-2 gap-2">
            {typos.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => onUpdate({ ...currentStyle, typography: t })}
                aria-pressed={currentStyle.typography === t}
                className={`w-full text-center p-2 rounded-xl border-2 transition-all text-ink ${
                  currentStyle.typography === t
                    ? 'border-accent bg-cardMuted'
                    : 'border-line hover:border-inkMuted'
                }`}
                style={{ fontFamily: TYPOGRAPHY_PRESETS[t].heading }}
              >
                <span className="text-base truncate block">
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </span>
              </button>
            ))}
          </div>
        </section>

        <section aria-label="Box structure">
          <h4 className="text-xs font-bold uppercase tracking-widest text-inkMuted mb-4">
            Box Structure
          </h4>
          <div className="grid grid-cols-3 gap-2">
            {borders.map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => onUpdate({ ...currentStyle, borderStyle: b })}
                aria-pressed={currentStyle.borderStyle === b}
                className={`p-2 rounded-xl border-2 transition-all text-center ${
                  currentStyle.borderStyle === b
                    ? 'border-accent bg-cardMuted'
                    : 'border-line hover:border-inkMuted'
                }`}
              >
                <span
                  className="block w-full h-4 border-2 border-inkMuted mx-auto mb-1"
                  style={{
                    borderRadius: BORDER_PRESETS[b],
                    borderWidth: b === 'minimal' ? '1px' : '2px',
                  }}
                  aria-hidden="true"
                />
                <span className="text-xs font-bold text-ink capitalize">{b}</span>
              </button>
            ))}
          </div>
        </section>
      </div>

      <div className="mt-12 pt-6 border-t border-line text-center">
        <button
          type="button"
          onClick={() => onUpdate({ preset: 'warm', typography: 'handwritten', borderStyle: 'rough' })}
          className="text-sm text-inkMuted hover:text-ink underline"
        >
          Reset to default
        </button>
      </div>
    </div>
  );
};

export default StyleSelector;

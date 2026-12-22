import React, { useMemo, useRef, useState } from 'react';
import {
  CanvasData,
  ThemeTokens,
  WallpaperConfig,
  WallpaperDevice,
  WallpaperFocus,
} from '../types';
import { Doodles, STYLE_PRESETS } from '../constants';
import { MemoryAnchorView } from './MemoryAnchorView';
import { sanitizeForExport } from '../lib/canvasData';

interface WallpaperGeneratorProps {
  data: CanvasData;
  onClose: () => void;
}

const hexToTriplet = (hex: string): string => {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
};

/** CSS variables for a token set, so nested components follow the preview theme. */
export const tokenVars = (t: ThemeTokens): React.CSSProperties =>
  ({
    '--paper-rgb': hexToTriplet(t.bg),
    '--card-rgb': hexToTriplet(t.surface),
    '--card-muted-rgb': hexToTriplet(t.surfaceMuted),
    '--ink-rgb': hexToTriplet(t.text),
    '--ink-muted-rgb': hexToTriplet(t.muted),
    '--line-rgb': hexToTriplet(t.border),
    '--accent-rgb': hexToTriplet(t.accent),
    '--on-accent-rgb': hexToTriplet(t.onAccent),
    '--danger-rgb': hexToTriplet(t.danger),
    '--on-danger-rgb': hexToTriplet(t.onDanger),
    '--highlight': t.highlight,
  }) as React.CSSProperties;

const SECTION_LABELS: Record<keyof WallpaperConfig['visibleSections'], string> = {
  theme: 'Theme',
  priorities: 'Priorities',
  letter: 'Letter',
  energyGivers: 'Energy Givers',
  notDoing: 'Not Doing',
  anchors: 'Anchors',
  customMessage: 'Custom Message',
};

const WallpaperGenerator: React.FC<WallpaperGeneratorProps> = ({ data: rawData, onClose }) => {
  // Private sections never reach the wallpaper.
  const data = useMemo(() => sanitizeForExport(rawData), [rawData]);
  const [activeMobileView, setActiveMobileView] = useState<'composer' | 'preview'>('composer');
  const [config, setConfig] = useState<WallpaperConfig>({
    device: 'desktop',
    placement: 'center',
    isDarkMode: false,
    visibleSections: {
      theme: true,
      priorities: true,
      letter: false,
      energyGivers: true,
      notDoing: false,
      anchors: true,
      customMessage: false,
    },
    primaryFocus: 'theme',
    tone: 'expressive',
    hideTitles: false,
    customText: '',
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState('');
  const previewRef = useRef<HTMLDivElement>(null);

  // The wallpaper follows the canvas theme; the dark toggle swaps in the
  // Midnight tokens. Either way text/background come as a readable pair.
  const tokens = config.isDarkMode ? STYLE_PRESETS.night : STYLE_PRESETS[data.style.preset];

  const handleDownload = async () => {
    if (!previewRef.current || isGenerating) return;
    setIsGenerating(true);
    setError('');
    await new Promise((r) => setTimeout(r, 300));
    try {
      if (document.fonts?.ready) await document.fonts.ready;
      const { default: html2canvas } = await import('html2canvas');
      const canvas = await html2canvas(previewRef.current, {
        scale: 3,
        useCORS: true,
        backgroundColor: tokens.bg,
        logging: false,
      });
      const slug =
        data.theme.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') ||
        'my-year';
      const link = document.createElement('a');
      link.download = `yearcanvas-${config.device}-${slug}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (err) {
      console.error('Wallpaper generation failed', err);
      setError('The wallpaper image could not be generated in this browser.');
    } finally {
      setIsGenerating(false);
    }
  };

  const aspectClass =
    config.device === 'mobile'
      ? 'aspect-[9/16]'
      : config.device === 'tablet'
        ? 'aspect-[3/4]'
        : 'aspect-[16/9]';
  const maxWidthClass =
    config.device === 'mobile'
      ? 'max-w-[340px]'
      : config.device === 'tablet'
        ? 'max-w-[500px]'
        : 'max-w-5xl';

  const placementClass = (() => {
    const isMobile = config.device === 'mobile';
    switch (config.placement) {
      case 'top':
        return `justify-start ${isMobile ? 'pt-24' : 'pt-20'}`;
      case 'bottom':
        return `justify-end ${isMobile ? 'pb-24' : 'pb-20'}`;
      case 'left':
        return 'justify-center items-start pl-8 md:pl-16';
      case 'right':
        return 'justify-center items-end pr-8 md:pr-16';
      default:
        return 'justify-center items-center';
    }
  })();

  const toggleSection = (section: keyof WallpaperConfig['visibleSections']) =>
    setConfig((prev) => ({
      ...prev,
      visibleSections: { ...prev.visibleSections, [section]: !prev.visibleSections[section] },
    }));

  const switchRow = (
    label: string,
    checked: boolean,
    onToggle: () => void,
  ) => (
    <div className="flex items-center justify-between">
      <span className="text-sm font-bold text-ink">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={onToggle}
        className={`w-12 h-6 rounded-full relative transition-colors border border-line ${
          checked ? 'bg-accent' : 'bg-cardMuted'
        }`}
      >
        <span
          className={`absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full transition-all ${
            checked ? 'left-7 bg-onAccent' : 'left-1 bg-inkMuted'
          }`}
        />
      </button>
    </div>
  );

  const headingClass = 'text-xs font-bold uppercase tracking-[0.2em] text-inkMuted mb-4';
  const selectClass =
    'w-full p-3 bg-cardMuted text-ink border-2 border-line rounded-xl text-sm font-medium appearance-none cursor-pointer';

  return (
    <div className="fixed inset-0 z-[200] bg-paper text-ink flex flex-col md:flex-row no-print animate-fadeIn overflow-hidden">
      {/* Mobile view toggle */}
      <div className="md:hidden fixed bottom-6 left-1/2 -translate-x-1/2 flex items-center bg-card shadow-2xl rounded-full p-1.5 z-[210] border border-line">
        {(['composer', 'preview'] as const).map((view) => (
          <button
            key={view}
            type="button"
            onClick={() => setActiveMobileView(view)}
            aria-pressed={activeMobileView === view}
            className={`px-6 py-2.5 rounded-full text-xs font-black tracking-widest transition-all ${
              activeMobileView === view ? 'bg-accent text-onAccent shadow-lg' : 'text-inkMuted'
            }`}
          >
            {view === 'composer' ? 'EDIT' : 'PREVIEW'}
          </button>
        ))}
      </div>

      {/* Composer */}
      <div
        className={`w-full md:w-[380px] bg-card p-6 overflow-y-auto flex-col h-full border-r border-line shadow-2xl z-20 ${
          activeMobileView === 'preview' ? 'hidden md:flex' : 'flex'
        }`}
      >
        <div className="mb-8">
          <button
            type="button"
            onClick={onClose}
            className="text-inkMuted hover:text-ink flex items-center gap-2 text-xs font-bold mb-6 transition-colors"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
              <path d="M19 12H5m7-7l-7 7 7 7" />
            </svg>
            BACK TO CANVAS
          </button>
          <h2 className="hand-title text-4xl font-bold">Wallpaper Composer</h2>
          <p className="text-sm text-inkMuted mt-2">
            Uses your canvas style, so it matches your pages.
          </p>
        </div>

        <div className="space-y-8 flex-1 pb-24 md:pb-10">
          <section aria-label="Device">
            <h4 className={headingClass}>1. Choose device</h4>
            <div className="grid grid-cols-3 gap-2">
              {(['desktop', 'mobile', 'tablet'] as WallpaperDevice[]).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setConfig({ ...config, device: d })}
                  aria-pressed={config.device === d}
                  className={`py-3 rounded-xl border-2 text-xs font-black tracking-widest transition-all ${
                    config.device === d
                      ? 'border-accent bg-accent text-onAccent'
                      : 'border-line text-inkMuted hover:text-ink'
                  }`}
                >
                  {d.toUpperCase()}
                </button>
              ))}
            </div>
          </section>

          <section aria-label="Content selection">
            <h4 className={headingClass}>2. Content selection</h4>
            <div className="grid grid-cols-1 gap-2">
              {(Object.keys(config.visibleSections) as (keyof WallpaperConfig['visibleSections'])[]).map(
                (key) => {
                  const val = config.visibleSections[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => toggleSection(key)}
                      aria-pressed={val}
                      className={`w-full flex items-center justify-between p-3.5 rounded-xl border-2 transition-all ${
                        val ? 'border-accent bg-cardMuted' : 'border-line opacity-70 hover:opacity-100'
                      }`}
                    >
                      <span className="text-sm font-bold">{SECTION_LABELS[key]}</span>
                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center ${
                          val ? 'bg-accent text-onAccent' : 'bg-cardMuted border border-line'
                        }`}
                        aria-hidden="true"
                      >
                        {val && (
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        )}
                      </span>
                    </button>
                  );
                },
              )}
            </div>
          </section>

          <section aria-label="Primary focus">
            <h4 className={headingClass}>3. Primary focus</h4>
            <label className="sr-only" htmlFor="wallpaper-focus">
              Primary focus
            </label>
            <select
              id="wallpaper-focus"
              value={config.primaryFocus}
              onChange={(e) => setConfig({ ...config, primaryFocus: e.target.value as WallpaperFocus })}
              className={selectClass}
            >
              <option value="none">Balanced Overview</option>
              <option value="theme">Emphasize Theme</option>
              <option value="priorities">Emphasize Priorities</option>
              <option value="message">Emphasize Reminder</option>
            </select>
          </section>

          {config.visibleSections.customMessage && (
            <section aria-label="Custom reminder" className="animate-fadeIn">
              <h4 className={headingClass}>Custom reminder</h4>
              <label className="sr-only" htmlFor="wallpaper-custom">
                Custom reminder text
              </label>
              <input
                id="wallpaper-custom"
                type="text"
                value={config.customText}
                onChange={(e) => setConfig({ ...config, customText: e.target.value })}
                placeholder="Slow is still progress..."
                className="w-full p-4 bg-cardMuted text-ink border-2 border-line rounded-xl text-sm font-medium"
              />
            </section>
          )}

          <div className="grid grid-cols-2 gap-4">
            <section aria-label="Placement">
              <h4 className={headingClass}>Placement</h4>
              <label className="sr-only" htmlFor="wallpaper-placement">
                Placement
              </label>
              <select
                id="wallpaper-placement"
                value={config.placement}
                onChange={(e) =>
                  setConfig({ ...config, placement: e.target.value as WallpaperConfig['placement'] })
                }
                className={selectClass}
              >
                <option value="top">Top</option>
                <option value="center">Center</option>
                <option value="bottom">Bottom</option>
                <option value="left">Left</option>
                <option value="right">Right</option>
              </select>
            </section>
            <section aria-label="Tone">
              <h4 className={headingClass}>Tone</h4>
              <button
                type="button"
                onClick={() =>
                  setConfig({ ...config, tone: config.tone === 'quiet' ? 'expressive' : 'quiet' })
                }
                aria-pressed={config.tone === 'expressive'}
                className={`w-full py-3 rounded-xl border-2 text-xs font-black tracking-widest transition-all ${
                  config.tone === 'expressive'
                    ? 'bg-accent text-onAccent border-accent'
                    : 'bg-cardMuted text-ink border-line'
                }`}
              >
                {config.tone.toUpperCase()}
              </button>
            </section>
          </div>

          <section aria-label="Display options" className="space-y-4 pt-6 border-t border-line">
            {switchRow('Dark background', config.isDarkMode, () =>
              setConfig({ ...config, isDarkMode: !config.isDarkMode }),
            )}
            {switchRow('Hide section titles', config.hideTitles, () =>
              setConfig({ ...config, hideTitles: !config.hideTitles }),
            )}
          </section>
        </div>

        <div className="pt-6 mt-auto border-t border-line bg-card sticky bottom-0 z-30 hidden md:block">
          <p className="text-sm italic text-inkMuted mb-4 text-center">
            “This is what you’ll see every day. Does it feel supportive?”
          </p>
          {error && (
            <p className="text-sm font-medium text-danger text-center mb-3" role="alert">
              {error}
            </p>
          )}
          <button
            type="button"
            onClick={handleDownload}
            disabled={isGenerating}
            className={`w-full bg-accent text-onAccent py-5 rounded-full hand-title text-3xl hover:opacity-90 transition-opacity shadow-2xl flex items-center justify-center gap-3 ${
              isGenerating ? 'opacity-70 cursor-wait' : ''
            }`}
          >
            {isGenerating ? 'Saving…' : 'Download Image'}
          </button>
        </div>
      </div>

      {/* Preview stage */}
      <div
        className={`flex-1 p-4 md:p-12 lg:p-20 items-center justify-center overflow-auto bg-cardMuted relative ${
          activeMobileView === 'composer' ? 'hidden md:flex' : 'flex'
        }`}
      >
        <div
          ref={previewRef}
          className={`${aspectClass} ${maxWidthClass} w-full relative shadow-2xl overflow-hidden transition-all duration-700`}
          style={{
            ...tokenVars(tokens),
            backgroundColor: tokens.bg,
            color: tokens.text,
            textAlign:
              config.placement === 'left' ? 'left' : config.placement === 'right' ? 'right' : 'center',
          }}
        >
          <div className="absolute inset-0 paper-texture pointer-events-none z-0" aria-hidden="true" />
          <div className={`relative z-10 flex flex-col w-full h-full ${placementClass}`}>
            {config.device === 'mobile' && (
              <div
                className="absolute top-0 w-full px-10 py-10 flex justify-between items-center text-inkMuted pointer-events-none z-20"
                aria-hidden="true"
              >
                <div className="text-2xl font-black tracking-tight">09:41</div>
                <div className="flex gap-2">
                  <div className="w-5 h-2 rounded-full border border-current" />
                  <div className="w-2 h-2 rounded-full bg-current" />
                </div>
              </div>
            )}

            <div
              className={`relative z-10 w-full px-8 md:px-12 py-4 space-y-2 max-h-full overflow-hidden ${
                config.placement === 'left' || config.placement === 'right' ? 'max-w-md' : 'max-w-2xl mx-auto'
              }`}
            >
              {config.visibleSections.customMessage && config.customText && (
                <div className={config.primaryFocus === 'message' ? 'mb-10' : ''}>
                  {!config.hideTitles && (
                    <span className="text-xs uppercase tracking-[0.4em] font-black text-inkMuted">
                      A Reminder
                    </span>
                  )}
                  <p
                    className={`handwritten leading-snug break-words ${
                      config.primaryFocus === 'message'
                        ? 'text-4xl md:text-5xl italic font-bold'
                        : 'text-2xl'
                    }`}
                  >
                    “{config.customText}”
                  </p>
                </div>
              )}

              {config.visibleSections.theme && data.theme.trim() && (
                <div className={config.primaryFocus === 'theme' ? 'my-4' : ''}>
                  {!config.hideTitles && (
                    <span className="text-xs uppercase tracking-[0.5em] font-black text-inkMuted">
                      Theme of my year
                    </span>
                  )}
                  <h1
                    className={`hand-title font-black leading-[1.05] break-words text-ink ${
                      config.primaryFocus === 'theme' ? 'text-5xl' : 'text-3xl md:text-4xl'
                    }`}
                  >
                    {data.theme}
                  </h1>
                  {config.visibleSections.anchors && data.themeAnchor && config.tone === 'expressive' && (
                    <div className="flex justify-center mt-6">
                      <MemoryAnchorView anchor={data.themeAnchor} compact />
                    </div>
                  )}
                  <div className="flex justify-center gap-3 text-inkMuted pt-1 pb-0" aria-hidden="true">
                    <Doodles.Star /> <Doodles.Heart /> <Doodles.Star />
                  </div>
                </div>
              )}

              {config.visibleSections.priorities && data.priorities.some((p) => p.trim()) && (
                <div className={config.primaryFocus === 'priorities' ? 'my-8' : ''}>
                  {!config.hideTitles && (
                    <span className="text-xs uppercase tracking-[0.4em] font-black text-inkMuted">
                      Intentions
                    </span>
                  )}
                  <div
                    className={`flex flex-col gap-2 mt-2 ${
                      config.placement === 'center'
                        ? 'items-center'
                        : config.placement === 'left'
                          ? 'items-start'
                          : 'items-end'
                    }`}
                  >
                    {data.priorities
                      .map((p, i) => ({ text: p.trim(), step: (data.prioritySteps[i] || '').trim() }))
                      .filter((p) => p.text)
                      .map((p, i) => (
                        <div key={i} className="max-w-full px-4">
                          <div
                            className={`handwritten border-b border-line pb-1 break-words ${
                              config.primaryFocus === 'priorities'
                                ? 'text-xl md:text-2xl font-bold'
                                : 'text-base md:text-lg'
                            }`}
                          >
                            {p.text}
                          </div>
                          {p.step && (
                            <div className="handwritten text-base text-inkMuted mt-0.5">
                              First step: {p.step}
                            </div>
                          )}
                        </div>
                      ))}
                  </div>
                </div>
              )}

              {config.visibleSections.notDoing && data.notDoing.some((d) => d.trim()) && (
                <div className="pt-4">
                  {!config.hideTitles && (
                    <span className="text-xs uppercase tracking-[0.2em] font-black text-inkMuted">
                      Letting Go
                    </span>
                  )}
                  <div className="handwritten text-lg italic mt-2 text-inkMuted break-words">
                    {data.notDoing.filter((d) => d.trim()).slice(0, 2).join('  •  ')}
                  </div>
                </div>
              )}

              {config.visibleSections.energyGivers &&
                data.energyMap.givesEnergy.some((e) => e.trim()) && (
                  <p className="handwritten text-base text-inkMuted break-words">
                    Energy: {data.energyMap.givesEnergy.filter((e) => e.trim()).join('  \u2022  ')}
                  </p>
                )}

              {config.visibleSections.letter && data.letter.trim() && (
                <div className="mt-8 pt-8 border-t border-line max-w-sm mx-auto">
                  <p className="handwritten text-lg italic leading-relaxed line-clamp-3 text-inkMuted">
                    “{data.letter}”
                  </p>
                </div>
              )}
            </div>

            <div
              className={`w-full text-xs uppercase tracking-[0.8em] font-black text-inkMuted pt-3 pb-4 ${
                config.placement === 'left'
                  ? 'pl-12 text-left'
                  : config.placement === 'right'
                    ? 'pr-12 text-right'
                    : 'text-center'
              }`}
            >
              YearCanvas · {new Date().getFullYear() + 1}
            </div>
          </div>
        </div>

        {/* Mobile download */}
        <div className="md:hidden absolute top-6 right-6 flex flex-col items-end gap-2">
          <button
            type="button"
            onClick={handleDownload}
            disabled={isGenerating}
            aria-label="Download wallpaper image"
            className={`w-14 h-14 bg-accent text-onAccent rounded-full flex items-center justify-center shadow-2xl active:scale-95 transition-all ${
              isGenerating ? 'opacity-70' : ''
            }`}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
          </button>
          {error && (
            <p className="text-sm font-medium text-danger bg-card border border-line rounded-xl px-3 py-2 max-w-[16rem]" role="alert">
              {error}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default WallpaperGenerator;

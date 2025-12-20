
import React, { useState, useRef } from 'react';
import { CanvasData, WallpaperConfig, WallpaperDevice, WallpaperFocus, WallpaperTone } from '../types';
import { Doodles } from '../constants';
import { MemoryAnchorView } from './MemoryAnchorView';

interface WallpaperGeneratorProps {
  data: CanvasData;
  onClose: () => void;
}

const WallpaperGenerator: React.FC<WallpaperGeneratorProps> = ({ data, onClose }) => {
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
  const previewRef = useRef<HTMLDivElement>(null);

  const handleDownload = async () => {
    if (!previewRef.current) return;
    setIsGenerating(true);
    await new Promise(r => setTimeout(r, 150));

    try {
      // @ts-ignore
      const canvas = await html2canvas(previewRef.current, {
        scale: 2,
        useCORS: true,
        // Enforce the current background color instead of forcing white
        backgroundColor: config.isDarkMode ? '#1a1a1a' : '#fdfcf0',
      });
      
      const link = document.createElement('a');
      link.download = `my-${data.theme || 'ritual'}-wallpaper.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (err) {
      console.error("Wallpaper generation failed", err);
    } finally {
      setIsGenerating(false);
    }
  };

  const getAspectRatio = () => {
    switch(config.device) {
      case 'mobile': return 'aspect-[9/16]';
      case 'tablet': return 'aspect-[3/4]';
      default: return 'aspect-[16/9]';
    }
  };

  const getMaxWidth = () => {
    switch(config.device) {
      case 'mobile': return 'max-w-[280px]';
      case 'tablet': return 'max-w-[400px]';
      default: return 'max-w-4xl';
    }
  };

  const getPlacementClass = () => {
    let classes = 'flex flex-col ';
    switch(config.placement) {
      case 'top': classes += 'justify-start pt-16'; break;
      case 'bottom': classes += 'justify-end pb-16'; break;
      case 'left': classes += 'justify-center items-start pl-12'; break;
      case 'right': classes += 'justify-center items-end pr-12'; break;
      default: classes += 'justify-center items-center'; break;
    }
    return classes;
  };

  const toggleSection = (section: keyof WallpaperConfig['visibleSections']) => {
    setConfig(prev => ({
      ...prev,
      visibleSections: { ...prev.visibleSections, [section]: !prev.visibleSections[section] }
    }));
  };

  return (
    <div className="fixed inset-0 z-[200] bg-gray-900/95 backdrop-blur-xl flex flex-col md:flex-row no-print animate-fadeIn overflow-hidden">
      {/* Composer Toolbar */}
      <div className="w-full md:w-96 bg-white p-6 overflow-y-auto flex flex-col h-full border-r border-gray-100 shadow-2xl">
        <div className="mb-6">
          <button onClick={onClose} className="text-gray-400 hover:text-gray-800 flex items-center gap-2 text-xs font-bold mb-4 transition-colors">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M19 12H5m7-7l-7 7 7 7"/></svg>
            EXIT COMPOSER
          </button>
          <h2 className="hand-title text-4xl font-bold text-gray-900">Wallpaper Composer</h2>
        </div>

        <div className="space-y-6 flex-1 pb-12">
          {/* Format */}
          <section>
            <h4 className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-3">1. FORMAT</h4>
            <div className="grid grid-cols-3 gap-2">
              {(['desktop', 'mobile', 'tablet'] as WallpaperDevice[]).map(d => (
                <button 
                  key={d}
                  onClick={() => setConfig({ ...config, device: d })}
                  className={`py-2 px-1 rounded-lg border-2 text-[10px] font-black tracking-tighter transition-all ${config.device === d ? 'border-gray-900 bg-gray-50' : 'border-gray-100 text-gray-300'}`}
                >
                  {d.toUpperCase()}
                </button>
              ))}
            </div>
          </section>

          {/* Visibility */}
          <section>
            <h4 className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-3">2. CONTENT SELECTION</h4>
            <div className="space-y-2">
              {Object.entries(config.visibleSections).map(([key, val]) => (
                <button 
                  key={key}
                  onClick={() => toggleSection(key as any)}
                  className={`w-full flex items-center justify-between p-3 rounded-xl border-2 transition-all ${val ? 'border-gray-900 bg-gray-50' : 'border-gray-100 opacity-40'}`}
                >
                  <span className="text-xs font-bold capitalize text-gray-800">
                    {key.replace(/([A-Z])/g, ' $1')}
                  </span>
                  <div className={`w-4 h-4 rounded-full flex items-center justify-center ${val ? 'bg-gray-900 text-white' : 'bg-gray-100'}`}>
                    {val && <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4"><polyline points="20 6 9 17 4 12"/></svg>}
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* Primary Focus */}
          <section>
            <h4 className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-3">3. PRIMARY FOCUS</h4>
            <select 
              value={config.primaryFocus}
              onChange={(e) => setConfig({ ...config, primaryFocus: e.target.value as WallpaperFocus })}
              className="w-full p-3 bg-gray-50 border-2 border-gray-100 rounded-xl text-xs font-bold outline-none focus:border-gray-900"
            >
              <option value="none">Balanced Overview</option>
              <option value="theme">Emphasize Theme</option>
              <option value="priorities">Emphasize Priorities</option>
              <option value="message">Emphasize Reminder</option>
            </select>
          </section>

          {/* Placement & Tone */}
          <div className="grid grid-cols-2 gap-4">
            <section>
              <h4 className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-3">PLACEMENT</h4>
              <select 
                value={config.placement}
                onChange={(e) => setConfig({ ...config, placement: e.target.value as any })}
                className="w-full p-2 bg-gray-50 border-2 border-gray-100 rounded-lg text-xs outline-none"
              >
                <option value="top">Top</option>
                <option value="center">Center</option>
                <option value="bottom">Bottom</option>
                <option value="left">Left</option>
                <option value="right">Right</option>
              </select>
            </section>
            <section>
              <h4 className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-3">TONE</h4>
              <button 
                onClick={() => setConfig({ ...config, tone: config.tone === 'quiet' ? 'expressive' : 'quiet' })}
                className={`w-full py-2 rounded-lg border-2 text-[10px] font-bold transition-all ${config.tone === 'expressive' ? 'bg-gray-900 text-white border-gray-900' : 'bg-gray-50 text-gray-600 border-gray-100'}`}
              >
                {config.tone.toUpperCase()}
              </button>
            </section>
          </div>

          {/* Custom Text */}
          {config.visibleSections.customMessage && (
            <section className="animate-fadeIn">
              <h4 className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-3">CUSTOM REMINDER</h4>
              <input 
                type="text"
                value={config.customText}
                onChange={(e) => setConfig({ ...config, customText: e.target.value })}
                placeholder="e.g. Slow is still progress..."
                className="w-full p-3 bg-gray-50 border-2 border-gray-100 rounded-xl text-xs font-medium outline-none focus:border-gray-900"
              />
            </section>
          )}

          {/* Settings Toggles */}
          <section className="space-y-3 pt-4 border-t border-gray-100">
             <button 
               onClick={() => setConfig({ ...config, isDarkMode: !config.isDarkMode })}
               className="flex items-center gap-3 text-xs font-bold text-gray-600 hover:text-gray-900 transition-colors"
             >
               <div className={`w-10 h-5 rounded-full relative transition-colors ${config.isDarkMode ? 'bg-gray-900' : 'bg-gray-200'}`}>
                 <div className={`absolute top-1 w-3 h-3 rounded-full bg-white transition-all ${config.isDarkMode ? 'left-6' : 'left-1'}`} />
               </div>
               Dark Background
             </button>
             <button 
               onClick={() => setConfig({ ...config, hideTitles: !config.hideTitles })}
               className="flex items-center gap-3 text-xs font-bold text-gray-600 hover:text-gray-900 transition-colors"
             >
               <div className={`w-10 h-5 rounded-full relative transition-colors ${config.hideTitles ? 'bg-gray-900' : 'bg-gray-200'}`}>
                 <div className={`absolute top-1 w-3 h-3 rounded-full bg-white transition-all ${config.hideTitles ? 'left-6' : 'left-1'}`} />
               </div>
               Hide Section Titles
             </button>
          </section>
        </div>

        <div className="pt-6 mt-auto border-t border-gray-100">
          <p className="text-[10px] italic text-gray-400 mb-4 leading-relaxed">“This is what you’ll see every day. Does it feel supportive?”</p>
          <button 
            onClick={handleDownload}
            disabled={isGenerating}
            className={`w-full bg-gray-900 text-white py-4 rounded-full hand-title text-2xl hover:bg-black transition-all shadow-xl hover:-translate-y-1 active:translate-y-0 active:shadow-md ${isGenerating ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {isGenerating ? 'Saving...' : 'Download Image'}
          </button>
        </div>
      </div>

      {/* Preview Stage */}
      <div className="flex-1 p-6 md:p-16 flex items-center justify-center overflow-auto bg-gray-200/50 paper-texture">
        <div 
          ref={previewRef}
          className={`${getAspectRatio()} ${getMaxWidth()} w-full relative shadow-[0_40px_100px_rgba(0,0,0,0.2)] overflow-hidden transition-all duration-700`}
          style={{ 
            backgroundColor: config.isDarkMode ? '#1a1a1a' : '#fdfcf0',
            textAlign: config.placement === 'left' ? 'left' : config.placement === 'right' ? 'right' : 'center'
          }}
        >
          {/* Dedicated Background Layer for Export Consistency */}
          <div className="absolute inset-0 paper-texture opacity-100 pointer-events-none z-0" />
          
          <div className={`${getPlacementClass()} relative w-full h-full z-10`} style={{ color: config.isDarkMode ? '#f5f5f5' : 'var(--text-main)' }}>
            {/* Safe Zones for Mobile */}
            {config.device === 'mobile' && (
              <div className="absolute top-10 w-full px-10 flex justify-between items-center opacity-20 pointer-events-none">
                <div className="text-3xl font-black tracking-tighter">12:30</div>
                <div className="flex gap-1.5">
                  <div className="w-5 h-5 rounded-full border-2 border-current" />
                  <div className="w-5 h-1.5 rounded-full bg-current" />
                </div>
              </div>
            )}

            <div className={`w-full px-10 space-y-6 ${config.placement === 'left' || config.placement === 'right' ? 'max-w-md' : 'max-w-2xl'}`}>
              
              {/* Custom Text / Reminder */}
              {config.visibleSections.customMessage && config.customText && (
                <div className={`space-y-1 transition-all duration-500 ${config.primaryFocus === 'message' ? 'scale-110 mb-8' : 'opacity-60'}`}>
                  <span className="text-[8px] uppercase tracking-[0.2em] font-black opacity-30">A Reminder</span>
                  <p className={`handwritten leading-tight ${config.primaryFocus === 'message' ? 'text-4xl italic font-bold' : 'text-xl'}`}>
                    "{config.customText}"
                  </p>
                  {config.primaryFocus === 'message' && <div className="h-1 w-12 bg-current opacity-30 mx-auto mt-2" />}
                </div>
              )}

              {/* Theme Section */}
              {config.visibleSections.theme && data.theme && (
                <div className={`space-y-1 transition-all duration-700 ${config.primaryFocus === 'theme' ? 'scale-125 my-10' : ''}`}>
                  {!config.hideTitles && <span className="text-[8px] uppercase tracking-[0.3em] font-black opacity-20">My Year of</span>}
                  <h1 className={`hand-title font-black leading-none break-words ${config.primaryFocus === 'theme' ? 'text-6xl md:text-8xl' : 'text-3xl md:text-5xl opacity-80'}`}>
                    {data.theme}
                  </h1>
                  {config.visibleSections.anchors && data.themeAnchor && config.tone === 'expressive' && (
                    <div className="flex justify-center mt-2 scale-50 opacity-40 group">
                      <MemoryAnchorView anchor={data.themeAnchor} compact onEdit={()=>{}} onRemove={()=>{}} />
                    </div>
                  )}
                  <div className="flex justify-center gap-1 opacity-10 py-2">
                    <Doodles.Star /> <Doodles.Heart />
                  </div>
                </div>
              )}

              {/* Priorities Section */}
              {config.visibleSections.priorities && data.priorities.some(p => p.trim()) && (
                <div className={`space-y-3 transition-all duration-500 ${config.primaryFocus === 'priorities' ? 'scale-110 my-8' : 'opacity-70'}`}>
                  {!config.hideTitles && <span className="text-[8px] uppercase tracking-[0.2em] font-black opacity-30">Intentions</span>}
                  <div className={`flex flex-col gap-1.5 ${config.placement === 'center' ? 'items-center' : config.placement === 'left' ? 'items-start' : 'items-end'}`}>
                    {data.priorities.filter(p => p.trim()).map((p, i) => (
                      <div key={i} className={`handwritten border-b border-current/10 pb-1 max-w-full truncate px-2 ${config.primaryFocus === 'priorities' ? 'text-2xl md:text-3xl font-bold' : 'text-lg md:text-xl'}`}>
                        {p}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Not Doing Section */}
              {config.visibleSections.notDoing && data.notDoing.some(d => d.trim()) && (
                <div className="opacity-40 animate-fadeIn">
                  {!config.hideTitles && <span className="text-[8px] uppercase tracking-[0.1em] font-black opacity-30">Leaving Behind</span>}
                  <div className="handwritten text-sm italic truncate mt-1">
                    {data.notDoing.filter(d => d.trim()).slice(0, 2).join(' • ')}
                  </div>
                </div>
              )}

              {/* Energy Section */}
              {config.visibleSections.energyGivers && data.energyMap.givesEnergy.some(e => e.trim()) && (
                <div className="opacity-30 flex items-center gap-4 justify-center py-4">
                  <div className="h-px bg-current flex-1 opacity-10" />
                  <span className="text-[7px] font-black uppercase tracking-widest whitespace-nowrap">Rooted in Energy</span>
                  <div className="h-px bg-current flex-1 opacity-10" />
                </div>
              )}

              {/* Letter Section */}
              {config.visibleSections.letter && data.letter && (
                <div className="mt-6 pt-6 border-t border-current/5 max-w-xs mx-auto animate-fadeIn">
                  <p className="handwritten text-md italic opacity-25 line-clamp-3">
                    "{data.letter}"
                  </p>
                </div>
              )}
            </div>

            {/* Device Footer */}
            <div className={`absolute bottom-6 w-full text-[7px] uppercase tracking-[0.5em] font-black opacity-10 ${config.placement === 'left' ? 'left-10 text-left' : config.placement === 'right' ? 'right-10 text-right' : 'text-center'}`}>
              {new Date().getFullYear() + 1} Ritual
            </div>
            
            {/* Subtle Tone Accents */}
            {config.tone === 'expressive' && (
              <>
                <div className="absolute -top-10 -left-10 w-40 h-40 bg-current opacity-[0.02] rounded-full blur-3xl pointer-events-none" />
                <div className="absolute -bottom-10 -right-10 w-60 h-60 bg-current opacity-[0.03] rounded-full blur-3xl pointer-events-none" />
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default WallpaperGenerator;

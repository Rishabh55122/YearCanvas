
import React, { useState, useRef } from 'react';
import { CanvasData, WallpaperConfig, WallpaperDevice, WallpaperFocus, WallpaperTone } from '../types';
import { Doodles } from '../constants';
import { MemoryAnchorView } from './MemoryAnchorView';

interface WallpaperGeneratorProps {
  data: CanvasData;
  onClose: () => void;
}

const WallpaperGenerator: React.FC<WallpaperGeneratorProps> = ({ data, onClose }) => {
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
  const previewRef = useRef<HTMLDivElement>(null);

  const handleDownload = async () => {
    if (!previewRef.current) return;
    setIsGenerating(true);
    // Give time for UI to settle
    await new Promise(r => setTimeout(r, 300));

    try {
      // @ts-ignore
      const canvas = await html2canvas(previewRef.current, {
        scale: 3, // Higher scale for crispness
        useCORS: true,
        backgroundColor: config.isDarkMode ? '#1a1a1a' : '#fdfcf0',
      });
      
      const link = document.createElement('a');
      link.download = `ritual-${config.device}-${data.theme || 'plan'}.png`;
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
      case 'mobile': return 'max-w-[320px] xs:max-w-[340px]';
      case 'tablet': return 'max-w-[500px]';
      default: return 'max-w-5xl';
    }
  };

  const getPlacementClass = () => {
    let classes = 'flex flex-col w-full h-full ';
    const isMobileDevice = config.device === 'mobile';
    
    switch(config.placement) {
      case 'top': classes += `justify-start ${isMobileDevice ? 'pt-24' : 'pt-20'}`; break;
      case 'bottom': classes += `justify-end ${isMobileDevice ? 'pb-24' : 'pb-20'}`; break;
      case 'left': classes += 'justify-center items-start pl-8 md:pl-16'; break;
      case 'right': classes += 'justify-center items-end pr-8 md:pr-16'; break;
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
    <div className="fixed inset-0 z-[200] bg-gray-100/40 backdrop-blur-xl flex flex-col md:flex-row no-print animate-fadeIn overflow-hidden">
      
      {/* View Toggle (Mobile Only) */}
      <div className="md:hidden fixed bottom-6 left-1/2 -translate-x-1/2 flex items-center bg-white/90 backdrop-blur shadow-2xl rounded-full p-1.5 z-[210] border border-gray-200 ring-4 ring-black/5">
        <button 
          onClick={() => setActiveMobileView('composer')}
          className={`px-6 py-2.5 rounded-full text-xs font-black tracking-widest transition-all ${activeMobileView === 'composer' ? 'bg-gray-900 text-white shadow-lg' : 'text-gray-400'}`}
        >
          EDIT
        </button>
        <button 
          onClick={() => setActiveMobileView('preview')}
          className={`px-6 py-2.5 rounded-full text-xs font-black tracking-widest transition-all ${activeMobileView === 'preview' ? 'bg-gray-900 text-white shadow-lg' : 'text-gray-400'}`}
        >
          PREVIEW
        </button>
      </div>

      {/* Composer Toolbar */}
      <div className={`w-full md:w-[380px] bg-white p-6 overflow-y-auto flex flex-col h-full border-r border-gray-200 shadow-2xl z-20 ${activeMobileView === 'preview' ? 'hidden md:flex' : 'flex'}`}>
        <div className="mb-8">
          <button onClick={onClose} className="text-gray-400 hover:text-gray-900 flex items-center gap-2 text-xs font-bold mb-6 transition-colors group">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="group-hover:-translate-x-1 transition-transform"><path d="M19 12H5m7-7l-7 7 7 7"/></svg>
            BACK TO CANVAS
          </button>
          <h2 className="hand-title text-4xl font-bold text-gray-900">Wallpaper Composer</h2>
        </div>

        <div className="space-y-8 flex-1 pb-24 md:pb-10">
          {/* Format */}
          <section>
            <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400 mb-4">1. CHOOSE DEVICE</h4>
            <div className="grid grid-cols-3 gap-2">
              {(['desktop', 'mobile', 'tablet'] as WallpaperDevice[]).map(d => (
                <button 
                  key={d}
                  onClick={() => setConfig({ ...config, device: d })}
                  className={`py-3 rounded-xl border-2 text-[10px] font-black tracking-widest transition-all ${config.device === d ? 'border-gray-900 bg-gray-900 text-white' : 'border-gray-100 text-gray-400 hover:border-gray-300'}`}
                >
                  {d.toUpperCase()}
                </button>
              ))}
            </div>
          </section>

          {/* Visibility */}
          <section>
            <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400 mb-4">2. CONTENT SELECTION</h4>
            <div className="grid grid-cols-1 gap-2">
              {Object.entries(config.visibleSections).map(([key, val]) => (
                <button 
                  key={key}
                  onClick={() => toggleSection(key as any)}
                  className={`w-full flex items-center justify-between p-3.5 rounded-xl border-2 transition-all group ${val ? 'border-gray-900 bg-white ring-4 ring-gray-900/5' : 'border-gray-50 opacity-50 hover:opacity-100 hover:border-gray-200'}`}
                >
                  <span className="text-xs font-bold text-gray-700">
                    {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                  </span>
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center transition-colors ${val ? 'bg-gray-900 text-white' : 'bg-gray-100'}`}>
                    {val && <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4"><polyline points="20 6 9 17 4 12"/></svg>}
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* Primary Focus */}
          <section>
            <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400 mb-4">3. PRIMARY FOCUS</h4>
            <div className="relative">
              <select 
                value={config.primaryFocus}
                onChange={(e) => setConfig({ ...config, primaryFocus: e.target.value as WallpaperFocus })}
                className="w-full p-4 bg-gray-50 border-2 border-gray-100 rounded-xl text-xs font-bold outline-none focus:border-gray-900 appearance-none cursor-pointer"
              >
                <option value="none">Balanced Overview</option>
                <option value="theme">Emphasize Theme</option>
                <option value="priorities">Emphasize Priorities</option>
                <option value="message">Emphasize Reminder</option>
              </select>
              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none opacity-30">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M6 9l6 6 6-6"/></svg>
              </div>
            </div>
          </section>

          {/* Custom Text */}
          {config.visibleSections.customMessage && (
            <section className="animate-fadeIn">
              <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400 mb-4">CUSTOM REMINDER</h4>
              <input 
                type="text"
                value={config.customText}
                onChange={(e) => setConfig({ ...config, customText: e.target.value })}
                placeholder="Slow is still progress..."
                className="w-full p-4 bg-gray-50 border-2 border-gray-100 rounded-xl text-xs font-medium outline-none focus:border-gray-900 transition-all"
              />
            </section>
          )}

          {/* Placement & Tone */}
          <div className="grid grid-cols-2 gap-4">
            <section>
              <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400 mb-4">PLACEMENT</h4>
              <div className="relative">
                <select 
                  value={config.placement}
                  onChange={(e) => setConfig({ ...config, placement: e.target.value as any })}
                  className="w-full p-3 bg-gray-50 border-2 border-gray-100 rounded-xl text-xs outline-none appearance-none cursor-pointer"
                >
                  <option value="top">Top</option>
                  <option value="center">Center</option>
                  <option value="bottom">Bottom</option>
                  <option value="left">Left</option>
                  <option value="right">Right</option>
                </select>
                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none opacity-30">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M6 9l6 6 6-6"/></svg>
                </div>
              </div>
            </section>
            <section>
              <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400 mb-4">TONE</h4>
              <button 
                onClick={() => setConfig({ ...config, tone: config.tone === 'quiet' ? 'expressive' : 'quiet' })}
                className={`w-full py-3 rounded-xl border-2 text-[10px] font-black tracking-widest transition-all ${config.tone === 'expressive' ? 'bg-gray-900 text-white border-gray-900 shadow-lg shadow-gray-900/10' : 'bg-gray-50 text-gray-600 border-gray-100 hover:border-gray-300'}`}
              >
                {config.tone.toUpperCase()}
              </button>
            </section>
          </div>

          {/* Toggles */}
          <section className="space-y-4 pt-6 border-t border-gray-100">
             <div className="flex items-center justify-between">
               <span className="text-xs font-bold text-gray-600">Dark Background</span>
               <button 
                 onClick={() => setConfig({ ...config, isDarkMode: !config.isDarkMode })}
                 className={`w-12 h-6 rounded-full relative transition-colors ${config.isDarkMode ? 'bg-gray-900' : 'bg-gray-200'}`}
               >
                 <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all shadow-sm ${config.isDarkMode ? 'left-7' : 'left-1'}`} />
               </button>
             </div>
             <div className="flex items-center justify-between">
               <span className="text-xs font-bold text-gray-600">Hide Section Titles</span>
               <button 
                 onClick={() => setConfig({ ...config, hideTitles: !config.hideTitles })}
                 className={`w-12 h-6 rounded-full relative transition-colors ${config.hideTitles ? 'bg-gray-900' : 'bg-gray-200'}`}
               >
                 <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all shadow-sm ${config.hideTitles ? 'left-7' : 'left-1'}`} />
               </button>
             </div>
          </section>
        </div>

        <div className="pt-8 mt-auto border-t border-gray-100 bg-white sticky bottom-0 z-30 hidden md:block">
          <p className="text-[11px] italic text-gray-400 mb-5 text-center leading-relaxed">“This is what you’ll see every day. Does it feel supportive?”</p>
          <button 
            onClick={handleDownload}
            disabled={isGenerating}
            className={`w-full bg-gray-900 text-white py-5 rounded-full hand-title text-3xl hover:bg-black transition-all shadow-2xl hover:-translate-y-1 active:translate-y-0 active:shadow-md flex items-center justify-center gap-3 ${isGenerating ? 'opacity-70 cursor-wait' : ''}`}
          >
            {isGenerating ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                Saving...
              </span>
            ) : (
              <>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                Download Image
              </>
            )}
          </button>
        </div>
      </div>

      {/* Preview Stage */}
      <div className={`flex-1 p-4 md:p-12 lg:p-20 flex items-center justify-center overflow-auto bg-gray-100/50 relative ${activeMobileView === 'composer' ? 'hidden md:flex' : 'flex'}`}>
        <div 
          ref={previewRef}
          className={`${getAspectRatio()} ${getMaxWidth()} w-full relative shadow-[0_50px_100px_rgba(0,0,0,0.15)] overflow-hidden transition-all duration-700 ease-in-out transform`}
          style={{ 
            backgroundColor: config.isDarkMode ? '#1a1a1a' : '#fdfcf0',
            textAlign: config.placement === 'left' ? 'left' : config.placement === 'right' ? 'right' : 'center'
          }}
        >
          {/* Paper Texture Overlay */}
          <div className="absolute inset-0 paper-texture opacity-100 pointer-events-none z-0" />
          
          <div className={getPlacementClass()} style={{ color: config.isDarkMode ? '#f5f5f5' : 'var(--text-main)' }}>
            
            {/* Mobile Device Status Bar Simulation */}
            {config.device === 'mobile' && (
              <div className="absolute top-0 w-full px-10 py-10 flex justify-between items-center opacity-20 pointer-events-none z-20">
                <div className="text-2xl font-black tracking-tight">09:41</div>
                <div className="flex gap-2">
                  <div className="w-5 h-2 rounded-full border border-current" />
                  <div className="w-2 h-2 rounded-full bg-current" />
                </div>
              </div>
            )}

            {/* Content Container */}
            <div className={`relative z-10 w-full px-8 md:px-12 space-y-10 transition-all duration-500 ${config.placement === 'left' || config.placement === 'right' ? 'max-w-md' : 'max-w-2xl'}`}>
              
              {/* Custom Text / Reminder */}
              {config.visibleSections.customMessage && config.customText && (
                <div className={`space-y-2 transition-all duration-500 ${config.primaryFocus === 'message' ? 'scale-110 mb-10' : 'opacity-60'}`}>
                  <span className="text-[9px] uppercase tracking-[0.4em] font-black opacity-30">A Reminder</span>
                  <p className={`handwritten leading-snug break-words ${config.primaryFocus === 'message' ? 'text-4xl md:text-5xl italic font-bold' : 'text-2xl'}`}>
                    "{config.customText}"
                  </p>
                  {config.primaryFocus === 'message' && <div className="h-1 w-16 bg-current opacity-30 mx-auto mt-4" />}
                </div>
              )}

              {/* Theme Section */}
              {config.visibleSections.theme && data.theme && (
                <div className={`space-y-2 transition-all duration-700 ${config.primaryFocus === 'theme' ? 'scale-125 my-12' : ''}`}>
                  {!config.hideTitles && <span className="text-[9px] uppercase tracking-[0.5em] font-black opacity-20">Focus Year</span>}
                  <h1 className={`hand-title font-black leading-[0.9] break-words ${config.primaryFocus === 'theme' ? 'text-7xl md:text-9xl' : 'text-4xl md:text-6xl opacity-80'}`}>
                    {data.theme}
                  </h1>
                  {config.visibleSections.anchors && data.themeAnchor && config.tone === 'expressive' && (
                    <div className={`flex justify-center mt-6 scale-75 opacity-60`}>
                      <MemoryAnchorView anchor={data.themeAnchor} compact onEdit={()=>{}} onRemove={()=>{}} />
                    </div>
                  )}
                  <div className="flex justify-center gap-3 opacity-10 py-4">
                    <Doodles.Star /> <Doodles.Heart /> <Doodles.Star />
                  </div>
                </div>
              )}

              {/* Priorities Section */}
              {config.visibleSections.priorities && data.priorities.some(p => p.trim()) && (
                <div className={`space-y-4 transition-all duration-500 ${config.primaryFocus === 'priorities' ? 'scale-110 my-10' : 'opacity-70'}`}>
                  {!config.hideTitles && <span className="text-[9px] uppercase tracking-[0.4em] font-black opacity-30">Intentions</span>}
                  <div className={`flex flex-col gap-2.5 ${config.placement === 'center' ? 'items-center' : config.placement === 'left' ? 'items-start' : 'items-end'}`}>
                    {data.priorities.filter(p => p.trim()).map((p, i) => (
                      <div key={i} className={`handwritten border-b border-current/10 pb-1.5 max-w-full truncate px-4 ${config.primaryFocus === 'priorities' ? 'text-3xl md:text-4xl font-bold' : 'text-xl md:text-2xl'}`}>
                        {p}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Not Doing Section */}
              {config.visibleSections.notDoing && data.notDoing.some(d => d.trim()) && (
                <div className="opacity-40 animate-fadeIn pt-4">
                  {!config.hideTitles && <span className="text-[9px] uppercase tracking-[0.2em] font-black opacity-30">Letting Go</span>}
                  <div className="handwritten text-lg italic truncate mt-2">
                    {data.notDoing.filter(d => d.trim()).slice(0, 2).join('  •  ')}
                  </div>
                </div>
              )}

              {/* Energy Section */}
              {config.visibleSections.energyGivers && data.energyMap.givesEnergy.some(e => e.trim()) && (
                <div className="opacity-30 flex items-center gap-6 justify-center py-8">
                  <div className="h-px bg-current flex-1 opacity-10" />
                  <span className="text-[8px] font-black uppercase tracking-[0.4em] whitespace-nowrap">Rooted & Alive</span>
                  <div className="h-px bg-current flex-1 opacity-10" />
                </div>
              )}

              {/* Letter Section */}
              {config.visibleSections.letter && data.letter && (
                <div className="mt-8 pt-8 border-t border-current/5 max-w-sm mx-auto animate-fadeIn opacity-40">
                  <p className="handwritten text-lg italic leading-relaxed line-clamp-3">
                    "{data.letter}"
                  </p>
                </div>
              )}
            </div>

            {/* Device Footer Branding */}
            <div className={`absolute bottom-8 w-full text-[8px] uppercase tracking-[0.8em] font-black opacity-10 ${config.placement === 'left' ? 'left-12 text-left' : config.placement === 'right' ? 'right-12 text-right' : 'text-center'}`}>
              {new Date().getFullYear() + 1} Ritual
            </div>
            
            {/* Artistic Tone Accents */}
            {config.tone === 'expressive' && (
              <>
                <div className="absolute -top-20 -left-20 w-64 h-64 bg-current opacity-[0.03] rounded-full blur-[100px] pointer-events-none" />
                <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-current opacity-[0.04] rounded-full blur-[120px] pointer-events-none" />
              </>
            )}
          </div>
        </div>

        {/* Mobile Download Trigger (Sticky inside Preview stage) */}
        <div className="md:hidden absolute top-6 right-6">
          <button 
            onClick={handleDownload}
            disabled={isGenerating}
            className={`w-14 h-14 bg-gray-900 text-white rounded-full flex items-center justify-center shadow-2xl active:scale-95 transition-all ${isGenerating ? 'opacity-70' : ''}`}
          >
            {isGenerating ? (
              <svg className="animate-spin h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
            ) : (
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default WallpaperGenerator;


import React, { useState } from 'react';
import { CanvasData, MemoryAnchor } from '../types';
import { Section } from './Section';
import { TwoVersions } from './TwoVersions';
import { MemoryAnchorView } from './MemoryAnchorView';
import AnchorSelector from './AnchorSelector';
import { Doodles } from '../constants';

interface CanvasProps {
  data: CanvasData;
  onUpdate: (data: Partial<CanvasData>) => void;
  onFinish: () => void;
  onReset: () => void;
  onOpenStyles: () => void;
}

const PrintText: React.FC<{ text: string; className?: string }> = ({ text, className = "" }) => (
  <div className={`whitespace-pre-wrap handwritten text-xl min-h-[1.5rem] ${className}`}>
    {text || " "}
  </div>
);

const Canvas: React.FC<CanvasProps> = ({ data, onUpdate, onFinish, onReset, onOpenStyles }) => {
  const [activeAnchorPath, setActiveAnchorPath] = useState<{ type: 'theme' | 'letter' | 'priority' | 'lifeArea', index?: number, id?: string } | null>(null);

  const updateReflection = (key: keyof typeof data.reflection, value: string) => {
    onUpdate({ reflection: { ...data.reflection, [key]: value } });
  };

  const updateLifeArea = (id: string, key: 'more' | 'less' | 'anchor', value: any) => {
    const newLifeAreas = data.lifeAreas.map(la => la.id === id ? { ...la, [key]: value } : la);
    onUpdate({ lifeAreas: newLifeAreas });
  };

  const updateEnergyList = (type: 'givesEnergy' | 'drainsEnergy', index: number, value: string) => {
    const list = [...data.energyMap[type]];
    list[index] = value;
    onUpdate({ energyMap: { ...data.energyMap, [type]: list } });
  };

  const addEnergyItem = (type: 'givesEnergy' | 'drainsEnergy') => {
    onUpdate({ energyMap: { ...data.energyMap, [type]: [...data.energyMap[type], ''] } });
  };

  const updatePriority = (index: number, value: string) => {
    const ps = [...data.priorities];
    ps[index] = value;
    onUpdate({ priorities: ps });
  };

  const handleAnchorSave = (anchor: MemoryAnchor) => {
    if (!activeAnchorPath) return;

    if (activeAnchorPath.type === 'theme') onUpdate({ themeAnchor: anchor });
    if (activeAnchorPath.type === 'letter') onUpdate({ letterAnchor: anchor });
    if (activeAnchorPath.type === 'priority' && activeAnchorPath.index !== undefined) {
      const ps = [...data.priorityAnchors];
      ps[activeAnchorPath.index] = anchor;
      onUpdate({ priorityAnchors: ps });
    }
    if (activeAnchorPath.type === 'lifeArea' && activeAnchorPath.id) {
      updateLifeArea(activeAnchorPath.id, 'anchor', anchor);
    }
    setActiveAnchorPath(null);
  };

  const handleAnchorRemove = (path: typeof activeAnchorPath) => {
    if (!path) return;
    if (path.type === 'theme') onUpdate({ themeAnchor: undefined });
    if (path.type === 'letter') onUpdate({ letterAnchor: undefined });
    if (path.type === 'priority' && path.index !== undefined) {
      const ps = [...data.priorityAnchors];
      ps[path.index] = undefined;
      onUpdate({ priorityAnchors: ps });
    }
    if (path.type === 'lifeArea' && path.id) {
      updateLifeArea(path.id, 'anchor', undefined);
    }
  };

  const getActiveAnchorValue = () => {
    if (!activeAnchorPath) return undefined;
    if (activeAnchorPath.type === 'theme') return data.themeAnchor;
    if (activeAnchorPath.type === 'letter') return data.letterAnchor;
    if (activeAnchorPath.type === 'priority') return data.priorityAnchors[activeAnchorPath.index!];
    if (activeAnchorPath.type === 'lifeArea') return data.lifeAreas.find(la => la.id === activeAnchorPath.id)?.anchor;
    return undefined;
  };

  return (
    <div className="relative min-h-screen">
      {/* Real DOM Background Layer for Export Consistency */}
      <div 
        className="fixed inset-0 z-0 paper-texture pointer-events-none" 
        style={{ backgroundColor: 'var(--bg-paper)' }}
      />
      
      <div className="relative z-10 max-w-4xl mx-auto px-4 py-12 pb-32">
        {/* Header Controls */}
        <div className="flex justify-between items-center mb-12 no-print">
          <div className="flex items-center gap-6">
            <button onClick={onReset} className="text-gray-400 hover:text-red-500 transition-colors text-sm font-medium">
              Reset
            </button>
            <button 
              onClick={onOpenStyles}
              className="flex items-center gap-2 text-gray-500 hover:text-gray-800 transition-colors text-sm font-medium"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>
              Canvas Style
            </button>
          </div>
          <button 
            onClick={onFinish}
            className="bg-gray-800 text-white px-6 py-2 rounded-full hand-title text-xl hover:bg-black transition-all"
          >
            Finish & Save
          </button>
        </div>

        {/* Section 1: Reflection */}
        <Section title="Gentle Reflection">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col">
              <label className="block text-xs font-bold mb-2 opacity-50 uppercase tracking-wider">What worked this year?</label>
              <div className="relative group flex-1">
                <textarea 
                  value={data.reflection.worked}
                  onChange={(e) => updateReflection('worked', e.target.value)}
                  className="w-full p-3 h-32 bg-black/5 border-b-2 border-dashed border-current/20 resize-none handwritten text-xl print:hidden"
                  placeholder="Momentous wins, small joys..."
                />
                <div className="hidden print:block p-3 bg-black/5 border-b-2 border-dashed border-current/20 min-h-[8rem]">
                  <PrintText text={data.reflection.worked} />
                </div>
              </div>
            </div>
            <div className="flex flex-col">
              <label className="block text-xs font-bold mb-2 opacity-50 uppercase tracking-wider">What didn't work?</label>
              <div className="relative group flex-1">
                <textarea 
                  value={data.reflection.notWorked}
                  onChange={(e) => updateReflection('notWorked', e.target.value)}
                  className="w-full p-3 h-32 bg-black/5 border-b-2 border-dashed border-current/20 resize-none handwritten text-xl print:hidden"
                  placeholder="Things to leave behind..."
                />
                <div className="hidden print:block p-3 bg-black/5 border-b-2 border-dashed border-current/20 min-h-[8rem]">
                  <PrintText text={data.reflection.notWorked} />
                </div>
              </div>
            </div>
          </div>
        </Section>

        {/* NEW Section: Two Versions of You */}
        <TwoVersions 
          data={data.twoVersions} 
          onChange={(v) => onUpdate({ twoVersions: { ...data.twoVersions, ...v } })} 
        />

        {/* Section 2: Theme */}
        <div className="my-16 text-center relative">
          <h2 className="hand-title text-4xl mb-4">The theme of my year is...</h2>
          <div className="relative inline-block w-full max-w-xl group">
            <input 
              type="text"
              value={data.theme}
              onChange={(e) => onUpdate({ theme: e.target.value })}
              className="w-full text-center handwritten text-6xl font-bold bg-transparent border-b-4 border-current/20 pb-2 placeholder-gray-200 print:hidden"
              placeholder="GROWTH"
            />
            
            <div className="absolute -top-10 -right-12 no-print flex flex-col items-center">
              {data.themeAnchor ? (
                <MemoryAnchorView 
                  anchor={data.themeAnchor} 
                  compact 
                  onEdit={() => setActiveAnchorPath({ type: 'theme' })}
                  onRemove={() => handleAnchorRemove({ type: 'theme' })}
                />
              ) : (
                <button 
                  onClick={() => setActiveAnchorPath({ type: 'theme' })}
                  className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 text-[10px] font-bold text-gray-400 border border-dashed border-gray-300 px-2 py-1 rounded-full"
                >
                  + Anchor
                </button>
              )}
            </div>
          </div>

          <div className="hidden print:block handwritten text-6xl font-bold border-b-4 border-current/20 pb-2 mx-auto max-w-xl">
            {data.theme || " "}
            {data.themeAnchor && (
              <div className="inline-block align-middle ml-4">
                <MemoryAnchorView anchor={data.themeAnchor} compact onEdit={() => {}} onRemove={() => {}} />
              </div>
            )}
          </div>
          <div className="mt-4 flex justify-center gap-2">
            <Doodles.Star /> <Doodles.Heart /> <Doodles.Star />
          </div>
        </div>

        {/* Section 3: Energy Map */}
        <Section title="Energy Map">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div className="bg-current/5 p-4 rounded-xl">
              <h3 className="hand-title text-2xl mb-4 flex items-center gap-2">
                Gives Me Energy
              </h3>
              {data.energyMap.givesEnergy.map((item, i) => (
                <div key={i} className="mb-2">
                  <input 
                    value={item}
                    onChange={(e) => updateEnergyList('givesEnergy', i, e.target.value)}
                    className="w-full bg-transparent border-b border-current/10 handwritten text-xl print:hidden"
                    placeholder="e.g. morning walks, painting"
                  />
                  <div className="hidden print:block border-b border-current/10 min-h-[1.75rem]">
                    <PrintText text={item} />
                  </div>
                </div>
              ))}
              <button onClick={() => addEnergyItem('givesEnergy')} className="text-xs opacity-60 font-bold mt-2 hover:underline no-print">+ Add Item</button>
            </div>
            <div className="bg-current/5 p-4 rounded-xl">
              <h3 className="hand-title text-2xl mb-4">Drains My Energy</h3>
              {data.energyMap.drainsEnergy.map((item, i) => (
                <div key={i} className="mb-2">
                  <input 
                    value={item}
                    onChange={(e) => updateEnergyList('drainsEnergy', i, e.target.value)}
                    className="w-full mb-2 bg-transparent border-b border-current/10 handwritten text-xl print:hidden"
                    placeholder="e.g. cluttered desk, social media"
                  />
                  <div className="hidden print:block border-b border-current/10 min-h-[1.75rem]">
                    <PrintText text={item} />
                  </div>
                </div>
              ))}
              <button onClick={() => addEnergyItem('drainsEnergy')} className="text-xs opacity-60 font-bold mt-2 hover:underline no-print">+ Add Item</button>
            </div>
          </div>
        </Section>

        {/* Section 4: Life Areas */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 my-12">
          {data.lifeAreas.map((area) => (
            <div key={area.id} className="rough-border p-4 bg-white/50 transform rotate-[-0.5deg] group relative">
              <div className="absolute top-2 right-2 no-print">
                {area.anchor ? (
                  <MemoryAnchorView 
                    anchor={area.anchor} 
                    compact 
                    onEdit={() => setActiveAnchorPath({ type: 'lifeArea', id: area.id })}
                    onRemove={() => handleAnchorRemove({ type: 'lifeArea', id: area.id })}
                  />
                ) : (
                  <button 
                    onClick={() => setActiveAnchorPath({ type: 'lifeArea', id: area.id })}
                    className="opacity-0 group-hover:opacity-100 transition-opacity text-[10px] font-bold text-gray-400 p-1 border border-dashed border-gray-300 rounded"
                  >
                    + Anchor
                  </button>
                )}
              </div>

              <h4 className="hand-title text-xl font-bold border-b-2 border-current/5 pb-1 mb-3 pr-8">{area.name}</h4>
              <div className="space-y-4">
                <div>
                  <span className="text-[10px] font-bold opacity-40 uppercase">I want more of...</span>
                  <textarea 
                    value={area.more}
                    onChange={(e) => updateLifeArea(area.id, 'more', e.target.value)}
                    className="w-full h-16 bg-current/5 p-2 text-sm handwritten text-lg resize-none rounded print:hidden"
                  />
                  <div className="hidden print:block bg-current/5 p-2 min-h-[4rem] rounded">
                    <PrintText text={area.more} className="text-lg" />
                  </div>
                </div>
                <div>
                  <span className="text-[10px] font-bold opacity-40 uppercase">I want less of...</span>
                  <textarea 
                    value={area.less}
                    onChange={(e) => updateLifeArea(area.id, 'less', e.target.value)}
                    className="w-full h-16 bg-current/5 p-2 text-sm handwritten text-lg resize-none rounded print:hidden"
                  />
                  <div className="hidden print:block bg-current/5 p-2 min-h-[4rem] rounded">
                    <PrintText text={area.less} className="text-lg" />
                  </div>
                </div>
              </div>
              {/* Print Anchor */}
              {area.anchor && (
                <div className="hidden print:block mt-2 scale-75 origin-top-left">
                  <MemoryAnchorView anchor={area.anchor} compact onEdit={()=>{}} onRemove={()=>{}} />
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Section 5: Priorities */}
        <Section title="Top 3–5 Priorities" className="bg-current/5">
          <p className="text-xs italic opacity-50 mb-4">Choose intentionally. Add an anchor if it helps you feel why it matters.</p>
          <div className="space-y-4">
            {data.priorities.map((p, i) => (
              <div key={i} className="flex items-center gap-4 group">
                <span className="hand-title text-2xl opacity-60">{i + 1}.</span>
                <div className="flex-1 relative">
                  <input 
                    value={p}
                    onChange={(e) => updatePriority(i, e.target.value)}
                    className="w-full bg-transparent border-b-2 border-current/10 handwritten text-2xl py-1 print:hidden pr-12"
                    placeholder="..."
                  />
                  <div className="absolute right-0 top-1/2 -translate-y-1/2 no-print">
                    {data.priorityAnchors[i] ? (
                      <MemoryAnchorView 
                          anchor={data.priorityAnchors[i]!} 
                          compact 
                          onEdit={() => setActiveAnchorPath({ type: 'priority', index: i })}
                          onRemove={() => handleAnchorRemove({ type: 'priority', index: i })}
                      />
                    ) : (
                      <button 
                        onClick={() => setActiveAnchorPath({ type: 'priority', index: i })}
                        className="opacity-0 group-hover:opacity-100 transition-opacity text-[8px] font-bold text-gray-400 border border-dashed px-1 rounded"
                      >
                        + Anchor
                      </button>
                    )}
                  </div>
                  <div className="hidden print:block flex-1 border-b-2 border-current/10 min-h-[2.5rem] relative">
                    <PrintText text={p} className="text-2xl" />
                    {data.priorityAnchors[i] && (
                      <div className="absolute right-0 top-0 scale-50 origin-top-right">
                        <MemoryAnchorView anchor={data.priorityAnchors[i]!} compact onEdit={()=>{}} onRemove={()=>{}} />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
            {data.priorities.length < 5 && (
              <button 
                onClick={() => {
                  onUpdate({ 
                    priorities: [...data.priorities, ''],
                    priorityAnchors: [...data.priorityAnchors, undefined]
                  });
                }}
                className="text-xs opacity-40 hover:opacity-100 no-print"
              >
                + Add another priority
              </button>
            )}
          </div>
        </Section>

        {/* Section 6: Not Doing */}
        <Section title="The “Not Doing” List">
          <p className="text-sm opacity-60 mb-4 italic">This year, I choose not to...</p>
          <textarea 
            value={data.notDoing.join('\n')}
            onChange={(e) => onUpdate({ notDoing: e.target.value.split('\n') })}
            className="w-full h-32 p-4 handwritten text-2xl bg-black/5 border-2 border-dashed border-current/10 resize-none print:hidden"
            placeholder="Saying 'no' to..."
          />
          <div className="hidden print:block p-4 bg-black/5 border-2 border-dashed border-current/10 min-h-[8rem]">
            <PrintText text={data.notDoing.join('\n')} className="text-2xl" />
          </div>
        </Section>

        {/* Section 7: Reality & Resilience */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 my-12">
          <div className="p-6 bg-current/5 rounded-3xl border-2 border-current/10 border-dotted">
            <h4 className="hand-title text-2xl mb-2 flex items-center gap-2">
              <Doodles.Warning /> What might realistically stop me?
            </h4>
            <textarea 
              value={data.resilience.stopsMe}
              onChange={(e) => onUpdate({ resilience: { ...data.resilience, stopsMe: e.target.value }})}
              className="w-full h-24 bg-transparent handwritten text-xl print:hidden"
              placeholder="Obstacles..."
            />
            <div className="hidden print:block min-h-[6rem]">
              <PrintText text={data.resilience.stopsMe} />
            </div>
          </div>
          <div className="p-6 bg-current/5 rounded-3xl border-2 border-current/10 border-dotted">
            <h4 className="hand-title text-2xl mb-2">When motivation drops...</h4>
            <textarea 
              value={data.resilience.motivationDrop}
              onChange={(e) => onUpdate({ resilience: { ...data.resilience, motivationDrop: e.target.value }})}
              className="w-full h-24 bg-transparent handwritten text-xl print:hidden"
              placeholder="My fallback ritual..."
            />
            <div className="hidden print:block min-h-[6rem]">
              <PrintText text={data.resilience.motivationDrop} />
            </div>
          </div>
        </div>

        {/* Section 8: Letter to Self */}
        <Section title="Letter to Self">
          <p className="text-sm opacity-40 mb-4">“At the end of this year, I hope you feel…”</p>
          <div className="relative group">
            <textarea 
              value={data.letter}
              onChange={(e) => onUpdate({ letter: e.target.value })}
              className="w-full h-64 p-6 bg-white/40 shadow-inner handwritten text-2xl border-none print:hidden"
              placeholder="Write your future self..."
            />
            <div className="absolute top-2 right-2 no-print">
              {data.letterAnchor ? (
                <MemoryAnchorView 
                  anchor={data.letterAnchor} 
                  onEdit={() => setActiveAnchorPath({ type: 'letter' })}
                  onRemove={() => handleAnchorRemove({ type: 'letter' })}
                />
              ) : (
                <button 
                  onClick={() => setActiveAnchorPath({ type: 'letter' })}
                  className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 text-[10px] font-bold text-gray-400 border border-dashed border-gray-300 px-2 py-1 rounded"
                >
                  + Anchor
                </button>
              )}
            </div>
            <div className="hidden print:block p-6 bg-white/40 min-h-[16rem] relative">
              <PrintText text={data.letter} className="text-2xl" />
              {data.letterAnchor && (
                <div className="absolute top-4 right-4 scale-75 origin-top-right">
                  <MemoryAnchorView anchor={data.letterAnchor} onEdit={()=>{}} onRemove={()=>{}} />
                </div>
              )}
            </div>
          </div>
        </Section>

        <div className="flex justify-center pt-20 no-print">
          <button 
            onClick={onFinish}
            className="bg-gray-800 text-white px-12 py-6 rounded-full hand-title text-3xl hover:bg-black transition-all shadow-xl transform hover:scale-105"
          >
            I am ready for my year
          </button>
        </div>

        {/* Anchor Selection Modal */}
        {activeAnchorPath && (
          <AnchorSelector 
            initialAnchor={getActiveAnchorValue()}
            onClose={() => setActiveAnchorPath(null)}
            onSave={handleAnchorSave}
          />
        )}
      </div>
    </div>
  );
};

export default Canvas;

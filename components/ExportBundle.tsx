
import React, { useRef } from 'react';
import { CanvasData } from '../types';
import { Section } from './Section';
import { TwoVersions } from './TwoVersions';
import { MemoryAnchorView } from './MemoryAnchorView';
import { Doodles } from '../constants';

interface ExportBundleProps {
  data: CanvasData;
  onComplete: () => void;
}

const PrintText: React.FC<{ text: string; className?: string }> = ({ text, className = "" }) => (
  <div className={`whitespace-pre-wrap handwritten text-xl min-h-[1.5rem] ${className}`}>
    {text || " "}
  </div>
);

export const ExportBundle: React.FC<ExportBundleProps> = ({ data, onComplete }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  const downloadPages = async () => {
    if (!containerRef.current) return;
    const pages = containerRef.current.querySelectorAll('.export-page');
    
    // Naming conventions based on requirements
    const fileNames = [
      'year-page-01-reflection.png',
      'year-page-02-direction.png',
      'year-page-03-life-areas.png',
      'year-page-04-focus.png',
      'year-page-05-letter.png'
    ];

    for (let i = 0; i < pages.length; i++) {
      const page = pages[i] as HTMLElement;
      // @ts-ignore
      const canvas = await html2canvas(page, {
        scale: 2,
        useCORS: true,
        backgroundColor: null, // Trusting the DOM background layer
        logging: false,
      });
      
      const link = document.createElement('a');
      link.download = fileNames[i];
      link.href = canvas.toDataURL('image/png');
      link.click();
      
      // Delay to avoid browser download blocking
      await new Promise(r => setTimeout(r, 600));
    }
    onComplete();
  };

  React.useEffect(() => {
    // Small timeout to ensure fonts and styles are fully applied
    const timer = setTimeout(() => {
      downloadPages();
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  const PageWrapper: React.FC<{ children: React.ReactNode, title: string, pageNum: string }> = ({ children, title, pageNum }) => (
    <div className="export-page relative w-[1000px] min-h-[1414px] p-20 mb-20 overflow-hidden flex flex-col" style={{ backgroundColor: 'var(--bg-paper)', color: 'var(--text-main)' }}>
      {/* Real DOM Background Layer for Export Consistency */}
      <div className="absolute inset-0 z-0 paper-texture pointer-events-none opacity-100" />
      
      <div className="relative z-10 w-full flex-1 flex flex-col">
        {/* Header Branding */}
        <div className="flex justify-between items-end mb-16 border-b-2 border-current/10 pb-4">
          <h2 className="hand-title text-4xl font-bold tracking-tight">{title}</h2>
          <span className="text-xs font-black uppercase tracking-[0.4em] opacity-20">Chapter {pageNum}</span>
        </div>

        <div className="flex-1">
          {children}
        </div>

        {/* Footer */}
        <div className="mt-16 pt-8 border-t border-current/5 flex justify-between items-center">
          <div className="text-[10px] uppercase tracking-[0.5em] font-black opacity-10">
            {new Date().getFullYear() + 1} Visual Ritual
          </div>
          <div className="flex gap-2 opacity-10">
            <Doodles.Star /> <Doodles.Heart />
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="fixed left-[-9999px] top-0 pointer-events-none" ref={containerRef}>
      {/* Page 1: Reflection & Identity */}
      <PageWrapper title="Reflection & Identity" pageNum="01">
        <div className="space-y-12">
          <Section title="Gentle Reflection">
            <div className="grid grid-cols-2 gap-10">
              <div className="space-y-4">
                <label className="text-[10px] font-bold uppercase tracking-widest opacity-40">What worked this year?</label>
                <div className="bg-black/5 p-6 rounded-2xl border-b-2 border-dashed border-current/10 min-h-[200px]">
                  <PrintText text={data.reflection.worked} />
                </div>
              </div>
              <div className="space-y-4">
                <label className="text-[10px] font-bold uppercase tracking-widest opacity-40">What didn't work?</label>
                <div className="bg-black/5 p-6 rounded-2xl border-b-2 border-dashed border-current/10 min-h-[200px]">
                  <PrintText text={data.reflection.notWorked} />
                </div>
              </div>
            </div>
          </Section>

          <TwoVersions data={data.twoVersions} onChange={() => {}} />
        </div>
      </PageWrapper>

      {/* Page 2: Direction & Energy */}
      <PageWrapper title="Direction & Energy" pageNum="02">
        <div className="space-y-16">
          <div className="text-center py-20 bg-current/5 rounded-[40px] relative border-2 border-current/5">
             <div className="absolute top-4 left-1/2 -translate-x-1/2 text-[10px] uppercase font-black tracking-[0.3em] opacity-20">Theme of the Year</div>
             <div className="handwritten text-8xl font-black px-12 break-words leading-tight">
                {data.theme || "---"}
             </div>
             {data.themeAnchor && (
               <div className="mt-8 flex justify-center">
                 <MemoryAnchorView anchor={data.themeAnchor} compact onEdit={()=>{}} onRemove={()=>{}} />
               </div>
             )}
             <div className="mt-8 flex justify-center gap-6 opacity-20">
               <Doodles.Star /> <Doodles.Heart /> <Doodles.Star />
             </div>
          </div>

          <Section title="Energy Map">
            <div className="grid grid-cols-2 gap-12">
              <div className="bg-current/5 p-8 rounded-3xl border-2 border-current/5">
                <h4 className="hand-title text-3xl mb-6 flex items-center gap-2">Gives Me Energy</h4>
                <div className="space-y-3">
                  {data.energyMap.givesEnergy.filter(v => v.trim()).map((v, i) => (
                    <div key={i} className="flex gap-2">
                      <span className="opacity-30">•</span>
                      <PrintText text={v} className="text-2xl" />
                    </div>
                  ))}
                </div>
              </div>
              <div className="bg-current/5 p-8 rounded-3xl border-2 border-current/5">
                <h4 className="hand-title text-3xl mb-6 flex items-center gap-2">Drains My Energy</h4>
                <div className="space-y-3">
                  {data.energyMap.drainsEnergy.filter(v => v.trim()).map((v, i) => (
                    <div key={i} className="flex gap-2">
                      <span className="opacity-30">•</span>
                      <PrintText text={v} className="text-2xl" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Section>
        </div>
      </PageWrapper>

      {/* Page 3: Life Areas */}
      <PageWrapper title="Life Areas" pageNum="03">
        <div className="grid grid-cols-2 gap-8 mt-4">
          {data.lifeAreas.map((area) => (
            <div key={area.id} className="rough-border p-8 bg-white/50 relative flex flex-col min-h-[340px]">
              <h4 className="hand-title text-3xl font-bold border-b-2 border-current/10 pb-2 mb-6">{area.name}</h4>
              <div className="space-y-6 flex-1">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-widest opacity-30 block mb-2">I want more of...</span>
                  <PrintText text={area.more} className="text-xl leading-snug" />
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase tracking-widest opacity-30 block mb-2">I want less of...</span>
                  <PrintText text={area.less} className="text-xl leading-snug" />
                </div>
              </div>
              {area.anchor && (
                <div className="absolute bottom-4 right-4 scale-75 origin-bottom-right">
                  <MemoryAnchorView anchor={area.anchor} compact onEdit={()=>{}} onRemove={()=>{}} />
                </div>
              )}
            </div>
          ))}
        </div>
      </PageWrapper>

      {/* Page 4: Focus & Reality */}
      <PageWrapper title="Focus & Reality" pageNum="04">
        <div className="grid grid-cols-1 gap-12 mt-4">
          <Section title="Top 3–5 Priorities">
            <div className="space-y-6">
              {data.priorities.map((p, i) => (
                <div key={i} className="flex items-start gap-6 border-b border-current/10 pb-4">
                  <span className="hand-title text-4xl opacity-20 font-black">{i + 1}</span>
                  <div className="flex-1">
                    <PrintText text={p} className="text-3xl font-bold" />
                    {data.priorityAnchors[i] && (
                      <div className="mt-4 scale-75 origin-top-left">
                        <MemoryAnchorView anchor={data.priorityAnchors[i]!} compact onEdit={()=>{}} onRemove={()=>{}} />
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Section>

          <div className="grid grid-cols-2 gap-10">
            <Section title="The “Not Doing” List">
              <div className="bg-black/5 p-6 rounded-2xl min-h-[200px] border-2 border-dashed border-current/5">
                <PrintText text={data.notDoing.join('\n')} className="text-2xl italic opacity-70" />
              </div>
            </Section>

            <div className="p-8 bg-current/5 rounded-3xl border-2 border-current/10 border-dotted space-y-8">
              <div>
                <h4 className="hand-title text-2xl mb-4 flex items-center gap-2">
                  <Doodles.Warning /> Realism Check
                </h4>
                <span className="text-[10px] font-black uppercase tracking-widest opacity-40 block mb-2">What might realistically stop me?</span>
                <PrintText text={data.resilience.stopsMe} className="text-xl" />
              </div>
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest opacity-40 block mb-2">When motivation drops...</span>
                <PrintText text={data.resilience.motivationDrop} className="text-xl italic" />
              </div>
            </div>
          </div>
        </div>
      </PageWrapper>

      {/* Page 5: Closure */}
      <PageWrapper title="Closure" pageNum="05">
        <div className="flex flex-col h-full max-w-2xl mx-auto py-10">
          <div className="relative bg-white/60 p-16 shadow-inner border-2 border-current/5 min-h-[800px] flex flex-col">
            <div className="absolute top-10 right-10">
               {data.letterAnchor && <MemoryAnchorView anchor={data.letterAnchor} onEdit={()=>{}} onRemove={()=>{}} />}
            </div>
            
            <h3 className="hand-title text-4xl mb-12 opacity-80 italic">A Letter to My Future Self</h3>
            
            <div className="flex-1">
              <PrintText text={data.letter} className="text-3xl leading-[1.6] opacity-90" />
            </div>

            <div className="mt-20 flex justify-center opacity-30">
               <div className="w-48 h-px bg-current" />
            </div>
          </div>
          
          <div className="mt-12 text-center text-gray-400 italic font-medium">
             “Closing this chapter. Ready for the next.”
          </div>
        </div>
      </PageWrapper>
    </div>
  );
};

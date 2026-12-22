import React, { useEffect, useRef } from 'react';
import { CanvasData } from '../types';
import { Section } from './Section';
import { TwoVersions } from './TwoVersions';
import { MemoryAnchorView } from './MemoryAnchorView';
import { Doodles } from '../constants';
import { formatCheckInDate, sanitizeForExport } from '../lib/canvasData';

interface ExportBundleProps {
  data: CanvasData;
  onComplete: () => void;
  onError?: (message: string) => void;
}

const PrintText: React.FC<{ text: string; className?: string }> = ({ text, className = '' }) => (
  <div className={`whitespace-pre-wrap handwritten text-xl min-h-[1.5rem] text-ink ${className}`}>
    {text || ' '}
  </div>
);

const FILE_NAMES = [
  'yearcanvas-page-01-reflection.png',
  'yearcanvas-page-02-direction.png',
  'yearcanvas-page-03-life-areas.png',
  'yearcanvas-page-04-focus.png',
  'yearcanvas-page-05-letter.png',
];

/**
 * Renders the canvas as five printable pages off-screen and downloads
 * each as a PNG. Private sections are stripped before rendering, so
 * they can never appear in the images.
 */
export const ExportBundle: React.FC<ExportBundleProps> = ({ data, onComplete, onError }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const safe = sanitizeForExport(data);
  const showTwoVersions = !safe.twoVersions.isPrivate;

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        if (!containerRef.current) return;
        // Wait for webfonts so handwriting renders in the images.
        if (document.fonts?.ready) await document.fonts.ready;
        const { default: html2canvas } = await import('html2canvas');
        const pages = containerRef.current.querySelectorAll('.export-page');
        for (let i = 0; i < pages.length; i++) {
          if (cancelled) return;
          const canvas = await html2canvas(pages[i] as HTMLElement, {
            scale: 2,
            useCORS: true,
            backgroundColor: null,
            logging: false,
          });
          const link = document.createElement('a');
          link.download = FILE_NAMES[i] || `yearcanvas-page-${i + 1}.png`;
          link.href = canvas.toDataURL('image/png');
          link.click();
          // Small delay so browsers don't block multiple downloads.
          await new Promise((r) => setTimeout(r, 600));
        }
        if (!cancelled) onComplete();
      } catch (err) {
        console.error('YearCanvas export failed', err);
        if (!cancelled) {
          onError?.(
            'The page images could not be generated in this browser. Try Print / Save as PDF instead.',
          );
          onComplete();
        }
      }
    }, 500);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
    // Export runs once on mount with the data as it was when requested.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const PageWrapper: React.FC<{
    children: React.ReactNode;
    title: string;
    pageNum: string;
  }> = ({ children, title, pageNum }) => (
    <div
      className="export-page relative w-[1000px] min-h-[1414px] p-20 mb-20 overflow-hidden flex flex-col bg-paper text-ink"
    >
      <div className="absolute inset-0 z-0 paper-texture pointer-events-none" aria-hidden="true" />
      <div className="relative z-10 w-full flex-1 flex flex-col">
        <div className="flex justify-between items-end mb-16 border-b-2 border-line pb-4">
          <h2 className="hand-title text-4xl font-bold tracking-tight">{title}</h2>
          <span className="text-xs font-black uppercase tracking-[0.4em] text-inkMuted">
            Chapter {pageNum}
          </span>
        </div>
        <div className="flex-1">{children}</div>
        <div className="mt-16 pt-8 border-t border-line flex justify-between items-center">
          <div className="text-xs uppercase tracking-[0.5em] font-black text-inkMuted">
            YearCanvas · {new Date().getFullYear() + 1}
          </div>
          <div className="flex gap-2 text-inkMuted" aria-hidden="true">
            <Doodles.Star /> <Doodles.Heart />
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="fixed left-[-9999px] top-0 pointer-events-none" ref={containerRef} aria-hidden="true">
      {/* Page 1: Reflection & Identity */}
      <PageWrapper title="Reflection & Identity" pageNum="01">
        <div className="space-y-12">
          <Section title="Gentle Reflection">
            <div className="grid grid-cols-2 gap-10">
              <div className="space-y-4">
                <p className="text-xs font-bold uppercase tracking-widest text-inkMuted">
                  What worked this year?
                </p>
                <div className={`bg-cardMuted p-6 rounded-2xl border-b-2 border-dashed border-line ${showTwoVersions ? 'min-h-[200px]' : 'min-h-[520px]'}`}>
                  <PrintText text={safe.reflection.worked} />
                </div>
              </div>
              <div className="space-y-4">
                <p className="text-xs font-bold uppercase tracking-widest text-inkMuted">
                  What didn’t work?
                </p>
                <div className={`bg-cardMuted p-6 rounded-2xl border-b-2 border-dashed border-line ${showTwoVersions ? 'min-h-[200px]' : 'min-h-[520px]'}`}>
                  <PrintText text={safe.reflection.notWorked} />
                </div>
              </div>
            </div>
          </Section>

          {showTwoVersions && <TwoVersions data={safe.twoVersions} readOnly />}
        </div>
      </PageWrapper>

      {/* Page 2: Direction & Energy */}
      <PageWrapper title="Direction & Energy" pageNum="02">
        <div className="space-y-16">
          <div className="text-center py-20 bg-cardMuted rounded-[40px] relative border-2 border-line">
            <div className="absolute top-4 left-1/2 -translate-x-1/2 text-xs uppercase font-black tracking-[0.3em] text-inkMuted">
              Theme of the Year
            </div>
            <div className="handwritten text-8xl font-black px-12 break-words leading-tight text-ink">
              {safe.theme || '---'}
            </div>
            {safe.themeAnchor && (
              <div className="mt-8 flex justify-center">
                <MemoryAnchorView anchor={safe.themeAnchor} compact />
              </div>
            )}
            <div className="mt-8 flex justify-center gap-6 text-inkMuted" aria-hidden="true">
              <Doodles.Star /> <Doodles.Heart /> <Doodles.Star />
            </div>
          </div>

          <Section title="Energy Map">
            <div className="grid grid-cols-2 gap-12">
              {(
                [
                  { title: 'Gives Me Energy', items: safe.energyMap.givesEnergy },
                  { title: 'Drains My Energy', items: safe.energyMap.drainsEnergy },
                ] as const
              ).map(({ title, items }) => (
                <div key={title} className="bg-cardMuted p-8 rounded-3xl border-2 border-line">
                  <h4 className="hand-title text-3xl mb-6">{title}</h4>
                  <div className="space-y-3">
                    {items
                      .filter((v) => v.trim())
                      .map((v, i) => (
                        <div key={i} className="flex gap-2">
                          <span className="text-inkMuted" aria-hidden="true">•</span>
                          <PrintText text={v} className="text-2xl" />
                        </div>
                      ))}
                  </div>
                </div>
              ))}
            </div>
          </Section>
        </div>
      </PageWrapper>

      {/* Page 3: Life Areas */}
      <PageWrapper title="Life Areas" pageNum="03">
        <div className="grid grid-cols-2 gap-8 mt-4">
          {safe.lifeAreas.map((area) => (
            <div key={area.id} className="rough-border p-8 bg-card relative flex flex-col min-h-[340px]">
              <h4 className="hand-title text-3xl font-bold border-b-2 border-line pb-2 mb-6">
                {area.name}
              </h4>
              <div className="space-y-6 flex-1">
                <div>
                  <span className="text-xs font-black uppercase tracking-widest text-inkMuted block mb-2">
                    I want more of...
                  </span>
                  <PrintText text={area.more} className="text-xl leading-snug" />
                </div>
                <div>
                  <span className="text-xs font-black uppercase tracking-widest text-inkMuted block mb-2">
                    I want less of...
                  </span>
                  <PrintText text={area.less} className="text-xl leading-snug" />
                </div>
              </div>
              {area.anchor && (
                <div className="absolute bottom-4 right-4">
                  <MemoryAnchorView anchor={area.anchor} compact />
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
              {safe.priorities.map((p, i) => (
                <div key={i} className="flex items-start gap-6 border-b border-line pb-4">
                  <span className="hand-title text-4xl text-inkMuted font-black">{i + 1}</span>
                  <div className="flex-1">
                    <PrintText text={p} className="text-3xl font-bold" />
                    {(safe.prioritySteps[i] || '').trim() && (
                      <p className="handwritten text-xl text-inkMuted mt-1">
                        First small step this week: {safe.prioritySteps[i]}
                      </p>
                    )}
                    {safe.priorityAnchors[i] && (
                      <div className="mt-4">
                        <MemoryAnchorView anchor={safe.priorityAnchors[i]!} compact />
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Section>

          <div className="grid grid-cols-2 gap-10">
            <Section title="The “Not Doing” List">
              <div className="bg-cardMuted p-6 rounded-2xl min-h-[200px] border-2 border-dashed border-line">
                <PrintText text={safe.notDoing.join('\n')} className="text-2xl italic" />
              </div>
            </Section>

            <div className="p-8 bg-card rounded-3xl border-2 border-line border-dotted space-y-8">
              <div>
                <h4 className="hand-title text-2xl mb-4 flex items-center gap-2">
                  <Doodles.Warning /> Realism Check
                </h4>
                <span className="text-xs font-black uppercase tracking-widest text-inkMuted block mb-2">
                  What might realistically stop me?
                </span>
                <PrintText text={safe.resilience.stopsMe} className="text-xl" />
              </div>
              <div>
                <span className="text-xs font-black uppercase tracking-widest text-inkMuted block mb-2">
                  When motivation drops...
                </span>
                <PrintText text={safe.resilience.motivationDrop} className="text-xl italic" />
              </div>
            </div>
          </div>
        </div>
      </PageWrapper>

      {/* Page 5: Closure + check-in */}
      <PageWrapper title="Closure" pageNum="05">
        <div className="flex flex-col h-full max-w-2xl mx-auto py-10">
          <div className="relative bg-card p-16 shadow-inner border-2 border-line min-h-[700px] flex flex-col">
            {safe.letterAnchor && (
              <div className="absolute top-10 right-10">
                <MemoryAnchorView anchor={safe.letterAnchor} />
              </div>
            )}
            <h3 className="hand-title text-4xl mb-12 italic">A Letter to My Future Self</h3>
            <div className="flex-1">
              <PrintText text={safe.letter} className="text-3xl leading-[1.6]" />
            </div>
            <div className="mt-20 flex justify-center" aria-hidden="true">
              <div className="w-48 h-px bg-line" />
            </div>
          </div>

          <div className="mt-10 bg-cardMuted rounded-3xl border-2 border-dashed border-line p-8 text-center">
            <p className="text-xs font-black uppercase tracking-[0.3em] text-inkMuted">
              90-Day Check-In
            </p>
            <p className="hand-title text-3xl font-bold mt-2">
              {formatCheckInDate(safe.checkIn.date)}
            </p>
            {safe.checkIn.question.trim() && (
              <p className="handwritten text-2xl mt-3">“{safe.checkIn.question.trim()}”</p>
            )}
            <p className="text-sm text-inkMuted mt-3">
              Come back to this canvas on that day and answer honestly.
            </p>
          </div>

          <p className="mt-10 text-center text-inkMuted italic font-medium">
            “Closing this chapter. Ready for the next.”
          </p>
        </div>
      </PageWrapper>
    </div>
  );
};

import React, { useMemo, useState } from 'react';
import { CanvasData, MemoryAnchor } from '../types';
import { Section } from './Section';
import { TwoVersions } from './TwoVersions';
import { MemoryAnchorView } from './MemoryAnchorView';
import AnchorSelector from './AnchorSelector';
import { Doodles } from '../constants';
import { computeProgress, formatCheckInDate } from '../lib/canvasData';

interface CanvasProps {
  data: CanvasData;
  onUpdate: (data: Partial<CanvasData>) => void;
  onFinish: () => void;
  onReset: () => void;
  onOpenStyles: () => void;
  /** True when the last localStorage save failed (e.g. quota). */
  saveError: boolean;
  savedAt: Date | null;
}

type AnchorPath =
  | { type: 'theme' | 'letter' }
  | { type: 'priority'; index: number }
  | { type: 'lifeArea'; id: string };

const PrintText: React.FC<{ text: string; className?: string }> = ({ text, className = '' }) => (
  <div className={`whitespace-pre-wrap handwritten text-xl min-h-[1.5rem] text-ink ${className}`}>
    {text || ' '}
  </div>
);

const NAV = [
  { id: 'reflection', label: 'Reflection' },
  { id: 'versions', label: 'Two Versions' },
  { id: 'theme', label: 'Theme' },
  { id: 'energy', label: 'Energy' },
  { id: 'areas', label: 'Life Areas' },
  { id: 'priorities', label: 'Priorities' },
  { id: 'not-doing', label: 'Not Doing' },
  { id: 'resilience', label: 'Resilience' },
  { id: 'letter', label: 'Letter' },
  { id: 'check-in', label: 'Check-In' },
];

const anchorBtnClass =
  'inline-flex items-center gap-1 text-xs font-bold text-inkMuted hover:text-ink border border-dashed border-line px-2 py-1 rounded-full bg-card/80';

const Canvas: React.FC<CanvasProps> = ({
  data,
  onUpdate,
  onFinish,
  onReset,
  onOpenStyles,
  saveError,
  savedAt,
}) => {
  const [activeAnchorPath, setActiveAnchorPath] = useState<AnchorPath | null>(null);
  const progress = useMemo(() => computeProgress(data), [data]);

  const updateReflection = (key: 'worked' | 'notWorked', value: string) =>
    onUpdate({ reflection: { ...data.reflection, [key]: value } });

  const updateLifeArea = (id: string, key: 'more' | 'less' | 'anchor', value: string | MemoryAnchor | undefined) =>
    onUpdate({
      lifeAreas: data.lifeAreas.map((la) => (la.id === id ? { ...la, [key]: value } : la)),
    });

  const updateEnergyList = (type: 'givesEnergy' | 'drainsEnergy', index: number, value: string) => {
    const list = [...data.energyMap[type]];
    list[index] = value;
    onUpdate({ energyMap: { ...data.energyMap, [type]: list } });
  };

  const addEnergyItem = (type: 'givesEnergy' | 'drainsEnergy') =>
    onUpdate({ energyMap: { ...data.energyMap, [type]: [...data.energyMap[type], ''] } });

  const removeEnergyItem = (type: 'givesEnergy' | 'drainsEnergy', index: number) => {
    if (data.energyMap[type].length <= 1) return;
    onUpdate({
      energyMap: {
        ...data.energyMap,
        [type]: data.energyMap[type].filter((_, i) => i !== index),
      },
    });
  };

  const updatePriority = (index: number, value: string) => {
    const ps = [...data.priorities];
    ps[index] = value;
    onUpdate({ priorities: ps });
  };

  const updatePriorityStep = (index: number, value: string) => {
    const steps = [...data.prioritySteps];
    steps[index] = value;
    onUpdate({ prioritySteps: steps });
  };

  const addPriority = () => {
    if (data.priorities.length >= 5) return;
    onUpdate({
      priorities: [...data.priorities, ''],
      prioritySteps: [...data.prioritySteps, ''],
      priorityAnchors: [...data.priorityAnchors, undefined],
    });
  };

  const removePriority = (index: number) => {
    if (data.priorities.length <= 3) return;
    onUpdate({
      priorities: data.priorities.filter((_, i) => i !== index),
      prioritySteps: data.prioritySteps.filter((_, i) => i !== index),
      priorityAnchors: data.priorityAnchors.filter((_, i) => i !== index),
    });
  };

  const handleAnchorSave = (anchor: MemoryAnchor) => {
    if (!activeAnchorPath) return;
    if (activeAnchorPath.type === 'theme') onUpdate({ themeAnchor: anchor });
    if (activeAnchorPath.type === 'letter') onUpdate({ letterAnchor: anchor });
    if (activeAnchorPath.type === 'priority') {
      const ps = [...data.priorityAnchors];
      ps[activeAnchorPath.index] = anchor;
      onUpdate({ priorityAnchors: ps });
    }
    if (activeAnchorPath.type === 'lifeArea') {
      updateLifeArea(activeAnchorPath.id, 'anchor', anchor);
    }
    setActiveAnchorPath(null);
  };

  const handleAnchorRemove = (path: AnchorPath) => {
    if (path.type === 'theme') onUpdate({ themeAnchor: undefined });
    if (path.type === 'letter') onUpdate({ letterAnchor: undefined });
    if (path.type === 'priority') {
      const ps = [...data.priorityAnchors];
      ps[path.index] = undefined;
      onUpdate({ priorityAnchors: ps });
    }
    if (path.type === 'lifeArea') updateLifeArea(path.id, 'anchor', undefined);
  };

  const getActiveAnchorValue = (): MemoryAnchor | undefined => {
    if (!activeAnchorPath) return undefined;
    if (activeAnchorPath.type === 'theme') return data.themeAnchor;
    if (activeAnchorPath.type === 'letter') return data.letterAnchor;
    if (activeAnchorPath.type === 'priority') return data.priorityAnchors[activeAnchorPath.index];
    if (activeAnchorPath.type === 'lifeArea') {
      return data.lifeAreas.find((la) => la.id === activeAnchorPath.id)?.anchor;
    }
    return undefined;
  };

  const energyColumn = (
    type: 'givesEnergy' | 'drainsEnergy',
    title: string,
    placeholder: string,
  ) => (
    <div className="bg-cardMuted p-4 rounded-xl">
      <h3 className="hand-title text-2xl mb-4">{title}</h3>
      {data.energyMap[type].map((item, i) => (
        <div key={i} className="mb-2 flex items-center gap-2">
          <label className="sr-only" htmlFor={`energy-${type}-${i}`}>
            {title} item {i + 1}
          </label>
          <input
            id={`energy-${type}-${i}`}
            value={item}
            onChange={(e) => updateEnergyList(type, i, e.target.value)}
            className="flex-1 min-w-0 bg-transparent border-b border-line handwritten text-xl text-ink print:hidden"
            placeholder={i === 0 ? placeholder : ''}
          />
          {data.energyMap[type].length > 1 && (
            <button
              type="button"
              onClick={() => removeEnergyItem(type, i)}
              aria-label={`Remove ${title} item ${i + 1}`}
              className="shrink-0 w-6 h-6 rounded-full border border-line text-inkMuted hover:text-danger hover:border-danger flex items-center justify-center no-print"
            >
              ×
            </button>
          )}
          <div className="hidden print:block flex-1 border-b border-line min-h-[1.75rem]">
            <PrintText text={item} />
          </div>
        </div>
      ))}
      <button
        type="button"
        onClick={() => addEnergyItem(type)}
        className="text-xs font-bold text-inkMuted hover:text-ink underline mt-2 no-print"
      >
        + Add item
      </button>
    </div>
  );

  return (
    <div className="relative min-h-screen text-ink">
      {/* Real DOM background layer for export/print consistency */}
      <div
        className="fixed inset-0 z-0 paper-texture pointer-events-none"
        style={{ backgroundColor: 'rgb(var(--paper-rgb))' }}
        aria-hidden="true"
      />

      {/* Sticky header: progress, section nav, save state */}
      <header className="sticky top-0 z-40 no-print bg-paper/90 backdrop-blur border-b border-line">
        <div className="max-w-4xl mx-auto px-4 pt-3 pb-2">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <div className="flex items-center gap-4">
              <span className="hand-title text-2xl font-bold">YearCanvas</span>
              <button
                type="button"
                onClick={onOpenStyles}
                className="flex items-center gap-1.5 text-sm font-medium text-inkMuted hover:text-ink"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
                </svg>
                Canvas Style
              </button>
              <button
                type="button"
                onClick={onReset}
                className="text-sm font-medium text-inkMuted hover:text-danger"
              >
                Reset
              </button>
            </div>
            <button
              type="button"
              onClick={onFinish}
              className="bg-accent text-onAccent px-5 py-2 rounded-full hand-title text-xl hover:opacity-90 transition-opacity"
            >
              Finish &amp; Save
            </button>
          </div>

          <div className="flex items-center gap-3 mt-2">
            <div
              className="flex-1 h-2 rounded-full bg-cardMuted overflow-hidden"
              role="progressbar"
              aria-valuenow={progress.percent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Canvas completion"
            >
              <div
                className="h-full bg-accent rounded-full transition-all duration-500"
                style={{ width: `${progress.percent}%` }}
              />
            </div>
            <span className="text-xs font-bold text-inkMuted whitespace-nowrap">
              {progress.percent}% filled
            </span>
            <span className="text-xs text-inkMuted whitespace-nowrap hidden sm:inline" role="status">
              {saveError
                ? 'Could not save on this device'
                : savedAt
                  ? `Saved on this device · ${savedAt.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`
                  : 'Saved on this device'}
            </span>
          </div>
          {saveError && (
            <p className="mt-2 text-sm font-medium text-danger" role="alert">
              Your browser could not save the latest changes (storage may be full, often because of
              large anchor photos). Finish and download a backup so you don’t lose your canvas.
            </p>
          )}

          <nav aria-label="Canvas sections" className="flex gap-2 mt-2 overflow-x-auto pb-1">
            {NAV.map((item) => {
              const section = progress.sections.find((s) => s.id === item.id);
              const done = section && section.filled > 0;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className={`shrink-0 text-xs font-bold px-3 py-1.5 rounded-full border transition-colors ${
                    done
                      ? 'bg-accent text-onAccent border-accent'
                      : 'bg-card text-inkMuted border-line hover:text-ink'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="relative z-10 max-w-4xl mx-auto px-4 py-10 pb-32">
        <p className="text-center text-inkMuted italic mb-4 no-print">
          Fill as much or as little as feels right. You can come back anytime — it saves as you type.
        </p>

        {/* Reflection */}
        <Section title="Gentle Reflection" id="reflection">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {(
              [
                { key: 'worked', label: 'What worked this year?', placeholder: 'Momentous wins, small joys...' },
                { key: 'notWorked', label: "What didn't work?", placeholder: 'Things to leave behind...' },
              ] as const
            ).map(({ key, label, placeholder }) => (
              <div key={key} className="flex flex-col">
                <label
                  htmlFor={`reflection-${key}`}
                  className="block text-xs font-bold mb-2 text-inkMuted uppercase tracking-wider"
                >
                  {label}
                </label>
                <textarea
                  id={`reflection-${key}`}
                  value={data.reflection[key]}
                  onChange={(e) => updateReflection(key, e.target.value)}
                  className="w-full p-3 h-32 bg-cardMuted border-b-2 border-dashed border-line resize-none handwritten text-xl text-ink print:hidden"
                  placeholder={placeholder}
                />
                <div className="hidden print:block p-3 bg-cardMuted border-b-2 border-dashed border-line min-h-[8rem]">
                  <PrintText text={data.reflection[key]} />
                </div>
              </div>
            ))}
          </div>
        </Section>

        <TwoVersions
          data={data.twoVersions}
          onChange={(v) => onUpdate({ twoVersions: { ...data.twoVersions, ...v } })}
        />

        {/* Theme */}
        <section id="theme" aria-label="Theme of the year" className="my-16 text-center relative scroll-mt-40 print-avoid-break">
          <h2 className="hand-title text-4xl mb-4">
            <label htmlFor="theme-word">The theme of my year is...</label>
          </h2>
          <div className="relative inline-block w-full max-w-xl">
            <input
              id="theme-word"
              type="text"
              value={data.theme}
              onChange={(e) => onUpdate({ theme: e.target.value })}
              className="w-full text-center handwritten text-6xl font-bold bg-transparent border-b-4 border-line pb-2 text-ink print:hidden"
              placeholder="GROWTH"
              maxLength={40}
            />
            <div className="mt-3 flex justify-center no-print">
              {data.themeAnchor ? (
                <MemoryAnchorView
                  anchor={data.themeAnchor}
                  compact
                  onEdit={() => setActiveAnchorPath({ type: 'theme' })}
                  onRemove={() => handleAnchorRemove({ type: 'theme' })}
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setActiveAnchorPath({ type: 'theme' })}
                  className={anchorBtnClass}
                  aria-label="Add an anchor for your theme"
                >
                  + Anchor
                </button>
              )}
            </div>
          </div>
          <div className="hidden print:block handwritten text-6xl font-bold border-b-4 border-line pb-2 mx-auto max-w-xl text-ink">
            {data.theme || ' '}
            {data.themeAnchor && (
              <span className="inline-block align-middle ml-4">
                <MemoryAnchorView anchor={data.themeAnchor} compact />
              </span>
            )}
          </div>
          <div className="mt-4 flex justify-center gap-2" aria-hidden="true">
            <Doodles.Star /> <Doodles.Heart /> <Doodles.Star />
          </div>
        </section>

        {/* Energy Map */}
        <Section title="Energy Map" id="energy">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {energyColumn('givesEnergy', 'Gives Me Energy', 'e.g. morning walks, painting')}
            {energyColumn('drainsEnergy', 'Drains My Energy', 'e.g. cluttered desk, doomscrolling')}
          </div>
        </Section>

        {/* Life Areas */}
        <section id="areas" aria-label="Life areas" className="scroll-mt-40">
          <h2 className="hand-title text-3xl font-bold text-center mt-14 mb-2">Life Areas</h2>
          <p className="text-center text-sm text-inkMuted italic mb-6">
            A little more of this, a little less of that.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 my-6">
            {data.lifeAreas.map((area) => (
              <div
                key={area.id}
                className="rough-border p-4 bg-card/70 relative print-avoid-break"
              >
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
                      type="button"
                      onClick={() => setActiveAnchorPath({ type: 'lifeArea', id: area.id })}
                      className={anchorBtnClass}
                      aria-label={`Add an anchor for ${area.name}`}
                    >
                      + Anchor
                    </button>
                  )}
                </div>

                <h3 className="hand-title text-xl font-bold border-b-2 border-line pb-1 mb-3 pr-20">
                  {area.name}
                </h3>
                <div className="space-y-4">
                  {(
                    [
                      { key: 'more', label: 'I want more of...' },
                      { key: 'less', label: 'I want less of...' },
                    ] as const
                  ).map(({ key, label }) => (
                    <div key={key}>
                      <label
                        htmlFor={`area-${area.id}-${key}`}
                        className="text-xs font-bold text-inkMuted uppercase"
                      >
                        {label}
                      </label>
                      <textarea
                        id={`area-${area.id}-${key}`}
                        value={area[key]}
                        onChange={(e) => updateLifeArea(area.id, key, e.target.value)}
                        className="w-full h-16 bg-cardMuted p-2 handwritten text-lg resize-none rounded text-ink print:hidden"
                      />
                      <div className="hidden print:block bg-cardMuted p-2 min-h-[4rem] rounded">
                        <PrintText text={area[key]} className="text-lg" />
                      </div>
                    </div>
                  ))}
                </div>
                {area.anchor && (
                  <div className="hidden print:block mt-2">
                    <MemoryAnchorView anchor={area.anchor} compact />
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Priorities */}
        <Section title="Top 3–5 Priorities" id="priorities">
          <p className="text-sm italic text-inkMuted mb-5">
            Choose intentionally. For each one, name a first small step you can take this week —
            small enough that you’ll actually do it.
          </p>
          <div className="space-y-6">
            {data.priorities.map((p, i) => (
              <div key={i} className="flex items-start gap-4">
                <span className="hand-title text-2xl text-inkMuted pt-1" aria-hidden="true">
                  {i + 1}.
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <label className="sr-only" htmlFor={`priority-${i}`}>
                      Priority {i + 1}
                    </label>
                    <input
                      id={`priority-${i}`}
                      value={p}
                      onChange={(e) => updatePriority(i, e.target.value)}
                      className="flex-1 min-w-0 bg-transparent border-b-2 border-line handwritten text-2xl py-1 text-ink print:hidden"
                      placeholder="What matters most?"
                    />
                    <span className="no-print shrink-0">
                      {data.priorityAnchors[i] ? (
                        <MemoryAnchorView
                          anchor={data.priorityAnchors[i]!}
                          compact
                          onEdit={() => setActiveAnchorPath({ type: 'priority', index: i })}
                          onRemove={() => handleAnchorRemove({ type: 'priority', index: i })}
                        />
                      ) : (
                        <button
                          type="button"
                          onClick={() => setActiveAnchorPath({ type: 'priority', index: i })}
                          className={anchorBtnClass}
                          aria-label={`Add an anchor for priority ${i + 1}`}
                        >
                          + Anchor
                        </button>
                      )}
                    </span>
                    {data.priorities.length > 3 && (
                      <button
                        type="button"
                        onClick={() => removePriority(i)}
                        aria-label={`Remove priority ${i + 1}`}
                        className="no-print shrink-0 w-7 h-7 rounded-full border border-line text-inkMuted hover:text-danger hover:border-danger flex items-center justify-center"
                      >
                        ×
                      </button>
                    )}
                  </div>
                  <div className="hidden print:block border-b-2 border-line min-h-[2.5rem]">
                    <PrintText text={p} className="text-2xl" />
                  </div>

                  <div className="flex items-center gap-2 mt-1 ml-1">
                    <span className="text-xs font-bold uppercase tracking-wide text-inkMuted shrink-0">
                      First small step this week
                    </span>
                    <label className="sr-only" htmlFor={`priority-step-${i}`}>
                      First small step this week for priority {i + 1}
                    </label>
                    <input
                      id={`priority-step-${i}`}
                      value={data.prioritySteps[i] || ''}
                      onChange={(e) => updatePriorityStep(i, e.target.value)}
                      className="flex-1 min-w-0 bg-transparent border-b border-dashed border-line handwritten text-xl py-0.5 text-ink print:hidden"
                      placeholder="e.g. 20 minutes on Tuesday morning"
                    />
                  </div>
                  {(data.prioritySteps[i] || '').trim() && (
                    <div className="hidden print:block ml-1 text-inkMuted">
                      <PrintText
                        text={`First step this week: ${data.prioritySteps[i]}`}
                        className="text-lg"
                      />
                    </div>
                  )}
                </div>
              </div>
            ))}
            {data.priorities.length < 5 && (
              <button
                type="button"
                onClick={addPriority}
                className="text-sm font-bold text-inkMuted hover:text-ink underline no-print"
              >
                + Add another priority
              </button>
            )}
          </div>
        </Section>

        {/* Not Doing */}
        <Section title="The “Not Doing” List" id="not-doing">
          <label htmlFor="not-doing-list" className="block text-sm text-inkMuted mb-4 italic">
            This year, I choose not to...
          </label>
          <textarea
            id="not-doing-list"
            value={data.notDoing.join('\n')}
            onChange={(e) => onUpdate({ notDoing: e.target.value.split('\n') })}
            className="w-full h-32 p-4 handwritten text-2xl bg-cardMuted border-2 border-dashed border-line resize-none text-ink print:hidden"
            placeholder={'Saying yes to everything\nChecking my phone first thing'}
          />
          <div className="hidden print:block p-4 bg-cardMuted border-2 border-dashed border-line min-h-[8rem]">
            <PrintText text={data.notDoing.join('\n')} className="text-2xl" />
          </div>
        </Section>

        {/* Resilience */}
        <section id="resilience" aria-label="Reality and resilience" className="scroll-mt-40">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 my-12">
            <div className="p-6 bg-card/70 rounded-3xl border-2 border-line border-dotted print-avoid-break">
              <h3 className="hand-title text-2xl mb-2 flex items-center gap-2">
                <Doodles.Warning />
                <label htmlFor="resilience-stops">What might realistically stop me?</label>
              </h3>
              <textarea
                id="resilience-stops"
                value={data.resilience.stopsMe}
                onChange={(e) =>
                  onUpdate({ resilience: { ...data.resilience, stopsMe: e.target.value } })
                }
                className="w-full h-24 bg-transparent handwritten text-xl text-ink print:hidden"
                placeholder="Obstacles, honestly named..."
              />
              <div className="hidden print:block min-h-[6rem]">
                <PrintText text={data.resilience.stopsMe} />
              </div>
            </div>
            <div className="p-6 bg-card/70 rounded-3xl border-2 border-line border-dotted print-avoid-break">
              <h3 className="hand-title text-2xl mb-2">
                <label htmlFor="resilience-motivation">When motivation drops...</label>
              </h3>
              <textarea
                id="resilience-motivation"
                value={data.resilience.motivationDrop}
                onChange={(e) =>
                  onUpdate({ resilience: { ...data.resilience, motivationDrop: e.target.value } })
                }
                className="w-full h-24 bg-transparent handwritten text-xl text-ink print:hidden"
                placeholder="My fallback ritual: the smallest kind thing I'll do..."
              />
              <div className="hidden print:block min-h-[6rem]">
                <PrintText text={data.resilience.motivationDrop} />
              </div>
            </div>
          </div>
        </section>

        {/* Letter */}
        <Section title="Letter to Self" id="letter">
          <label htmlFor="letter-to-self" className="block text-sm text-inkMuted mb-4">
            “At the end of this year, I hope you feel…”
          </label>
          <div className="relative">
            <textarea
              id="letter-to-self"
              value={data.letter}
              onChange={(e) => onUpdate({ letter: e.target.value })}
              className="w-full h-64 p-6 bg-cardMuted shadow-inner handwritten text-2xl border-none text-ink print:hidden"
              placeholder="Write to your future self..."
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
                  type="button"
                  onClick={() => setActiveAnchorPath({ type: 'letter' })}
                  className={anchorBtnClass}
                  aria-label="Add an anchor for your letter"
                >
                  + Anchor
                </button>
              )}
            </div>
            <div className="hidden print:block p-6 bg-cardMuted min-h-[16rem] relative">
              <PrintText text={data.letter} className="text-2xl" />
              {data.letterAnchor && (
                <div className="absolute top-4 right-4">
                  <MemoryAnchorView anchor={data.letterAnchor} />
                </div>
              )}
            </div>
          </div>
        </Section>

        {/* 90-day check-in */}
        <Section title="90-Day Check-In" id="check-in">
          <p className="text-sm text-inkMuted mb-5">
            Plans fade when nobody looks at them again. Pick a date about three months from now,
            put it in your calendar, and leave yourself one honest question for that day.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-[auto_1fr] gap-6 items-start">
            <div>
              <label
                htmlFor="check-in-date"
                className="block text-xs font-bold uppercase tracking-wider text-inkMuted mb-2"
              >
                I’ll revisit this on
              </label>
              <input
                id="check-in-date"
                type="date"
                value={data.checkIn.date}
                onChange={(e) =>
                  onUpdate({ checkIn: { ...data.checkIn, date: e.target.value } })
                }
                className="bg-cardMuted text-ink border border-line rounded-xl px-4 py-3 font-medium print:hidden"
              />
              <div className="hidden print:block handwritten text-2xl">
                {formatCheckInDate(data.checkIn.date)}
              </div>
            </div>
            <div>
              <label
                htmlFor="check-in-question"
                className="block text-xs font-bold uppercase tracking-wider text-inkMuted mb-2"
              >
                One question to ask myself then
              </label>
              <textarea
                id="check-in-question"
                value={data.checkIn.question}
                onChange={(e) =>
                  onUpdate({ checkIn: { ...data.checkIn, question: e.target.value } })
                }
                className="w-full h-24 p-4 bg-cardMuted handwritten text-xl resize-none rounded-2xl text-ink print:hidden"
                placeholder="e.g. Am I living my theme word, or just admiring it?"
              />
              <div className="hidden print:block p-4 bg-cardMuted rounded-2xl min-h-[6rem]">
                <PrintText text={data.checkIn.question} />
              </div>
            </div>
          </div>
        </Section>

        <div className="flex justify-center pt-16 no-print">
          <button
            type="button"
            onClick={onFinish}
            className="bg-accent text-onAccent px-12 py-6 rounded-full hand-title text-3xl hover:opacity-90 transition-opacity shadow-xl"
          >
            I am ready for my year
          </button>
        </div>
      </main>

      {activeAnchorPath && (
        <AnchorSelector
          initialAnchor={getActiveAnchorValue()}
          onClose={() => setActiveAnchorPath(null)}
          onSave={handleAnchorSave}
        />
      )}
    </div>
  );
};

export default Canvas;

import React from 'react';
import { TwoVersionsOfYou } from '../types';

interface TwoVersionsProps {
  data: TwoVersionsOfYou;
  onChange?: (data: Partial<TwoVersionsOfYou>) => void;
  /** Static rendering for export pages (no inputs, no toggle). */
  readOnly?: boolean;
}

const PrintText: React.FC<{ text: string }> = ({ text }) => (
  <div className="p-4 handwritten text-xl min-h-[10rem] bg-cardMuted rounded-2xl whitespace-pre-wrap text-ink">
    {text || ' '}
  </div>
);

export const TwoVersions: React.FC<TwoVersionsProps> = ({ data, onChange, readOnly }) => {
  const toggleId = 'two-versions-private-toggle';
  return (
    <section
      id="versions"
      aria-label="Two Versions of You"
      className={`relative p-8 pt-12 my-16 rough-border bg-card/60 shadow-sm scroll-mt-40 print-avoid-break ${
        data.isPrivate ? 'print:hidden' : ''
      }`}
    >
      <h2 className="absolute -top-5 left-6 bg-paper px-3 hand-title text-2xl font-bold tracking-tight text-ink z-10">
        Two Versions of You
      </h2>

      {!readOnly && onChange && (
        <div className="flex flex-wrap items-center justify-end gap-3 mb-2 no-print">
          <label htmlFor={toggleId} className="text-xs font-medium text-inkMuted max-w-[16rem] text-right">
            Keep private — excluded from downloads, wallpaper and print
          </label>
          <button
            id={toggleId}
            type="button"
            role="switch"
            aria-checked={data.isPrivate}
            aria-label="Keep Two Versions of You private"
            onClick={() => onChange({ isPrivate: !data.isPrivate })}
            className={`w-11 h-6 shrink-0 rounded-full relative transition-colors border border-line ${
              data.isPrivate ? 'bg-accent' : 'bg-cardMuted'
            }`}
          >
            <span
              className={`absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full transition-all ${
                data.isPrivate ? 'left-6 bg-onAccent' : 'left-1 bg-inkMuted'
              }`}
            />
          </button>
        </div>
      )}
      {data.isPrivate && !readOnly && (
        <p className="text-right text-xs font-semibold text-inkMuted mb-2 no-print" role="status">
          Private: this section will not appear in your downloads, wallpaper or printout.
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mt-6 relative">
        <div className="hidden md:block absolute left-1/2 top-0 bottom-0 w-px bg-line" aria-hidden="true" />

        <div className="space-y-4">
          <h3 className="hand-title text-3xl text-inkMuted">Me, right now</h3>
          <p className="text-xs uppercase font-bold text-inkMuted mb-2">
            How I feel most days • Current season
          </p>
          {readOnly ? (
            <PrintText text={data.now} />
          ) : (
            <>
              <label className="sr-only" htmlFor="two-versions-now">
                Me, right now
              </label>
              <textarea
                id="two-versions-now"
                value={data.now}
                onChange={(e) => onChange?.({ now: e.target.value })}
                className="w-full h-40 p-4 handwritten text-xl bg-cardMuted text-ink border-none resize-none rounded-2xl print:hidden"
                placeholder="Where am I starting from? Honestly..."
              />
              <div className="hidden print:block">
                <PrintText text={data.now} />
              </div>
            </>
          )}
        </div>

        <div className="space-y-4">
          <h3 className="hand-title text-3xl text-ink">Me, one year from now</h3>
          <p className="text-xs uppercase font-bold text-inkMuted mb-2">
            How I want to feel • Who I want to be
          </p>
          {readOnly ? (
            <PrintText text={data.future} />
          ) : (
            <>
              <label className="sr-only" htmlFor="two-versions-future">
                Me, one year from now
              </label>
              <textarea
                id="two-versions-future"
                value={data.future}
                onChange={(e) => onChange?.({ future: e.target.value })}
                className="w-full h-40 p-4 handwritten text-xl bg-cardMuted text-ink border-none resize-none rounded-2xl print:hidden"
                placeholder="A year of growth later..."
              />
              <div className="hidden print:block">
                <PrintText text={data.future} />
              </div>
            </>
          )}
        </div>
      </div>

      <p className="mt-8 text-center text-sm text-inkMuted italic font-medium no-print">
        “This space is just for you.”
      </p>
    </section>
  );
};

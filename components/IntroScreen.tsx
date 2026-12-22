import React, { useRef } from 'react';

interface IntroScreenProps {
  /** True when a saved canvas with real content exists on this device. */
  hasSaved: boolean;
  savedPercent: number;
  onContinue: () => void;
  onStartFresh: () => void;
  onImportFile: (file: File) => void;
  onOpenVisionBoard: () => void;
}

const STEPS = [
  { title: 'Reflect', text: 'Look back at the year honestly: what worked, what didn’t, and who you are right now.' },
  { title: 'Choose a direction', text: 'Pick one theme word, map your energy, and name what you want more and less of.' },
  { title: 'Plan gently', text: 'Three to five priorities, each with one small first step for this week.' },
  { title: 'Keep it close', text: 'Download your pages, set a wallpaper, and book a 90-day check-in with yourself.' },
];

const IntroScreen: React.FC<IntroScreenProps> = ({
  hasSaved,
  savedPercent,
  onContinue,
  onStartFresh,
  onImportFile,
  onOpenVisionBoard,
}) => {
  const fileRef = useRef<HTMLInputElement>(null);

  return (
    <div className="flex flex-col items-center min-h-screen p-6 sm:p-8 animate-fadeIn">
      <main className="max-w-2xl w-full my-auto bg-card text-ink p-8 sm:p-12 rough-border shadow-xl sm:-rotate-1">
        <p className="text-center text-xs font-bold uppercase tracking-[0.35em] text-inkMuted mb-3">
          YearCanvas
        </p>
        <h1 className="hand-title text-5xl font-bold mb-4 text-center">Design your year, gently.</h1>
        <p className="text-lg text-inkMuted mb-8 text-center font-medium">
          A quiet space to reflect on the past year and shape the next one.
          No goals forced on you, no pressure. Just clarity.
        </p>

        <ol className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8 text-left">
          {STEPS.map((step, i) => (
            <li key={step.title} className="bg-cardMuted rounded-2xl p-4">
              <p className="hand-title text-xl font-bold">
                {i + 1}. {step.title}
              </p>
              <p className="text-sm text-inkMuted mt-1">{step.text}</p>
            </li>
          ))}
        </ol>

        <div className="space-y-3 text-center">
          {hasSaved ? (
            <>
              <button
                type="button"
                onClick={onContinue}
                className="w-full sm:w-auto bg-accent text-onAccent px-10 py-4 rounded-full hand-title text-2xl hover:opacity-90 transition-all shadow-lg"
              >
                Continue your canvas ({savedPercent}% filled)
              </button>
              <div>
                <button
                  type="button"
                  onClick={onStartFresh}
                  className="text-sm font-medium text-inkMuted underline hover:text-ink"
                >
                  Start fresh instead
                </button>
              </div>
            </>
          ) : (
            <button
              type="button"
              onClick={onContinue}
              className="w-full sm:w-auto bg-accent text-onAccent px-10 py-4 rounded-full hand-title text-2xl hover:opacity-90 transition-all shadow-lg"
            >
              Start my year
            </button>
          )}

          <div className="pt-1">
            <button
              type="button"
              onClick={onOpenVisionBoard}
              className="w-full sm:w-auto border-2 border-line bg-card text-ink px-8 py-3 rounded-full hand-title text-xl hover:bg-cardMuted transition-colors"
            >
              🖥️ Make a vision board wallpaper
            </button>
            <p className="text-sm text-inkMuted mt-2">
              For your laptop or computer screen — no need to fill the canvas first.
            </p>
          </div>

          <p className="text-sm text-inkMuted pt-2">
            Takes about 15–20 minutes. No signup, no cloud: everything you write
            stays in this browser, on this device.
          </p>

          <div className="pt-2">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="text-sm font-medium text-inkMuted underline hover:text-ink"
            >
              Restore a backup file
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              aria-label="Restore a YearCanvas backup file"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = '';
                if (file) onImportFile(file);
              }}
            />
          </div>
        </div>
      </main>

      <p className="mt-10 text-inkMuted italic font-medium">Take a breath. Slow down.</p>
    </div>
  );
};

export default IntroScreen;

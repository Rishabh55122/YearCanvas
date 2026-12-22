import React, { useEffect, useState } from 'react';
import { MemoryAnchor, AnchorType } from '../types';
import { ANCHOR_ICONS } from '../constants';

interface AnchorSelectorProps {
  onSave: (anchor: MemoryAnchor) => void;
  onClose: () => void;
  initialAnchor?: MemoryAnchor;
}

const MAX_IMAGE_PX = 800;

/**
 * Downscale an uploaded photo before storing it. Anchors live in
 * localStorage (~5 MB total), so a full-size phone photo would blow
 * the quota and silently stop the whole canvas from saving.
 */
export function downscaleImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const scale = Math.min(1, MAX_IMAGE_PX / Math.max(img.naturalWidth, img.naturalHeight));
        const width = Math.max(1, Math.round(img.naturalWidth * scale));
        const height = Math.max(1, Math.round(img.naturalHeight * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas not supported');
        // JPEG has no transparency; paint white first so PNGs don't go black.
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      } catch (err) {
        reject(err instanceof Error ? err : new Error('Could not process image'));
      } finally {
        URL.revokeObjectURL(url);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('That file could not be read as an image.'));
    };
    img.src = url;
  });
}

const AnchorSelector: React.FC<AnchorSelectorProps> = ({ onSave, onClose, initialAnchor }) => {
  const [type, setType] = useState<AnchorType>(initialAnchor?.type || 'text');
  const [value, setValue] = useState(initialAnchor?.value || '');
  const [error, setError] = useState('');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError('');
    try {
      setValue(await downscaleImage(file));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not use that image.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-[250] bg-[rgba(0,0,0,0.45)] backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn no-print"
      role="dialog"
      aria-modal="true"
      aria-label="Design your anchor"
      onClick={onClose}
    >
      <div
        className="bg-card text-ink p-8 rough-border max-w-md w-full shadow-2xl relative max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close anchor editor"
          className="absolute top-4 right-4 text-inkMuted hover:text-ink"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>

        <h3 className="hand-title text-3xl font-bold mb-2">Memory Anchor</h3>
        <p className="text-sm text-inkMuted mb-6 italic">
          Attach a feeling, a person, or a moment to ground this intention.
        </p>

        <div className="flex gap-2 mb-8" role="tablist" aria-label="Anchor type">
          {(['text', 'icon', 'image'] as AnchorType[]).map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={type === t}
              onClick={() => {
                if (t !== type) setValue('');
                setType(t);
                setError('');
              }}
              className={`flex-1 py-2 rounded-lg border-2 text-xs font-bold capitalize transition-all ${
                type === t
                  ? 'border-accent bg-cardMuted text-ink'
                  : 'border-line text-inkMuted hover:text-ink'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="min-h-[160px]">
          {type === 'text' && (
            <>
              <label className="sr-only" htmlFor="anchor-text">
                Anchor text
              </label>
              <textarea
                id="anchor-text"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className="w-full h-32 p-3 bg-cardMuted text-ink border-2 border-dashed border-line handwritten text-xl resize-none rounded-xl"
                placeholder="A word or short phrase that grounds you..."
                maxLength={60}
              />
            </>
          )}

          {type === 'icon' && (
            <div className="grid grid-cols-6 gap-2">
              {ANCHOR_ICONS.map((icon) => (
                <button
                  key={icon}
                  type="button"
                  onClick={() => setValue(icon)}
                  aria-label={`Choose icon ${icon}`}
                  aria-pressed={value === icon}
                  className={`text-3xl p-2 rounded-lg border-2 transition-all ${
                    value === icon
                      ? 'border-accent bg-cardMuted'
                      : 'border-line hover:border-inkMuted'
                  }`}
                >
                  {icon}
                </button>
              ))}
            </div>
          )}

          {type === 'image' && (
            <div className="flex flex-col items-center">
              {value ? (
                <div className="relative w-32 h-32 mb-4">
                  <img
                    src={value}
                    className="w-full h-full object-cover rounded-xl border-2 border-line"
                    alt="Anchor preview"
                  />
                  <button
                    type="button"
                    onClick={() => setValue('')}
                    aria-label="Remove uploaded image"
                    className="absolute -top-2 -right-2 bg-danger text-onDanger w-6 h-6 rounded-full flex items-center justify-center text-sm"
                  >
                    ×
                  </button>
                </div>
              ) : (
                <label className="w-32 h-32 border-2 border-dashed border-line rounded-xl flex flex-col items-center justify-center cursor-pointer hover:bg-cardMuted transition-colors text-inkMuted">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                    <circle cx="8.5" cy="8.5" r="1.5" />
                    <polyline points="21 15 16 10 5 21" />
                  </svg>
                  <span className="text-xs font-bold mt-2">Upload Photo</span>
                  <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                </label>
              )}
              <p className="text-xs text-inkMuted mt-2 text-center">
                Resized before saving, and kept only on this device.
              </p>
            </div>
          )}
        </div>

        {error && (
          <p className="mt-4 text-sm font-medium text-danger" role="alert">
            {error}
          </p>
        )}

        <button
          type="button"
          onClick={() => {
            if (value) onSave({ type, value });
          }}
          disabled={!value}
          className={`w-full py-4 rounded-full hand-title text-2xl transition-all shadow-lg mt-8 ${
            !value
              ? 'bg-cardMuted text-inkMuted cursor-not-allowed'
              : 'bg-accent text-onAccent hover:opacity-90'
          }`}
        >
          Save Anchor
        </button>
      </div>
    </div>
  );
};

export default AnchorSelector;

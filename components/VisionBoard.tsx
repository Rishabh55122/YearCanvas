import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CanvasData, ThemePreset, ThemeTokens, VisionBoardData } from '../types';
import { STYLE_PRESETS, THEME_LABELS, TYPOGRAPHY_PRESETS } from '../constants';
import {
  RESOLUTIONS,
  Rect,
  VISION_TEMPLATES,
  coverCrop,
  layoutVisionBoard,
  resolutionById,
  scaledPx,
  templateSlotCount,
} from '../lib/visionBoard';

/**
 * Desktop vision-board wallpaper maker.
 *
 * The board is painted with native Canvas 2D (not html2canvas) so the
 * downloaded PNG is pixel-exact at the chosen screen resolution. The
 * same draw routine paints the on-screen preview and the export.
 * Images are downscaled in the browser and stored only in localStorage
 * (inside CanvasData.visionBoard) — nothing leaves the device, and the
 * private "Two Versions of You" section is never read here.
 */

interface VisionBoardProps {
  data: CanvasData;
  onUpdate: (data: Partial<CanvasData>) => void;
  onBack: () => void;
  backLabel: string;
  saveError: boolean;
}

const MAX_IMAGE_PX = 1600;

/** Downscale an upload to wallpaper quality but localStorage-safe size. */
export function downscaleVisionImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const scale = Math.min(
          1,
          MAX_IMAGE_PX / Math.max(img.naturalWidth, img.naturalHeight),
        );
        const width = Math.max(1, Math.round(img.naturalWidth * scale));
        const height = Math.max(1, Math.round(img.naturalHeight * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas not supported');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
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

// --- Painting --------------------------------------------------------------

interface Fonts {
  heading: string;
  body: string;
}

function roundedRectPath(
  ctx: CanvasRenderingContext2D,
  r: Rect,
  radius: number,
) {
  const rad = Math.min(radius, r.w / 2, r.h / 2);
  ctx.beginPath();
  ctx.moveTo(r.x + rad, r.y);
  ctx.arcTo(r.x + r.w, r.y, r.x + r.w, r.y + r.h, rad);
  ctx.arcTo(r.x + r.w, r.y + r.h, r.x, r.y + r.h, rad);
  ctx.arcTo(r.x, r.y + r.h, r.x, r.y, rad);
  ctx.arcTo(r.x, r.y, r.x + r.w, r.y, rad);
  ctx.closePath();
}

/** Shrink a font size until `text` fits `maxWidth`. Returns the size used. */
function fitFontSize(
  ctx: CanvasRenderingContext2D,
  text: string,
  weight: string,
  startSize: number,
  family: string,
  maxWidth: number,
  minSize: number,
): number {
  let size = startSize;
  ctx.font = `${weight} ${size}px ${family}`;
  while (size > minSize && ctx.measureText(text).width > maxWidth) {
    size -= Math.max(2, size * 0.06);
    ctx.font = `${weight} ${size}px ${family}`;
  }
  return size;
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      lines.push(line);
      line = word;
      if (lines.length === maxLines) break;
    } else {
      line = trial;
    }
  }
  if (line && lines.length < maxLines) lines.push(line);
  return lines;
}

export interface DrawOptions {
  /** Show "Click or drop an image" in empty slots (preview only). */
  placeholders: boolean;
  selectedIndex?: number;
  dragIndex?: number;
  year: number;
}

export function drawVisionBoard(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  board: VisionBoardData,
  tokens: ThemeTokens,
  fonts: Fonts,
  images: (HTMLImageElement | null)[],
  opts: DrawOptions,
) {
  const u = height / 1080; // design unit: sizes below are at 1080p height
  const gap = scaledPx(board.gap, height);
  const radius = scaledPx(board.radius, height);
  const layout = layoutVisionBoard(board.template, width, height, gap);

  // Background: theme paper with a soft diagonal wash.
  ctx.fillStyle = tokens.bg;
  ctx.fillRect(0, 0, width, height);
  const wash = ctx.createLinearGradient(0, 0, width, height);
  wash.addColorStop(0, tokens.highlight);
  wash.addColorStop(0.55, 'rgba(0,0,0,0)');
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, width, height);

  // Image slots.
  layout.slots.forEach((rect, i) => {
    const slot = board.slots[i];
    const img = images[i];
    ctx.save();
    roundedRectPath(ctx, rect, radius);
    ctx.clip();
    if (img && slot?.image) {
      const crop = coverCrop(
        img.naturalWidth,
        img.naturalHeight,
        rect.w,
        rect.h,
        slot.scale,
      );
      ctx.drawImage(img, crop.sx, crop.sy, crop.sw, crop.sh, rect.x, rect.y, rect.w, rect.h);
    } else {
      ctx.fillStyle = tokens.surfaceMuted;
      ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
      if (opts.placeholders) {
        ctx.fillStyle = tokens.muted;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `600 ${Math.max(15, 30 * u)}px ${fonts.body}`;
        const lines = ['＋', 'Click or drop', 'an image'];
        lines.forEach((line, li) => {
          ctx.fillText(line, rect.x + rect.w / 2, rect.y + rect.h / 2 + (li - 1) * 40 * u);
        });
      }
    }

    // Caption bar (skipped on the hero image, where the text block sits).
    if (slot?.caption.trim() && !(board.template === 'hero' && i === 0)) {
      const barH = Math.max(34 * u, Math.min(64 * u, rect.h * 0.22));
      const grad = ctx.createLinearGradient(0, rect.y + rect.h - barH * 1.8, 0, rect.y + rect.h);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(1, `rgba(0,0,0,${Math.min(0.9, board.overlay + 0.3)})`);
      ctx.fillStyle = grad;
      ctx.fillRect(rect.x, rect.y + rect.h - barH * 1.8, rect.w, barH * 1.8);
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const size = fitFontSize(
        ctx, slot.caption.trim(), '600', 32 * u, fonts.body, rect.w - 32 * u, 16 * u,
      );
      ctx.font = `600 ${size}px ${fonts.body}`;
      ctx.fillText(slot.caption.trim(), rect.x + rect.w / 2, rect.y + rect.h - barH / 2);
    }
    ctx.restore();

    // Slot border + preview selection/drag outlines.
    roundedRectPath(ctx, rect, radius);
    ctx.strokeStyle = tokens.border;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = Math.max(1, 2 * u);
    ctx.stroke();
    ctx.globalAlpha = 1;
    if (opts.placeholders && (i === opts.selectedIndex || i === opts.dragIndex)) {
      roundedRectPath(ctx, rect, radius);
      ctx.strokeStyle = tokens.accent;
      ctx.lineWidth = Math.max(2, 4 * u);
      ctx.setLineDash(i === opts.dragIndex ? [] : [14 * u, 10 * u]);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  });

  drawTextBlock(ctx, board, tokens, fonts, layout.textRect, layout.textAlign, layout.textOnImage, u, opts.year);
}

function drawTextBlock(
  ctx: CanvasRenderingContext2D,
  board: VisionBoardData,
  tokens: ThemeTokens,
  fonts: Fonts,
  rect: Rect,
  align: 'left' | 'center',
  onImage: boolean,
  u: number,
  year: number,
) {
  const theme = board.themeText.trim();
  const affirmation = board.affirmation.trim();
  const priorities = board.prioritiesText.map((p) => p.trim()).filter(Boolean).slice(0, 5);
  const showTheme = board.showTheme && theme.length > 0;
  const showPriorities = board.showPriorities && priorities.length > 0;
  const showYear = board.showYear;

  // Panel / scrim behind the text.
  if (onImage) {
    const grad = ctx.createLinearGradient(0, rect.y - rect.h * 0.35, 0, rect.y + rect.h);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(1, `rgba(0,0,0,${board.overlay})`);
    ctx.fillStyle = grad;
    ctx.fillRect(rect.x, rect.y - rect.h * 0.35, rect.w, rect.h * 1.35);
  } else if (board.template === 'centre' || board.template === 'minimal') {
    ctx.save();
    roundedRectPath(ctx, rect, scaledPx(board.radius, u * 1080));
    ctx.fillStyle = tokens.surface;
    ctx.fill();
    ctx.strokeStyle = tokens.border;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = Math.max(1, 2 * u);
    ctx.stroke();
    ctx.restore();
  }

  const ink = onImage ? '#ffffff' : tokens.text;
  const muted = onImage ? 'rgba(255,255,255,0.85)' : tokens.muted;
  const pad = 44 * u;
  ctx.textBaseline = 'alphabetic';

  if (board.template === 'collage') {
    // Bottom bar: year + theme (+ affirmation) left, priorities right.
    const leftW = rect.w * 0.44;
    let y = rect.y + pad * 0.9;
    ctx.textAlign = 'left';
    if (showYear) {
      ctx.fillStyle = muted;
      ctx.font = `700 ${26 * u}px ${fonts.body}`;
      ctx.fillText(`MY ${year} VISION`, rect.x + pad, y);
      y += 18 * u;
    }
    if (showTheme) {
      const size = fitFontSize(ctx, theme, '700', 92 * u, fonts.heading, leftW - pad, 34 * u);
      ctx.fillStyle = ink;
      ctx.font = `700 ${size}px ${fonts.heading}`;
      y += size;
      ctx.fillText(theme, rect.x + pad, y);
      y += 14 * u;
    }
    if (affirmation) {
      ctx.fillStyle = muted;
      ctx.font = `italic 600 ${30 * u}px ${fonts.body}`;
      const lines = wrapLines(ctx, affirmation, leftW - pad, 2);
      lines.forEach((line) => {
        y += 36 * u;
        ctx.fillText(line, rect.x + pad, y);
      });
    }
    if (showPriorities) {
      const colX = [rect.x + leftW + pad * 0.4, rect.x + leftW + (rect.w - leftW) / 2 + pad * 0.2];
      const perCol = Math.ceil(priorities.length / 2);
      ctx.fillStyle = ink;
      priorities.forEach((p, i) => {
        const col = i < perCol ? 0 : 1;
        const row = i % perCol;
        const size = fitFontSize(
          ctx, `${i + 1}. ${p}`, '600', 34 * u, fonts.body,
          (rect.w - leftW) / 2 - pad, 20 * u,
        );
        ctx.font = `600 ${size}px ${fonts.body}`;
        ctx.fillText(`${i + 1}. ${p}`, colX[col], rect.y + pad * 0.9 + 34 * u + row * 52 * u);
      });
    }
    return;
  }

  // Vertical stack (hero / centre / minimal), vertically centred.
  const innerW = rect.w - pad * 2;
  let themeSize = showTheme
    ? fitFontSize(ctx, theme, '700', board.template === 'hero' ? 120 * u : 104 * u, fonts.heading, innerW, 36 * u)
    : 0;
  ctx.font = `italic 600 ${34 * u}px ${fonts.body}`;
  const affirmationLines = affirmation ? wrapLines(ctx, affirmation, innerW, 3) : [];
  let priorityLineH = 50 * u;
  let yearSize = 27 * u;
  let affirmationSize = 34 * u;
  let prioritySize = 36 * u;

  const measureTotal = () => {
    let t = 0;
    if (showYear) t += yearSize + 17 * u;
    if (showTheme) t += themeSize + 26 * u;
    if (affirmationLines.length) t += affirmationLines.length * (affirmationSize + 8 * u) + 18 * u;
    if (showPriorities) t += priorities.length * priorityLineH;
    return t;
  };
  let totalH = measureTotal();
  // Shrink the whole stack if it would overflow its rect (e.g. hero text
  // over the image at taller aspect ratios like 16:10).
  const available = rect.h - pad * 1.7;
  if (totalH > available && totalH > 0) {
    const f = available / totalH;
    themeSize *= f;
    priorityLineH *= f;
    yearSize *= f;
    affirmationSize *= f;
    prioritySize *= f;
    totalH = measureTotal();
  }

  let y = rect.y + Math.max(pad * 0.6, (rect.h - totalH) / 2);
  const x = align === 'center' ? rect.x + rect.w / 2 : rect.x + pad;
  ctx.textAlign = align;

  if (showYear) {
    ctx.fillStyle = muted;
    ctx.font = `700 ${yearSize}px ${fonts.body}`;
    y += yearSize;
    ctx.fillText(`MY ${year} VISION`, x, y);
    y += 17 * u;
  }
  if (showTheme) {
    ctx.fillStyle = ink;
    ctx.font = `700 ${themeSize}px ${fonts.heading}`;
    y += themeSize;
    ctx.fillText(theme, x, y);
    y += 26 * u;
  }
  if (affirmationLines.length) {
    ctx.fillStyle = muted;
    ctx.font = `italic 600 ${affirmationSize}px ${fonts.body}`;
    affirmationLines.forEach((line) => {
      y += affirmationSize + 8 * u;
      ctx.fillText(line, x, y);
    });
    y += 18 * u;
  }
  if (showPriorities) {
    ctx.fillStyle = ink;
    priorities.forEach((p, i) => {
      const size = fitFontSize(ctx, `${i + 1}. ${p}`, '600', prioritySize, fonts.body, innerW, 16 * u);
      ctx.font = `600 ${size}px ${fonts.body}`;
      y += priorityLineH;
      ctx.fillText(`${i + 1}. ${p}`, x, y - 12 * u);
    });
  }
}

// --- Editor ----------------------------------------------------------------

const VisionBoard: React.FC<VisionBoardProps> = ({ data, onUpdate, onBack, backLabel, saveError }) => {
  const board = data.visionBoard;
  const tokens = STYLE_PRESETS[board.preset];
  const fonts = TYPOGRAPHY_PRESETS[board.typography];
  const resolution = resolutionById(board.resolutionId);
  const slotCount = templateSlotCount(board.template);
  const year = new Date().getFullYear() + 1;

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const singleFileRef = useRef<HTMLInputElement>(null);
  const multiFileRef = useRef<HTMLInputElement>(null);
  const pendingSlotRef = useRef(0);
  const imageCacheRef = useRef(new Map<string, HTMLImageElement>());
  const [imagesTick, setImagesTick] = useState(0);
  const [selected, setSelected] = useState(0);
  const [dragIndex, setDragIndex] = useState(-1);
  const [error, setError] = useState('');
  const [downloading, setDownloading] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  const updateBoard = useCallback(
    (patch: Partial<VisionBoardData>) => {
      onUpdate({ visionBoard: { ...data.visionBoard, ...patch } });
    },
    [data.visionBoard, onUpdate],
  );

  const updateSlot = useCallback(
    (index: number, patch: Partial<VisionBoardData['slots'][number]>) => {
      const slots = board.slots.map((s, i) => (i === index ? { ...s, ...patch } : s));
      updateBoard({ slots });
    },
    [board.slots, updateBoard],
  );

  // Load slot images into the cache; repaint as each arrives.
  const images = useMemo(() => {
    return board.slots.map((slot) => {
      if (!slot.image) return null;
      const cached = imageCacheRef.current.get(slot.image);
      if (cached) return cached.complete && cached.naturalWidth ? cached : null;
      const img = new Image();
      img.onload = () => setImagesTick((t) => t + 1);
      img.src = slot.image;
      imageCacheRef.current.set(slot.image, img);
      return null;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [board.slots, imagesTick]);

  // Preview renders at the chosen aspect, capped for performance.
  const previewW = Math.min(1280, resolution.width);
  const previewH = Math.round((previewW * resolution.height) / resolution.width);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    drawVisionBoard(ctx, canvas.width, canvas.height, board, tokens, fonts, images, {
      placeholders: true,
      selectedIndex: selected,
      dragIndex,
      year,
    });
  }, [board, tokens, fonts, images, selected, dragIndex, year, previewW, previewH]);

  const slotAtEvent = (e: { clientX: number; clientY: number }): number => {
    const canvas = canvasRef.current;
    if (!canvas) return -1;
    const box = canvas.getBoundingClientRect();
    const x = ((e.clientX - box.left) / box.width) * canvas.width;
    const y = ((e.clientY - box.top) / box.height) * canvas.height;
    const gap = scaledPx(board.gap, canvas.height);
    const layout = layoutVisionBoard(board.template, canvas.width, canvas.height, gap);
    return layout.slots.findIndex(
      (r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h,
    );
  };

  const setSlotImage = async (index: number, file: File) => {
    setError('');
    try {
      const image = await downscaleVisionImage(file);
      updateSlot(index, { image });
      setSelected(index);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not use that image.');
    }
  };

  const addFiles = async (files: FileList | File[]) => {
    const list = Array.from(files).filter((f) => f.type.startsWith('image/'));
    if (!list.length) {
      setError('Please choose image files (JPG, PNG, WebP…).');
      return;
    }
    setError('');
    const slots = [...board.slots];
    let cursor = slots.findIndex((s, i) => i < slotCount && !s.image);
    for (const file of list) {
      if (cursor === -1 || cursor >= slotCount) break;
      try {
        slots[cursor] = { ...slots[cursor], image: await downscaleVisionImage(file) };
      } catch {
        setError('One image could not be read and was skipped.');
      }
      cursor = slots.findIndex((s, i) => i < slotCount && !s.image);
    }
    updateBoard({ slots });
  };

  // Paste an image straight onto the board.
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const file = Array.from(e.clipboardData?.files ?? []).find((f) =>
        f.type.startsWith('image/'),
      );
      if (!file) return;
      e.preventDefault();
      const empty = board.slots.findIndex((s, i) => i < slotCount && !s.image);
      void setSlotImage(empty === -1 ? selected : empty, file);
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [board.slots, slotCount, selected]);

  const download = async () => {
    setDownloading(true);
    setError('');
    try {
      await document.fonts.ready;
      const loaded = await Promise.all(
        board.slots.map(async (slot) => {
          if (!slot.image) return null;
          const img = new Image();
          img.src = slot.image;
          await img.decode();
          return img;
        }),
      );
      const canvas = document.createElement('canvas');
      canvas.width = resolution.width;
      canvas.height = resolution.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas not supported');
      drawVisionBoard(ctx, canvas.width, canvas.height, board, tokens, fonts, loaded, {
        placeholders: false,
        year,
      });
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, 'image/png'),
      );
      if (!blob) throw new Error('Could not create the PNG.');
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `yearcanvas-vision-board-${resolution.width}x${resolution.height}.png`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      setDownloaded(true);
    } catch (err) {
      console.error('Vision board export failed', err);
      setError('The wallpaper could not be generated. Try a smaller resolution.');
    } finally {
      setDownloading(false);
    }
  };

  const syncFromCanvas = () => {
    updateBoard({
      themeText: data.theme.trim() || board.themeText,
      prioritiesText: board.prioritiesText.map(
        (_, i) => (data.priorities[i] || '').trim(),
      ),
    });
  };

  const hasCanvasText =
    data.theme.trim().length > 0 || data.priorities.some((p) => p.trim());
  const filledCount = board.slots.slice(0, slotCount).filter((s) => s.image).length;

  const labelCls = 'block text-xs font-bold uppercase tracking-widest text-inkMuted mb-2';
  const inputCls =
    'w-full bg-cardMuted border border-line rounded-xl px-3 py-2 text-ink placeholder:text-inkMuted';
  const toggleCls =
    'flex items-center justify-between gap-3 py-1.5 text-sm font-medium cursor-pointer';

  const toggle = (
    label: string,
    checked: boolean,
    onChange: (v: boolean) => void,
  ) => (
    <label className={toggleCls}>
      <span>{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`w-11 h-6 rounded-full relative transition-colors shrink-0 ${checked ? 'bg-accent' : 'bg-cardMuted border border-line'}`}
      >
        <span
          className={`absolute top-0.5 w-5 h-5 rounded-full transition-all ${checked ? 'left-[22px] bg-onAccent' : 'left-0.5 bg-inkMuted'}`}
        />
      </button>
    </label>
  );

  return (
    <div className="min-h-screen animate-fadeIn no-print">
      <header className="sticky top-0 z-40 bg-paper/90 backdrop-blur border-b border-line">
        <div className="max-w-[1500px] mx-auto px-4 sm:px-6 py-3 flex items-center gap-4">
          <button
            type="button"
            onClick={onBack}
            className="text-sm font-medium text-inkMuted hover:text-ink shrink-0"
          >
            ← {backLabel}
          </button>
          <h2 className="hand-title text-xl sm:text-3xl font-bold flex-1 min-w-0 truncate">
            Vision Board<span className="hidden sm:inline"> Wallpaper</span>
          </h2>
          <button
            type="button"
            onClick={download}
            disabled={downloading}
            className="bg-accent text-onAccent px-5 sm:px-7 py-2.5 rounded-full hand-title text-lg sm:text-xl hover:opacity-90 transition-opacity shadow-lg shrink-0 disabled:opacity-60"
          >
            {downloading ? (
              'Making your wallpaper…'
            ) : (
              <>
                Download{' '}
                <span className="hidden sm:inline">
                  {resolution.width}×{resolution.height}{' '}
                </span>
                PNG
              </>
            )}
          </button>
        </div>
      </header>

      <main className="max-w-[1500px] mx-auto px-4 sm:px-6 py-6 flex flex-col lg:flex-row gap-6 items-start">
        <section className="flex-1 w-full min-w-0 lg:sticky lg:top-24">
          <p className="text-inkMuted mb-4 max-w-3xl">
            Upload the images you want to see every day, write your plan beside
            them, then download a wallpaper sized exactly for your laptop or
            computer screen. Click a slot to add an image, drag &amp; drop, or
            paste (Ctrl/⌘+V). Images never leave this device.
          </p>

          <div className="rough-border bg-card p-2 sm:p-3 shadow-xl">
            <canvas
              ref={canvasRef}
              width={previewW}
              height={previewH}
              className="w-full h-auto block rounded-lg cursor-pointer touch-manipulation"
              role="img"
              aria-label={`Vision board preview, ${filledCount} of ${slotCount} image slots filled. Click a slot to add or select an image.`}
              onClick={(e) => {
                const i = slotAtEvent(e);
                if (i === -1) return;
                setSelected(i);
                if (!board.slots[i].image) {
                  pendingSlotRef.current = i;
                  singleFileRef.current?.click();
                }
              }}
              onDragOver={(e) => {
                e.preventDefault();
                setDragIndex(slotAtEvent(e));
              }}
              onDragLeave={() => setDragIndex(-1)}
              onDrop={(e) => {
                e.preventDefault();
                const i = slotAtEvent(e);
                setDragIndex(-1);
                const file = Array.from(e.dataTransfer.files).find((f) =>
                  f.type.startsWith('image/'),
                );
                if (file && i !== -1) void setSlotImage(i, file);
                else if (e.dataTransfer.files.length) void addFiles(e.dataTransfer.files);
              }}
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 mt-4">
            <button
              type="button"
              onClick={() => multiFileRef.current?.click()}
              className="border-2 border-line bg-card text-ink px-5 py-2 rounded-full font-semibold hover:bg-cardMuted transition-colors"
            >
              Add images…
            </button>
            <span className="text-sm text-inkMuted">
              {filledCount} of {slotCount} slots filled · exports at exactly{' '}
              {resolution.width}×{resolution.height}
            </span>
          </div>

          {error && (
            <p className="mt-4 text-sm font-medium text-danger" role="alert">
              {error}
            </p>
          )}
          {saveError && (
            <p className="mt-4 text-sm font-medium text-danger" role="alert">
              This browser could not save your board (storage may be full — large
              images add up). Download the wallpaper now, and consider removing
              an image or two.
            </p>
          )}
          {downloaded && (
            <div className="mt-4 bg-cardMuted rounded-2xl p-4 text-sm" role="status">
              <p className="font-bold mb-1">Downloaded. Set it as your wallpaper:</p>
              <p className="text-inkMuted">
                <strong className="text-ink">Windows:</strong> right-click the PNG → “Set as
                desktop background”.{' '}
                <strong className="text-ink">Mac:</strong> right-click the PNG → “Set Desktop
                Picture”, or System Settings → Wallpaper.
              </p>
            </div>
          )}

          <input
            ref={singleFileRef}
            type="file"
            accept="image/*"
            className="hidden"
            aria-label="Upload an image for the selected slot"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = '';
              if (file) void setSlotImage(pendingSlotRef.current, file);
            }}
          />
          <input
            ref={multiFileRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            aria-label="Upload vision board images"
            onChange={(e) => {
              if (e.target.files?.length) void addFiles(e.target.files);
              e.target.value = '';
            }}
          />
        </section>

        <aside className="w-full lg:w-[360px] shrink-0 space-y-6">
          <section className="bg-card rough-border p-5">
            <h3 className={labelCls}>Layout</h3>
            <div className="grid grid-cols-2 gap-2">
              {VISION_TEMPLATES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={board.template === t.id}
                  onClick={() => {
                    updateBoard({ template: t.id });
                    setSelected(0);
                  }}
                  className={`text-left rounded-xl border-2 p-3 transition-colors ${board.template === t.id ? 'border-accent bg-cardMuted' : 'border-line hover:bg-cardMuted'}`}
                >
                  <span className="block font-bold text-sm">{t.label}</span>
                  <span className="block text-xs text-inkMuted mt-0.5">{t.desc}</span>
                </button>
              ))}
            </div>

            <h3 className={`${labelCls} mt-6`}>Screen size</h3>
            <select
              className={inputCls}
              value={board.resolutionId}
              aria-label="Wallpaper resolution"
              onChange={(e) => updateBoard({ resolutionId: e.target.value })}
            >
              {RESOLUTIONS.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label}
                </option>
              ))}
            </select>
          </section>

          <section className="bg-card rough-border p-5">
            <h3 className={labelCls}>Your plan on the board</h3>
            {hasCanvasText && (
              <button
                type="button"
                onClick={syncFromCanvas}
                className="text-sm font-medium underline text-inkMuted hover:text-ink mb-4"
              >
                Use my canvas theme &amp; priorities
              </button>
            )}
            <label className={labelCls} htmlFor="vision-theme">Theme word</label>
            <input
              id="vision-theme"
              className={inputCls}
              value={board.themeText}
              maxLength={40}
              placeholder="e.g. STEADY"
              onChange={(e) => updateBoard({ themeText: e.target.value })}
            />
            <label className={`${labelCls} mt-4`} htmlFor="vision-affirmation">
              One line to remember
            </label>
            <input
              id="vision-affirmation"
              className={inputCls}
              value={board.affirmation}
              maxLength={90}
              placeholder="e.g. Small steps, every week."
              onChange={(e) => updateBoard({ affirmation: e.target.value })}
            />
            <p className={`${labelCls} mt-4`}>Priorities</p>
            <div className="space-y-2">
              {board.prioritiesText.map((p, i) => (
                <input
                  key={i}
                  className={inputCls}
                  value={p}
                  maxLength={60}
                  placeholder={`Priority ${i + 1}`}
                  aria-label={`Priority ${i + 1}`}
                  onChange={(e) => {
                    const prioritiesText = [...board.prioritiesText];
                    prioritiesText[i] = e.target.value;
                    updateBoard({ prioritiesText });
                  }}
                />
              ))}
            </div>
            <div className="mt-4 border-t border-line pt-3">
              {toggle('Show theme word', board.showTheme, (v) => updateBoard({ showTheme: v }))}
              {toggle('Show priorities', board.showPriorities, (v) =>
                updateBoard({ showPriorities: v }),
              )}
              {toggle(`Show “My ${year} Vision”`, board.showYear, (v) =>
                updateBoard({ showYear: v }),
              )}
            </div>
          </section>

          <section className="bg-card rough-border p-5">
            <h3 className={labelCls}>Images &amp; captions</h3>
            <div className="space-y-3">
              {board.slots.slice(0, slotCount).map((slot, i) => (
                <div
                  key={i}
                  className={`rounded-xl border-2 p-3 ${selected === i ? 'border-accent' : 'border-line'}`}
                >
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setSelected(i);
                        if (!slot.image) {
                          pendingSlotRef.current = i;
                          singleFileRef.current?.click();
                        }
                      }}
                      aria-label={slot.image ? `Select image ${i + 1}` : `Add image ${i + 1}`}
                      className="w-14 h-10 rounded-lg overflow-hidden bg-cardMuted border border-line shrink-0 flex items-center justify-center text-inkMuted font-bold"
                    >
                      {slot.image ? (
                        <img src={slot.image} alt="" className="w-full h-full object-cover" />
                      ) : (
                        '+'
                      )}
                    </button>
                    <input
                      className={inputCls}
                      value={slot.caption}
                      maxLength={60}
                      placeholder={`Caption ${i + 1} (optional)`}
                      aria-label={`Caption for image ${i + 1}`}
                      onFocus={() => setSelected(i)}
                      onChange={(e) => updateSlot(i, { caption: e.target.value })}
                    />
                  </div>
                  {slot.image && selected === i && (
                    <div className="mt-3 space-y-2">
                      <label className="flex items-center gap-3 text-sm">
                        <span className="text-inkMuted shrink-0">Zoom</span>
                        <input
                          type="range"
                          min={1}
                          max={2.5}
                          step={0.05}
                          value={slot.scale}
                          aria-label={`Zoom for image ${i + 1}`}
                          className="flex-1 accent-current"
                          onChange={(e) => updateSlot(i, { scale: Number(e.target.value) })}
                        />
                      </label>
                      <div className="flex gap-4 text-sm font-medium">
                        <button
                          type="button"
                          className="underline text-inkMuted hover:text-ink"
                          onClick={() => {
                            pendingSlotRef.current = i;
                            singleFileRef.current?.click();
                          }}
                        >
                          Replace image
                        </button>
                        <button
                          type="button"
                          className="underline text-danger hover:opacity-80"
                          onClick={() => updateSlot(i, { image: '', scale: 1 })}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>

          <section className="bg-card rough-border p-5">
            <h3 className={labelCls}>Style</h3>
            <p className="text-sm text-inkMuted mb-2">Colour theme</p>
            <div className="flex flex-wrap gap-2 mb-5">
              {(Object.keys(STYLE_PRESETS) as ThemePreset[]).map((preset) => (
                <button
                  key={preset}
                  type="button"
                  title={THEME_LABELS[preset].label}
                  aria-label={`Theme ${THEME_LABELS[preset].label}`}
                  aria-pressed={board.preset === preset}
                  onClick={() => updateBoard({ preset })}
                  className={`w-9 h-9 rounded-full border-2 ${board.preset === preset ? 'border-accent ring-2 ring-offset-2 ring-current' : 'border-line'}`}
                  style={{
                    background: `linear-gradient(135deg, ${STYLE_PRESETS[preset].bg} 55%, ${STYLE_PRESETS[preset].accent} 55%)`,
                  }}
                />
              ))}
            </div>
            <label className={labelCls} htmlFor="vision-font">Font</label>
            <select
              id="vision-font"
              className={inputCls}
              value={board.typography}
              onChange={(e) =>
                updateBoard({
                  typography: e.target.value as VisionBoardData['typography'],
                })
              }
            >
              {(Object.keys(TYPOGRAPHY_PRESETS) as VisionBoardData['typography'][]).map((t) => (
                <option key={t} value={t}>
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </option>
              ))}
            </select>

            {(
              [
                ['Spacing', 'gap', 0, 56, 2],
                ['Corner rounding', 'radius', 0, 56, 2],
                ['Text overlay darkness', 'overlay', 0, 0.85, 0.05],
              ] as const
            ).map(([label, key, min, max, step]) => (
              <label key={key} className="flex items-center gap-3 text-sm mt-4">
                <span className="text-inkMuted w-36 shrink-0">{label}</span>
                <input
                  type="range"
                  min={min}
                  max={max}
                  step={step}
                  value={board[key]}
                  aria-label={label}
                  className="flex-1 accent-current"
                  onChange={(e) => updateBoard({ [key]: Number(e.target.value) })}
                />
              </label>
            ))}
          </section>

          <p className="text-sm text-inkMuted px-1">
            Private by design: your images and plan stay in this browser, and
            anything you marked private on your canvas never appears on the board.
          </p>
        </aside>
      </main>
    </div>
  );
};

export default VisionBoard;

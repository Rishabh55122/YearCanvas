import {
  CanvasStyle,
  ThemePreset,
  VisionBoardData,
  VisionSlot,
  VisionTemplate,
} from '../types';

/**
 * Pure logic for the desktop vision-board wallpaper maker: templates,
 * resolution presets, layout math (slot rectangles for any aspect
 * ratio), cover-crop maths and migration of stored board state.
 * Kept free of React/DOM so it can be unit-tested directly; the actual
 * Canvas 2D painting lives in components/VisionBoard.tsx.
 */

export const VISION_SLOT_COUNT = 6;

export interface VisionTemplateMeta {
  id: VisionTemplate;
  label: string;
  desc: string;
  slotCount: number;
}

export const VISION_TEMPLATES: VisionTemplateMeta[] = [
  { id: 'collage', label: 'Collage Grid', desc: 'Six images, plan along the bottom.', slotCount: 6 },
  { id: 'hero', label: 'Hero + Strip', desc: 'One big image, three beside it.', slotCount: 4 },
  { id: 'centre', label: 'Centre Theme', desc: 'Your theme in the middle, vision around it.', slotCount: 6 },
  { id: 'minimal', label: 'Minimal', desc: 'One image, quiet text panel.', slotCount: 1 },
];

export function templateSlotCount(template: VisionTemplate): number {
  return VISION_TEMPLATES.find((t) => t.id === template)?.slotCount ?? 6;
}

export interface ResolutionPreset {
  id: string;
  label: string;
  width: number;
  height: number;
}

export const RESOLUTIONS: ResolutionPreset[] = [
  { id: '1920x1080', label: '1920 × 1080 · Full HD', width: 1920, height: 1080 },
  { id: '2560x1440', label: '2560 × 1440 · QHD', width: 2560, height: 1440 },
  { id: '3840x2160', label: '3840 × 2160 · 4K', width: 3840, height: 2160 },
  { id: '1366x768', label: '1366 × 768 · Laptop', width: 1366, height: 768 },
  { id: '2560x1600', label: '2560 × 1600 · MacBook 16:10', width: 2560, height: 1600 },
  { id: '3440x1440', label: '3440 × 1440 · Ultrawide 21:9', width: 3440, height: 1440 },
];

export function resolutionById(id: string): ResolutionPreset {
  return RESOLUTIONS.find((r) => r.id === id) ?? RESOLUTIONS[0];
}

export const emptyVisionSlot = (): VisionSlot => ({ image: '', caption: '', scale: 1 });

export function defaultVisionBoard(
  preset: ThemePreset = 'warm',
  typography: CanvasStyle['typography'] = 'handwritten',
): VisionBoardData {
  return {
    template: 'collage',
    slots: Array.from({ length: VISION_SLOT_COUNT }, emptyVisionSlot),
    themeText: '',
    affirmation: '',
    prioritiesText: ['', '', '', '', ''],
    showTheme: true,
    showPriorities: true,
    showYear: true,
    preset,
    typography,
    gap: 24,
    radius: 24,
    overlay: 0.45,
    resolutionId: '1920x1080',
  };
}

// --- Migration -----------------------------------------------------------

const TEMPLATES: VisionTemplate[] = ['collage', 'hero', 'centre', 'minimal'];
const PRESETS: ThemePreset[] = [
  'warm', 'cool', 'earthy', 'night', 'playful', 'shadow', 'resolve', 'limit', 'calm',
];
const TYPOGRAPHIES: CanvasStyle['typography'][] = [
  'handwritten', 'serif', 'modern', 'sketch', 'power', 'calligraphy',
];

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

const asNumber = (v: unknown, fallback: number): number =>
  typeof v === 'number' && Number.isFinite(v) ? v : fallback;

function migrateSlot(v: unknown): VisionSlot {
  if (!isRecord(v)) return emptyVisionSlot();
  return {
    image: typeof v.image === 'string' && v.image.startsWith('data:image/') ? v.image : '',
    caption: typeof v.caption === 'string' ? v.caption.slice(0, 80) : '',
    scale: clamp(asNumber(v.scale, 1), 1, 3),
  };
}

/**
 * Turn stored vision-board state (or nothing, for pre-1.1 saves) into a
 * complete current-shape board. New boards inherit the canvas theme and
 * typography so the wallpaper matches the plan it came from.
 */
export function migrateVisionBoard(
  raw: unknown,
  fallbackPreset: ThemePreset = 'warm',
  fallbackTypography: CanvasStyle['typography'] = 'handwritten',
): VisionBoardData {
  const base = defaultVisionBoard(fallbackPreset, fallbackTypography);
  if (!isRecord(raw)) return base;

  const savedSlots = Array.isArray(raw.slots) ? raw.slots : [];
  const slots = Array.from({ length: VISION_SLOT_COUNT }, (_, i) => migrateSlot(savedSlots[i]));

  const savedPriorities = Array.isArray(raw.prioritiesText) ? raw.prioritiesText : [];
  const prioritiesText = Array.from({ length: 5 }, (_, i) =>
    typeof savedPriorities[i] === 'string' ? (savedPriorities[i] as string) : '',
  );

  return {
    template: TEMPLATES.includes(raw.template as VisionTemplate)
      ? (raw.template as VisionTemplate)
      : base.template,
    slots,
    themeText: typeof raw.themeText === 'string' ? raw.themeText : '',
    affirmation: typeof raw.affirmation === 'string' ? raw.affirmation : '',
    prioritiesText,
    showTheme: raw.showTheme !== false,
    showPriorities: raw.showPriorities !== false,
    showYear: raw.showYear !== false,
    preset: PRESETS.includes(raw.preset as ThemePreset)
      ? (raw.preset as ThemePreset)
      : base.preset,
    typography: TYPOGRAPHIES.includes(raw.typography as CanvasStyle['typography'])
      ? (raw.typography as CanvasStyle['typography'])
      : base.typography,
    gap: clamp(asNumber(raw.gap, base.gap), 0, 64),
    radius: clamp(asNumber(raw.radius, base.radius), 0, 64),
    overlay: clamp(asNumber(raw.overlay, base.overlay), 0, 0.85),
    resolutionId: RESOLUTIONS.some((r) => r.id === raw.resolutionId)
      ? (raw.resolutionId as string)
      : base.resolutionId,
  };
}

/** True when the board holds anything worth keeping. */
export function visionBoardHasContent(board: VisionBoardData): boolean {
  return (
    board.slots.some((s) => s.image || s.caption.trim()) ||
    board.themeText.trim().length > 0 ||
    board.affirmation.trim().length > 0 ||
    board.prioritiesText.some((p) => p.trim())
  );
}

// --- Layout math -----------------------------------------------------------

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface VisionLayout {
  slots: Rect[];
  /** Where the theme / priorities / year text block goes. */
  textRect: Rect;
  textAlign: 'left' | 'center';
  /** True when text sits on top of an image (needs a scrim + light text). */
  textOnImage: boolean;
}

/**
 * Slot rectangles for a template at any output size. Everything is
 * derived from width/height (gap is already scaled to this height), so
 * 16:9, 16:10 and 21:9 exports all lay out correctly.
 */
export function layoutVisionBoard(
  template: VisionTemplate,
  width: number,
  height: number,
  gap: number,
): VisionLayout {
  const pad = gap;
  const innerW = width - pad * 2;
  const innerH = height - pad * 2;

  switch (template) {
    case 'collage': {
      // 3x2 image grid over a bottom text bar.
      const barH = Math.round(height * 0.19);
      const gridH = innerH - barH - gap;
      const cellW = (innerW - gap * 2) / 3;
      const cellH = (gridH - gap) / 2;
      const slots: Rect[] = [];
      for (let row = 0; row < 2; row++) {
        for (let col = 0; col < 3; col++) {
          slots.push({
            x: pad + col * (cellW + gap),
            y: pad + row * (cellH + gap),
            w: cellW,
            h: cellH,
          });
        }
      }
      return {
        slots,
        textRect: { x: pad, y: pad + gridH + gap, w: innerW, h: barH },
        textAlign: 'left',
        textOnImage: false,
      };
    }

    case 'hero': {
      // Big image left (~58%), three stacked right; text over the hero.
      const heroW = Math.round(innerW * 0.58);
      const sideW = innerW - heroW - gap;
      const sideH = (innerH - gap * 2) / 3;
      const slots: Rect[] = [{ x: pad, y: pad, w: heroW, h: innerH }];
      for (let i = 0; i < 3; i++) {
        slots.push({
          x: pad + heroW + gap,
          y: pad + i * (sideH + gap),
          w: sideW,
          h: sideH,
        });
      }
      const textH = Math.round(height * 0.34);
      return {
        slots,
        textRect: {
          x: pad,
          y: pad + innerH - textH,
          w: heroW,
          h: textH,
        },
        textAlign: 'left',
        textOnImage: true,
      };
    }

    case 'centre': {
      // Six images in the left/right columns, theme panel in the middle.
      const colW = (innerW - gap * 2) / 3;
      const cellH = (innerH - gap * 2) / 3;
      const slots: Rect[] = [];
      for (const col of [0, 2]) {
        for (let row = 0; row < 3; row++) {
          slots.push({
            x: pad + col * (colW + gap),
            y: pad + row * (cellH + gap),
            w: colW,
            h: cellH,
          });
        }
      }
      return {
        slots,
        textRect: { x: pad + colW + gap, y: pad, w: colW, h: innerH },
        textAlign: 'center',
        textOnImage: false,
      };
    }

    case 'minimal': {
      // Quiet text panel left, one tall image right.
      const textW = Math.round(innerW * 0.42);
      const imgW = innerW - textW - gap;
      return {
        slots: [{ x: pad + textW + gap, y: pad, w: imgW, h: innerH }],
        textRect: { x: pad, y: pad, w: textW, h: innerH },
        textAlign: 'left',
        textOnImage: false,
      };
    }
  }
}

export interface CropRect {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
}

/**
 * Source rectangle for drawing an image into a slot with
 * object-fit: cover semantics (centre focal point). `scale` > 1 zooms
 * in, cropping a smaller central region.
 */
export function coverCrop(
  imgW: number,
  imgH: number,
  rectW: number,
  rectH: number,
  scale = 1,
): CropRect {
  const zoom = clamp(scale, 1, 3);
  const targetAspect = rectW / rectH;
  const imgAspect = imgW / imgH;
  let sw: number;
  let sh: number;
  if (imgAspect > targetAspect) {
    sh = imgH;
    sw = imgH * targetAspect;
  } else {
    sw = imgW;
    sh = imgW / targetAspect;
  }
  sw /= zoom;
  sh /= zoom;
  return { sx: (imgW - sw) / 2, sy: (imgH - sh) / 2, sw, sh };
}

/** Gap/radius are stored at 1080p height; scale them to an output height. */
export function scaledPx(valueAt1080: number, height: number): number {
  return (valueAt1080 * height) / 1080;
}

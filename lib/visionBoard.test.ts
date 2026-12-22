import { describe, expect, it } from 'vitest';
import {
  RESOLUTIONS,
  VISION_TEMPLATES,
  coverCrop,
  defaultVisionBoard,
  layoutVisionBoard,
  migrateVisionBoard,
  resolutionById,
  scaledPx,
  templateSlotCount,
  visionBoardHasContent,
} from './visionBoard';
import { getInitialData, hasMeaningfulData, migrateCanvasData, parseBackup, makeBackup } from './canvasData';
import { VisionTemplate } from '../types';

const SIZES: [number, number][] = [
  [1920, 1080],
  [2560, 1440],
  [3840, 2160],
  [1366, 768],
  [2560, 1600], // 16:10
  [3440, 1440], // 21:9 ultrawide
];

const overlaps = (
  a: { x: number; y: number; w: number; h: number },
  b: { x: number; y: number; w: number; h: number },
) => a.x < b.x + b.w - 0.5 && b.x < a.x + a.w - 0.5 && a.y < b.y + b.h - 0.5 && b.y < a.y + a.h - 0.5;

describe('layoutVisionBoard', () => {
  it.each(VISION_TEMPLATES.map((t) => t.id))(
    '%s: slot count matches template meta at every resolution',
    (template) => {
      for (const [w, h] of SIZES) {
        const layout = layoutVisionBoard(template, w, h, scaledPx(24, h));
        expect(layout.slots).toHaveLength(templateSlotCount(template));
      }
    },
  );

  it('keeps every slot and the text rect inside the canvas, non-overlapping', () => {
    for (const template of VISION_TEMPLATES.map((t) => t.id) as VisionTemplate[]) {
      for (const [w, h] of SIZES) {
        const layout = layoutVisionBoard(template, w, h, scaledPx(24, h));
        for (const r of [...layout.slots, layout.textRect]) {
          expect(r.x).toBeGreaterThanOrEqual(0);
          expect(r.y).toBeGreaterThanOrEqual(0);
          expect(r.x + r.w).toBeLessThanOrEqual(w + 0.5);
          expect(r.y + r.h).toBeLessThanOrEqual(h + 0.5);
          expect(r.w).toBeGreaterThan(50);
          expect(r.h).toBeGreaterThan(50);
        }
        for (let i = 0; i < layout.slots.length; i++) {
          for (let j = i + 1; j < layout.slots.length; j++) {
            expect(overlaps(layout.slots[i], layout.slots[j])).toBe(false);
          }
          // Text may sit on the hero image by design; elsewhere it must not
          // cover a slot.
          if (!layout.textOnImage) {
            expect(overlaps(layout.slots[i], layout.textRect)).toBe(false);
          }
        }
      }
    }
  });

  it('adapts to aspect ratio instead of assuming 16:9', () => {
    const wide = layoutVisionBoard('minimal', 3440, 1440, 32);
    const tall = layoutVisionBoard('minimal', 2560, 1600, 36);
    // Ultrawide gives the image more relative width than 16:10 does.
    expect(wide.slots[0].w / 3440).toBeGreaterThan(tall.slots[0].w / 2560);
    const collage = layoutVisionBoard('collage', 2560, 1600, 36);
    expect(collage.textRect.y + collage.textRect.h).toBeCloseTo(1600 - 36, 0);
  });

  it('zero gap still produces a valid layout', () => {
    const layout = layoutVisionBoard('collage', 1920, 1080, 0);
    expect(layout.slots).toHaveLength(6);
    expect(layout.slots[0].x).toBe(0);
  });
});

describe('coverCrop', () => {
  it('crops a landscape image into a portrait slot, centred', () => {
    const crop = coverCrop(1600, 900, 400, 800);
    expect(crop.sw / crop.sh).toBeCloseTo(0.5, 5);
    expect(crop.sh).toBe(900);
    expect(crop.sx).toBeCloseTo((1600 - crop.sw) / 2, 5);
    expect(crop.sy).toBe(0);
  });

  it('crops a portrait image into a landscape slot, centred', () => {
    const crop = coverCrop(900, 1600, 800, 400);
    expect(crop.sw / crop.sh).toBeCloseTo(2, 5);
    expect(crop.sw).toBe(900);
    expect(crop.sy).toBeCloseTo((1600 - crop.sh) / 2, 5);
  });

  it('zoom crops a smaller central region with the same aspect', () => {
    const base = coverCrop(1600, 900, 600, 400, 1);
    const zoomed = coverCrop(1600, 900, 600, 400, 2);
    expect(zoomed.sw).toBeCloseTo(base.sw / 2, 5);
    expect(zoomed.sh).toBeCloseTo(base.sh / 2, 5);
    expect(zoomed.sw / zoomed.sh).toBeCloseTo(1.5, 5);
    expect(zoomed.sx + zoomed.sw / 2).toBeCloseTo(800, 5);
    expect(zoomed.sy + zoomed.sh / 2).toBeCloseTo(450, 5);
  });

  it('clamps zoom and stays inside the image', () => {
    const crop = coverCrop(800, 600, 400, 400, 99);
    expect(crop.sx).toBeGreaterThanOrEqual(0);
    expect(crop.sy).toBeGreaterThanOrEqual(0);
    expect(crop.sx + crop.sw).toBeLessThanOrEqual(800);
    expect(crop.sy + crop.sh).toBeLessThanOrEqual(600);
  });
});

describe('resolutions', () => {
  it('offers the six desktop sizes with exact pixels', () => {
    expect(RESOLUTIONS.map((r) => [r.width, r.height])).toEqual([
      [1920, 1080],
      [2560, 1440],
      [3840, 2160],
      [1366, 768],
      [2560, 1600],
      [3440, 1440],
    ]);
    expect(resolutionById('2560x1600').width).toBe(2560);
    expect(resolutionById('nonsense').id).toBe('1920x1080');
  });
});

describe('migrateVisionBoard', () => {
  it('defaults for pre-1.1 saves, inheriting canvas style', () => {
    const board = migrateVisionBoard(undefined, 'shadow', 'power');
    expect(board).toEqual(defaultVisionBoard('shadow', 'power'));
    expect(board.slots).toHaveLength(6);
    expect(visionBoardHasContent(board)).toBe(false);
  });

  it('keeps valid stored state and repairs invalid values', () => {
    const board = migrateVisionBoard({
      template: 'hero',
      slots: [
        { image: 'data:image/jpeg;base64,abc', caption: 'The house', scale: 1.5 },
        { image: 'https://evil.example/x.png', caption: 42, scale: 99 },
      ],
      themeText: 'STEADY',
      prioritiesText: ['Health', 'Work'],
      showTheme: false,
      preset: 'not-a-theme',
      typography: 'serif',
      gap: 500,
      overlay: 2,
      resolutionId: '3440x1440',
    });
    expect(board.template).toBe('hero');
    expect(board.slots[0]).toEqual({
      image: 'data:image/jpeg;base64,abc',
      caption: 'The house',
      scale: 1.5,
    });
    // Non-data-URL images are dropped; scale/gap/overlay are clamped.
    expect(board.slots[1].image).toBe('');
    expect(board.slots[1].caption).toBe('');
    expect(board.slots[1].scale).toBe(3);
    expect(board.slots).toHaveLength(6);
    expect(board.prioritiesText).toEqual(['Health', 'Work', '', '', '']);
    expect(board.showTheme).toBe(false);
    expect(board.showPriorities).toBe(true);
    expect(board.preset).toBe('warm');
    expect(board.typography).toBe('serif');
    expect(board.gap).toBe(64);
    expect(board.overlay).toBe(0.85);
    expect(board.resolutionId).toBe('3440x1440');
    expect(visionBoardHasContent(board)).toBe(true);
  });
});

describe('vision board in canvas data', () => {
  it('old saves migrate with a default board matching their style', () => {
    const data = migrateCanvasData({
      theme: 'STEADY',
      style: { preset: 'calm', typography: 'modern', borderStyle: 'minimal' },
    });
    expect(data.visionBoard.preset).toBe('calm');
    expect(data.visionBoard.typography).toBe('modern');
    expect(data.visionBoard.slots).toHaveLength(6);
  });

  it('board survives a JSON backup round-trip', () => {
    const data = getInitialData(new Date(2026, 11, 22));
    data.visionBoard.themeText = 'STEADY';
    data.visionBoard.slots[0] = {
      image: 'data:image/jpeg;base64,abc',
      caption: 'Home',
      scale: 1.2,
    };
    const restored = parseBackup(JSON.stringify(makeBackup(data)));
    expect(restored?.visionBoard.themeText).toBe('STEADY');
    expect(restored?.visionBoard.slots[0].caption).toBe('Home');
  });

  it('a board-only canvas counts as meaningful (no silent wipe)', () => {
    const data = getInitialData(new Date(2026, 11, 22));
    expect(hasMeaningfulData(data)).toBe(false);
    data.visionBoard.slots[0].image = 'data:image/jpeg;base64,abc';
    expect(hasMeaningfulData(data)).toBe(true);
  });
});

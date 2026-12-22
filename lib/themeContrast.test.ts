import { describe, expect, it } from 'vitest';
import { STYLE_PRESETS } from '../constants';
import { ThemePreset } from '../types';

/** WCAG relative luminance + contrast ratio for hex colours. */
function luminance(hex: string): number {
  const h = hex.replace('#', '');
  const channels = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const [r, g, b] = channels.map((c) =>
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4),
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe('theme token contrast', () => {
  const presets = Object.keys(STYLE_PRESETS) as ThemePreset[];

  it.each(presets)('%s: body text is readable on every surface', (preset) => {
    const t = STYLE_PRESETS[preset];
    for (const surface of [t.bg, t.surface, t.surfaceMuted]) {
      expect(contrast(t.text, surface), `${preset} text on ${surface}`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it.each(presets)('%s: muted text / placeholders stay readable', (preset) => {
    const t = STYLE_PRESETS[preset];
    for (const surface of [t.bg, t.surface, t.surfaceMuted]) {
      expect(contrast(t.muted, surface), `${preset} muted on ${surface}`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it.each(presets)('%s: button and danger labels are readable', (preset) => {
    const t = STYLE_PRESETS[preset];
    expect(contrast(t.onAccent, t.accent)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(t.onDanger, t.danger)).toBeGreaterThanOrEqual(4.5);
    // Danger text also appears directly on card/paper surfaces.
    expect(contrast(t.danger, t.surface)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(t.danger, t.bg)).toBeGreaterThanOrEqual(4.5);
  });

  it.each(presets)('%s: borders are visible against the paper', (preset) => {
    const t = STYLE_PRESETS[preset];
    expect(contrast(t.border, t.bg)).toBeGreaterThanOrEqual(3);
    expect(contrast(t.border, t.surface)).toBeGreaterThanOrEqual(3);
  });
});

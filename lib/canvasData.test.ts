import { describe, expect, it } from 'vitest';
import {
  computeProgress,
  defaultCheckInDate,
  getInitialData,
  hasMeaningfulData,
  isoDatePlusDays,
  makeBackup,
  migrateCanvasData,
  parseBackup,
  sanitizeForExport,
} from './canvasData';
import { CanvasData } from '../types';

const NOW = new Date(2026, 11, 22); // 22 Dec 2026, local

/** Shape saved by the old app: no prioritySteps, no checkIn. */
const oldSave = {
  reflection: { worked: 'Shipped a lot', notWorked: 'Slept badly', energyGivers: '', energyDrainers: '' },
  twoVersions: { now: 'Tired', future: 'Calm', isPrivate: true },
  theme: 'STEADY',
  energyMap: { givesEnergy: ['walks'], drainsEnergy: ['news'] },
  lifeAreas: [
    { id: 'health', name: 'Health', more: 'sleep', less: 'sugar' },
    { id: 'career', name: 'Career / Study', more: 'focus', less: 'meetings' },
  ],
  priorities: ['Health', 'Work'],
  priorityAnchors: [undefined, { type: 'icon', value: '🌱' }],
  notDoing: ['Saying yes to everything'],
  resilience: { stopsMe: 'Time', motivationDrop: 'Walk' },
  letter: 'Dear future me',
  style: { preset: 'shadow', typography: 'power', borderStyle: 'clean' },
};

describe('migrateCanvasData', () => {
  it('adds defaults for fields old saves do not have', () => {
    const data = migrateCanvasData(oldSave, NOW);
    expect(data.prioritySteps).toEqual(['', '', '']);
    expect(data.checkIn.date).toBe(defaultCheckInDate(NOW));
    expect(data.checkIn.question).toBe('');
  });

  it('preserves old content and pads priorities to three', () => {
    const data = migrateCanvasData(oldSave, NOW);
    expect(data.theme).toBe('STEADY');
    expect(data.priorities).toEqual(['Health', 'Work', '']);
    expect(data.priorityAnchors[1]).toEqual({ type: 'icon', value: '🌱' });
    expect(data.twoVersions.isPrivate).toBe(true);
    expect(data.style.preset).toBe('shadow');
  });

  it('restores all six life areas in canonical order', () => {
    const data = migrateCanvasData(oldSave, NOW);
    expect(data.lifeAreas.map((a) => a.id)).toEqual([
      'career', 'health', 'money', 'relationships', 'growth', 'fun',
    ]);
    expect(data.lifeAreas.find((a) => a.id === 'health')?.more).toBe('sleep');
    expect(data.lifeAreas.find((a) => a.id === 'money')?.more).toBe('');
  });

  it('falls back to a fresh canvas for garbage input', () => {
    for (const bad of [null, undefined, 42, 'nope', [], { theme: 7 }]) {
      const data = migrateCanvasData(bad, NOW);
      expect(data.priorities).toHaveLength(3);
      expect(data.lifeAreas).toHaveLength(6);
      expect(data.style.preset).toBe('warm');
    }
  });

  it('rejects invalid style values and check-in dates', () => {
    const data = migrateCanvasData(
      {
        ...oldSave,
        style: { preset: 'neon', typography: 'comic', borderStyle: 'wavy' },
        checkIn: { date: '2027-02-31', question: 'Still steady?' },
      },
      NOW,
    );
    expect(data.style).toEqual({ preset: 'warm', typography: 'handwritten', borderStyle: 'rough' });
    expect(data.checkIn.date).toBe(defaultCheckInDate(NOW));
    expect(data.checkIn.question).toBe('Still steady?');
  });

  it('aligns prioritySteps and anchors with priorities', () => {
    const data = migrateCanvasData(
      { ...oldSave, priorities: ['A', 'B', 'C', 'D'], prioritySteps: ['step a'] },
      NOW,
    );
    expect(data.prioritySteps).toEqual(['step a', '', '', '']);
    expect(data.priorityAnchors).toHaveLength(4);
  });
});

describe('computeProgress', () => {
  it('is 0% with every section empty for a fresh canvas', () => {
    const progress = computeProgress(getInitialData(NOW));
    expect(progress.percent).toBe(0);
    expect(progress.emptySections).toContain('Gentle Reflection');
    expect(progress.emptySections).toContain('90-Day Check-In');
    expect(progress.emptySections).toHaveLength(progress.sections.length);
  });

  it('counts meaningful fields and reports empty sections', () => {
    const data = migrateCanvasData(oldSave, NOW);
    const progress = computeProgress(data);
    // reflection 2, versions 2, theme 1, energy 2, areas 2, priorities 2,
    // not-doing 1, resilience 2, letter 1, check-in 0
    expect(progress.filled).toBe(15);
    expect(progress.total).toBe(21);
    expect(progress.percent).toBe(71);
    expect(progress.emptySections).toEqual(['90-Day Check-In']);
  });

  it('reaches 100% when everything is filled', () => {
    const data = getInitialData(NOW);
    data.reflection.worked = 'x';
    data.reflection.notWorked = 'x';
    data.twoVersions.now = 'x';
    data.twoVersions.future = 'x';
    data.theme = 'x';
    data.energyMap.givesEnergy = ['x'];
    data.energyMap.drainsEnergy = ['x'];
    data.lifeAreas = data.lifeAreas.map((a) => ({ ...a, more: 'x' }));
    data.priorities = ['a', 'b', 'c'];
    data.notDoing = ['x'];
    data.resilience = { stopsMe: 'x', motivationDrop: 'x' };
    data.letter = 'x';
    data.checkIn.question = 'x';
    const progress = computeProgress(data);
    expect(progress.percent).toBe(100);
    expect(progress.emptySections).toEqual([]);
  });
});

describe('hasMeaningfulData', () => {
  it('is false for a fresh canvas and true once anything is written', () => {
    expect(hasMeaningfulData(getInitialData(NOW))).toBe(false);
    const data = getInitialData(NOW);
    data.theme = 'STEADY';
    expect(hasMeaningfulData(data)).toBe(true);
  });

  it('counts anchors and first steps as meaningful', () => {
    const withAnchor = getInitialData(NOW);
    withAnchor.themeAnchor = { type: 'icon', value: '🌱' };
    expect(hasMeaningfulData(withAnchor)).toBe(true);
    const withStep = getInitialData(NOW);
    withStep.prioritySteps[0] = 'Walk after lunch';
    expect(hasMeaningfulData(withStep)).toBe(true);
  });
});

describe('sanitizeForExport', () => {
  it('removes private Two Versions text entirely', () => {
    const data = migrateCanvasData(oldSave, NOW); // isPrivate: true
    const safe = sanitizeForExport(data);
    expect(safe.twoVersions.now).toBe('');
    expect(safe.twoVersions.future).toBe('');
    expect(safe.twoVersions.isPrivate).toBe(true);
    // Original is untouched, other content survives.
    expect(data.twoVersions.now).toBe('Tired');
    expect(safe.theme).toBe('STEADY');
    expect(JSON.stringify(safe)).not.toContain('Tired');
  });

  it('keeps Two Versions when not private', () => {
    const data: CanvasData = {
      ...migrateCanvasData(oldSave, NOW),
      twoVersions: { now: 'Tired', future: 'Calm', isPrivate: false },
    };
    expect(sanitizeForExport(data).twoVersions.now).toBe('Tired');
  });
});

describe('backup round-trip', () => {
  it('parses its own backup format', () => {
    const data = migrateCanvasData(oldSave, NOW);
    const text = JSON.stringify(makeBackup(data, NOW));
    const restored = parseBackup(text, NOW);
    expect(restored?.theme).toBe('STEADY');
    expect(restored?.twoVersions.isPrivate).toBe(true);
  });

  it('accepts a raw canvas object', () => {
    const restored = parseBackup(JSON.stringify(oldSave), NOW);
    expect(restored?.letter).toBe('Dear future me');
  });

  it('rejects non-backup JSON and invalid text', () => {
    expect(parseBackup('not json', NOW)).toBeNull();
    expect(parseBackup('{"hello":"world"}', NOW)).toBeNull();
    expect(parseBackup('[1,2,3]', NOW)).toBeNull();
    expect(parseBackup('{"app":"yearcanvas","data":{"x":1}}', NOW)).toBeNull();
  });
});

describe('check-in dates', () => {
  it('defaults to 90 days out', () => {
    expect(isoDatePlusDays(90, NOW)).toBe('2027-03-22');
    expect(defaultCheckInDate(NOW)).toBe('2027-03-22');
  });
});

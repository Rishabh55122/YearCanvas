import {
  CanvasData,
  CanvasStyle,
  LifeArea,
  MemoryAnchor,
  ThemePreset,
} from '../types';
import {
  defaultVisionBoard,
  migrateVisionBoard,
  visionBoardHasContent,
} from './visionBoard';

/**
 * Pure data logic for YearCanvas: defaults, migration of old saved
 * canvases, progress, privacy sanitising and backup parsing.
 * Kept free of React/DOM so it can be unit-tested directly.
 */

export const STORAGE_KEY = 'yearly_canvas_data';

export const INITIAL_LIFE_AREAS: LifeArea[] = [
  { id: 'career', name: 'Career / Study', more: '', less: '' },
  { id: 'health', name: 'Health', more: '', less: '' },
  { id: 'money', name: 'Money', more: '', less: '' },
  { id: 'relationships', name: 'Relationships', more: '', less: '' },
  { id: 'growth', name: 'Personal Growth', more: '', less: '' },
  { id: 'fun', name: 'Fun & Experiences', more: '', less: '' },
];

const THEME_PRESETS: ThemePreset[] = [
  'warm', 'cool', 'earthy', 'night', 'playful', 'shadow', 'resolve', 'limit', 'calm',
];
const TYPOGRAPHIES: CanvasStyle['typography'][] = [
  'handwritten', 'serif', 'modern', 'sketch', 'power', 'calligraphy',
];
const BORDER_STYLES: CanvasStyle['borderStyle'][] = [
  'rough', 'clean', 'sketchy', 'minimal', 'thick',
];

export const getInitialStyle = (): CanvasStyle => ({
  preset: 'warm',
  typography: 'handwritten',
  borderStyle: 'rough',
});

/** ISO date (YYYY-MM-DD) `days` from `from`, in local time. */
export function isoDatePlusDays(days: number, from: Date = new Date()): string {
  const d = new Date(from.getFullYear(), from.getMonth(), from.getDate() + days);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Default 90-day check-in date. */
export function defaultCheckInDate(from: Date = new Date()): string {
  return isoDatePlusDays(90, from);
}

export function isValidIsoDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T12:00:00`);
  return !Number.isNaN(d.getTime()) && isoDatePlusDays(0, d) === value;
}

/** Human-friendly check-in date, e.g. "24 March 2027". */
export function formatCheckInDate(iso: string): string {
  if (!isValidIsoDate(iso)) return iso;
  return new Date(`${iso}T12:00:00`).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export const getInitialData = (now: Date = new Date()): CanvasData => ({
  reflection: { worked: '', notWorked: '', energyGivers: '', energyDrainers: '' },
  twoVersions: { now: '', future: '', isPrivate: false },
  theme: '',
  themeAnchor: undefined,
  energyMap: { givesEnergy: [''], drainsEnergy: [''] },
  lifeAreas: INITIAL_LIFE_AREAS.map((a) => ({ ...a })),
  priorities: ['', '', ''],
  prioritySteps: ['', '', ''],
  priorityAnchors: [undefined, undefined, undefined],
  notDoing: [''],
  resilience: { stopsMe: '', motivationDrop: '' },
  letter: '',
  letterAnchor: undefined,
  checkIn: { date: defaultCheckInDate(now), question: '' },
  visionBoard: defaultVisionBoard(),
  style: getInitialStyle(),
});

// --- Migration -----------------------------------------------------------

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

const asString = (v: unknown, fallback = ''): string =>
  typeof v === 'string' ? v : fallback;

const asStringArray = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];

function asAnchor(v: unknown): MemoryAnchor | undefined {
  if (!isRecord(v)) return undefined;
  const { type, value } = v;
  if ((type === 'text' || type === 'icon' || type === 'image') && typeof value === 'string' && value) {
    return { type, value };
  }
  return undefined;
}

function migrateLifeAreas(v: unknown): LifeArea[] {
  const saved = Array.isArray(v) ? v.filter(isRecord) : [];
  const byId = new Map(saved.map((a) => [asString(a.id), a]));
  const areas = INITIAL_LIFE_AREAS.map((def) => {
    const s = byId.get(def.id);
    return {
      id: def.id,
      name: def.name,
      more: asString(s?.more),
      less: asString(s?.less),
      anchor: asAnchor(s?.anchor),
    };
  });
  // Keep any extra areas an older/newer version may have stored.
  for (const s of saved) {
    const id = asString(s.id);
    if (id && !areas.some((a) => a.id === id)) {
      areas.push({
        id,
        name: asString(s.name, id),
        more: asString(s.more),
        less: asString(s.less),
        anchor: asAnchor(s.anchor),
      });
    }
  }
  return areas;
}

function migrateStyle(v: unknown): CanvasStyle {
  const s = isRecord(v) ? v : {};
  const def = getInitialStyle();
  return {
    preset: THEME_PRESETS.includes(s.preset as ThemePreset)
      ? (s.preset as ThemePreset)
      : def.preset,
    typography: TYPOGRAPHIES.includes(s.typography as CanvasStyle['typography'])
      ? (s.typography as CanvasStyle['typography'])
      : def.typography,
    borderStyle: BORDER_STYLES.includes(s.borderStyle as CanvasStyle['borderStyle'])
      ? (s.borderStyle as CanvasStyle['borderStyle'])
      : def.borderStyle,
  };
}

/**
 * Turn anything found in localStorage / a backup file into a complete,
 * current-shape CanvasData. Old saves (pre prioritySteps/checkIn) get
 * defaults; unknown or malformed fields fall back instead of crashing.
 */
export function migrateCanvasData(raw: unknown, now: Date = new Date()): CanvasData {
  const base = getInitialData(now);
  if (!isRecord(raw)) return base;

  const reflection = isRecord(raw.reflection) ? raw.reflection : {};
  const twoVersions = isRecord(raw.twoVersions) ? raw.twoVersions : {};
  const energyMap = isRecord(raw.energyMap) ? raw.energyMap : {};
  const resilience = isRecord(raw.resilience) ? raw.resilience : {};
  const checkIn = isRecord(raw.checkIn) ? raw.checkIn : {};

  let priorities = asStringArray(raw.priorities).slice(0, 5);
  while (priorities.length < 3) priorities.push('');

  const savedSteps = asStringArray(raw.prioritySteps);
  const prioritySteps = priorities.map((_, i) => savedSteps[i] ?? '');

  const savedAnchors = Array.isArray(raw.priorityAnchors) ? raw.priorityAnchors : [];
  const priorityAnchors = priorities.map((_, i) => asAnchor(savedAnchors[i]));

  const gives = asStringArray(energyMap.givesEnergy);
  const drains = asStringArray(energyMap.drainsEnergy);
  const notDoing = asStringArray(raw.notDoing);

  const style = migrateStyle(raw.style);

  return {
    reflection: {
      worked: asString(reflection.worked),
      notWorked: asString(reflection.notWorked),
      energyGivers: asString(reflection.energyGivers),
      energyDrainers: asString(reflection.energyDrainers),
    },
    twoVersions: {
      now: asString(twoVersions.now),
      future: asString(twoVersions.future),
      isPrivate: twoVersions.isPrivate === true,
    },
    theme: asString(raw.theme),
    themeAnchor: asAnchor(raw.themeAnchor),
    energyMap: {
      givesEnergy: gives.length ? gives : [''],
      drainsEnergy: drains.length ? drains : [''],
    },
    lifeAreas: migrateLifeAreas(raw.lifeAreas),
    priorities,
    prioritySteps,
    priorityAnchors,
    notDoing: notDoing.length ? notDoing : [''],
    resilience: {
      stopsMe: asString(resilience.stopsMe),
      motivationDrop: asString(resilience.motivationDrop),
    },
    letter: asString(raw.letter),
    letterAnchor: asAnchor(raw.letterAnchor),
    checkIn: {
      date: isValidIsoDate(checkIn.date) ? checkIn.date : base.checkIn.date,
      question: asString(checkIn.question),
    },
    // Pre-1.1 saves have no visionBoard; defaults inherit the canvas style.
    visionBoard: migrateVisionBoard(raw.visionBoard, style.preset, style.typography),
    style,
  };
}

// --- Progress ------------------------------------------------------------

export interface SectionProgress {
  id: string;
  label: string;
  filled: number;
  total: number;
}

export interface CanvasProgress {
  percent: number;
  filled: number;
  total: number;
  sections: SectionProgress[];
  /** Labels of sections with nothing filled in yet. */
  emptySections: string[];
}

const has = (s: string) => s.trim().length > 0;
const anyHas = (list: string[]) => list.some(has);

export function computeProgress(data: CanvasData): CanvasProgress {
  const priorityTotal = Math.max(3, data.priorities.length);
  const sections: SectionProgress[] = [
    {
      id: 'reflection', label: 'Gentle Reflection',
      filled: [data.reflection.worked, data.reflection.notWorked].filter(has).length,
      total: 2,
    },
    {
      id: 'versions', label: 'Two Versions of You',
      filled: [data.twoVersions.now, data.twoVersions.future].filter(has).length,
      total: 2,
    },
    { id: 'theme', label: 'Theme of the Year', filled: has(data.theme) ? 1 : 0, total: 1 },
    {
      id: 'energy', label: 'Energy Map',
      filled: [anyHas(data.energyMap.givesEnergy), anyHas(data.energyMap.drainsEnergy)]
        .filter(Boolean).length,
      total: 2,
    },
    {
      id: 'areas', label: 'Life Areas',
      filled: data.lifeAreas.filter((a) => has(a.more) || has(a.less)).length,
      total: Math.max(1, data.lifeAreas.length),
    },
    {
      id: 'priorities', label: 'Top Priorities',
      filled: Math.min(priorityTotal, data.priorities.filter(has).length),
      total: priorityTotal,
    },
    {
      id: 'not-doing', label: 'The “Not Doing” List',
      filled: anyHas(data.notDoing) ? 1 : 0, total: 1,
    },
    {
      id: 'resilience', label: 'Reality & Resilience',
      filled: [data.resilience.stopsMe, data.resilience.motivationDrop].filter(has).length,
      total: 2,
    },
    { id: 'letter', label: 'Letter to Self', filled: has(data.letter) ? 1 : 0, total: 1 },
    {
      id: 'check-in', label: '90-Day Check-In',
      filled: has(data.checkIn.question) ? 1 : 0, total: 1,
    },
  ];

  const filled = sections.reduce((sum, s) => sum + s.filled, 0);
  const total = sections.reduce((sum, s) => sum + s.total, 0);
  return {
    percent: total === 0 ? 0 : Math.round((filled / total) * 100),
    filled,
    total,
    sections,
    emptySections: sections.filter((s) => s.filled === 0).map((s) => s.label),
  };
}

/** True when the user has actually written/anchored something. */
export function hasMeaningfulData(data: CanvasData): boolean {
  if (computeProgress(data).filled > 0) return true;
  if (data.prioritySteps.some(has)) return true;
  if (data.themeAnchor || data.letterAnchor) return true;
  if (data.priorityAnchors.some(Boolean)) return true;
  if (data.lifeAreas.some((a) => a.anchor)) return true;
  if (visionBoardHasContent(data.visionBoard)) return true;
  return false;
}

// --- Privacy -------------------------------------------------------------

/**
 * Copy of the canvas safe to share as images/wallpaper/print.
 * When "Two Versions of You" is marked private, its text is removed
 * entirely so it cannot leak into any export.
 */
export function sanitizeForExport(data: CanvasData): CanvasData {
  if (!data.twoVersions.isPrivate) return data;
  return {
    ...data,
    twoVersions: { now: '', future: '', isPrivate: true },
  };
}

// --- Backup --------------------------------------------------------------

export interface CanvasBackup {
  app: 'yearcanvas';
  version: 1;
  exportedAt: string;
  data: CanvasData;
}

export function makeBackup(data: CanvasData, now: Date = new Date()): CanvasBackup {
  return { app: 'yearcanvas', version: 1, exportedAt: now.toISOString(), data };
}

const KNOWN_KEYS = [
  'reflection', 'twoVersions', 'theme', 'energyMap', 'lifeAreas',
  'priorities', 'notDoing', 'resilience', 'letter', 'style',
];

/**
 * Parse a backup file's text. Accepts the wrapped backup format and a
 * raw CanvasData object. Returns null for anything that is not
 * recognisably a YearCanvas canvas.
 */
export function parseBackup(text: string, now: Date = new Date()): CanvasData | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return null;
  }
  if (!isRecord(parsed)) return null;

  const candidate =
    parsed.app === 'yearcanvas' && isRecord(parsed.data) ? parsed.data : parsed;
  if (!isRecord(candidate)) return null;

  const known = KNOWN_KEYS.filter((k) => k in candidate);
  if (known.length < 3) return null;

  return migrateCanvasData(candidate, now);
}

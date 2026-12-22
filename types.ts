export interface LifeArea {
  id: string;
  name: string;
  more: string;
  less: string;
  anchor?: MemoryAnchor;
}

export interface Reflection {
  worked: string;
  notWorked: string;
  /** Legacy fields kept for saved-data compatibility; unused in the UI. */
  energyGivers: string;
  energyDrainers: string;
}

export interface EnergyMap {
  givesEnergy: string[];
  drainsEnergy: string[];
}

export type ThemePreset =
  | 'warm'
  | 'cool'
  | 'earthy'
  | 'night'
  | 'playful'
  | 'shadow'
  | 'resolve'
  | 'limit'
  | 'calm';

/**
 * Every colour a theme needs. Components only ever use these tokens
 * (via Tailwind utilities like bg-card / text-ink or the CSS variables),
 * never hardcoded palette colours, so dark themes stay readable
 * everywhere, including modals and exports.
 */
export interface ThemeTokens {
  /** Page background ("paper"). */
  bg: string;
  /** Card / panel surface sitting on the paper. */
  surface: string;
  /** Quieter inset surface: inputs, wells, chips. */
  surfaceMuted: string;
  /** Primary text. */
  text: string;
  /** Secondary text and placeholders. Must stay readable (>= 4.5:1). */
  muted: string;
  /** Borders and dividers. */
  border: string;
  /** Primary buttons and highlights. */
  accent: string;
  /** Text/icons on top of `accent`. */
  onAccent: string;
  /** Destructive actions. */
  danger: string;
  onDanger: string;
  /** Soft marker highlight behind emphasised words. */
  highlight: string;
  /** Whether this is a dark theme (drives color-scheme). */
  dark: boolean;
}

export interface CanvasStyle {
  preset: ThemePreset;
  typography: 'handwritten' | 'serif' | 'modern' | 'sketch' | 'power' | 'calligraphy';
  borderStyle: 'rough' | 'clean' | 'sketchy' | 'minimal' | 'thick';
}

export type WallpaperDevice = 'desktop' | 'mobile' | 'tablet';
export type WallpaperFocus = 'theme' | 'priorities' | 'message' | 'none';
export type WallpaperTone = 'quiet' | 'expressive';

export interface WallpaperConfig {
  device: WallpaperDevice;
  placement: 'top' | 'center' | 'bottom' | 'left' | 'right';
  isDarkMode: boolean;
  visibleSections: {
    theme: boolean;
    priorities: boolean;
    letter: boolean;
    energyGivers: boolean;
    notDoing: boolean;
    anchors: boolean;
    customMessage: boolean;
  };
  primaryFocus: WallpaperFocus;
  tone: WallpaperTone;
  hideTitles: boolean;
  customText: string;
}

export type AnchorType = 'text' | 'icon' | 'image';

export interface MemoryAnchor {
  type: AnchorType;
  value: string;
}

export interface TwoVersionsOfYou {
  now: string;
  future: string;
  /** When true, this section is excluded from downloads, wallpaper and print. */
  isPrivate: boolean;
}

export interface CheckIn {
  /** ISO date (YYYY-MM-DD) to revisit the canvas, ~90 days out by default. */
  date: string;
  /** One question to ask yourself on that date. */
  question: string;
}

export interface CanvasData {
  reflection: Reflection;
  twoVersions: TwoVersionsOfYou;
  theme: string;
  themeAnchor?: MemoryAnchor;
  energyMap: EnergyMap;
  lifeAreas: LifeArea[];
  priorities: string[];
  /** Optional first small step for each priority, aligned by index. */
  prioritySteps: string[];
  priorityAnchors: (MemoryAnchor | undefined)[];
  notDoing: string[];
  resilience: {
    stopsMe: string;
    motivationDrop: string;
  };
  letter: string;
  letterAnchor?: MemoryAnchor;
  checkIn: CheckIn;
  style: CanvasStyle;
}

export enum AppState {
  INTRO = 'INTRO',
  CANVAS = 'CANVAS',
  OUTRO = 'OUTRO',
  WALLPAPER = 'WALLPAPER',
}

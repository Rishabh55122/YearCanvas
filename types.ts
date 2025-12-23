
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
  energyGivers: string;
  energyDrainers: string;
}

export interface EnergyMap {
  givesEnergy: string[];
  drainsEnergy: string[];
}

export type ThemePreset = 'warm' | 'cool' | 'earthy' | 'night' | 'playful' | 'shadow' | 'resolve' | 'limit' | 'calm';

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
  isPrivate: boolean;
}

export interface CanvasData {
  reflection: Reflection;
  twoVersions: TwoVersionsOfYou;
  theme: string;
  themeAnchor?: MemoryAnchor;
  energyMap: EnergyMap;
  lifeAreas: LifeArea[];
  priorities: string[];
  priorityAnchors: (MemoryAnchor | undefined)[];
  notDoing: string[];
  resilience: {
    stopsMe: string;
    motivationDrop: string;
  };
  letter: string;
  letterAnchor?: MemoryAnchor;
  style: CanvasStyle;
}

export enum AppState {
  INTRO = 'INTRO',
  CANVAS = 'CANVAS',
  OUTRO = 'OUTRO',
  WALLPAPER = 'WALLPAPER'
}

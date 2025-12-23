
import React from 'react';
import { CanvasData, CanvasStyle, ThemePreset, MemoryAnchor } from './types';

export const INITIAL_LIFE_AREAS = [
  { id: 'career', name: 'Career / Study', more: '', less: '' },
  { id: 'health', name: 'Health', more: '', less: '' },
  { id: 'money', name: 'Money', more: '', less: '' },
  { id: 'relationships', name: 'Relationships', more: '', less: '' },
  { id: 'growth', name: 'Personal Growth', more: '', less: '' },
  { id: 'fun', name: 'Fun & Experiences', more: '', less: '' },
];

export const STYLE_PRESETS: Record<ThemePreset, { bg: string; text: string; border: string; accent: string }> = {
  warm: { bg: '#fdfcf0', text: '#333', border: '#333', accent: 'rgba(255, 255, 0, 0.3)' },
  cool: { bg: '#f0f4f8', text: '#2d3748', border: '#4a5568', accent: 'rgba(66, 153, 225, 0.2)' },
  earthy: { bg: '#f5f2ed', text: '#4a443f', border: '#6b5e51', accent: 'rgba(162, 123, 92, 0.2)' },
  night: { bg: '#1a1a1a', text: '#f5f5f5', border: '#555', accent: 'rgba(255, 255, 255, 0.1)' },
  playful: { bg: '#fffdfd', text: '#5d4e6d', border: '#d8a7b1', accent: 'rgba(255, 182, 193, 0.3)' },
  // Power Themes
  shadow: { bg: '#0d0d0d', text: '#e0e0e0', border: '#333', accent: 'rgba(0, 255, 204, 0.2)' },
  resolve: { bg: '#f2e9d9', text: '#1a1a1a', border: '#b03030', accent: 'rgba(176, 48, 48, 0.1)' },
  limit: { bg: '#ffffff', text: '#111', border: '#ff4500', accent: 'rgba(255, 69, 0, 0.2)' },
  calm: { bg: '#1e2029', text: '#a9b1d6', border: '#414868', accent: 'rgba(122, 162, 247, 0.15)' },
};

export const TYPOGRAPHY_PRESETS = {
  handwritten: { heading: "'Patrick Hand', cursive", body: "'Caveat', cursive" },
  serif: { heading: "'EB Garamond', serif", body: "'EB Garamond', serif" },
  modern: { heading: "'Quicksand', sans-serif", body: "'Quicksand', sans-serif" },
  sketch: { heading: "'Indie Flower', cursive", body: "'Indie Flower', cursive" },
  power: { heading: "'Bebas Neue', sans-serif", body: "'Inter', sans-serif" },
  calligraphy: { heading: "'Zhi Mang Xing', cursive", body: "'Indie Flower', cursive" },
};

export const BORDER_PRESETS = {
  rough: '255px 15px 225px 15px/15px 225px 15px 255px',
  clean: '12px',
  sketchy: '4px 10px 3px 12px/12px 3px 10px 4px',
  minimal: '0px',
  thick: '2px 8px 1px 12px/15px 2px 20px 4px',
};

export const ANCHOR_ICONS = ['⚓', '🌸', '✨', '🌿', '🕯️', '🕊️', '🏠', '⛰️', '🌊'];

export const getInitialStyle = (): CanvasStyle => ({
  preset: 'warm',
  typography: 'handwritten',
  borderStyle: 'rough',
});

export const getInitialData = (): CanvasData => ({
  reflection: {
    worked: '',
    notWorked: '',
    energyGivers: '',
    energyDrainers: '',
  },
  twoVersions: {
    now: '',
    future: '',
    isPrivate: false,
  },
  theme: '',
  themeAnchor: undefined,
  energyMap: {
    givesEnergy: [''],
    drainsEnergy: [''],
  },
  lifeAreas: [...INITIAL_LIFE_AREAS],
  priorities: ['', '', ''],
  priorityAnchors: [undefined, undefined, undefined],
  notDoing: [''],
  resilience: {
    stopsMe: '',
    motivationDrop: '',
  },
  letter: '',
  letterAnchor: undefined,
  style: getInitialStyle(),
});

export const Doodles = {
  Star: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="opacity-60 transition-colors">
      <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  Heart: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="opacity-60 transition-colors">
      <path d="M20.84 4.61C20.3292 4.09903 19.7228 3.69364 19.0554 3.41708C18.3879 3.14052 17.6725 2.99817 16.95 2.99817C16.2275 2.99817 15.5121 3.14052 14.8446 3.41708C14.1772 3.69364 13.5708 4.09903 13.06 4.61L12 5.67L10.94 4.61C9.9083 3.5783 8.50903 2.9987 7.05 2.9987C5.59096 2.9987 4.19169 3.5783 3.16 4.61C2.1283 5.6417 1.5487 7.04096 1.5487 8.5C1.5487 9.95904 2.1283 11.3583 3.16 12.39L12 21.35L20.84 12.39C21.351 11.8802 21.7564 11.2738 22.0329 10.6064C22.3095 9.93895 22.4518 9.22346 22.4518 8.5C22.4518 7.77654 22.3095 7.06105 22.0329 6.39361C21.7564 5.72618 21.351 5.11977 20.84 4.61V4.61Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  Warning: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="opacity-60 transition-colors">
      <path d="M10.29 3.86L1.82 18C1.64537 18.3024 1.55299 18.6453 1.55201 18.9945C1.55103 19.3437 1.64151 19.6871 1.81441 19.9898C1.98731 20.2925 2.23675 20.5445 2.53754 20.7205C2.83833 20.8965 3.1798 20.9895 3.52733 20.99H20.4727C20.8202 20.9895 21.1617 20.8965 21.4625 20.7205C21.7633 20.5445 22.0127 20.2925 22.1856 19.9898C22.3585 19.6871 22.449 19.3437 22.448 18.9945C22.447 18.6453 22.3546 18.3024 22.18 18L13.71 3.86C13.5318 3.56619 13.2807 3.32319 12.9812 3.15449C12.6817 2.98579 12.3438 2.89722 12 2.89722C11.6562 2.89722 11.3183 2.98579 11.0188 3.15449C10.7193 3.32319 10.4682 3.56619 10.29 3.86V3.86Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M12 9V13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M12 17H12.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
};

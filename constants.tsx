import React from 'react';
import { ThemePreset, ThemeTokens } from './types';

export { INITIAL_LIFE_AREAS, getInitialData, getInitialStyle } from './lib/canvasData';

/**
 * Theme tokens. `muted` is chosen to stay readable (>= 4.5:1) on bg,
 * surface and surfaceMuted in every preset; `onAccent` likewise on
 * `accent`. Verified by lib/themeContrast.test.ts.
 */
export const STYLE_PRESETS: Record<ThemePreset, ThemeTokens> = {
  warm: {
    bg: '#fdfcf0', surface: '#ffffff', surfaceMuted: '#f3edd8',
    text: '#2f2a1e', muted: '#5d543d', border: '#8a7d5c',
    accent: '#2f2a1e', onAccent: '#fdfcf0',
    danger: '#b3261e', onDanger: '#ffffff',
    highlight: 'rgba(255, 213, 79, 0.45)', dark: false,
  },
  cool: {
    bg: '#eef3f8', surface: '#ffffff', surfaceMuted: '#dde7f0',
    text: '#22303f', muted: '#43586b', border: '#647d94',
    accent: '#24506e', onAccent: '#ffffff',
    danger: '#b3261e', onDanger: '#ffffff',
    highlight: 'rgba(100, 160, 220, 0.35)', dark: false,
  },
  earthy: {
    bg: '#f5f0e8', surface: '#fffdf8', surfaceMuted: '#e9dfd0',
    text: '#3d352c', muted: '#5f5142', border: '#857258',
    accent: '#5c4632', onAccent: '#fff8ee',
    danger: '#a52a1e', onDanger: '#ffffff',
    highlight: 'rgba(190, 150, 100, 0.4)', dark: false,
  },
  night: {
    bg: '#17181c', surface: '#22242b', surfaceMuted: '#2e313b',
    text: '#f2f0e9', muted: '#c6c3b6', border: '#767b8c',
    accent: '#f2f0e9', onAccent: '#17181c',
    danger: '#e5736b', onDanger: '#2b0f0d',
    highlight: 'rgba(242, 240, 233, 0.22)', dark: true,
  },
  playful: {
    bg: '#fff7f8', surface: '#ffffff', surfaceMuted: '#fbe7ec',
    text: '#46324f', muted: '#6a5175', border: '#a37f9c',
    accent: '#7a3b5e', onAccent: '#ffffff',
    danger: '#b3261e', onDanger: '#ffffff',
    highlight: 'rgba(255, 170, 195, 0.45)', dark: false,
  },
  // Power themes
  shadow: {
    bg: '#0c0d0e', surface: '#17191b', surfaceMuted: '#22262a',
    text: '#eceff1', muted: '#bcc7cc', border: '#5b6a70',
    accent: '#00d9b5', onAccent: '#03231c',
    danger: '#ff8a7a', onDanger: '#33100a',
    highlight: 'rgba(0, 217, 181, 0.28)', dark: true,
  },
  resolve: {
    bg: '#f2e9d9', surface: '#fbf5e8', surfaceMuted: '#e7d9bf',
    text: '#241d16', muted: '#59493a', border: '#8c6f4e',
    accent: '#9c2b2b', onAccent: '#fff5ea',
    danger: '#9c2b2b', onDanger: '#fff5ea',
    highlight: 'rgba(176, 48, 48, 0.22)', dark: false,
  },
  limit: {
    bg: '#ffffff', surface: '#ffffff', surfaceMuted: '#f1f1f1',
    text: '#161616', muted: '#4a4a4a', border: '#767676',
    accent: '#b93400', onAccent: '#ffffff',
    danger: '#b3261e', onDanger: '#ffffff',
    highlight: 'rgba(255, 120, 60, 0.35)', dark: false,
  },
  calm: {
    bg: '#1c1f2b', surface: '#262a3a', surfaceMuted: '#333950',
    text: '#e6e9f5', muted: '#bcc3da', border: '#6d779c',
    accent: '#a9bcf2', onAccent: '#141827',
    danger: '#f09a92', onDanger: '#33100d',
    highlight: 'rgba(122, 162, 247, 0.32)', dark: true,
  },
};

export const THEME_LABELS: Record<ThemePreset, { label: string; desc: string }> = {
  warm: { label: 'Warm Paper', desc: 'Cream paper, pencil-dark ink.' },
  cool: { label: 'Quiet Focus', desc: 'Cool blue-grey, calm and clear.' },
  earthy: { label: 'Earthy', desc: 'Sand, clay and soft brown.' },
  night: { label: 'Midnight', desc: 'Dark room, warm lamplight text.' },
  playful: { label: 'Playful', desc: 'Soft pink with plum ink.' },
  shadow: { label: 'Shadow Ascension', desc: 'Discipline, growth, silent power.' },
  resolve: { label: 'Way of Resolve', desc: 'Purpose, patience, inner balance.' },
  limit: { label: 'Limit Break', desc: 'Momentum, breakthrough energy.' },
  calm: { label: 'Deep Calm', desc: 'Focus, preparation, clarity.' },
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

export const ANCHOR_ICONS = [
  '⚓', '🌸', '✨', '🌿', '🕯️', '🕊️', '🏠', '⛰️', '🌊',
  '🌱', '🔥', '⚡', '🧘', '📚', '💰', '❤️', '✈️', '🎨',
  '🏃', '💡', '☀️', '🌙', '⭐', '🎯', '🧭', '🌲', '🦋',
  '🐢', '🦁', '🔑', '💎', '🍀',
];

const doodleProps = {
  width: 24,
  height: 24,
  viewBox: '0 0 24 24',
  fill: 'none',
  className: 'opacity-60 transition-colors',
  'aria-hidden': true,
} as const;

export const Doodles = {
  Star: () => (
    <svg {...doodleProps}>
      <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Heart: () => (
    <svg {...doodleProps}>
      <path d="M20.84 4.61C20.3292 4.09903 19.7228 3.69364 19.0554 3.41708C18.3879 3.14052 17.6725 2.99817 16.95 2.99817C16.2275 2.99817 15.5121 3.14052 14.8446 3.41708C14.1772 3.69364 13.5708 4.09903 13.06 4.61L12 5.67L10.94 4.61C9.9083 3.5783 8.50903 2.9987 7.05 2.9987C5.59096 2.9987 4.19169 3.5783 3.16 4.61C2.1283 5.6417 1.5487 7.04096 1.5487 8.5C1.5487 9.95904 2.1283 11.3583 3.16 12.39L12 21.35L20.84 12.39C21.351 11.8802 21.7564 11.2738 22.0329 10.6064C22.3095 9.93895 22.4518 9.22346 22.4518 8.5C22.4518 7.77654 22.3095 7.06105 22.0329 6.39361C21.7564 5.72618 21.351 5.11977 20.84 4.61V4.61Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Warning: () => (
    <svg {...doodleProps}>
      <path d="M10.29 3.86L1.82 18C1.64537 18.3024 1.55299 18.6453 1.55201 18.9945C1.55103 19.3437 1.64151 19.6871 1.81441 19.9898C1.98731 20.2925 2.23675 20.5445 2.53754 20.7205C2.83833 20.8965 3.1798 20.9895 3.52733 20.99H20.4727C20.8202 20.9895 21.1617 20.8965 21.4625 20.7205C21.7633 20.5445 22.0127 20.2925 22.1856 19.9898C22.3585 19.6871 22.449 19.3437 22.448 18.9945C22.447 18.6453 22.3546 18.3024 22.18 18L13.71 3.86C13.5318 3.56619 13.2807 3.32319 12.9812 3.15449C12.6817 2.98579 12.3438 2.89722 12 2.89722C11.6562 2.89722 11.3183 2.98579 11.0188 3.15449C10.7193 3.32319 10.4682 3.56619 10.29 3.86V3.86Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12 9V13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12 17H12.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
};

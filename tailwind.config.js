/** @type {import('tailwindcss').Config} */
// Colors resolve to CSS variables (RGB triplets) set per theme preset in
// App.tsx, so every utility (bg-card, text-ink, border-line, ...) follows
// the active theme, including dark ones. Triplets keep opacity modifiers
// (bg-card/60) working and produce plain rgb()/rgba() computed values,
// which html2canvas can parse during PNG export.
const token = (name) => `rgb(var(--${name}-rgb) / <alpha-value>)`;

export default {
  content: ['./index.html', './*.tsx', './components/**/*.tsx'],
  theme: {
    extend: {
      colors: {
        paper: token('paper'),
        card: token('card'),
        cardMuted: token('card-muted'),
        ink: token('ink'),
        inkMuted: token('ink-muted'),
        line: token('line'),
        accent: token('accent'),
        onAccent: token('on-accent'),
        danger: token('danger'),
        onDanger: token('on-danger'),
      },
      borderColor: {
        DEFAULT: token('line'),
      },
      fontFamily: {
        heading: ['var(--heading-font)'],
        hand: ['var(--body-font)'],
      },
    },
  },
  plugins: [],
};

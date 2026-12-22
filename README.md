# YearCanvas — Design your year, gently

A calm, private yearly-planning canvas. Reflect on the past year, choose one
theme word, map your energy, pick three to five priorities with a first small
step for each, write a letter to your future self, and book a 90-day check-in
to come back and answer honestly.

**Live demo:** https://year-canvas.vercel.app/

No signup. No cloud. No tracking. Everything you write stays in your browser,
on your device — the app has no backend at all.

## Screenshots

![YearCanvas intro screen](docs/screenshot.png)

## How it works

The canvas walks through ten short sections, in about 15–20 minutes:

1. **Gentle Reflection** — what worked this year, what didn't
2. **Two Versions of You** — who you are now vs. one year from now
   (can be marked private, which excludes it from every export)
3. **Theme of the Year** — one word to steer by
4. **Energy Map** — what gives you energy, what drains it
5. **Life Areas** — career, health, money, relationships, growth, fun:
   more of this, less of that
6. **Top 3–5 Priorities** — each with an optional *first small step this week*
7. **The "Not Doing" List** — what you're choosing to let go
8. **Reality & Resilience** — what might stop you, and your fallback ritual
9. **Letter to Self** — for the person you'll be in a year
10. **90-Day Check-In** — a revisit date and one honest question for that day

Sections can carry a **memory anchor**: a word, an icon, or a photo that
grounds the intention. Photos are resized in the browser before saving.

When you're done you can:

- **Download your year pages** as five printable PNG images
- **Make a wallpaper** (desktop, tablet, or phone) from your theme and priorities
- **Print / save as PDF** with a print stylesheet
- **Download a JSON backup** and restore it later or on another device

## Privacy

- Your canvas is stored only in your browser's `localStorage`
  (key `yearly_canvas_data`). Nothing is sent anywhere.
- There are no accounts, no analytics, and no third-party scripts.
  The only external request is Google Fonts.
- Marking *Two Versions of You* private removes that text from PNG
  downloads, the wallpaper, and printouts.
- Clearing your browser data deletes the canvas — use the JSON backup
  if you want to keep it safe.

## Canvas styles

Nine themes (Warm Paper, Quiet Focus, Earthy, Midnight, Playful, Shadow
Ascension, Way of Resolve, Limit Break, Deep Calm), six typography styles,
and five border styles. Every theme is built from the same design tokens
(background, surface, text, muted, border, accent…), and the test suite
verifies readable WCAG contrast for text, placeholders, and buttons in
all nine — dark themes included.

## Run locally

Prerequisites: Node.js 18+

```bash
npm install
npm run dev        # http://localhost:3000
```

Other scripts:

```bash
npm run typecheck  # TypeScript, strict mode
npm test           # Vitest unit tests (data logic + theme contrast)
npm run build      # production build into dist/
npm run preview    # preview the production build
```

## Tech stack

- React 19 + TypeScript + Vite
- Tailwind CSS 3, themed through CSS variables
- html2canvas for PNG page and wallpaper export
- Vitest for unit tests
- Deployed on Vercel

## Project structure

```
App.tsx                  App shell, persistence, backup/restore, modals
components/Canvas.tsx    The planning canvas + sticky progress header
components/IntroScreen.tsx / OutroScreen.tsx
components/ExportBundle.tsx     Five PNG pages (private sections stripped)
components/WallpaperGenerator.tsx
components/StyleSelector.tsx / AnchorSelector.tsx / TwoVersions.tsx / Section.tsx
lib/canvasData.ts        Pure logic: migration, progress, privacy, backups
lib/*.test.ts            Unit tests
constants.tsx            Theme tokens, typography, icons
types.ts                 Shared types
```

Old saved canvases keep working: data is migrated on load, with new fields
(priority first steps, check-in) filled in as defaults.

## License

MIT — see [LICENSE](LICENSE). Made by Rishabh.

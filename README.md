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

![YearCanvas vision board wallpaper editor](docs/vision-board.png)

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
- **Create a vision board wallpaper** for your laptop or computer (below)
- **Make a wallpaper** (desktop, tablet, or phone) from your theme and priorities
- **Print / save as PDF** with a print stylesheet
- **Download a JSON backup** and restore it later or on another device

## Vision board wallpaper

A desktop-first editor for turning your year into the wallpaper you see
every day. It works standalone from the home screen — no need to fill the
whole canvas first — and it auto-fills your theme word and priorities
(and any photo anchors) when you have them.

- Four layouts: **Collage Grid** (six images), **Hero + Strip**,
  **Centre Theme**, and **Minimal**
- Click a slot, drag & drop, or paste (Ctrl/⌘+V) to add images; each
  image gets an optional caption and zoom
- Theme word, one-line affirmation, and up to five priorities on the
  board, all editable, with show/hide toggles
- All nine colour themes and six typography styles, spacing, corner
  rounding, and text-overlay darkness controls
- Exact-pixel PNG export for real screens: 1920×1080, 2560×1440,
  3840×2160 (4K), 1366×768, 2560×1600 (MacBook 16:10), and
  3440×1440 (ultrawide 21:9) — layouts adapt to the aspect ratio
- Painted with native Canvas 2D, so the download is pixel-exact;
  images are downscaled in the browser and never leave your device

## Privacy

- Your canvas is stored only in your browser's `localStorage`
  (key `yearly_canvas_data`). Nothing is sent anywhere.
- There are no accounts, no analytics, and no third-party scripts.
  The only external request is Google Fonts.
- Marking *Two Versions of You* private removes that text from PNG
  downloads, the wallpaper, the vision board, and printouts.
- Vision board images are stored only in your browser (inside the same
  `localStorage` canvas, so JSON backups include them).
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
components/VisionBoard.tsx       Desktop vision-board wallpaper editor (Canvas 2D)
lib/visionBoard.ts        Vision board layout/crop maths + migration
components/StyleSelector.tsx / AnchorSelector.tsx / TwoVersions.tsx / Section.tsx
lib/canvasData.ts        Pure logic: migration, progress, privacy, backups
lib/*.test.ts            Unit tests
constants.tsx            Theme tokens, typography, icons
types.ts                 Shared types
```

Old saved canvases keep working: data is migrated on load, with new fields
(priority first steps, check-in, vision board) filled in as defaults.

## License

MIT — see [LICENSE](LICENSE). Made by Rishabh.

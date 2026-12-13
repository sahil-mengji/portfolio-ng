# Performance and source audit

## Structure

- `app/`: route entry points, server data loading and page composition.
- `components/bento/`: the homepage grid, cell shells, themed cards, and badge styling. Card modules are split with `next/dynamic`; `Deferred` mounts them near the viewport while the grid reserves their space.
- `components/runtime/`: shared motion defaults and deferred mounting.
- `hooks/use-browser-preferences.ts`: browser media queries, tab visibility, and low power detection. Visibility subscribers share one document listener.
- `hooks/use-element-activity.ts`: viewport, document visibility, and reduced motion lifecycle for animated content.
- `hooks/use-pointer-parallax.ts`: direct element transforms and an animation loop that stops when the pointer settles. Bounds update on resize/scroll, rather than every animation frame. No frame-by-frame React state updates.
- `lib/blog.ts`: full articles for server rendering; metadata-only summaries for client lists.
- `registry/`: live documentation demos and source files; demo modules load separately.
- `archive/`: inactive project trees and unreachable files, with original paths retained in its manifest.

## Changes

1. Removed the site-wide Lenis RAF driver from the active application. Browser scrolling now handles the page and modal body locks continue to work. List restoration uses an immediate native scroll.
2. Replaced the resume preview's perpetual mouse loop with visibility-aware pointer parallax. The static resume doesn't subscribe to mouse movement.
3. Paused the hero text rotation when offscreen, hidden, or reduced motion is requested. Rotation runs every 2.8 seconds instead of 1.5 seconds.
4. Split homepage cards and documentation demos into separately loaded modules. Each cell reveals independently, without the previous long, page-wide stagger.
5. Changed the low frame-rate badge and LED board to schedule at their drawing cadence instead of requesting display-rate frames that they discard. Their existing offscreen/hidden/reduced-motion pauses remain.
6. Consolidated glass visibility/preferences and moved renderer settings updates out of render. Glass retains its SVG/WebGL renderers and its lower-cost touch/reduced-motion path. Removed three overlapping backdrop blurs hidden behind the opaque folder artwork.
7. Paused map clouds when offscreen or reduced motion is enabled. Cloud artwork and map controls remain.
8. Kept article bodies on the server. The homepage shows three article previews with the existing full-blog link; the blog search still has all articles. Article recommendations receive metadata only.
9. Enabled appropriately sized Next Image delivery for homepage/profile and article-preview images instead of unoptimized quality-100 images.
10. Scoped source-viewer filesystem reads to explicit source directories, removing Turbopack's whole-project tracing warning. Explicit tracing includes preserve MDX sources in deployments.
11. Established one shared reduced-motion configuration and a CSS fallback for CSS animations/transitions. Existing theme reveal, picker randomization, sound controls, badge modes, and gallery interactions are retained.

12. Reworked the scroll ruler to update DOM styles on demand, with no per-frame React renders; tick transforms update only when pointer emphasis changes.
13. Removed the duplicate browser GitHub request and added a server-side public-calendar fallback for unavailable credentials. Loading and failure states no longer show invented zero activity.
14. Moved the flat map below the initial grid row, disabled wheel capture, removed overlapping edge effects, and themed water and labels.
15. Added themed bitmap split-flap table transitions, restored social width expansion, and bounded the lightweight glass shape trace work.

## Archive

The inactive `p2/` and `p4/` projects, duplicate bento source folders, and 26 unreachable files were moved into `archive/`. No source was deleted. Archived files retain their original relative paths, and restoration instructions are in `archive/README.md`. The original `p2` entry was a Git link; its existing local project contents are preserved as a normal archived directory.

Reachability covers every App Router entry point, imports/exports, literal dynamic imports, scripts/configuration, CSS imports, and MDX preview/source references. Files used only by source viewers remain active. This is a conservative file audit; unused exports inside active files and potentially referenced public assets are retained.

`archive/` is excluded from TypeScript, ESLint, Prettier, and Tailwind scanning. Do not import it into the live application. Run `node scripts/archive-unused.mjs` to review future candidates; `--apply` moves reviewed candidates and extends the manifest, refusing to overwrite existing archive files.

## Measurement

Run separate production builds with `NEXT_DIST_DIR=.next-audit-before` / `.next-audit-after`, start them on different ports, then run:

```sh
node scripts/audit-performance.mjs http://localhost:3101 /tmp/portfolio-performance.json
```

The script uses installed Playwright Core and Chrome at `/opt/google/chrome/chrome`; set `CHROME_PATH` for another installation. It observes page errors, long tasks, script sizes, eight seconds of settling followed by three seconds of idle main-thread activity, and a fixed sequence of scroll steps at 1440 × 1000. It captures initial LCP before scripted scrolling, since scripted scrolling can otherwise extend Chrome's LCP observation window. This is a local comparison, not a Lighthouse score or a field measurement. Development mode, shader fallback, network services, and other applications on the computer can affect results.

### Recorded comparison (initial optimization phase)

Same local machine, production builds, fresh headless browser sessions, 1440 × 1000 viewport, and the same scroll sequence. Raw observations are in `docs/performance/before.json` and `after.json`.

| Observation                                        |          Before |         After |
| -------------------------------------------------- | --------------: | ------------: |
| JS fetched through the scripted visit (compressed) | 1,101,056 bytes | 898,060 bytes |
| Initial JS before scrolling (compressed)           |   821,427 bytes | 808,741 bytes |
| Serialized DOM after scrolling                     |   579,248 bytes | 392,804 bytes |
| DOM elements after scrolling                       |           3,494 |         3,150 |
| App RAF callbacks during 3 seconds idle            |             188 |            65 |
| Main-thread activity during 3 seconds idle         |          180 ms |        111 ms |
| Scroll frame-gap p95                               |         66.6 ms |       66.7 ms |
| Scroll long tasks                                  |       1 / 67 ms |    2 / 136 ms |
| Layout shift                                       |         0.00415 |       0.00415 |

The recorded visit fetched about 18% less compressed JavaScript and retained about 32% less serialized DOM. Idle callbacks dropped substantially. This snapshot precedes the later homepage layout change that moves the map below the initial grid row. Splitting modules increases script requests (23 to 42 in this visit).

The scroll benchmark does **not** establish a frame-rate improvement: p95 was unchanged, and deferred module initialization introduced an additional long task during this particular scroll. Earlier cold runs showed large timing variation while map tiles, image processing, and renderer initialization were in flight. The changes remove persistent work and reduce payloads; they do not establish a universal smoothness guarantee. External map/GitHub services and first-use shader work remain performance variables.

### Homepage follow-up snapshot

After the layout and interaction follow-ups, `docs/performance/after-homepage.json` records 899,570 compressed JS bytes through the visit, 3,034 DOM elements, 66 idle RAF callbacks, 187 ms idle main-thread activity, and one 83 ms scroll long task. Scroll p95 remains 66.7 ms; CLS was 0.0113. No page errors occurred. Idle timing varied from the earlier snapshot, so callback reduction should not be read as a guaranteed idle CPU reduction.

## Verification

- Production build passed: 82 pages generated, TypeScript completed, and the previous Turbopack filesystem tracing warning is gone.
- Standalone `npm run typecheck` passed, and the development homepage returned HTTP 200.
- Runtime helpers and the grid passed targeted ESLint checks.
- Existing theme checks passed: 121,716 token contrast assertions across 2,254 colors.
- Browser checks passed for like persistence state; picker color count, preset, random and reset; badge modes and power; gallery keyboard close and scroll locking; LED controls; blog search, article navigation and source display; projects/showcase routes; and reduced-motion preference. No page errors occurred.
- At a 390px viewport the document had no horizontal overflow. This is a smoke check, not a complete mobile visual/accessibility audit.
- The reachability audit reports no further unreachable candidate files. Archived source files were checked against their original tracked content; the old project contents remain preserved.

An earlier whole-repository lint snapshot reported 69 errors and 36 warnings in active older components, chiefly explicit `any` types and React refs/effect rules. The scoped runtime checks and production build passing do not mean that the entire repository is lint-clean.

## Mobile responsiveness + performance pass (2026-12-13)

Desktop (`md`/`lg`) layouts, visuals, and features are unchanged; every fix below is
gated below its breakpoint or is a pure load-order change. Verified at 320/390/768/1440px
with production builds: no horizontal overflow on any route, no page errors, the mobile menu
navigates, gauntlet hover/snap and the desktop footer preview still work.

Homepage sections:

- **Lanyard (Proof/Index):** the three.js badge now mounts only at `lg` and up via
  `LanyardViewportGate` (`components/lanyard-viewport-gate.tsx`), which dynamic-imports the
  badge module. Below `lg` the banner tabs are full-width, so the sticky 3D card previously
  covered the Work/Education content it floats over; phones also no longer download three.js
  at all. The reserved sticky track collapses (`h-0`, no negative margin) below `lg`.
- **Floating navbar:** the mobile `Menu` label was a dead `<span>` — it is now a real toggle
  opening an in-bar menu panel (44px rows, active state, Escape/scroll/route close). Sound and
  logo targets are 44px on mobile only; the bar respects `safe-area-inset-bottom`. The bar also
  switched from `framer-motion` to `motion/react`, so the layout no longer ships both
  animation libraries.
- **Hero:** the avatar is in-flow (centered under the CTAs) below `md` instead of absolutely
  positioned over the bio text; bio/name type steps down below `sm`; the pronunciation button
  is 44px on mobile; the avatar `sizes` now matches its 112px mobile render.
- **Banner tabs:** hover photo previews are gated to non-touch pointers (they previously
  tracked the finger mid-scroll); panel padding tightens below `sm`; achievement photos moved
  to `next/image` (30vw mobile sizes).
- **Bento:** shell and homepage-wrapper side padding removed entirely (sections span
  edge-to-edge; only components' own internal padding remains);
  Proof circles shrink below `sm` so the 4×2 grid fits one row; the map disables drag-pan and
  touch-zoom on coarse pointers under `lg` so its full-width card no longer traps page scroll.
- **Footer:** the outro stage is no longer `100svh` on phones (the width-bound desk art sat in
  a full viewport of empty background), and the live-site iframe — a second full copy of the
  app — only loads at `md` and up, where the monitor aperture is readable.
- **Scroll ruler / gauntlet:** the ruler (129 tick spans + body `ResizeObserver`) unmounts
  below `xl`, where CSS already hid it; the gauntlet `ColorPicker` is code-split via
  `next/dynamic` and scaled to 62% below `sm` so the hand stops covering body text.

Global / other routes: `viewportFit: "cover"`; AVIF/WebP formats and `lucide-react`
package-import optimization in `next.config.ts`; `next/image` for allow-listed MDX images
(rollout is inert today — article images use `FramedImage`, kept raw for zoom fidelity);
44px targets for showcase filters, vault shelf links, sticker-sheet links, and the blog back
button (all `md:`-reset); bottom clearance for the fixed bar on footer-less pages (mobile only).

Measured (same machine, production build, resource timing, HEAD → this pass):

| Observation (390px) | Before | After |
| ------------------- | -----: | ----: |
| Initial JS (encoded) | 626,548 B | 464,990 B (−26%) |
| JS through scroll visit | 1,074,140 B | 911,178 B (−15%) |
| Initial canvases | 3 (incl. 3D) | 1 (gauntlet) |

Desktop 1440px initial/total JS is unchanged within noise (735,532 → 728,467 B initial),
as intended. The scripted-scroll frame numbers from `scripts/audit-performance.mjs` were not
comparable this run (machine load from other apps); they are not claimed here.

Known pre-existing quirk (verified identical on HEAD): `FramedImage` photos paint offset
inside a black frame in headless Chrome screenshots at both viewports, while DOM rects align;
untouched by this pass.

## Conventions for future work

Use `useElementActivity` for looping visual work and stop it when inactive. Prefer CSS/Motion transforms and opacity; reserve React state for meaningful UI state changes. Schedule low-frame-rate canvases at their actual drawing cadence and clean up observers, listeners, timers, and renderers on unmount. Expensive optional content should reserve layout and load near the viewport. Keep article bodies and source files on the server. Measure cold initialization separately from steady-state interactions before claiming animation improvements.

## Visual follow-ups

The vault now shares its SVG artwork with `/stickers`, a server-rendered catalogue of 28 original designs. Stickers clip to the folder at rest and fan outward on hover; additional designs emerge with staggered CSS transforms. Public display fonts load only when used via `font-display: swap`. The badge uses a two-line Estrella wordmark and Pilowlava detail text. Social circles default to #e3ff99; their themed colors still follow the picker.

The QR uses the current website origin rather than the old external destination, retains a four-module quiet zone and high error correction, and reserves space for its center mark. Its button copies the origin, announces success or failure, and clears its feedback timer on unmount. The gallery has a lower frost opacity. Like rings animate with CSS transforms on interaction and respect reduced motion. Random color selection now spans brightness values from 15 to 100 and excludes values within 18 points of the previous dial setting.

Latest checks: 83-page production build, TypeScript, scoped lint for new sticker/QR modules, working clipboard feedback, 28 catalogue entries, and no horizontal overflow on the catalogue at 390px. The homepage browser pass reported no page errors. The reachability audit still reports no unused candidate files. These visual follow-ups have not been used to claim further FPS gains.

## Reference sticker rebuild

The sticker drawer was rebuilt into four composed sheets with 38 SVGs, including graphic reference marks, signal graphics, pixel objects, and personal vault variants. Each design is a separate file under `public/stickers/`; the homepage fetches only its seven selected SVGs. Display lettering is converted to paths by `scripts/generate-stickers.py`, eliminating runtime font metrics and text overflow inside the artwork. Regenerating artwork requires fontTools and the local public fonts; the small Chinese mark additionally uses the authoring environment’s Noto Sans CJK font. None of these authoring dependencies are required at runtime. Previous sticker source is preserved in `archive/revisions/2026-11-18/`.

The QR outer inset is now 4px instead of 8px; its four-module quiet zone is retained. The physical badge has a larger two-line Pilowlava name, and its power/hold controls were moved below the name to prevent overlap.

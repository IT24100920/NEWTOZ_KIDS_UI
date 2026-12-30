# NEWTOZ Kids UI Component Library

Task **LT008-D03** · Sprint 0 · NEWTOZ Kids (LimaT World)

Reusable, child-friendly UI components for NEWTOZ Kids (ages 2–8), built from the
*Newtoz Kids child UI/UX research report* (22 Dec 2026) and the existing NEWTOZ
design tokens. Includes a component preview page.

Stack: Next.js 16 · React 19 · TypeScript · Tailwind CSS v4 · lucide-react · Playwright.

## Getting started

Use Node.js 24 LTS and npm. No environment variables or backend services are required.

```bash
npm ci
npm run dev        # http://localhost:3000 (Newtoz Kids landing page)
```

If port 3000 is busy, open the URL printed by Next.js. Production builds need
internet access to download Plus Jakarta Sans through `next/font/google`.

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server (landing page on `/`, component preview on `/ui-library`) |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint (Next.js core-web-vitals + TypeScript rules) |
| `npm run typecheck` | TypeScript check |
| `npm test` | Playwright interaction tests (starts the dev server if needed) |

Tests use the installed Google Chrome (`channel: "chrome"` in `playwright.config.ts`).
To use Playwright's own browser instead, run `npx playwright install chromium` and remove that line.
Tests start a dedicated server on port 3100 and fail if that port is occupied.
Stop any existing dev server for this project before running tests (Next.js uses a dev lock).
Alternatively, set `TEST_BASE_URL` to this project's running server URL to test it directly.

## Pages

| Route | Page |
|---|---|
| `/` | Landing page (LT008-D04): Tozy welcome and the Watch, Read, Play, Sing, Colour cards |
| `/watch` | Watch page (LT008-D06): grid of shows (sample data until LT007 shares the episode data) |
| `/watch/<episode>` | Episode player: no autoplay, no automatic next episode, captions, follows the sound toggle |
| `/read` | Read page (LT008-D07): storybook library with age filter (sample stories and age bands until the real content and LT012 age groups are shared) |
| `/read/<book>` | Storybook reader (LT008-D08): cover, page turn (buttons, swipe, arrow keys), Read to me on tap, English / Tamil / Sinhala; never turns or reads by itself |
| `/play`, `/sing`, `/colour` | "Coming soon" placeholders until each section is built |
| `/parents` | Parents area behind a parent gate (sound setting; time limit and language coming soon) |
| `/ui-library` | Component library preview (LT008-D03) |

Every page uses the same layout: Home top-left, sound toggle and a small Parents button top-right.

## Folder structure

```text
public/
  images/                      # Static artwork
src/
  app/                         # Next.js routes, root layout and global styles
  features/kids/preview/       # Component showcase page
  shared/components/kids/      # Reusable components, audio and section definitions
  lib/                         # Shared utility functions
tests/
  e2e/                         # Playwright browser interaction tests
```

Root configuration files control Next.js, TypeScript, ESLint, PostCSS and Playwright.
Commit `package-lock.json` so fresh installs use the same dependency versions.
`node_modules/`, `.next/`, test reports, logs and local environment files are ignored
by Git; they can remain on your computer and will not be uploaded. `AGENTS.md`
contains project instructions for coding assistants.

## Verify and publish to GitHub

```bash
npm run lint
npm run typecheck
npm run build
npm test
```

This repository is a UI component showcase, not a complete kids content application.
The only application route is `/`; Watch, Read, Play, Sing and Colour cards demonstrate
selection rather than opening content pages. The link examples below require routes
in the application that consumes the components.

Create an empty repository in your GitHub account, then run these commands from the project root
(replace `YOUR_USERNAME` and `YOUR_REPOSITORY` with your own values):

```bash
git init -b main
git add .
git diff --cached --stat
git commit -m "Initial NEWTOZ Kids UI component library"
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
git push -u origin main
```

If Git is already initialized, skip `git init`. Review the staged file list before committing.
GitHub authentication must be configured on your machine to push.

## Components

All in `src/shared/components/kids/`, exported from `index.ts`:

| Component | Purpose |
|---|---|
| `KidsButton` | `primary`, `secondary`, `outline`, `accent` variants; `default`/`lg`/`icon` sizes; hover, pressed, keyboard focus and disabled states; icon + label; optional voice prompt |
| `KidsIconButton` | 76 px icon-only button; `label` is required (accessible name and spoken prompt) |
| `KidsActivityCard` | Large picture card for Watch / Read / Play / Sing / Colour; image or icon, title, optional description; selected, disabled, button or link mode |
| `KidsCardGrid` | Responsive card list using container queries: 1 → 2 → 3 → up to 5 columns |
| `KidsAgeBandNav` | Age-band selector. Bands are passed in as data. Radio-group mode (arrow keys, Home/End) or link mode (`getHref`, `aria-current`) |
| `KidsAudioProvider`, `useKidsAudio` | Tap sound and spoken prompts, only after a tap; mute is remembered |
| `KidsSoundToggle`, `KidsReplayButton` | Mute/unmute and "hear it again" controls |

```tsx
import { KidsAudioProvider, KidsButton, KidsCardGrid, KidsActivityCard, KidsAgeBandNav } from "@/shared/components/kids";
import { Play } from "lucide-react";

<KidsAudioProvider>
  <KidsButton icon={<Play />} voicePrompt="Let's play!">Play</KidsButton>

  <KidsCardGrid label="Sections">
    <KidsActivityCard section="watch" title="Watch" href="/watch" />
    <KidsActivityCard section="read" title="Read" href="/read" />
  </KidsCardGrid>

  <KidsAgeBandNav label="Choose your age" bands={approvedBands} value={age} onChange={setAge} />
</KidsAudioProvider>
```

## Child UX rules applied (from the research report)

- Main tap targets at least **76 px** (≈ 2 cm), 16 px apart.
- Every label is paired with a picture; labels may wrap for longer translations.
- Every tap gets visual feedback (press-down) and, with sound on, a short sound and spoken prompt.
- Sound never autoplays; it can be muted and replayed.
- Text contrast ≥ 4.5:1 (checked in light and dark themes); selection uses a tick and border, not colour alone.
- 4 px keyboard focus ring; full keyboard support.
- No flashing; movement is removed when the user prefers reduced motion.

## Design tokens

Colours come from the existing NEWTOZ tokens in `src/app/globals.css` (copied from the main
NEWTOZ frontend). No new brand colours were added. `globals.css` also defines three state
variants (`kids-hover`, `kids-pressed`, `kids-focus`) that let the preview page show each
state statically through a `data-preview-state` attribute.

## Open items (waiting on LT012 / product)

- **Age groups are not approved.** The research report lists the exact navigation age groups as an
  open question. The preview uses the report's research groups (2–3, 3–5, 6–8) as **sample data only**.
- **Section colours, the rounded Kids font and final button sizes** still need LT012 sign-off; all
  sections currently share the same tokens.
- **Tozy voice recordings** are not ready; spoken prompts use the browser's speech voice for now.
- The 76 px size still needs measuring on a real phone and tablet.

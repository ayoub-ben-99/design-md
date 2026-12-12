# Design MD Builder

A bilingual (Arabic / English) design-system builder. You pick fonts, colors, shadows, radii, borders, spacing, buttons, motion, icons and layout, watch a live preview that updates instantly, and download a polished **English `design.md`** that works as the single source of truth for people and AI coding agents.

> الواجهة عربية RTL افتراضيا مع تبديل كامل إلى الإنجليزية. **ملف `design.md` الناتج يُكتب بالإنجليزية دائما** ليكون صالحا كمنتج وللاستخدام مع أدوات الذكاء الاصطناعي.

## Stack

- Next.js 15 (App Router) + strict TypeScript
- Tailwind CSS 4 (configured in `globals.css` through `@theme`, no config file)
- **HeroUI v3** (`@heroui/react` + `@heroui/styles`) for every interactive element
- GSAP with `@gsap/react` (`useGSAP` + `gsap.context` cleanup)
- `lucide-react` for every icon
- No other runtime libraries: state lives in React Context + `useReducer`

## Look and feel

The interface follows the **Framer** design language from [getdesign.md](https://getdesign.md/framer/design-md):
a near-black `#090909` canvas, charcoal `#141414` surfaces, hairline borders, one sky-blue accent (`#0099ff`)
reserved for links and focus, white pill buttons, poster-scale display type with hard negative tracking,
and two gradient spotlight tiles as the only chroma on the page. The brand is **dark only** — there is no
light mode for the app chrome. The *sample canvas* still has its own light/dark toggle, because that toggle
demonstrates the design system the visitor is building, not the builder's own theme.

Every colour is a CSS variable in `oklch`, declared once in `app/globals.css`. Components never hard-code a
colour, and HeroUI reads the same tokens, so a theme change is a single-file edit.

```css
@import "tailwindcss";
@import "@heroui/styles";

:root {
  --background: oklch(0.145 0 0);  /* #090909 */
  --surface:    oklch(0.205 0 0);  /* #141414 */
  --border:     oklch(0.28 0 0);   /* #262626 */
  --accent:     oklch(0.68 0.185 248); /* #0099ff */
}
```

## Run on Fedora

```bash
npx create-next-app@latest design-md-builder --typescript --tailwind --app --eslint
cd design-md-builder
npm i @heroui/react @heroui/styles gsap @gsap/react lucide-react

# then copy this repository's files over your project and:
npm install
npm run dev
```

Open <http://localhost:3000>.

> The eight fonts load through `next/font/google`, so the first build needs internet access. For offline builds see **Building without network** below.

## Scripts

```bash
npm run dev       # development
npm run build     # production build (runs TypeScript + ESLint checks)
npm run start     # serve the production build
npm run lint      # ESLint
npx tsc --noEmit  # type check only
```

### Building without network

`next/font` fetches CSS from Google Fonts during the build. You can pass a JSON file with mocked CSS responses:

```bash
NEXT_FONT_GOOGLE_MOCKED_RESPONSES=/path/to/font-mock.js npm run build
```

## Internationalization

| Layer | Language | Direction |
| --- | --- | --- |
| UI chrome | Arabic (default) or English, switchable from the header | follows UI language |
| Live preview specimens | follows the **design** direction (RTL → Arabic samples, LTR → English samples) | follows `DesignState.direction` |
| Generated `design.md` | English only | follows `DesignState.direction` |

- **The language is part of the URL.** Every page exists once per locale: `/ar/…` and `/en/…`. Both variants are prerendered, so `<html lang dir>` is correct before any JavaScript runs and each page is separately indexable.
- `middleware.ts` redirects locale-free paths (`/`, `/step/fonts`) to the preferred locale, chosen from the `dmb-locale` cookie, then `Accept-Language`, then Arabic. Old links keep working.
- The language switcher is a **HeroUI select** in the header (`components/ui/LanguageSelect.tsx`). Picking a language navigates to the same page in that locale (`/ar/step/fonts` → `/en/step/fonts`) and remembers the choice in the cookie.
- Dictionaries: `lib/dictionaries/ar.ts` and `lib/dictionaries/en.ts` are typed by `UiStrings` in `lib/i18n.ts`, so a missing string is a type error. Both files always carry the same keys.
- Canonical links and `hreflang` alternates point at the real localized URLs.

## Design options

1. **Fonts** — separate heading and body fonts from Inter, Poppins, Cairo, Tajawal, IBM Plex Sans Arabic, Space Grotesk, Playfair Display, JetBrains Mono; loaded with `next/font/google`; type scale 1.125 / 1.25 / 1.333.
2. **Colors** — nine roles (`primary`, `secondary`, `accent`, `background`, `surface`, `text`, `success`, `warning`, `error`), six ready palettes, a HEX picker per role, light and dark sets, live WCAG AA contrast checks.
3. **Shadows** — none, soft `0 2px 8px rgba(0,0,0,0.06)`, medium `0 6px 16px rgba(0,0,0,0.12)`, sharp `0 10px 30px rgba(0,0,0,0.25)`, solid `6px 6px 0 #000`.
4. **Radii** — 0, 4px, 8px, 16px, 9999px.
5. **Borders** — none, 1px, 2px, 4px.
6. **Spacing** — compact, comfortable, wide; each a scale from 4 to 64px.
7. **Buttons** — solid, outline, ghost, soft at sm, md, lg.
8. **Motion** — none, subtle, moderate, expressive, each with a fixed duration and easing written into the file.
9. **Icons** — Lucide, stroke 1 / 1.5 / 2, default size 16 / 20 / 24.
10. **Layout** — RTL or LTR, container 1024 / 1280 / 1440, grid 4 / 8 / 12 columns.

## The guided flow

The builder is split into **one page per step**, plus a home page and a results page.

| Route (per locale) | What it is |
| --- | --- |
| `/[locale]` | Home: GSAP-animated hero, the primary **صمّم design.md** button, the nine steps, and a live excerpt of the real output |
| `/[locale]/step/fonts` … `/step/layout` | One page per decision, in order |
| `/[locale]/results` | Download, copy, export/import JSON, reset |

The step layout follows one rule: **the choices scroll, the result does not.** The options occupy a single column and the sample column is pinned beside it, so every tweak stays visible while you work. On phones the sample collapses to one toggle line above the options, which is the only sensible use of that vertical space.

Each step page follows the same order, so nothing is ever hidden:

1. **Progress** — a GSAP-animated bar and `Step N of 9`.
2. **Title** — the step name and a one-line summary of what it decides.
3. **Controls** — only the options for that step, in one scrolling column.
4. **Result sample** — pinned beside them: a real specimen painted with *your* tokens (font specimen, color swatches with the live contrast verdict, a real card with your shadow, the button matrix, actual GSAP motion, the container drawn to scale…). One sample, never two.
5. **Result in the file** — collapsed below: the exact `design.md` fragment this step produces, read from the same generator as the download.
6. **Previous / Next** — the last step leads to the results page.

Step metadata lives in one registry (`lib/steps/registry.ts`), so the home list, progress bar, page titles, sitemap and navigation can never drift apart.

## Saving and exporting

- **Download design.md** — Blob + `a[download]`, file named after the project.
- **Copy content** — `navigator.clipboard.writeText`.
- **Export JSON / Import JSON** — full state round-trip.
- **Reset** — with an inline confirmation step.
- The state is persisted to `localStorage` inside `try/catch` under `design-md-builder:state:v1`.

## Inside the generated design.md

Project name and description, at-a-glance table, color role table with HEX/oklch and purposes, derived states, light and dark values, WCAG AA/AAA contrast table, typography with sizes, weights, line heights and tracking, the spacing scale, radii and borders, shadows with CSS values, buttons and component specs, motion table with CSS and GSAP values, icons, layout with breakpoints, a ready-to-paste CSS variables block, a ready-to-paste `tailwind.config` block plus an oklch `@theme` alternative, and a final **Rules for AI agents** section: use these values only and never invent new ones.

## GSAP motion

- **Home hero:** the badge drops in, then the headline words rise one by one (`yPercent`, 0.055s stagger), then the copy and the call to action, then the rule draws itself.
- **Step list:** rows fade up with a 0.045s stagger.
- **Progress bar:** the fill animates to the new percentage on every step change.
- **Output preview:** the visible lines of `design.md` appear in sequence, like a file being written.
- **Step navigation:** each page resets its scroll position, so a step always opens at its title.
- **Motion sample:** the real chosen duration and easing are played back, with a replay button.
- Button hover: `scale: 1.03`; download: the Check icon pops in with `back.out`.
- Everything runs in `useGSAP` with a `scope`, and is skipped or reverted for `prefers-reduced-motion`.

## Example output

`examples/example-design.md` is a real, English-only file produced by the generator with the default choices and an LTR direction. It is handy as a reference for what the **Download design.md** button produces.

## Project structure

```
app/
  layout.tsx            minimal root: fonts + global CSS only
  [locale]/layout.tsx   <html lang dir>, providers, chrome, per-locale metadata
  [locale]/page.tsx     home and JSON-LD
  globals.css           HeroUI theme (oklch), Tailwind @theme, utilities
  manifest.ts robots.ts sitemap.ts opengraph-image.tsx
middleware.ts           picks the interface locale and sets the cookie
components/
  home/                 hero, step list, live output preview
  flow/                 FlowShell, StepPage, StepProgress, StepNavigation,
                        StickySample, MdExcerptPanel, ResultsContent
  steps/samples/        one result sample per step
  sections/             one file per step's controls
  preview/              badge, button, card, fields, dialog, specimen
  ui/                   shared components (buttons, OptionList, toast)
context/
  DesignContext.tsx     state + reducer + localStorage + locale sync
  I18nContext.tsx       dictionary and preview samples
hooks/                  useDesignActions, useLocaleSwitch, usePreviewCopy
lib/
  presets.ts            every option and value
  generateDesignMd.ts   pure function: state → English Markdown
  contrast.ts           WCAG contrast math
  theme.ts              CSS variables derived from the state
  exportBlocks.ts       CSS variables, tailwind.config, oklch, JSON
  designState.ts        reducer and state validation
  i18n.ts               UiStrings contract and dictionary loading
  steps/registry.tsx    the ordered step flow (ids, paths, samples)
  steps/excerpt.ts      pulls one design.md section per step
  dictionaries/         ar.ts, en.ts
  fonts.ts              next/font loading
  locale.ts             locale helpers
  seo/                  metadata and locale resolution
types/design.ts         state, actions and CSS variable types
```

## Accessibility

- The UI ships RTL Arabic by default with a skip link and respects the chosen language direction.
- Native buttons, radios and fields keep full keyboard support; the RADIO card groups use real inputs.
- Every icon-only button has an `aria-label`, feedback uses `aria-live`, and the language switch uses `aria-pressed`.
- Contrast ratios are computed and shown inline while you edit colors.

## Deploy

```bash
npm run build
npm run start
```

Works on any platform that supports Next.js. Set `NEXT_PUBLIC_SITE_URL` so canonical URLs and Open Graph agree with your domain.

<div align="center">

<img src="assets/readme/hero.svg" alt="Design MD Builder — describe the design once, every screen follows it. The figure shows a design.md specimen beside a four-stage pipeline: nine decisions, live view, design.md, every screen." width="1200">

<br>

**A design system, written once, in one file.** Nine decisions produce a single English `design.md` that a person can read and an AI coding agent can parse.

<a href="#run-it">Run it</a> · <a href="#how-it-works">How it works</a> · <a href="#contributing">Contributing</a>

</div>

---

## The idea

Interfaces drift because the decisions inside them stay in somebody's head. *"Modern and clean"* is not checkable. `#2563EB` and `8px` are.

Design MD Builder turns those decisions into an artifact. You choose nine things — typeface, colour roles, shadows, radii, spacing, buttons, motion, icons, layout — and the result is one **`design.md`**: a plain-text file with a table for every decision, the exact CSS values, contrast results, and a closing section of rules for AI agents. It is written in English by design, because that is the version a coding agent consumes and the version a new teammate can search.

The point is not to generate a document. The point is that the document is *specific*: every colour is a hex value, every type size is in pixels, every shadow is a CSS string. An agent told to "make it look modern" invents; an agent handed this file has nothing left to invent.

<div align="center">
<img src="assets/readme/how-it-works.svg" alt="Four stages: enter decisions, inspect live, write one file, apply everywhere." width="1100">
</div>

## How it works

<img src="assets/readme/step-fonts.svg" alt="A typeface specimen: a large Aa, a heading line, a body line, and the weights 400, 500 and 700." width="220" align="right">

**Fonts.** Nineteen typefaces, grouped by the script they actually support — Arabic and Latin together, Chinese with Latin alongside, or Latin only. Each is loaded through `next/font`, not a CDN link, so a visitor never sees a flash of the wrong face. A type scale of 1.125, 1.25 or 1.333 multiplies a 16px base into six steps that are written into the file as pixels.

<br clear="right">

<img src="assets/readme/step-colors.svg" alt="Nine colour roles as filled chips, with a hex value and a passing contrast ratio." width="220" align="right">

**Colours.** Nine semantic roles — primary, secondary, accent, background, surface, text, success, warning, error — each with a light and a dark value. Pick a palette or set any role by hand; every edit recomputes the contrast ratio and tells you whether the pair still passes WCAG AA. The file records both the hex and the oklch equivalent.

<br clear="right">

<img src="assets/readme/step-shadows.svg" alt="Three cards with no shadow, a soft shadow, and a medium shadow." width="220" align="right">

**Shadows.** Five elevations, from none to a hard `6px 6px 0` offset, each written as a literal CSS string. Arbitrary depths are how two cards in the same product end up on different planes; this is a closed list for that reason.

<br clear="right">

<img src="assets/readme/step-radii.svg" alt="The same rectangle drawn at four corner radii, ending in a pill." width="220" align="right">

**Radii and borders.** Five radii and four border widths, applied consistently to controls, cards and pills. A pill radius larger than the element's height is capped in the file, so the value written there describes the shape actually on screen.

<br clear="right">

<img src="assets/readme/step-spacing.svg" alt="A spacing scale drawn as bars that step up from 4 to 64 pixels." width="220" align="right">

**Spacing.** Three densities, each a real scale from 4 to 64 pixels. The scale is a list of numbers, not a philosophy, which is what makes `gap: 16px` reproducible.

<br clear="right">

<img src="assets/readme/step-buttons.svg" alt="Button variants: solid, outline, ghost, soft, and a large size." width="220" align="right">

**Buttons.** Solid, outline, ghost and soft at three sizes, with the radius and shadow inherited from the choices above rather than set per component.

<br clear="right">

<img src="assets/readme/step-motion.svg" alt="An easing curve on a small chart with a playback marker." width="220" align="right">

**Motion.** Four presets, each a duration and a bezier curve written into the file. The preview plays the real curve back so you judge it, not a description of it.

<br clear="right">

<img src="assets/readme/step-icons.svg" alt="The same icon stroke drawn at three weights." width="220" align="right">

**Icons.** Lucide, at three stroke weights and three default sizes. One stroke weight across the product is the entire specification.

<br clear="right">

<img src="assets/readme/step-layout.svg" alt="A twelve-column grid inside a container, with the gutter marked." width="220" align="right">

**Layout.** Reading direction, container width, and a 4, 8 or 12 column grid. Direction matters more here than anywhere else in the file: it is what tells an agent whether the page is built right-to-left.

<br clear="right">

## Inside the file

The output is not a summary. `design.md` carries a project name and description, an at-a-glance table, the colour roles with hex and oklch values, derived hover and active states, light and dark sets, a contrast table, typography with sizes and tracking, the spacing scale, radii and borders, shadows as CSS, button and component specs, motion with CSS and GSAP values, icon settings, layout breakpoints, a paste-ready CSS variables block, a `tailwind.config` block, an oklch `@theme` alternative, and a final **Rules for AI agents** section: use these values, invent nothing, ask if something is missing.

`examples/example-design.md` is a real file produced by the generator with the default choices.

## Run it

```bash
npm install
npm run dev     # http://localhost:3000
```

```bash
npm run build   # production build, runs TypeScript and ESLint
npm run start
npm run lint
npx tsc --noEmit
```

Built on Next.js 15 (App Router), React 19, strict TypeScript, Tailwind CSS 4 configured through `@theme` in `globals.css`, HeroUI v3 for interactive elements, and GSAP for scroll-driven motion. State lives in React context with a reducer and is mirrored to `localStorage` under `design-md-builder:state:v1`.

The interface ships in Arabic and English as real routes (`/ar/...`, `/en/...`), each prerendered so `<html lang dir>` is correct before any JavaScript runs. The generated file is English only.

`next/font` fetches from Google Fonts at build time; for an offline build set `NEXT_FONT_GOOGLE_MOCKED_RESPONSES` to a mock CSS file. Set `NEXT_PUBLIC_SITE_URL` so canonical URLs and Open Graph agree with your domain.

## Design of the builder itself

The builder is dark only: a near-black `#090909` canvas, `#141414` surfaces, hairline `#262626` borders, and a single sky-blue accent at `#0099ff` that is reserved for meaning — links, focus, and the one element in a figure that carries the argument. White pill buttons, poster-scale display type with hard negative tracking, and one gradient spotlight as the only chroma on the page.

Every colour is an oklch custom property declared once in `app/globals.css`, and HeroUI reads the same tokens, so a theme change is a single-file edit. Figures in this README are hand-drawn SVG on the same tokens: no raster images, no emoji, and `currentColor`-free hard-coded fills so they render on a dark page in any Markdown viewer.

## Accessibility

RTL Arabic by default with a skip link. Real `button`, `input` and `select` elements, not divs pretending. Every icon-only control has an `aria-label`, feedback is announced with `aria-live`, progress exposes `aria-valuenow`, and focus states are visible rather than removed. Contrast is computed and shown while you pick colours, and all motion is skipped under `prefers-reduced-motion`. Interface type holds a floor of 11.5px — there is deliberately no micro-text.

---

## Contributing

<div align="center">
<img src="assets/readme/contributors.svg" alt="Everyone is invited to contribute: fork, branch, pull request, merge." width="1100">
</div>

**Everyone is invited.** No invitation is needed to open a pull request, and none is needed to review one. Contributions are the reason this is public: a translation, a palette, a bug in the generated file, or a sharper paragraph in this README are all welcome.

<img src="assets/readme/contributing.svg" alt="The contribution path: fork, branch, pull request, review, merge to main, shipped in the next release. A panel restates that everyone is invited and lists what a review checks." width="1100">

**Ask to be pointed somewhere.** Open an issue saying what you would like to work on, and a maintainer will reply with an invitation and a concrete starting point. If you would rather just start, the issues list is the place to look — anything labelled `good first issue` was written for a first-time contributor.

**The path.** Fork, branch, make one small change, open a pull request. It is reviewed for four things: the file stays the single source of truth, one idea per pull request, type keeps its 11.5px floor, and only the blue accent carries meaning. A pull request that clears those merges and ships in the next release.

**Before you open it**, confirm the repo is green:

```bash
npx tsc --noEmit
npm run lint
npm run build
```

Please keep the generated `design.md` English-only, keep both dictionaries (`lib/dictionaries/ar.ts`, `lib/dictionaries/en.ts`) in sync — they are typed by `UiStrings`, so a missing key is a type error — and do not add a runtime dependency for something the platform already does.

**Language.** Code, comments, commit messages, issues and this README are English. The product speaks Arabic and English; the repository does not need to.

---

<div align="center">
<sub>Built for people who hand design systems to machines and expect the machines to get it right.</sub>
</div>

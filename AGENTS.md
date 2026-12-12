# agent.md

## Stack
- Next.js with App Router
- TypeScript in strict mode
- Tailwind CSS 4
- HeroUI v3: @heroui/react and @heroui/styles
- GSAP: gsap and @gsap/react
- lucide-react for icons

## Rule 1: HeroUI first
- Read DESIGN.md before any UI work. Follow its theme, UI, and UX rules.
- Look for a ready component in @heroui/react before writing any UI element.
- Use the ready component. Do not build it from scratch with div or button.
- Read the docs before coding: https://heroui.com/docs/react
- Use v3 patterns only. Do not use v2 patterns.
- Do not use HeroUIProvider. v3 needs no provider.
- Do not use framer-motion.
- Use compound components: Card.Header and Card.Content.
- Use onPress instead of onClick on HeroUI components.
- Use semantic variants: primary, secondary, tertiary.
- Do not use raw colors inside components.
- Change colors through CSS variables in oklch format in globals.css.
- Do not write custom CSS for anything HeroUI provides.

## Tailwind CSS 4
- There is no tailwind.config.ts. Configure inside globals.css with @theme.
- The import order in globals.css is required:

```css
@import "tailwindcss";
@import "@heroui/styles";
```

- Use Tailwind utilities for layout, spacing, and alignment.
- Use logical properties: ms, me, ps, pe, start, end. Do not use ml, mr, pl, pr.

## Folder structure
```
src/
  app/                pages and layouts only
  components/
    ui/               small reusable components
    layout/           Header, Footer, Container
    sections/         page sections
    features/<name>/  components of one feature
    motion/           GSAP components: Reveal, Stagger
    seo/              JsonLd, Breadcrumbs
  hooks/              useReveal and others
  lib/                gsap.ts, seo/ and helper functions
  constants/          static data, options, site.ts
  types/              shared types
```

## No duplication
- Search components/ before creating any new component.
- Reuse the existing component. Extend it with props if something is missing.
- A JSX block repeats twice: extract it into a component.
- Similar items in a list: write one component. Use map over a data array.
- Put static data in constants/. Do not put it inside JSX.
- Put shared types in types/.
- Do not copy long className strings. Move them into a component.
- Create a ui/ component after the second use.
- One component per file. File names in PascalCase.
- Maximum 150 lines per component. Split it when it grows.
- Presentational components hold no logic. Move logic to a hook.

## TypeScript
- Strict mode is on.
- Do not use any.
- Define props with interface.
- Use the alias @/

## Server and Client
- Components are Server components by default.
- Add "use client" only when needed: state, events, or GSAP.
- Place "use client" in the smallest leaf component.

## GSAP
- Use useGSAP from @gsap/react. Do not use useEffect for animation.
- Pass scope with a ref in every useGSAP call.
- Register plugins once in lib/gsap.ts.
- Put each repeated animation in components/motion/ or in a hook.
- Do not write gsap.to directly inside page components when the animation repeats.
- Put the ref on a wrapper element. Do not animate HeroUI elements by editing className.
- Animate transform and opacity only.
- Duration between 0.3 and 0.8 seconds. Ease: power2.out.
- Respect prefers-reduced-motion with gsap.matchMedia.

## Icons
- Use lucide-react only.
- Set size with the size prop and thickness with strokeWidth.
- Add aria-label to every icon-only button.

## SEO
Scope: every page and every reusable component with search meaning.

### Metadata
- Every page.tsx and layout.tsx exports metadata or generateMetadata from the Next.js Metadata API.
- Build all metadata through one helper: lib/seo/buildMetadata.ts. Do not repeat metadata objects.
- Store site name, base URL, default image, and locale in constants/site.ts.
- Set metadataBase in the root layout.
- Set title, description, alternates.canonical, openGraph, twitter, and robots on every page.
- Title: unique per page, up to 60 characters.
- Description: unique per page, 120 to 160 characters.
- Do not add the meta keywords tag. Google ignores it.
- Multi-language pages: set alternates.languages for hreflang. Include a self reference.
- Set lang and dir on the html element.
- Set viewport and themeColor through the viewport export.
- Add opengraph-image.tsx for routes with a unique image. Size: 1200x630.
- Add favicon, SVG icon, apple icon, and app/manifest.ts.
- Add metadata.verification.google for Search Console.

### Crawl files
- app/sitemap.ts lists all indexable URLs with lastModified.
- app/robots.ts allows Googlebot and points to the sitemap.
- Do not block CSS, JS, or images in robots.
- Use robots: { index: false } for internal search, thank-you pages, admin pages, and filter duplicates.
- Do not block a noindex page in robots. Google must crawl it to read the tag.

### Structured data
- Use JSON-LD only.
- Render JSON-LD through one component: components/seo/JsonLd.tsx.
- Replace "<" with "\u003c" in the JSON string.
- Build each schema in lib/seo/schemas/ as a pure function: organization(), website(), breadcrumbList(), article(), product(), localBusiness().
- Each reusable component with search meaning ships its own schema:
  - Header and Footer: Organization and WebSite
  - Breadcrumbs: BreadcrumbList
  - ArticleLayout: Article
  - ProductDetails: Product with offers
- Markup must match the visible content. Do not add hidden data.
- Use types Google Search supports: Organization, WebSite, BreadcrumbList, Article, Product, Review snippet, LocalBusiness, Event, Recipe, VideoObject, SoftwareApplication, JobPosting, ProfilePage.
- Do not add types Google removed or restricted: FAQPage (limited to well-known government and health sites), HowTo, ClaimReview, Course Info, Estimated Salary, Learning Video, Special Announcement, Vehicle Listing, Practice Problem.
- Dataset markup serves Dataset Search only.
- Validate each page with the Rich Results Test.

### Content and HTML
- Render primary content on the server. It must exist in the initial HTML.
- Use semantic elements: header, nav, main, article, section, aside, footer.
- One h1 per page. Keep heading order h1, h2, h3 with no skips.
- Use next/image for every image. Write a meaningful alt. Decorative images use alt="".
- Use next/link with descriptive anchor text. Do not write "click here".
- Link every page from at least one other page. Add every page to the sitemap.
- Use clean URLs in lowercase with hyphens.
- Return real status codes: notFound() for 404. Use permanent redirects in next.config.
- Articles show author, publish date, and update date. Match them in Article markup.
- Write helpful, original content for people first.

### Performance (Core Web Vitals)
- Targets: LCP under 2.5 s, INP under 200 ms, CLS under 0.1.
- Set priority on the LCP image.
- Load fonts with next/font and display swap.
- Set width and height on all media.
- Load heavy libraries with dynamic import.
- GSAP: keep content visible in the server HTML. Do not hide it with display none or visibility hidden before animation.
- Animate transform and opacity only. Do not animate layout properties.

### Mobile and security
- Design mobile first. Show the same content on mobile and desktop.
- Serve the site over HTTPS only.

### AI features in Google Search
- AI Overviews and AI Mode follow the same SEO rules. No special markup is required.
- Keep pages indexable and eligible for snippets.
- Use max-snippet or data-nosnippet only to limit a snippet on purpose.

### Page SEO checklist
- Metadata built with buildMetadata
- Canonical URL
- One h1
- JSON-LD matching the content
- Sitemap entry
- Images with alt text

## Before delivery
- Run npm run lint and fix the errors.
- Run npm run build and fix the errors.
- Review the code: no duplicate component and no data inside JSX.
- Review SEO on every page with the Page SEO checklist.
## Language and translation (Design MD Builder)
- The builder ships two interface languages: Arabic (`ar`, default) and English (`en`).
- All UI copy lives in `lib/dictionaries/ar.ts` and `lib/dictionaries/en.ts`. Never hardcode a user-visible string in a component.
- Both dictionaries are typed by `UiStrings` in `lib/i18n.ts`. Add a key there first; a missing translation is a type error.
- Read strings in client components with `useI18n()` from `context/I18nContext.tsx`; build metadata and server layout copy with `getDictionary(locale)`.
- `interpolate(template, params)` from `lib/locale.ts` replaces `{name}` placeholders. Do not build sentences by concatenation.
- The language lives in the URL: every page is under `app/[locale]/…` (`/ar/…`, `/en/…`). Never add a page to `app/` root — it would have no locale.
- `<html lang dir>` belongs to `app/[locale]/layout.tsx`, not the root layout. Both locale trees are prerendered with `generateStaticParams`.
- `middleware.ts` redirects locale-free paths to the preferred locale: cookie `dmb-locale`, then `Accept-Language`, then `ar`.
- Build internal links with `href(locale, path)` or `stepHref(step, locale)` from `lib/steps/registry.tsx`. A bare `href="/step/..."` is a bug — it bypasses the locale.
- Switching language navigates to the sibling locale path via `hooks/useLocaleSwitch.ts` and writes the cookie. Keep the generated file English only.
- The live preview specimen follows `DesignState.direction` (RTL → Arabic samples, LTR → English samples) through `hooks/usePreviewCopy.ts`. Do not tie the specimen to the interface language.
- Use logical Tailwind utilities (`ms`, `me`, `ps`, `pe`, `start`, `end`) so both directions stay correct.

## Generated artifact
- `lib/generateDesignMd.ts` is a pure function and must always output English Markdown, regardless of the interface language.
- Preset `label`, `description` and spec text in `lib/presets.ts` are English and feed the generated file directly. UI-facing copy belongs in the dictionaries instead.

## Guided flow structure
- The builder is a multi-page flow, not one long scroll: `/`, `/step/<id>` for each of the nine steps, and `/results`.
- `lib/steps/registry.tsx` is the single source of truth for step order, paths and result samples. Derive navigation, progress, sitemap entries and page titles from it; never hardcode a step list a second time.
- Every step page renders in the same order through `components/flow/StepPage.tsx`: progress, step header with live preview, controls, result sample, `design.md` fragment, previous/next. Keep that order.
- A step's "result" must be real, not a mock: paint samples with the generated CSS variables (`SampleCanvas` defines them locally), and read the file fragment from `lib/generateDesignMd.ts` through `lib/steps/excerpt.ts`.
- Layout rule: **the choices scroll, the result does not.** The options are one column; `components/flow/StickySample.tsx` pins the single sample beside it and collapses to one toggle on phones. Do not add a second sample, and do not put a wrapper between the grid and the sticky element — it collapses the containing block and sticky silently stops working.
- Section panels use `SectionShell`, which renders only the icon and description; the step page owns the visible title. Don't reintroduce a second heading.
- Prefer `OptionList` for long choices (families, palettes): a row with a specimen and a check mark. Avoid decorative white cards — they hide labels in dark designs.
- `SampleCanvas` sets `varsStyle` itself, so samples work anywhere. Never rely on being inside the live preview stage.
- Navigation controls are anchors, not buttons: use `components/ui/AppLinkButton.tsx`. Never nest a `<button>` inside a `<Link>` — it is invalid HTML and breaks assistive tech.
- Step routes are statically generated with `generateStaticParams`; keep `dynamicParams = false` so an unknown step is a 404.

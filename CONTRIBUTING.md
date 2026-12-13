<div align="center">

<img src="assets/readme/contributors.svg" alt="Everyone is invited to contribute: fork, branch, pull request, merge." width="1100">

<br>

**Everyone is invited.** No invitation is needed to open a pull request, and none is needed to review one.

</div>

---

## Ask, and you will be pointed somewhere

Open an issue saying what you would like to work on. A maintainer will reply with an **invitation** and a concrete starting point — a file, a function, a failing case. You do not need to arrive with a plan.

If you would rather start on your own, the issues list is the place to look. Anything labelled `good first issue` was written for a first-time contributor and includes the exact files involved.

## The path

<div align="center">
<img src="assets/readme/contributing.svg" alt="The contribution path: fork, branch, pull request, review, merge to main, shipped in the next release. A panel restates that everyone is invited and lists what a review checks." width="1100">
</div>

Fork the repository, create a branch, make **one small change**, and open a pull request. You do not need permission, and you do not need to be added as a collaborator first. Draft pull requests are welcome — opening one early is the easiest way to ask a question with code attached.

Nothing here is reserved for maintainers. Triaging an issue, improving a sentence in the README, adding a palette, fixing a typo in a dictionary, or reporting that the generated file is wrong are all contributions.

## What a review checks

A pull request is merged on four points, stated up front so a first contribution is not a guess:

| Check | What it means |
| --- | --- |
| **One source of truth** | The generated `design.md` stays the only place decisions live. No values duplicated into components. |
| **One idea per pull request** | A fix and a feature in one branch is two reviews pretending to be one. Split it. |
| **Type keeps its 11.5px floor** | There is deliberately no micro-text in the interface. New UI cannot introduce it. |
| **Only the blue accent carries meaning** | `#0099ff` marks links, focus, and the one element in a figure that carries the argument. It is not decoration. |

## Before you open it

Confirm the repository is green. These are the same commands CI runs:

```bash
npx tsc --noEmit    # types
npm run lint        # ESLint
npm run build       # production build, runs both again
```

If `npm run build` needs to run without network access, `next/font` can be pointed at pre-fetched CSS with `NEXT_FONT_GOOGLE_MOCKED_RESPONSES`.

## Repository rules

- **The generated file is English only.** The product interface is bilingual Arabic and English; the artifact it produces is not. `design.md` is read by coding agents, so it stays in one language.
- **Keep both dictionaries in sync.** `lib/dictionaries/ar.ts` and `lib/dictionaries/en.ts` are typed by `UiStrings` in `lib/i18n.ts`. A missing key is a type error, which is the point — add both or neither.
- **Do not add a runtime dependency** for something the platform already does. State lives in React context with a reducer; `culori` was once added and later reverted on evidence, because it fixed nothing and cost 14 kB.
- **Colours go through tokens.** Every colour is an oklch custom property in `app/globals.css`. Hard-coding a hex in a component breaks the one-file theme.
- **Motion respects `prefers-reduced-motion`.** The final state must be the plain DOM — never a half-drawn animation.

## Language

Code, comments, commit messages, issues, pull requests and documentation are **English**. The product speaks Arabic and English; the repository does not need to.

## Where things live

| Path | What is in it |
| --- | --- |
| `lib/presets.ts` | Every option and value the builder offers |
| `lib/generateDesignMd.ts` | The pure state → Markdown function |
| `lib/designState.ts` | Reducer and import validation |
| `components/sections/` | One file per step's controls |
| `components/steps/samples/` | One live sample per step |
| `components/home/explainFigures.tsx` | The hand-drawn SVGs on the home page |
| `app/globals.css` | The whole theme, in oklch |

---

<div align="center">
<sub>If something in here is wrong or missing, that is also a contribution — open an issue.</sub>
</div>

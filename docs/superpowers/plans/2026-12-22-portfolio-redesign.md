# Portfolio Redesign (Astro) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the vanilla portfolio with an Astro static site that follows the approved light/glass-accent design. Content comes from one Markdown/YAML file per item, and the 4 AI projects get case-study pages.

**Architecture:**
- Astro static output, deployed by Netlify from `dist/`.
- All content lives in Astro content collections, validated by Zod schemas. A bad field fails the build.
- Pages are composed from small `.astro` components. Each project "artifact" (the live-looking output fragment) is its own component, fed by frontmatter data.
- Client JS is limited to three things:
  - the `?focus` inline head script;
  - the one ASR decoding sequence;
  - the mobile menu and project dialog.

**Tech Stack:**
- Node 26
- Astro 7.x (latest at time of writing: 7.5.2)
- TypeScript
- `@fontsource-variable/instrument-sans` and `@fontsource/jetbrains-mono` (self-hosted fonts)
- Vitest, for pure logic and schema tests
- `@playwright/test`, for rendered-page tests. Uses the installed Google Chrome via `channel: "chrome"`, so no browser download is needed.

**Spec:** `docs/superpowers/specs/2026-12-22-portfolio-redesign-design.md`. The visual reference is `docs/superpowers/specs/assets/2026-12-22-visual-direction-v3.html` plus its `.png`. Read both before any UI task.

## Global Constraints

- **Branch:** work on branch `redesign-astro`. Never commit to `main`, because Netlify deploys `main` and the live site must keep working. Never `git push`.
- **Site language:**
  - All site copy is in English: sentence case, active voice, plain words, no sales jargon.
  - Code, identifiers, comments, and commit messages are in English.
- **Design tokens** (verbatim from spec §6.1):

  | Token | Value |
  |---|---|
  | `--paper` | `#ffffff` |
  | `--mist` | `#f5f7fb` |
  | `--ink` | `#131a2e` |
  | `--slate` | `#586176` |
  | `--hair` | `#e5e9f2` |
  | `--blue` | `#2446c9` |
  | `--blue-soft` | `#e9efff` |
  | `--ok` | `#138a63` |
  | `--err` | `#d23f57` |

  Headline continuation colour is `#67708a`. Container is `1120px`, gutter `40px`.
- **Fonts:**
  - Instrument Sans for everything. Headings use `font-stretch` 92–94%. The hero h1 is `clamp(40px, 5.6vw, 68px)` with `letter-spacing: -0.038em`.
  - JetBrains Mono only for raw text and code (config diff, disguised comments).
- **Banned patterns** (spec §6.4):
  - `//` eyebrows and ALL-CAPS labels
  - stat tickers and counters
  - pill or badge labels
  - a single coloured or gradient word in a headline
  - 01/02/03 markers
  - "A · B · C" meta strings
  - `→` in button text
  - identical cards with the same grey shadow
  - typewriter effects
  - fade-up-on-scroll
- **Motion:** the only non-user-triggered motion is the hero ASR sequence. `prefers-reduced-motion: reduce` shows its final stage immediately.
- **Truthfulness:**
  - Numbers come only from the sources in spec §5.4. Where the CV and the portfolio PDF disagree, use the PDF.
  - Artifact samples must be real. If a real sample is not found, omit the `artifact` field so the panel renders text only. Never ship illustrative samples.
  - The only exception is Telkomsel's config review, which is generic by design.
  - Never invent a "My role" section.
- **Contact:**
  - The site never shows the phone number.
  - Email is `hanifaditya2304@gmail.com`, LinkedIn is `https://www.linkedin.com/in/hanifaditya/`, GitHub is `https://github.com/hnfadtya`.
- **Untrusted downloads:**
  - Clone source repos only into `/tmp/pf-sources/<slug>/`.
  - Read files there. Never run their code, notebooks, or install scripts.
- **New dependencies:** none beyond the stack list above without a one-sentence reason in the commit message.

## Review Focus

1. **Odd `?focus` values** (`SOFTWARE`, `software&x=1`, empty, `ai`, `foo`). Only a case-insensitive `software` switches the order. Everything else gives the AI-first default. Pinned in Task 4 (`resolveFocus` tests).
2. **Items with missing optional data** (no cover, no gallery, no artifact, no repo link) render cleanly: no empty `<img>`, no `href="#"`, no empty section headings. Pinned in Task 7 and Task 9 (e2e "no broken placeholders").
3. **A 360px-wide phone.** No horizontal scroll on `/` or on a case-study page, and the nav collapses to a working menu. Pinned in Task 4 and Task 9 (e2e overflow check).
4. **Reduced motion or no JS.** The hero shows the final ASR stage, and "Show all" lists are reachable because they use `<details>`. Pinned in Task 5 and Task 7.
5. **An unknown `/projects/<slug>`** returns the 404 page with a link home. Pinned in Task 9.

---

## File structure

```
astro.config.mjs  tsconfig.json  package.json  netlify.toml  vitest.config.ts  playwright.config.ts
src/
  content.config.ts                 # registers collections using schemas below
  content/
    schemas.ts                      # Zod schema factories (unit-tested)
    projects/<slug>.md
    experience.yaml  achievements.yaml  organizations.yaml  profile.yaml
  lib/
    focus.ts                        # resolveFocus()
    projects.ts                     # groupByTrack()
    asr.ts                          # markErrors()
    contour.ts                      # contourPaths()
  components/
    Nav.astro  Hero.astro  HeroContours.astro  Footer.astro
    ExperienceSection.astro  ProjectSection.astro  ProjectPanel.astro  ProjectList.astro
    ProjectDialog.astro  Facts.astro  AboutSection.astro  AchievementsSection.astro
    artifacts/ AsrDecoding.astro  PossessionTimeline.astro  ComplaintNormalizer.astro
               RagAnswer.astro  ConfigReview.astro  ScreenshotWindow.astro  Artifact.astro
  layouts/Base.astro
  pages/index.astro  pages/projects/[slug].astro  pages/404.astro
  styles/tokens.css  styles/global.css
  assets/projects/<slug>/...
public/cv/ai-ml.pdf  public/cv/software.pdf  public/favicon.svg
tests/unit/*.test.ts   tests/e2e/*.spec.ts
```

---

### Task 1: Scaffold Astro, tooling, tokens, and deploy config

**Files:**
- Create: `package.json`, `astro.config.mjs`, `tsconfig.json`, `netlify.toml`, `vitest.config.ts`, `playwright.config.ts`, `src/styles/tokens.css`, `src/styles/global.css`, `src/layouts/Base.astro` (minimal), `src/pages/index.astro` (placeholder), `tests/unit/smoke.test.ts`, `tests/e2e/smoke.spec.ts`
- Modify: `.gitignore` (add `node_modules/`, `dist/`, `.astro/`, `test-results/`, `playwright-report/`)

**Interfaces:**
- Produces:
  - npm scripts `dev`, `build` (`astro check && astro build`), `preview`, `test` (vitest run), and `test:e2e` (playwright test).
  - CSS custom properties from Global Constraints, defined in `tokens.css`.
  - `Base.astro` with props `{ title: string; description: string; ogImage?: string }`.

- [ ] **Step 1:** Create branch `git switch -c redesign-astro`.
- [ ] **Step 2:** Install pinned deps.
  - Runtime: `astro@^7.5.2`, `@astrojs/check`, `typescript`, `@fontsource-variable/instrument-sans`, `@fontsource/jetbrains-mono`.
  - Dev: `vitest`, `@playwright/test`.
  - Check the Astro 7 docs (docs.astro.build) for current content-collection and config APIs before writing config.
- [ ] **Step 3:** Configure the tooling.
  - Set `output: 'static'` and `site: 'https://hanifaditya.netlify.app'` in `astro.config.mjs`.
  - Configure Playwright with `webServer: { command: 'npm run build && npm run preview -- --port 4321', port: 4321 }`, `use.channel: 'chrome'`, and the projects `desktop` (1440×900) and `mobile` (360×780).
- [ ] **Step 4:** Write `netlify.toml`:
  ```toml
  [build]
    command = "npm run build"
    publish = "dist"
  [build.environment]
    NODE_VERSION = "22"
  ```
  Before writing this, verify that Netlify supports the chosen Node major. Pick the newest LTS it supports, and note the choice in the commit.
- [ ] **Step 5:** Write `tokens.css` with the exact token values, and `global.css` with:
  - the reset;
  - `body` font Instrument Sans;
  - a visible `:focus-visible` outline in `--blue`;
  - `@media (prefers-reduced-motion: reduce)` disabling transitions.

  Import both fonts via fontsource in `Base.astro`.
- [ ] **Step 6:** Write the smoke tests:
  - `tests/unit/smoke.test.ts` asserts `1 + 1 === 2`, which proves Vitest runs.
  - `tests/e2e/smoke.spec.ts` loads `/` and expects `page` to have title `Hanif Kalyana Aditya`.
- [ ] **Step 7:** Run `npm run build && npm test && npm run test:e2e`. Expected: all pass. The old root `index.html` must not be in `dist/`.
- [ ] **Step 8:** Commit with `chore: scaffold astro site with tokens and netlify config`.

---

### Task 2: Content schemas and non-project data

**Files:**
- Create: `src/content/schemas.ts`, `src/content.config.ts`, `src/content/profile.yaml`, `src/content/experience.yaml`, `src/content/achievements.yaml`, `src/content/organizations.yaml`, `tests/unit/schemas.test.ts`

**Interfaces:**
- Produces, in `schemas.ts`. `img` is the `image()` helper Astro passes to schema functions; tests pass `() => z.string()`.

  ```ts
  export const trackSchema: z.ZodEnum<['ai','software']>
  export const factSchema   // { value: string; label: string; emphasis?: boolean }
  export const artifactSchema // discriminated union on `kind`:
    // 'asr-decoding':         { reference: string; stages: { label: string; hypothesis: string; wer: string; note: string }[] (length 3) }
    // 'possession-timeline':  { rows: { label: string; segments: { team: 'home'|'away'|'dead'; frames: number (>0) }[] }[] }
    // 'complaint-normalizer': { raw: string; normalized: string; scores: { pillar: string; score: number (0–1); threshold: number (0–1) }[] }
    // 'rag-answer':           { question: string; answer: string; sources: string[] }   // answer uses [1],[2] markers that index sources
  export const projectSchema = (img) => z.object({
    title, summary, track, secondaryTrack?: track, featured: boolean, order?: number,
    year: number, context?: string, role?: string, facts?: fact[], stack: string[],
    links?: { repo?: url, demo?: url }, cover?: img(), gallery?: img()[], architecture?: img(),
    report?: string starting with '/reports/', artifact?: artifactSchema, caseStudy: boolean
  }).refine(p => p.secondaryTrack !== p.track)
  export const experienceSchema   // { role, org, unit?, start: 'YYYY-MM', end: 'YYYY-MM' | 'present', summary, configReview?: { changes: { key, before, after }[] } }
  export const achievementSchema  // { title, organizer, date: 'YYYY-MM', project?: string (slug) }
  export const organizationSchema // { org, role, start, end }
  export const profileSchema      // { name, headline: [string, string], context, email, linkedin, github, cv: { ai: '/cv/ai-ml.pdf', software: '/cv/software.pdf' } }
  ```
- Produces collections `projects`, `experience`, `achievements`, `organizations`, and `profile` in `content.config.ts`.
  - `projects` uses a glob loader over `src/content/projects/*.md`.
  - The others use file loaders over the YAML files.

- [ ] **Step 1: Write failing tests** in `tests/unit/schemas.test.ts`. Cases:
  - `projectSchema` accepts a minimal valid project (`title, summary, track:'ai', featured:false, year:2026, stack:[], caseStudy:false`).
  - It rejects `track:'ia'`.
  - It rejects `secondaryTrack` equal to `track`.
  - It rejects `report:'reports/x.pdf'` (missing leading `/reports/`).
  - `artifactSchema` rejects an `asr-decoding` with 2 stages.
  - It rejects a `complaint-normalizer` score of `1.2`.
  - It accepts a `rag-answer` with `sources:['Title Regulations, chunk 12']`.
  - `profileSchema` rejects an object containing a `phone` key. Use `.strict()`.
- [ ] **Step 2:** Run `npx vitest run tests/unit/schemas.test.ts`. Expected: FAIL, module not found.
- [ ] **Step 3:** Implement `schemas.ts` and `content.config.ts`.
- [ ] **Step 4:** Fill the YAML files from spec §5.3, using the CVs at the paths in spec §5.4.
  - **`profile.yaml`:**
    - name `Hanif Kalyana Aditya`;
    - headline `["I build machine learning systems.", "And the software that puts them to work."]`;
    - context `Informatics Engineering at ITB. Most recently AI Engineer Intern at Telkomsel.`;
    - links from Global Constraints.
  - **`experience.yaml`:**
    - 2 entries.
    - Telkomsel `configReview.changes`: `banner.title` `"Old campaign"`→`"New campaign"`, and `banner.end_date` `2026-06-30`→`2026-07-31` (generic, per spec).
  - **`achievements.yaml`:**
    - 3 entries.
    - `project: ball-possession` and `project: complaint-classifier` on the first two.
  - **`organizations.yaml`:** 5 entries from the CV.
- [ ] **Step 5:** Run `npx vitest run tests/unit/schemas.test.ts && npm run build`. Expected: PASS and build OK.
- [ ] **Step 6:** Commit with `feat: add content schemas and profile, experience, achievement data`.

---

### Task 3: Migrate and add project content (all projects, assets, real samples)

**Files:**
- Create: `src/content/projects/<slug>.md` for every project in spec §5.3, and `src/assets/projects/<slug>/*`.
- Do not delete old files yet (Task 10 does that).

**Interfaces:**
- Consumes: `projectSchema` from Task 2.
- Produces: these slugs, used by later tasks and tests.
  - **AI:** `javanese-asr`, `ball-possession`, `complaint-classifier`, `chess-rag`, `image-captioning`, `sea-mammals-cnn`, `svm-dtl-logreg`, `image-music-retrieval` (`secondaryTrack: software`).
  - **Software:** `trast`, `nimonspedia`, `us-stock-dashboard`, `nimons360`, `plant-shipping`, `cv-analyzer`, `owca-logistics`, `anmategra`, `little-alchemy-finder`, `purry-leveling`.

- [ ] **Step 1:** Extract repo URLs from the PDF hyperlinks with `grep -a -o 'https\?://github.com/[^)> ]*' "<pdf>" | sort -u` on the three source PDFs. For old projects, take URLs from `script.js` with the leading `#` removed.
- [ ] **Step 2:** Clone each project repo with `gh repo clone <repo> /tmp/pf-sources/<slug> -- --depth 1`. This covers the AI repos and trast, nimons360, and plant-shipping. Read only.
- [ ] **Step 3:** Copy images.
  - Copy `images/<Old>/` into `src/assets/projects/<slug>/` for the old projects, fixing filename typos.
  - Copy screenshots for trast, nimons360, and plant-shipping from their repos. If none exist, leave `cover` and `gallery` out.
- [ ] **Step 4:** Write the frontmatter for all projects.
  - **Featured AI projects** (`featured: true`, in this `order`):
    1. `javanese-asr` (facts: `54.6% → 32.6%` "test WER", `12.8%` "test CER")
    2. `ball-possession` (facts: `42nd of 700` "final ranking" emphasis, `0.758` "spellF1, validation", `81.4%` "ball coverage")
    3. `complaint-classifier` (facts: `Top 10` "final ranking" emphasis, `0.932` "macro-F1, leaderboard")
    4. `chess-rag` (facts: `Local` "no data leaves the machine", `Cited` "every answer, by chunk")
  - **Featured software projects:**
    1. `trast`
    2. `nimonspedia`
    3. `us-stock-dashboard`
    4. `nimons360`
  - **Case studies:** `caseStudy: true` only for the 4 featured AI projects.
  - **SVM project title:** the `svm-dtl-logreg` title is "Enhancing SVM, ID3 decision tree, and logistic regression".
- [ ] **Step 5:** Fill `artifact` from real repo data only, using the shapes in Task 2. For each project, look in README, notebook outputs, eval logs, or sample files.
  - **`javanese-asr`:** one test utterance with its reference, plus the greedy zero-shot, greedy fine-tuned, and fine-tuned + LM hypotheses. Stage `wer` values are fixed: `54.6%`, `38.5%`, `32.6%`. Stage labels are `Zero-shot, greedy`, `Fine-tuned, greedy`, `Fine-tuned + trigram LM`.
  - **`ball-possession`:** two rows (`Raw tracking`, `PossessionNet + Viterbi`) over the same frame window, with frames summed per run.
  - **`complaint-classifier`:** one real disguised comment, its normalised form, and 3 pillar scores with that pillar's threshold.
  - **`chess-rag`:** one real question, its answer, and its cited chunks.
  - **Missing samples:** if a sample is not found, omit `artifact` and add the project and the missing item to `docs/superpowers/plans/2026-12-22-missing-samples.md`.
- [ ] **Step 6:** Write the case-study bodies for the 4 AI projects from the portfolio PDF (spec §5.4).
  - Use the headings `## Problem`, `## Approach`, `## Results`, and `## What I learned`.
  - Add `## My role` **only** for `javanese-asr`. The PDF states this role: fine-tuning and experiments, learning-rate search, regularisation, checkpoint comparison, and fixing annotation errors, in a team of 5.
  - Remove all TechDoc AI / AI Living Lab framing.
  - **Results:** `javanese-asr` uses the 4-row WER/CER table from PDF §2. `chess-rag` Results holds the example Q&A, not a metrics table.
  - **Telkomsel:** keep it out of projects. It is experience only.
- [ ] **Step 7:** Run `npm run build`. Expected: PASS with 18 project entries. Also run `grep -rn "TechDoc\|Living Lab\|0.95" src/content/`. Expected: no matches.
- [ ] **Step 8:** Commit with `feat: migrate and add project content with real artifact samples`.

---

### Task 4: Layout shell (Base, Nav, Footer) and `?focus`

**Files:**
- Create: `src/lib/focus.ts`, `src/components/Nav.astro`, `src/components/Footer.astro`, `tests/unit/focus.test.ts`, `tests/e2e/shell.spec.ts`
- Modify: `src/layouts/Base.astro`
- Copy: CVs to `public/cv/ai-ml.pdf` and `public/cv/software.pdf`, from the spec §5.4 paths, as-is.

**Interfaces:**
- Produces:
  - `resolveFocus(search: string): 'ai' | 'software'`, in `src/lib/focus.ts`.
  - An inline `<head>` script that sets `document.documentElement.dataset.focus` to that value before first paint. The script inlines the same rule, and the unit test pins the rule.
  - `[data-cv-link]` anchors whose `href` the script swaps to `profile.cv.software` when focus is software.
  - CSS hook: `html[data-focus="software"]`, which later tasks use for order.
  - `Base.astro` props `{ title; description; ogImage?; ogType? }`. It renders OG/Twitter meta and the canonical URL.

- [ ] **Step 1: Write failing unit tests:**
  - `resolveFocus('?focus=software') === 'software'`
  - `resolveFocus('?focus=SOFTWARE') === 'software'`
  - `resolveFocus('?focus=software&x=1') === 'software'`
  - `resolveFocus('') === 'ai'`
  - `resolveFocus('?focus=') === 'ai'`
  - `resolveFocus('?focus=foo') === 'ai'`
  - `resolveFocus('?focus=ai') === 'ai'`
- [ ] **Step 2:** Run `npx vitest run tests/unit/focus.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement `resolveFocus` with `URLSearchParams`, then the Nav and Footer.
  - **Nav:** glass, `position: sticky; top: 12px`, aligned to the 1040px content column (1120 minus 2×40). The name is 19px/600. Links are Experience, AI/ML, Software, and About. The *Download CV* button carries `data-cv-link`. Below 720px, a button with `aria-expanded` toggles the menu.
  - **Footer:** email, LinkedIn, and GitHub. No phone.
- [ ] **Step 4: Write e2e tests** `tests/e2e/shell.spec.ts`:
  - `cv link defaults to ai`: `/` gives `[data-cv-link]` href `/cv/ai-ml.pdf`.
  - `cv link follows focus`: `/?focus=software` gives `/cv/software.pdf`.
  - `no phone number`: the page text does not match `/82329634931|823-2963/`.
  - `email is correct`: `a[href="mailto:hanifaditya2304@gmail.com"]` exists.
  - `nav stays visible on scroll`: after scrolling 2000px, the nav bounding box has `y` between 0 and 20.
  - `mobile menu works` (mobile project): clicking the menu button makes the Experience link visible.
  - `no horizontal overflow` (mobile project): `document.documentElement.scrollWidth <= 360`.
- [ ] **Step 5:** Run `npm test && npm run test:e2e -- tests/e2e/shell.spec.ts`. Expected: PASS.
- [ ] **Step 6:** Commit with `feat: add base layout, floating glass nav, footer, and focus handling`.

---

### Task 5: Hero with contour background and ASR decoding artifact

**Files:**
- Create: `src/lib/contour.ts`, `src/lib/asr.ts`, `src/components/Hero.astro`, `src/components/HeroContours.astro`, `src/components/artifacts/AsrDecoding.astro`, `tests/unit/contour.test.ts`, `tests/unit/asr.test.ts`, `tests/e2e/hero.spec.ts`
- Modify: `src/pages/index.astro`

**Interfaces:**
- Consumes: the `profile` collection and the `javanese-asr` entry's `artifact` (Task 3).
- Produces:
  - `markErrors(reference: string, hypothesis: string): { word: string; error: boolean }[]`. Position-wise compare after splitting on whitespace. Extra or missing words count as errors.
  - `contourPaths(opts: { width: number; height: number; cols: number; levels: number[] }): string[]`. Returns one SVG path `d` string per level.
  - `<AsrDecoding data={artifact} />`, reused by Task 8.

- [ ] **Step 1: Write failing tests:**
  - `markErrors('aku arep lunga', 'aku arek lunga')` → `[{word:'aku',error:false},{word:'arek',error:true},{word:'lunga',error:false}]`.
  - `markErrors('a b', 'a b c')` → the 3rd word has `error: true`.
  - `contourPaths({width:400,height:200,cols:40,levels:[-0.5,0,0.3]})` returns length 3, each string matches `/^M[\d.]+ [\d.]+L/`, and calling it twice gives identical output (deterministic).
- [ ] **Step 2:** Run `npx vitest run tests/unit/asr.test.ts tests/unit/contour.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement both helpers.
  - `contourPaths` uses the field from the mockup script, a sum of Gaussian wells plus a `0.15·x` tilt:
    ```
    wells = [[.72,.30,-1.0,.16],[.88,.62,-.6,.12],[.55,.70,.5,.14],[.95,.12,.4,.10],[.40,.25,.35,.18]]
    f(x,y) = Σ a·exp(-((x-cx)² + ((y-cy)·H/W)²)/r²) + 0.15·x
    ```
    It uses marching squares segments, with levels from −1.0 to 0.6 in steps of 0.07.
  - `HeroContours.astro` calls it **at build time** and emits an inline `<svg>` with stroke `rgba(36,70,201,0.14)`, 1px. Mask it as in the mockup. No runtime JS.
- [ ] **Step 4:** Build `Hero.astro`.
  - Render the 2-tone h1 from `profile.headline`, the context line, and the buttons "See AI/ML work" (to `#ai`) and "See software work" (to `#software`).
  - Add the aurora from the mockup CSS, plus `HeroContours`.
  - Render the ASR window below the hero **only if** `javanese-asr.data.artifact` exists.
- [ ] **Step 5:** Build `AsrDecoding.astro`. Markup and CSS follow the mockup `.window`/`.asr`.
  - Server-render the **final** stage.
  - A small script, run only when `matchMedia('(prefers-reduced-motion: reduce)')` is false, plays stages 0→1→2 at 2200ms intervals once.
  - Stage rows are `<button>`s that show their stage on click.
- [ ] **Step 6: Write e2e tests** `tests/e2e/hero.spec.ts`:
  - `h1 has two tones`: the h1 contains a span whose computed colour is `rgb(103, 112, 138)`.
  - `reduced motion shows final stage`: with `reducedMotion: 'reduce'`, the active stage row text contains `32.6%`.
  - `stage click`: clicking the row containing `54.6%` makes it `aria-pressed="true"`.
  - `contours are static svg`: `#hero svg path` count > 10.

  Skip the ASR tests with `test.skip` when the artifact is absent. Read `src/content/projects/javanese-asr.md` in the test to decide.
- [ ] **Step 7:** Run `npm test && npm run test:e2e -- tests/e2e/hero.spec.ts`. Expected: PASS. Take a desktop screenshot and compare it to the v3 png.
- [ ] **Step 8:** Commit with `feat: add hero with build-time contour svg and asr decoding artifact`.

---

### Task 6: Experience section and ConfigReview artifact

**Files:**
- Create: `src/components/ExperienceSection.astro`, `src/components/artifacts/ConfigReview.astro`, `tests/e2e/experience.spec.ts`
- Modify: `src/pages/index.astro` (Experience goes directly after the hero window, `id="experience"`)

**Interfaces:**
- Consumes: the `experience` collection.
- Produces: `<ConfigReview changes={...} />`.

- [ ] **Step 1: Write e2e tests:**
  - `experience before projects`: the `#experience` element's top < `#ai` top. `#ai` does not exist yet, so the test is expected to fail until Task 7, and stays marked `test.fixme` until then.
  - `telkomsel entry`: the text contains `AI Engineer Intern` and `Telkomsel`.
  - `config review shows before and after`: the text contains `"Old campaign"` and `"New campaign"`.
  - `no empty sections`: every `section h2` has a following sibling with non-empty text.
- [ ] **Step 2:** Run the tests. Expected: FAIL.
- [ ] **Step 3:** Implement the section.
  - Each entry is a row: text on the left, `ConfigReview` on the right when `configReview` is present.
  - The KM ITB entry has no artifact, so its text takes the full width.
  - Format dates as "June to August 2026" (no middle dots).
- [ ] **Step 4:** Run the tests. Expected: PASS, except the fixme.
- [ ] **Step 5:** Commit with `feat: add experience section with config review artifact`.

---

### Task 7: Project sections, panels, artifacts, ordering, and Show all

**Files:**
- Create: `src/lib/projects.ts`, `src/components/ProjectSection.astro`, `src/components/ProjectPanel.astro`, `src/components/Facts.astro`, `src/components/ProjectList.astro`, `src/components/ProjectDialog.astro`, `src/components/artifacts/{Artifact,PossessionTimeline,ComplaintNormalizer,RagAnswer,ScreenshotWindow}.astro`, `tests/unit/projects.test.ts`, `tests/e2e/projects.spec.ts`
- Modify: `src/pages/index.astro`

**Interfaces:**
- Consumes:
  - the `projects` collection;
  - `AsrDecoding` (Task 5);
  - the `html[data-focus]` hook (Task 4).
- Produces:
  - `groupByTrack(projects: P[], track: 'ai'|'software'): { featured: P[]; rest: P[] }`.
    - It selects where `track` equals the argument. `secondaryTrack` never duplicates a project.
    - `featured` is sorted by `order` ascending, with undefined last.
    - `rest` is sorted by `year` descending, then title.
  - `<Artifact artifact={...} />`, which dispatches on `kind`.
  - Section ids `#ai` and `#software`.

- [ ] **Step 1: Write failing unit tests:**
  - A project with `track:'ai', secondaryTrack:'software'` appears in `groupByTrack(x,'ai')` and not in `groupByTrack(x,'software')`.
  - `featured` order respects `order` (2 before 5, undefined last).
  - `rest` puts 2026 before 2024.
- [ ] **Step 2:** Run `npx vitest run tests/unit/projects.test.ts`. Expected: FAIL. Then implement `groupByTrack`.
- [ ] **Step 3:** Build the components. Visuals follow the mockup v3.
  - **`ProjectPanel`:** artifact area (`--mist`), then the context line, h3, summary, and `Facts`. The `emphasis` fact renders in `--blue`.
    - The first featured panel in the AI section uses the wide layout. The rest use the pair grid.
    - Panels with `caseStudy` link to `/projects/<slug>`. Others open `ProjectDialog`.
  - **`ProjectDialog`:** a native `<dialog>` with the gallery (`astro:assets` `<Image>`), stack, and links. Only links that exist are rendered.
  - **Software artifact:** a project without `artifact` but with `cover` gets `ScreenshotWindow`. With neither, there is no art area at all.
  - **`ProjectList` ("Show all (n)"):** a `<details>` with rows showing title, year, short stack, and links. Hide it when `rest` is empty.
  - **`secondaryTrack`:** shown as a small text note "Also software" or "Also AI/ML" in the context line. Not a pill.
  - **Ordering:** the AI and Software sections sit in one flex column. `html[data-focus="software"] #software { order: -1 }`.
- [ ] **Step 4: Write e2e tests** `tests/e2e/projects.spec.ts`:
  - `default order`: the `#ai` box is above `#software`.
  - `focus swaps order`: with `/?focus=software`, `#software` is above `#ai`.
  - `no flash`: on `/?focus=software`, read the `data-focus` attribute at `DOMContentLoaded` via `page.addInitScript`, and assert it equals `software`.
  - `featured counts`: `#ai` has 4 panels and `#software` has 4 panels.
  - `no duplicates`: "Image and music retrieval" (or its final title) appears exactly once on the page.
  - `show all works without js`: with `javaScriptEnabled: false`, clicking the `#software summary` reveals the "Little Alchemy" text.
  - `no broken placeholders`: there is no `img:not([src])`, no `img[src=""]`, and no `a[href="#"]`.
  - `banned patterns`: no `h1`/`h2`/`h3` text starts with `//`, and no `h2`/`h3` text equals its own `toUpperCase()`.
  - Unfixme Task 6's `experience before projects`.
- [ ] **Step 5:** Run `npm test && npm run test:e2e`. Expected: PASS.
- [ ] **Step 6:** Commit with `feat: add project sections, artifacts, focus ordering, and show-all lists`.

---

### Task 8: Achievements and About sections

**Files:**
- Create: `src/components/AchievementsSection.astro`, `src/components/AboutSection.astro`, `tests/e2e/about.spec.ts`
- Modify: `src/pages/index.astro` (order after project sections: Achievements, then About with `id="about"`)

**Interfaces:**
- Consumes: the `achievements`, `organizations`, and `profile` collections.

- [ ] **Step 1: Write e2e tests:**
  - The text contains `42nd of 700` and `AstraTech`.
  - The achievement with `project: ball-possession` links to `/projects/ball-possession`.
  - The text contains `Institut Teknologi Bandung` and `2027`.
  - There are 5 organization rows.
  - The nav "About" link scrolls to `#about`.
- [ ] **Step 2:** Run the tests. Expected: FAIL. Then implement:
  - **Achievements:** a plain list. Ranking first, in `--blue`, then the title and date.
  - **About:** education, organizations as a compact list, and skills grouped as in the AI CV.
  - No cards and no pills.
- [ ] **Step 3:** Run the tests. Expected: PASS.
- [ ] **Step 4:** Commit with `feat: add achievements and about sections`.

---

### Task 9: Case-study pages and 404

**Files:**
- Create: `src/pages/projects/[slug].astro`, `src/pages/404.astro`, `tests/e2e/case-study.spec.ts`

**Interfaces:**
- Consumes:
  - projects where `caseStudy: true`, via `getStaticPaths`;
  - `<Artifact>` and `<Facts>` (Task 7);
  - `Base` with `ogType: 'article'`.

- [ ] **Step 1: Write e2e tests:**
  - `/projects/javanese-asr` has h1 "Javanese speech recognition" (or its final title), text `32.6%`, a `table`, and a "Back" link to `/`.
  - `/projects/ball-possession` has no "My role" heading.
  - `/projects/chess-rag` has no `table` in Results.
  - The architecture section and the report button are absent when the fields are absent. Assert there is no `a[href^="/reports/"]` on `chess-rag`.
  - `og:title` meta content equals the project title.
  - `/projects/does-not-exist` shows the 404 text and a link to `/`.
  - On the mobile project, `/projects/javanese-asr` has `scrollWidth <= 360`.
  - There is no `a[href="#"]` and no empty `img`.
- [ ] **Step 2:** Run the tests. Expected: FAIL. Then implement the layout from spec §7:
  - Back link, title, context and year, Facts, Artifact, and the rendered Markdown body.
  - Insert an `architecture` image section after `## Approach` when present. Use a slot or render order. Do not edit the Markdown.
  - Render the repo and report buttons only when present.
  - Style Markdown tables: hairline rules and tabular numerals.
- [ ] **Step 3:** Run `npm run test:e2e`. Expected: PASS.
- [ ] **Step 4:** Commit with `feat: add case study pages and 404`.

---

### Task 10: Remove legacy files, document the repo, final verification

**Files:**
- Delete: `index.html`, `style.css`, `script.js`, `images/`. All images are already copied in Task 3. Verify with the check in Step 1 before deleting.
- Modify: `AGENTS.md` (fill the template), `README.md`

- [ ] **Step 1:** Confirm every file under `images/` has a copy under `src/assets/projects/`:
  ```bash
  for f in $(git ls-files images); do b=$(basename "$f"); ls src/assets/projects/*/"$b" >/dev/null 2>&1 || echo "MISSING $f"; done
  ```
  Expected: no output, or only intentionally renamed files listed with their new name in the commit message.
- [ ] **Step 2:** Delete the legacy files.
- [ ] **Step 3:** Fill `AGENTS.md`.
  - **Ringkasan:** a one-line purpose.
  - **Jenis:** web.
  - **Stack:** Astro 7, TypeScript, plain CSS tokens.
  - **Perintah:** `npm install`, `npm run dev`, `npx vitest run <file>`, `npm test && npm run test:e2e`, `npm run build`.
  - **Struktur:** the folders from this plan.
  - **Konvensi:**
    - content only in `src/content`;
    - tokens only in `tokens.css`;
    - artifacts must use real samples;
    - banned patterns from spec §6.4.
  - **Jangan disentuh:** `dist/`, `.astro/`, `public/cv/*` (owner-supplied).
- [ ] **Step 4:** Rewrite `README.md` (English, short). Cover:
  - what the site is;
  - how to run it;
  - **"Add a project"**: create `src/content/projects/<slug>.md` with frontmatter (link to the schema), put images in `src/assets/projects/<slug>/`, and optionally add `architecture`, `report` (`public/reports/<slug>.pdf`), and `artifact`, then run `npm run build`;
  - how `?focus=software` works.
- [ ] **Step 5:** Run `npm run build && npm test && npm run test:e2e`. Expected: all PASS.
  - Take screenshots at 1440px and 360px of `/`, `/?focus=software`, and `/projects/javanese-asr`.
  - Compare them with the v3 mockup, and list any visual differences in the final report.
  - Check WCAG AA contrast for text on glass surfaces (nav, hero window) with Chrome DevTools or a contrast checker, and report the ratios.
- [ ] **Step 6:** Commit with `chore: remove legacy site, document structure and content workflow`.

---

## Notes for the executor

- **Missing artifact samples** (from Task 3) are listed in `docs/superpowers/plans/2026-12-22-missing-samples.md`. Report that list to the owner at the end. Do not fill the gaps.
- **Merging and deploying:** the owner merges `redesign-astro` to `main` and Netlify deploys from there. Do not merge or push.

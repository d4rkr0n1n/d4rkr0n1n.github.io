# CLAUDE.md

Guidance for Claude Code when working in this repository.

## Project

Personal portfolio for Mridul Roy (`d4rkr0n1n.github.io`): a single-page, dark, terminal-themed site. The visual language, tokens, components and copy voice are documented in **[DESIGN.md](./DESIGN.md)**. Read it before any UI change.

## Stack

- Next.js 16 (App Router), React 19, TypeScript 7 (strict)
- Tailwind CSS 4 via `@tailwindcss/postcss`, using a legacy JS config loaded with `@config "../tailwind.config.ts"` in `app/globals.css`
- `react-markdown` + `remark-gfm` render GitHub READMEs on project pages
- `lucide-react` icons, `next/font/google` (DM Mono and Space Grotesk)
- Path alias: `@/*` → repo root
- ES modules: `package.json` has `"type": "module"`, so config files (`postcss.config.js`, `tailwind.config.ts`, `next.config.mjs`) must use `import`/`export`. After changing module format, delete `.next/` before restarting `next dev`.

## Commands

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm run lint       # Oxlint; warnings fail too
npm run typecheck  # tsc --noEmit
npm test           # Vitest, one run (npm run test:watch reruns on edit)
npm run test:coverage  # tests plus coverage: table in the terminal, HTML in coverage/index.html
npm run start      # serve the production build locally (Pages serves the static ./out instead)
```

Before you call a change done, run `npm run lint`, `npm run typecheck`, `npm run test:coverage` and `npm run build`. CI runs the same four.

- **Lint:** Oxlint, configured in `.oxlintrc.json`. ESLint isn't used because its TypeScript plugin doesn't support TypeScript 7. If a rule is wrong for deliberate code, disable it on that line with a reason (`// oxlint-disable-next-line rule -- why`).
- **Tests:** Vitest with jsdom and Testing Library, in `tests/`. They use a fake `fetch`, so they need no network. They need Node 22.22.2+, 24.15+ or 26+.
- **Coverage:** `@vitest/coverage-v8`, measured over `app/` and `components/`, including files no test loads. Statements, branches, functions and lines must each stay at 90% or more overall (`thresholds` in `vitest.config.ts`); below that `npm run test:coverage` fails, which blocks the pull request checks, the deploy and the release. Plain `npm test` does not check coverage. In CI, `checks.yml` puts the coverage table on the run's summary page (its Overall column pools the four measures; the limit applies to each measure, not to Overall) and attaches the HTML report as the `coverage-report` artifact (kept 14 days), even when coverage is under the limit; a problem in those two steps does not fail the checks. On pull requests from this repository, the separate `coverage-comment` job posts the same table as one comment and updates it on every push. `actions/upload-code-coverage` is not used because GitHub Code Quality is not available to personal repositories. Keep its version in step with `vitest`.

## Layout

```
app/
  layout.tsx        # metadata (metadataBase, Open Graph, Twitter/X), viewport, fonts, <html>/<body>
  page.tsx          # the whole page: data arrays at top (RESUME_URL, BLOG_URL, stack, experiences, projects, fdeProjects), then top banner, sticky header (desktop + mobile nav), hero with Terminal, sections #about, #work, toolbox (no id), #experience, #contact, footer, ContactModal
  globals.css       # Tailwind import, base styles, utility classes (.section-label, .tag, .shell-card, .grid-bg, .noise, .glow-text, .terminal-scroll), reduced-motion rule
  icon.svg          # favicon (Next.js file convention)
  og.png/route.tsx  # 1200×630 link-preview image built with next/og, statically exported as /og.png
  projects/spring-boot-hello-world/page.tsx  # FDE project page: server component (force-static) that fetches the repo README at build time and renders it with <Markdown>; own sticky header linking back to /#work
  projects/next-form/page.tsx                # same pattern for d4rkr0n1n/next-form (branch master); SOURCE button only, no live deployment
  projects/form-submit-telegram-update/page.tsx  # same pattern for d4rkr0n1n/form-submit-telegram-update (branch main); SOURCE button only; the live demo is left unlinked until its form has a rate limit
components/
  Terminal.tsx      # interactive terminal; commands live in the `commands` map (help, about, skills, experience, projects, contact, resume, sudo, clear)
  ContactModal.tsx  # "Initiate Contact" dialog (role="dialog", focus trap, Escape to close); channels in the `channels` array
  Markdown.tsx      # react-markdown + remark-gfm renderer in the site styling (same strategy as the blog repo); resolves relative links/images against the source repo; drop-in for any README-backed project page
  BrandIcons.tsx    # inline SVG `Github` / `Linkedin` icons (lucide-react v1 dropped brand logos; don't import them from lucide)
public/
  resume/Mridul_Roy_Resume.pdf  # downloadable resume; linked via `RESUME_URL` in page.tsx and the terminal `resume` command
tests/
  setup.ts                # cleanup after each test, scrollTo stub for jsdom
  Terminal.test.tsx       # terminal commands
  ContactModal.test.tsx   # closing, focus trap, scroll lock
  Markdown.test.tsx       # link and image resolution, headings, lists, tables, code blocks
  home.test.tsx           # cards and terminal match app/projects/, safe external links, phone menu, copy email
  layout.test.tsx         # language, fonts, link-preview image exists
  og-image.test.tsx       # link-preview image size and text (next/og is mocked)
  project-pages.test.tsx  # every project page: README render, failed fetch, link preview metadata
docs/
  screenshot-hero.png  # screenshot used in README.md
.claude/skills/
  sync-docs/        # skill that keeps README.md, AGENTS.md, CLAUDE.md and DESIGN.md in sync with the code
tailwind.config.ts  # colour tokens (void, surface, line, phosphor, faded, cream), fonts, glow shadow, keyframes (blink, rise, scan)
vitest.config.ts    # jsdom environment, `@` alias, test setup file, coverage settings
.oxlintrc.json      # Oxlint plugins; correctness rules are errors
next.config.mjs     # empty config; static export settings are injected in CI
.github/
  dependabot.yml    # daily npm + github-actions updates; vitest and @vitest/* are grouped
  workflows/
    nextjs.yml                      # deploy to GitHub Pages on push to main
    checks.yml                      # lint, typecheck, test, build on PRs to main; also called by the two below (Node 24)
    release.yml                     # tag + GitHub release on push to main
```

## Conventions

- `app/page.tsx` is a client component (`"use client"`) with dense, mostly single-line JSX. Match the existing style instead of reformatting the whole file, and keep diffs focused.
- To edit content, change the data arrays at the top of `page.tsx` (`stack`, `experiences`, `projects` for the representative cards, `fdeProjects` for the real-repo cards with their `links`) or the `commands` map in `Terminal.tsx`. Keep the terminal output consistent with the page content.
- **Colours:** `theme.colors` in `tailwind.config.ts` replaces Tailwind's default palette, so default colour utilities such as `text-gray-500` may not exist. Use the tokens or the arbitrary hex values listed in DESIGN.md.
- New sections follow the `NN / LABEL` numbering, the container `mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12` and `py-28` rhythm.
- **Content integrity:** never invent clients, metrics, case studies or repo links. Project cards describe representative experience (see README).
- Don't use show-specific assets or quotes. The theme is "inspired by", not an imitation.
- Keep accessibility intact: `aria-label`s, `aria-expanded` on toggles, `role="log"` on the terminal, and the reduced-motion rule in `globals.css`.
- Project pages under `app/projects/` are server components that fetch a GitHub README at build time. A failed fetch fails the build on purpose (no empty page ships). Don't add `"use client"` to them. The `fdeProjects` cards in `#work` and the terminal `projects` command link to them.
- External links use `target="_blank" rel="noopener noreferrer"`.
- Contact details (email, LinkedIn, Telegram: `d4rkr0n1n`, GitHub Discussions + new Q&A question links) appear in `page.tsx`, `Terminal.tsx` and `ContactModal.tsx`. Keep all three in sync.
- **Docs:** after changing features, styling, config or workflows, run the `sync-docs` skill so README.md, AGENTS.md, CLAUDE.md and DESIGN.md stay accurate. Never edit the `nextjs-agent-rules` block in AGENTS.md.

## Deployment notes

- Production deploys to **GitHub Pages** through `.github/workflows/nextjs.yml` (Node 24, checks, `npm ci`, `next build`, upload `./out`).
- `next.config.mjs` doesn't set `output: "export"`. The workflow relies on `actions/configure-pages` (`static_site_generator: next`) to inject static export settings and uploads `./out`. Don't add server-only features (API routes, server actions, dynamic SSR, `next/image` optimisation) because they will break the static export.
- Metadata image files such as `opengraph-image.tsx` export without a file extension, so GitHub Pages serves them with the wrong content type. Generated assets go in `force-static` route handlers named with their extension, like `app/og.png/route.tsx`.
- To test the export locally, temporarily set `output: "export"` in `next.config.mjs`, run `npm run build`, inspect `out/`, then revert the config and delete `out/`.
- `release.yml` tags and publishes a GitHub release on every push to `main`, after the checks pass. Its `build` and `promote-latest` jobs need only `contents: write`.
  - **Versions:** `vMAJOR.MINOR.PATCH`, each part 0–99 with no leading zeros. Every run bumps PATCH (`v0.0.6` → `v0.0.7`). A part that passes 99 resets to `0` and carries into the next; MAJOR never wraps, so the run fails after `v99.99.99`. With no tags, the first release is `v0.0.1`. Tags up to `v0.0.5.0` had four parts; the fourth is dropped when finding the latest version, so numbering carries on from there. Tags are compared numerically with `sort -V`.
  - **Manual runs** are allowed only from the `main` branch. The job compares the full ref (`refs/heads/main`), so a tag with the same name doesn't pass.
  - **Claiming a version:** the `build` job has no concurrency group, because GitHub would cancel queued runs. Each run pushes an annotated tag whose message names the run ID. If the push fails, the run asks GitHub (`git ls-remote`) what the tag points to: another run's tag means retry with the next version (up to 10 times); its own tag means the push actually landed; no tag means a permission, ruleset or network error, and the run fails at once. A re-run reuses the tag its run already pushed and skips the release if it exists, so a failed release step doesn't use up a version.
  - **Publishing:** `gh release create --verify-tag --generate-notes`. Releases are marked Latest when created, then `promote-latest` marks the highest-numbered release as Latest, so out-of-order runs can't leave Latest on an older version. Only `promote-latest` has a concurrency group; a cancelled queued promote is redundant, but it shows that workflow run as "cancelled" in Actions.
- `checks.yml` runs `npm ci`, lint, typecheck, tests and build on Node 24. Keep its job named `check`: the ruleset on `main` requires a check with that name. Any permission a job in it asks for must also be granted by the `checks` job in `nextjs.yml` and `release.yml`, or those runs will not start. It runs on pull requests to `main`, and `nextjs.yml` and `release.yml` each call it first, so a failure blocks the deploy and the release. A newer push to a pull request cancels its older check; runs on `main` never cancel each other.

## Git

- Default branch: `main`. Work on a branch and open a pull request to `main`. Merging runs the checks, deploys and creates a release.
- Generated files (`.next/`, `out/`, `coverage/`, `next-env.d.ts`, `*.tsbuildinfo`) and local settings (`.env*`, `.vscode/`, `.idea/`, `.claude/settings.local.json`) are gitignored. Don't force-add them.
- Commit only when asked.

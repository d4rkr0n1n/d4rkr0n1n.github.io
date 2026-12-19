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
npm run typecheck  # tsc --noEmit
npm run start      # serve the production build locally (Pages serves the static ./out instead)
```

`npm run lint` still maps to `next lint`, which Next.js 16 removed (it now fails with "Invalid project directory"). There is no ESLint config either, so don't rely on it.

There is no test suite. Before you call a change done, run `npm run typecheck` and `npm run build`.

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
docs/
  screenshot-hero.png  # screenshot used in README.md
.claude/skills/
  sync-docs/        # skill that keeps README.md, AGENTS.md, CLAUDE.md and DESIGN.md in sync with the code
tailwind.config.ts  # colour tokens (void, surface, line, phosphor, faded, cream), fonts, glow shadow, keyframes (blink, rise, scan)
next.config.mjs     # empty config; static export settings are injected in CI
.github/
  dependabot.yml    # weekly npm + github-actions updates
  workflows/
    nextjs.yml                      # deploy to GitHub Pages on push to main
    build-check-on-dev.yml          # typecheck + build on push to dev (Node 20, no deploy)
    release.yml                     # tag + GitHub release on push to dev (pre-release) / main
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

- Production deploys to **GitHub Pages** through `.github/workflows/nextjs.yml` (Node 20, `npm ci`, `next build`, upload `./out`).
- `next.config.mjs` doesn't set `output: "export"`. The workflow relies on `actions/configure-pages` (`static_site_generator: next`) to inject static export settings and uploads `./out`. Don't add server-only features (API routes, server actions, dynamic SSR, `next/image` optimisation) because they will break the static export.
- Metadata image files such as `opengraph-image.tsx` export without a file extension, so GitHub Pages serves them with the wrong content type. Generated assets go in `force-static` route handlers named with their extension, like `app/og.png/route.tsx`.
- To test the export locally, temporarily set `output: "export"` in `next.config.mjs`, run `npm run build`, inspect `out/`, then revert the config and delete `out/`.
- `release.yml` tags and publishes a GitHub release on every push to `dev` or `main`. It has two jobs, `build` and `promote-latest`, and both need only `contents: write`.
  - **Versions:** `vMAJOR.MINOR.BUILD.REVISION`, each part 0–99 with no leading zeros. `dev` bumps REVISION (`v0.0.3.7` → `v0.0.3.8`); `main` bumps BUILD and resets REVISION (`v0.0.3.8` → `v0.0.4.0`). A part that passes 99 resets to `0` and carries into the next; MAJOR never wraps, so the run fails after `v99.99.99.99`. With no tags, the first release is `v0.0.0.1` from `dev` or `v0.0.1.0` from `main`. Both branches share one tag sequence, and only tags with four 1–2 digit parts count, compared numerically with `sort -V`.
  - **Manual runs** are allowed only from the `dev` or `main` branch and follow that branch's rule. The job compares the full ref (`refs/heads/...`), so a tag with the same name doesn't pass.
  - **Claiming a version:** the `build` job has no concurrency group, because GitHub would cancel queued runs. Each run pushes an annotated tag whose message names the branch and run ID. If the push fails, the run asks GitHub (`git ls-remote`) what the tag points to: another run's tag means retry with the next version (up to 10 times); its own tag means the push actually landed; no tag means a permission, ruleset or network error, and the run fails at once. A re-run reuses the tag its run already pushed and skips the release if it exists, so a failed release step doesn't use up a version.
  - **Publishing:** `gh release create --verify-tag --generate-notes`. `dev` releases are pre-releases and never Latest. `main` releases are marked Latest when created, then `promote-latest` (main only) marks the highest-numbered `main` release as Latest, so out-of-order runs can't leave Latest on an older version. Only `promote-latest` has a concurrency group; a cancelled queued promote is redundant, but it shows that workflow run as "cancelled" in Actions.
- `build-check-on-dev.yml` runs `npm ci`, `npm run typecheck` and `npm run build` on Node 20 for every push to `dev`. It deploys nothing and has its own concurrency group, so it never queues behind or cancels a `main` deploy in the `pages` group.

## Git

- Default branch: `main`. Pushing to `main` deploys and creates a release.
- `dev` is the integration branch. Pushes to it run the build check and create a pre-release.
- Generated files (`.next/`, `out/`, `next-env.d.ts`, `*.tsbuildinfo`) and local settings (`.env*`, `.vscode/`, `.idea/`, `.claude/settings.local.json`) are gitignored. Don't force-add them.
- Commit only when asked.

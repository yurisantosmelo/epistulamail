# AGENTS.md

Guidance for AI coding agents (and humans) working in this repository. Read it before changing anything. When this file and the code disagree, the code wins: fix this file in the same change.

## What this project is

EpistulaMail is a desktop email client for Windows 10/11 (Tauri 2 + Rust + React). Mail lives on the user's computer in a fully encrypted SQLCipher database; the Rust process does all network, crypto and HTML cleaning, and the WebView only displays. Privacy and security are the product, not a feature.

| Path | What it is | Ships via |
|---|---|---|
| `src/` | React 19 + TypeScript interface (Vite), plus styles and SVG icon sprite in `src/styles/` | the installer |
| `src-tauri/` | Rust backend: OAuth, IMAP, SMTP, sync, SQLCipher, OpenPGP, S/MIME, rules, search, import | the installer (`release.yml`) |
| `site/` | Public landing page, epistulamail.com (static, no framework) | Vercel (`site.yml`) |
| `docs-site/` | User docs, docs.epistulamail.com (Astro Starlight, 5 languages) | Vercel (`docs.yml`) |
| `docs/` | Architecture and threat model (`arquitetura-e-ameacas.md`) | — |
| `userstory/` | Only future, unimplemented proposals; delivered behavior is defined by `src/` and `src-tauri/` | — |
| `CHANGELOG.md` | Keep a Changelog (new entries in English; older entries stay in Portuguese); the release notes come from it | — |

## Language

- **Portuguese (pt-BR)** is the working language for the product: UI strings, error messages, and code comments. Match it. Write new comments in Portuguese, like the surrounding code.
- **Commit messages and releases are always in English**, even when the project is in Portuguese: use Conventional Commits in English, and write all new `CHANGELOG.md` entries and GitHub Release notes in English.
- `README.md` is English, `README.pt-BR.md` is its Portuguese twin: change both together.
- The docs site is pt-BR by default plus `en`, `es`, `fr`, `it` (see Docs below).
- This file is in English on purpose.
- User-facing text is plain, friendly and concrete. No jargon where a common word works ("arquivos anexados", not "attachments payload"). The product name is **EpistulaMail** (older code and docs still say "Epistula"; leave internal identifiers like `epistula.db` alone).

## Golden rules

1. **Use existing tokens and component styles.** Keep visual changes consistent with `src/styles/tokens.css` and `src/styles/components.css`; always use semantic tokens (`var(--color-text-subtle)`), never raw hex values or `--palette-*` primitives outside `tokens.css`.
2. **Code first; documentation last.** Do not edit `README.md`, `docs/`, `docs-site/`, `CHANGELOG.md` or held proposals in `userstory/` until the user has tested the local implementation and given an explicit OK. Implement, ask them to test, and wait. If they ask for documentation earlier, confirm. `AGENTS.md` may be corrected when it contradicts the code.
3. **The code is the source of truth.** Delivered behavior is defined by `src/` and `src-tauri/`; do not create or maintain user stories for work that already exists. `userstory/` is only for future, unimplemented proposals.
4. **Never commit secrets.** `.env`, `client_secret_*.json`, signing keys and tokens are gitignored and gitleaks scans the full history in CI. Do not print them, paste them into files, or send them anywhere.
5. **No user content in logs.** No subject, sender, address, body or account email in `tracing` calls, errors or panics. There is a test that fails if markers leak into logs or into the database file in plain text.
6. **Nothing third-party at runtime.** No CDN, remote fonts, analytics, cookies or trackers in the app, the site or the docs. Fonts come from `@fontsource` packages; icons from `src/styles/icons.svg`.
7. **Security-sensitive changes cite the threat model.** Touching credentials, storage, crypto, network, HTML rendering or link handling means reading `docs/arquitetura-e-ameacas.md`, saying which threat (by number) is affected, testing it, and updating the doc if the analysis changed.
8. **Keep the three versions in lockstep.** `package.json`, `src-tauri/Cargo.toml` and `src-tauri/tauri.conf.json` must have the same version, and `CHANGELOG.md` must have a matching `## [X.Y.Z]` section, or the release fails.
9. **Commit or push only when asked.** Commits use Conventional Commits in English, scoped by area when useful: `feat(accounts): ...`, `fix(microsoft): ...`, `docs: ...`, `chore: ...`. Use the commit skill (`caveman-commit`) when available. Optional body with `-` bullets explaining what and why.

## Styles and visual guidelines (`src/styles/`)

The UI styling targets **WCAG 2.2 AA**, light and dark themes, and lives in `src/styles/`:

- `src/styles/tokens.css`: every color, type, space, radius, elevation, layout, motion, focus, opacity, icon-size and breakpoint value, per theme (light, dark, and high contrast via `prefers-contrast: more` / `data-contrast="more"`). **Always use semantic tokens** (`var(--color-text-subtle)`), never raw hex/px/font names or `--palette-*` primitives outside `tokens.css`.
- `src/styles/components.css`: all component classes (BEM-like: `.btn`, `.btn--primary`, `.thread__subject`, state classes `.is-*`). The block between `/* @docs-site:start */` and `/* @docs-site:end */` is copied inline by `docs-site/`; keep it self-contained and free of class names that collide with Starlight.
- `src/styles/icons.svg`: SVG icon sprite loaded by Vite (`vite.config.ts`, `virtual:ds-icons`) and copied by `docs-site/scripts/sync-ds.mjs` and `site/build.mjs`.
- The app loads `tokens.css` and `components.css` directly (`index.html`). The site and docs **copy** them at build time; never edit the copies (`site/dist/`, `docs-site/src/styles/ds-*.css`, `docs-site/public/ds/`, `docs-site/src/generated/`).
- Layout rules use logical properties (`margin-inline-start`, `inset-inline-end`, `text-align: start`) so RTL works.
- **Accessibility & UX requirements**:
  - **Contrast**: text 4.5:1; icons, field borders and focus ring 3:1, in both themes.
  - **Sizes**: text at least 12px (11px only for uppercase labels at weight 600+); hit targets at least 24×24px.
  - **Focus**: 2px ring in `--color-border-focused`, 2px offset, `:focus-visible` only.
  - **Not color alone**: state changes shape and weight too; security states keep distinct text, icon and shape.
  - **Motion**: honor `prefers-reduced-motion`.
  - **Screen readers & keyboard**: proper roles, `aria-label`s, live regions (`aria-live="polite"`), full keyboard reachability.
  - Decorative gradients and glows are for featured site/docs headers only, never behind long text and never in the email app.

## App frontend (`src/`)

- React 19, TypeScript strict, Vite, Vitest. Layout in `src/layout/`, DS-backed primitives in `src/ui/`, feature screens in `src/features/`, pure logic in `src/lib/`.
- Use the DS classes through `src/ui/` components; do not add ad-hoc CSS or inline styles that bypass tokens.
- Talk to the backend only through `src/lib/tauri.ts`. Backend errors arrive as `{ kind, message }` where `message` is already user-facing Portuguese: show it, do not rebuild it.
- The WebView never sees tokens, keys or the database. Do not add a command that would hand it secrets.
- Logic goes in `src/lib/` with tests (`*.test.ts`; story-level suites are named `usNN.test.ts`).
- Check: `pnpm test` and `pnpm build` (runs `tsc --noEmit`).

## Backend (`src-tauri/`)

- Rust (1.88+), Tauri 2. One module per concern in `src-tauri/src/`; `commands.rs` is the boundary with the frontend.
- **Errors**: return `AppError` (`error.rs`). Each variant's `#[error(...)]` text is friendly Portuguese for the user; technical detail goes only to the log (and never contains user content). Add a variant instead of reusing a misleading one.
- **Validate everything from the frontend**: ids through the existing helpers (`account_id`, `checked_account_id`, `message::valid_account_id`), size and count limits as constants, `require_active` before anything that needs the server. A folder or message id that does not belong to the requested account must fail with `InvalidId`.
- **Secrets in memory** use `Zeroizing`; never derive or print `Debug` for keys. Secrets live in the OS keyring, never in the database in plain text or in files.
- **Database**: SQLCipher, migrations versioned by `PRAGMA user_version`. To change the schema, add `src-tauri/migrations/00NN_<name>.sql` and append it to the list in `db.rs`. **Never edit an existing migration.** Keep `temp_store = MEMORY`, `secure_delete` and the encrypted WAL. Update "Esquema do banco" in the threat model.
- **Third-party content**: HTML is cleaned by allowlist in Rust (`sanitize.rs`) on every read; remote images stay blocked until the user allows them; links only `http`/`https`/`mailto`, opened in the system browser, with tracking params stripped. Do not loosen any of this without a threat-model entry and tests (the sanitizer has an attack corpus and proptest).
- **Network**: TLS with certificate validation always; no new outbound host without documenting it in "O que sai do computador" (docs) and the threat model. Never send read receipts.
- **Dependencies**: justify new crates; they must pass `cargo deny check` (`deny.toml`). Keep `Cargo.lock` committed and builds `--locked`.
- `unsafe` only when unavoidable (Windows APIs), with a `// SAFETY:` comment.
- OAuth client ids come from `.env` (dev) or repository secrets (release) via `option_env!` in `provider.rs`; never hardcode them.
- Dev builds (`pnpm tauri dev`) use a separate data folder and keyring entries; keep it that way so they never touch an installed EpistulaMail.
- Windows build prerequisite: `./scripts/setup-build-tools.ps1` (portable Perl for SQLCipher's OpenSSL, into `.tools/`).
- Check (from `src-tauri/`): `cargo clippy --all-targets --locked -- -D warnings` and `cargo test --locked`. Tests run against a real SQLCipher database. Add tests for every behavior change, especially security properties (leaks, injection, cross-account access).

## Landing page (`site/`)

- Static HTML/CSS/JS, no framework and no own dependencies. `build.mjs` builds `site/dist/` by copying `tokens.css`, `components.css`, `icons.svg` from `src/styles/` and the fonts from `@fontsource`. Run locally with `cd site; node build.mjs --serve` (http://localhost:4321).
- `site.css` holds only site-specific styles, always with DS tokens, every class prefixed `site-`. Everything else is DS classes.
- App "screenshots" are real DS markup (same classes as the app) inside `.site-shot`, not images. Update them when the app UI changes.
- No third-party requests, cookies or tracking. Security headers and the CSP live in `site/vercel.json`; if you add a resource type, update the CSP deliberately.
- The download button and version come from the latest published GitHub release at build time; publishing a release redeploys the site.
- Legal pages (`privacidade.html`, `termos.html`, `conta-google.html`) must stay consistent with what the app actually does; change them in the same PR as the behavior.
- Deploy: `site.yml` on push to `main` (production) or PR (preview), via the Vercel CLI and a token. Vercel is not connected to GitHub; do not "fix" that.

## Documentation site (`docs-site/`)

- Astro Starlight with the DS theme. Commands (from `docs-site/`, own `pnpm-lock.yaml`): `pnpm dev`, `pnpm build`. Both run `scripts/sync-ds.mjs` first, which regenerates the DS copies (gitignored; never edit them).
- **Structure** (`astro.config.mjs`): two sidebar groups. "Comece aqui" holds step pages at the root of `src/content/docs/`. "Documentação" holds sections in `src/content/docs/guia/<section>/`, each autogenerated and collapsed; inside a section the sidebar shows only its sub-pages (`src/components/Sidebar.astro`). New root pages must be added to the sidebar config by slug with labels in all five languages (`t(pt, en, es, fr, it)`); new sections use `section(dir, ...labels)`.
- **Five languages, always together.** Portuguese is the root locale; translations live in `en/`, `es/`, `fr/`, `it/` with the **same file paths and slugs** (slugs stay in Portuguese). Every new or changed page must be written in pt-BR and translated into all four other languages in the same change, with internal links pointing to the same locale (`/en/guia/...`). UI strings of custom components go in `src/content/i18n/<lang>.json` (schema in `content.config.ts`).
- **App screens** in docs use `<AppPreview name="..." />`. Previews are DS HTML in `src/previews.ts`, rendered in an isolated iframe because `components.css` collides with Starlight. Their texts stay in Portuguese (the app UI only exists in Portuguese); the captions are translated in `captions`. Keep them in sync with the real UI.
- MDX pages import from `@astrojs/starlight/components` (`Steps`, `Aside`, `CardGrid`, `LinkCard`) and local components via `~/components/...` (`AppPreview`, `Timeline`). Do not import app CSS into pages.
- Content rules: write for users, not developers (contributor pages live under `guia/contribuir/`); state what happens behind the scenes and where data stays; be honest about limits (Gmail only for now, unsigned installer, Google verification pending). Keep versions, file names and sizes in sync with `CHANGELOG.md` and the latest release.
- When a feature ships or changes behavior, update the affected docs pages (all languages), `guia/versoes/historico.mdx` and the Timeline on the home page.
- Deploy: `docs.yml` on changes to `docs-site/**` or `src/styles/{tokens.css,components.css,icons.svg}`.

## Sources of truth and future proposals

- Delivered behavior is defined by `src/` (TypeScript) and `src-tauri/` (Rust). Do not create or update user stories for work that is already implemented.
- `userstory/` holds only future, unimplemented proposals (for example POP3 and manual OAuth2); they are plans, not the source of truth. Do not create new delivered-work stories.
- Do not implement an open decision ("Em aberto") without asking the user.
- Existing `US`/`CA`/`D` references in code are historical; do not add new ones.

## Releases

1. Bump the version in `package.json`, `src-tauri/Cargo.toml` and `src-tauri/tauri.conf.json`.
2. Add `## [X.Y.Z] - YYYY-MM-DD` to `CHANGELOG.md` **in English** (sections: `Added`, `Changed`, `Fixed`, `Notices`), written for users. GitHub Release notes (`release.yml`) are always in English.
3. After the user's explicit OK, update the docs (version history, installer file name in examples) and both READMEs if needed; do not touch them before the local implementation is tested.
4. The user pushes the `vX.Y.Z` tag. `release.yml` builds the signed NSIS installer and opens a **draft** release; a human publishes it. Never create tags or publish releases without being asked.

## Before you finish

- [ ] Visual change? Uses semantic tokens and component classes from `src/styles/`.
- [ ] Frontend: `pnpm test` and `pnpm build` pass.
- [ ] Backend: `cargo clippy --all-targets --locked -- -D warnings` and `cargo test --locked` pass.
- [ ] Docs changed? Only after the user tested the local implementation and gave an explicit OK; then pt-BR plus `en`, `es`, `fr`, `it`, and `pnpm build` in `docs-site/` passes. Otherwise, leave them untouched.
- [ ] Site changed: `node build.mjs` in `site/` passes.
- [ ] Security-relevant: threat model updated and tests added.
- [ ] User-visible change: ask for the OK; after it, update `CHANGELOG.md`, docs and READMEs. Never before.
- [ ] No secrets, no user content in logs, no third-party requests.

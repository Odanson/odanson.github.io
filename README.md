# odanson.github.io — Samson Odan

Personal research website built with plain HTML + Tailwind. No build step, no framework, no package manager.

## Quick start

Open `index.html` directly in a browser, or serve locally:

```bash
python3 -m http.server 8000
```

Dark mode toggle persists via `localStorage`. Sidebar is sticky on desktop, off-canvas on mobile.

## File structure

```
index.html              # HTML shell — loads data + js/ modules; no inline logic
data/
  site-data.js          # All content: PUBS, EXPERIENCE, TALKS, AWARDS, EXTRACURRICULAR
  config.js             # Profile, social links, supervisor links, site/SEO metadata
  constants.js          # Shared labels, type→colour map, sort helpers, LS key
js/
  theme.js              # Dark mode apply/persist (auto-runs on load) + wireToggle()
  render.js             # Section renderers and card/badge helpers; reads window.APP
  filters.js            # Publication filtering, BibTeX import, localStorage
  main.js               # Bootstrap: sets window.APP, wires events, kicks off renders
.github/workflows/
  ci.yml                # HTML validation (htmlhint), link check (lychee), a11y (pa11y)
```

Static assets: `Samson_Odan_CV.pdf`, `portrait.jpg`, favicons, `og-image.png`.

## Editing content

**All content lives in `data/site-data.js`.** The HTML sections are empty shells populated by JS at load time. `data/config.js` holds profile metadata (name, email, social links, supervisors) used across modules — change it there and all views reflect it.

`data/site-data.js` validates required fields on load and logs `console.warn` for any missing ones (never crashes the page).

## Architecture

### Module globals

Scripts communicate through three window-scoped objects set at boot:

| Global | Set by | Consumed by |
|---|---|---|
| `window.SITE_DATA` | `data/site-data.js` | `main.js` |
| `window.SITE_CONFIG` | `data/config.js` | `main.js` |
| `window.SITE_CONSTANTS` | `data/constants.js` | `render.js`, `filters.js` |
| `window.APP` | `main.js` | `render.js`, `filters.js` |
| `window.Render` | `render.js` | `filters.js`, `main.js` |
| `window.Filters` | `filters.js` | `main.js` |
| `window.Theme` | `theme.js` | `main.js` |

Load order in `index.html`: `site-data.js` → `config.js` → `constants.js` → `theme.js` → `render.js` → `filters.js` → `main.js`.

### Design principles

- **Single source of truth** — all content is structured objects in `data/site-data.js`; the HTML is intentionally empty. Every rendered section derives from the same data, so there is no duplication between the CV, cards, and JSON-LD.
- **Progressive enhancement** — without JS the semantic HTML is still readable. JS layers in filtering, theme toggle, and animations.
- **Component-driven rendering** — render functions return HTML strings and are reused across sections. Style changes happen in one place.
- **Config-driven metadata** — `data/config.js` centralises profile name, email, social links, and OG text. `data/constants.js` centralises tag colours, labels, and the localStorage key so they never drift out of sync across modules.
- **Pure filters** — filter functions take an array and return a new array; they never mutate `window.APP` directly except through the designated setters in `filters.js`.

### CSS

Tailwind CSS is loaded from CDN. The config (dark mode class strategy, custom `ink` colour palette, Inter font stack) is inlined in a `<script>` block in `<head>` — there is no `tailwind.config.js` on disk.

Custom utility classes are defined in the `<style>` block in `<head>`:

| Class | Purpose |
|---|---|
| `card-surface` | Card with frosted-glass border, hover lift, dark-mode variant |
| `chip` | Pill/tag span |
| `section-title` | Responsive heading size (1.5rem → 1.875rem) |
| `linkish` | Underline with indigo colour on hover |
| `drop-active` | Drag-over state for the BibTeX drop zone |

Dark mode is `class`-based (`html.dark`), toggled by `theme.js` and persisted in `localStorage`.

### Key JS behaviours

- **Email obfuscation** — email links carry `data-user`/`data-domain`/`data-tld` attributes and are assembled into a `mailto:` href only on click, keeping the address out of the HTML source.
- **Print CV** — opens `Samson_Odan_CV.pdf` in a helper tab with a persistent print bar and triggers `window.print()` automatically.
- **OG image generator** — the "Generate social image" button uses `<canvas>` to draw and download `og-image.png` locally; text comes from `data/config.js` (`ogGen`).
- **Publication alignment** — `alignPubsWithSelected()` dynamically sets `margin-top` on `#pubList` so the first publication card aligns with the top of the "Selected Works" card in the sidebar.

## Conventions

### Naming

- Data objects: `SCREAMING_SNAKE_CASE` (`PUBS`, `SITE_DATA`)
- Functions: `camelCase` (`renderPublicationCard`, `filterPubsByTag`)
- CSS classes: `kebab-case` (`.pub-filter`, `.card-surface`)
- Data properties: `camelCase` (`startDate`, `isActive`)

### Code style

- Use `?.` and `??` throughout; never assume data fields are present.
- Validation failures → `console.warn`; never throw or crash the page.
- Mobile-first CSS: base styles target 360–430 px, expand upward. Touch targets ≥ 44 × 44 px.

## Data schemas

### Publication (`PUBS`)

| Field | Type | Required | Notes |
|---|---|---|---|
| `id` | string | ✓ | Unique slug; used as anchor `#id` |
| `title` | string | ✓ | |
| `year` | number | ✓ | |
| `authors` | string[] | | `"Last, First"` format; `(Supervisor)` stripped in display |
| `venue` | string | | Journal / conference / publisher name |
| `type` | string | | `"preprint"` \| `"journal"` \| `"conference"` \| `"project"` — inferred from venue if absent |
| `doi` | string | | Bare DOI (no `https://doi.org/` prefix) |
| `arxiv` | string | | arXiv ID only (e.g. `2409.16958`) |
| `pdf` | string | | Direct PDF URL |
| `code` | string | | Repository URL |
| `selected` | boolean | | Appears in "Selected Works" sidebar list |
| `bibtex` | string | | Raw BibTeX; exposed via "Copy" button |

### Experience (`EXPERIENCE`)

| Field | Type | Required | Notes |
|---|---|---|---|
| `org` | string | ✓ | |
| `role` | string | ✓ | |
| `years` | string | ✓ | e.g. `"09/2025–Present"` |
| `bullets` | string[] | | |
| `tags` | string[] | | |

### Talk (`TALKS`)

| Field | Type | Required | Notes |
|---|---|---|---|
| `title` | string | ✓ | |
| `year` | number | ✓ | |
| `venue` | string | | |
| `type` | string | | `"Poster"` \| `"Talk"` |
| `link` | string | | Materials URL |

### Award (`AWARDS`)

| Field | Type | Required | Notes |
|---|---|---|---|
| `name` | string | ✓ | |
| `year` | number | ✓ | |
| `issuer` | string | | |

### Extracurricular (`EXTRACURRICULAR`)

| Field | Type | Required | Notes |
|---|---|---|---|
| `name` | string | ✓ | |
| `place` | string | | |
| `years` | string | | |

## Publications pipeline

At page load, publications are merged from three sources (in order) and deduplicated:

1. `PUBS` in `data/site-data.js` (always present)
2. `pubs.json` at the repo root (fetched at runtime; optional)
3. `localStorage` under key `samson_pubs_v1` (populated via the admin BibTeX importer)

Deduplication key: DOI → arXiv ID → `id` field → `title|year`. The richer record wins.

**`?admin` flag** (localhost or `?admin` in URL) reveals the drag-and-drop BibTeX import UI. Use "Export pubs.json" to save a merged `pubs.json`, then commit it to the repo.

## Deploy

Push to `main`; GitHub Pages serves from the repo root.  
Hard-refresh to bust caches: `Cmd/Ctrl + Shift + R`.

# odanson.github.io — Samson Odan

Personal research website built with plain HTML + Tailwind.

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
```

Static assets: `Samson_Odan_CV.pdf`, `portrait.jpg`, favicons, `og-image.png`.

## Editing content

**All content lives in `data/site-data.js`.** The HTML sections are empty shells populated by JS at load time. `data/config.js` holds profile metadata (name, email, social links, supervisors) used across modules.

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

| Field | Type | Required |
|---|---|---|
| `org` | string | ✓ |
| `role` | string | ✓ |
| `years` | string | ✓ | e.g. `"09/2025–Present"` |
| `bullets` | string[] | |
| `tags` | string[] | |

### Talk (`TALKS`)

| Field | Type | Required |
|---|---|---|
| `title` | string | ✓ |
| `year` | number | ✓ |
| `venue` | string | |
| `type` | string | | `"Poster"` \| `"Talk"` |
| `link` | string | | Materials URL |

### Award (`AWARDS`)

| Field | Type | Required |
|---|---|---|
| `name` | string | ✓ |
| `year` | number | ✓ |
| `issuer` | string | |

### Extracurricular (`EXTRACURRICULAR`)

| Field | Type | Required |
|---|---|---|
| `name` | string | ✓ |
| `place` | string | |
| `years` | string | |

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

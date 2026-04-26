/**
 * filters.js — Publication filtering, BibTeX import, and localStorage persistence.
 *
 * Reads/writes window.APP.PUBS and window.APP.filterState.
 * Calls window.Render.renderPubs() whenever PUBS or filter state changes.
 *
 * Exposes: window.Filters = { dedupe, byKey, loadFromFile, loadLocal, saveLocal,
 *   parseBibTex, initFilters, initImporter }
 */
(function () {
  'use strict';

  const LS_KEY = window.SITE_CONSTANTS.LS_KEY;

  /* ------------------------------------------------------------------ */
  /* Deduplication                                                        */
  /* ------------------------------------------------------------------ */

  /** Canonical key for a publication (doi > arxiv > id > title|year). */
  function byKey(p) {
    const doi = (p.doi   || '').toLowerCase();
    const ax  = (p.arxiv || '').toLowerCase();
    if (doi)  return 'doi:'      + doi;
    if (ax)   return 'arxiv:'    + ax;
    if (p.id) return 'id:'       + p.id;
    return     'fallback:' + ((p.title || '').toLowerCase() + '|' + (p.year || ''));
  }

  /** Merge a list of publications, keeping the richer record on duplicates. */
  function dedupe(list) {
    const seen  = new Map();
    const score = o => ['doi', 'arxiv', 'pdf', 'code', 'venue', 'authors', 'bibtex']
      .reduce((s, f) => s + (o[f] ? 1 : 0), 0);
    for (const p of list) {
      const k = byKey(p);
      if (!seen.has(k)) { seen.set(k, p); }
      else {
        const a = seen.get(k);
        seen.set(k, score(p) > score(a) ? p : a);
      }
    }
    return [...seen.values()];
  }

  /* ------------------------------------------------------------------ */
  /* Persistence                                                          */
  /* ------------------------------------------------------------------ */

  async function loadFromFile() {
    try {
      const r = await fetch('pubs.json', { cache: 'no-store' });
      if (!r.ok) return [];
      return await r.json();
    } catch (e) {
      return [];
    }
  }

  function loadLocal() {
    try { return JSON.parse(localStorage.getItem(LS_KEY) || '[]'); } catch { return []; }
  }

  function saveLocal(pubs) {
    localStorage.setItem(LS_KEY, JSON.stringify(pubs));
  }

  /* ------------------------------------------------------------------ */
  /* BibTeX parser                                                        */
  /* ------------------------------------------------------------------ */

  function parseBibTex(text) {
    const entries = [];
    const raw = text
      .split(/\n@/)
      .map((s, i) => i === 0 ? s : '@' + s)
      .filter(s => /@\w+\s*\{/.test(s));

    for (const block of raw) {
      const headMatch = block.match(/@(\w+)\s*\{\s*([^,]+),/);
      if (!headMatch) continue;
      const [, typ, key] = headMatch;
      const body = block
        .slice(block.indexOf('{') + 1)
        .replace(/^[^{]*?,/, '')
        .replace(/\}\s*$/, '');

      const get = name => {
        const re = new RegExp(
          name + `\\s*=\\s*(\\{([^{}]*|\\{[^{}]*\\})*\\}|"[^"]*"|[^,\\n]+)`, 'i'
        );
        const m = body.match(re);
        if (!m) return null;
        let v = m[1].trim();
        if (v.startsWith('{') && v.endsWith('}')) v = v.slice(1, -1);
        if (v.startsWith('"') && v.endsWith('"')) v = v.slice(1, -1);
        return v.replace(/\s+/g, ' ').trim();
      };

      const title    = get('title');
      const author   = get('author');
      const year     = get('year');
      const journal  = get('journal') || get('booktitle') || get('publisher') || '';
      const doi      = (get('doi') || '').replace(/^https?:\/\/doi\.org\//, '');
      const eprint   = get('eprint') || '';
      const url      = get('url') || '';
      const keywords = (get('keywords') || '').toLowerCase();
      const arxivId  = eprint || (
        url.includes('arxiv.org')
          ? (url.split('/abs/')[1] || url.split('/pdf/')[1] || '').replace('.pdf', '')
          : ''
      );
      const authors = (author || '').split(/\s+and\s+/i).map(s => s.trim()).filter(Boolean);

      entries.push({
        id:    key,
        type:
          typ.toLowerCase() === 'article' && (journal.toLowerCase().includes('arxiv') || arxivId)
            ? 'preprint'
            : typ.toLowerCase().includes('inproceedings') ? 'conference' : 'journal',
        year:     year ? parseInt(year, 10) : undefined,
        title:    title || key,
        authors,
        venue:    journal || '—',
        arxiv:    arxivId || null,
        doi:      doi || null,
        pdf:      url && url.endsWith('.pdf') ? url : null,
        code:     null,
        selected: keywords.includes('selected'),
        bibtex:   block.trim(),
      });
    }
    return entries;
  }

  /* ------------------------------------------------------------------ */
  /* BibTeX import handler                                                */
  /* ------------------------------------------------------------------ */

  function handleBibText(text) {
    const drop     = document.getElementById('bibDrop');
    const heading  = drop?.querySelector('p.font-medium');
    const imported = parseBibTex(text);

    if (imported.length) {
      window.APP.PUBS = dedupe(window.APP.PUBS.concat(imported));
      saveLocal(window.APP.PUBS);
      window.Render.renderPubs();
      drop?.classList.remove('drop-active');
      if (heading) heading.textContent = `Loaded ${imported.length} item${imported.length > 1 ? 's' : ''} from .bib`;
    } else {
      if (heading) heading.textContent = 'No entries detected in .bib';
    }
  }

  /* ------------------------------------------------------------------ */
  /* Filter state                                                         */
  /* ------------------------------------------------------------------ */

  /** Activate a filter button and re-render publications. */
  function setActiveFilterButton(value) {
    window.APP.filterState.activeFilter = value;
    document.querySelectorAll('.pub-filter').forEach(x =>
      x.classList.remove('bg-gray-100', 'dark:bg-gray-800')
    );
    document.querySelector(`.pub-filter[data-filter="${value}"]`)
      ?.classList.add('bg-gray-100', 'dark:bg-gray-800');
    window.Render.renderPubs();
  }

  /** Wire filter buttons and the "Show Only" toggle. */
  function initFilters() {
    document.querySelectorAll('.pub-filter').forEach(b =>
      b.addEventListener('click', () => setActiveFilterButton(b.dataset.filter))
    );

    const toggleBtn = document.getElementById('toggleSelected');
    toggleBtn?.addEventListener('click', () => {
      window.APP.filterState.showOnlySelected = !window.APP.filterState.showOnlySelected;
      const active = window.APP.filterState.showOnlySelected;
      toggleBtn.textContent = active ? 'Show All' : 'Show Only';
      toggleBtn.setAttribute('aria-pressed', String(active));
      window.Render.renderPubs();
    });

    setActiveFilterButton('all');
  }

  /* ------------------------------------------------------------------ */
  /* Admin importer (localhost / ?admin only)                            */
  /* ------------------------------------------------------------------ */

  function initImporter() {
    const drop      = document.getElementById('bibDrop');
    const fileInput = document.getElementById('bibFile');
    const IMPORT_ENABLED =
      location.hostname === 'localhost' ||
      location.hostname === '127.0.0.1' ||
      location.hostname.endsWith('.local') ||
      location.search.includes('admin');

    // Show/hide the "Edit on GitHub" link
    const adminLink = document.getElementById('editGitHubLink');
    if (adminLink) {
      if (IMPORT_ENABLED) adminLink.style.display = '';
      else adminLink.remove();
    }

    // Show/hide the drop zone
    if (drop) {
      if (IMPORT_ENABLED) drop.classList.remove('hidden');
      else { drop.remove(); return; }
    }

    if (!IMPORT_ENABLED) return;

    // Drag-and-drop
    if (drop) {
      ['dragenter', 'dragover'].forEach(ev => drop.addEventListener(ev, e => {
        e.preventDefault(); e.stopPropagation(); drop.classList.add('drop-active');
      }));
      ['dragleave', 'drop'].forEach(ev => drop.addEventListener(ev, e => {
        e.preventDefault(); e.stopPropagation(); drop.classList.remove('drop-active');
      }));
      drop.addEventListener('drop', e => {
        const f = e.dataTransfer.files?.[0];
        if (!f) return;
        const reader = new FileReader();
        reader.onload = ev => handleBibText(ev.target.result);
        reader.readAsText(f);
      });
    }

    // File picker
    fileInput?.addEventListener('change', e => {
      const f = e.target.files?.[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = ev => handleBibText(ev.target.result);
      reader.readAsText(f);
    });

    // Export button
    document.getElementById('exportPubs')?.addEventListener('click', () => {
      const merged = dedupe(window.APP.PUBS);
      const blob   = new Blob([JSON.stringify(merged, null, 2)], { type: 'application/json' });
      const a      = document.createElement('a');
      a.href     = URL.createObjectURL(blob);
      a.download = 'pubs.json';
      document.body.appendChild(a);
      a.click();
      URL.revokeObjectURL(a.href);
      a.remove();
    });

    // Clear local — reset to defaults + file pubs
    document.getElementById('clearLocal')?.addEventListener('click', async () => {
      localStorage.removeItem(LS_KEY);
      const filePubs = await loadFromFile();
      window.APP.PUBS = dedupe([...window.APP.DEFAULT_PUBS, ...filePubs]);
      window.Render.renderPubs();
    });
  }

  window.Filters = {
    dedupe,
    byKey,
    loadFromFile,
    loadLocal,
    saveLocal,
    parseBibTex,
    initFilters,
    initImporter,
  };
})();

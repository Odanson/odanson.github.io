/**
 * render.js — Reusable card, chip, badge, timeline, and section renderers.
 *
 * Reads content from window.APP (initialised by main.js).
 * Reads filter state from window.APP.filterState.
 *
 * Exposes: window.Render = { renderPubs, renderExperience, renderTalks,
 *   renderAwards, renderCvPubs, renderCvExp, renderExtracurricular,
 *   alignPubsWithSelected, inferType }
 */
(function () {
  'use strict';

  /* ------------------------------------------------------------------ */
  /* Primitive helpers                                                    */
  /* ------------------------------------------------------------------ */

  /** Infer a pub type from venue/arxiv when p.type is absent. */
  function inferType(p) {
    const v = (p.venue || '').toLowerCase();
    if (p.arxiv || v.includes('arxiv') || v.includes('preprint')) return 'preprint';
    if (/conf|conference|proceedings|neurips|iclr|icml|ccn/.test(v)) return 'conference';
    return 'journal';
  }

  /**
   * Format an author list into "Last.F" style, bolding "Odan".
   * Strips parenthetical notes like "(Supervisor)".
   */
  function fmtAuthors(authors) {
    function toSurnameInitial(raw) {
      if (!raw) return '';
      let a = raw.replace(/\([^)]*\)/g, '').trim();
      if (a.includes(',')) {
        const [last, firstPart] = a.split(',').map(s => s.trim());
        const initial  = firstPart ? firstPart[0].toUpperCase() : '';
        const lastFmt  = /odan/i.test(last) ? `<strong>${last}</strong>` : last;
        return `${lastFmt}.${initial}`;
      }
      const parts   = a.split(/\s+/).filter(Boolean);
      const last    = parts.pop() || '';
      const first   = parts.shift() || '';
      const initial = first ? first[0].toUpperCase() : '';
      const lastFmt = /odan/i.test(last) ? `<strong>${last}</strong>` : last;
      return `${lastFmt}.${initial}`;
    }
    return (authors || []).map(toSurnameInitial).join(', ');
  }

  /** Render a single anchor badge (DOI, arXiv, PDF, Code). */
  function linkBadge(label, href) {
    if (!href) return '';
    return `<a href="${href}" target="_blank" rel="noopener"
    class="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs
           text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700">${label}</a>`;
  }

  /** Build the row of link badges for a publication. */
  function buildLinks(p) {
    const parts = [];
    if (p.doi) {
      const doi = String(p.doi).replace(/^https?:\/\/doi\.org\//, '');
      parts.push(linkBadge('DOI', `https://doi.org/${doi}`));
    }
    if (p.arxiv) parts.push(linkBadge('arXiv', `https://arxiv.org/abs/${p.arxiv}`));
    if (p.pdf)   parts.push(linkBadge('PDF', p.pdf));
    if (p.code)  parts.push(linkBadge('Code', p.code));
    return parts.join('');
  }

  /** Render a single pill/chip span. */
  function chip(txt) {
    return `<span class="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs
      text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700">${txt}</span>`;
  }

  /* ------------------------------------------------------------------ */
  /* Publication card                                                     */
  /* ------------------------------------------------------------------ */

  const TYPE_COLOR = {
    preprint:   'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-700',
    journal:    'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-700',
    conference: 'bg-sky-50 dark:bg-sky-900/20 border-sky-200 dark:border-sky-700',
    project:    'bg-violet-50 dark:bg-violet-900/20 border-violet-200 dark:border-violet-700',
  };

  function pubCard(p) {
    const t     = p.type || inferType(p);
    const color = TYPE_COLOR[t] || 'bg-white/70 dark:bg-gray-900/60';
    return `
    <article class="card-surface ${color} p-4 sm:p-5" data-type="${t}" data-selected="${p.selected}">
      <div class="flex items-start justify-between gap-4">
        <div>
          <h3 class="font-medium text-gray-900 dark:text-gray-100 leading-snug">${p.title}</h3>
          <p class="mt-1 text-sm text-gray-700 dark:text-gray-300">${fmtAuthors(p.authors || [])}</p>
          <p class="mt-1 text-sm text-gray-600 dark:text-gray-400">${p.venue || ''}${p.year ? ' · ' + p.year : ''}</p>
        </div>
        <button class="copy-bib px-2 py-1 text-xs rounded-md border border-gray-300 dark:border-gray-700
                       hover:bg-gray-50 dark:hover:bg-gray-800"
                data-bib='${encodeURIComponent(p.bibtex || "")}' title="Copy BibTeX">Copy</button>
      </div>
      <div class="mt-3 flex flex-wrap gap-2">
        ${chip(t[0].toUpperCase() + t.slice(1))}
        ${buildLinks(p)}
        ${p.selected ? chip('Selected') : ''}
      </div>
    </article>`;
  }

  /* ------------------------------------------------------------------ */
  /* JSON-LD structured data for publications                            */
  /* ------------------------------------------------------------------ */

  function updateJSONLD(items) {
    const ldId = 'pubs-jsonld';
    document.getElementById(ldId)?.remove();
    const ld = items.map(p => ({
      '@context':    'https://schema.org',
      '@type':       (p.type || inferType(p)) === 'preprint' ? 'PreprintDigitalDocument' : 'ScholarlyArticle',
      'name':        p.title,
      'author':      (p.authors || []).map(a => ({ '@type': 'Person', 'name': a })),
      'datePublished': p.year?.toString(),
      'isPartOf':    p.venue ? { '@type': 'Periodical', 'name': p.venue } : undefined,
      'identifier':  [].concat(
        p.doi   ? [{ '@type': 'PropertyValue', 'propertyID': 'DOI',   'value': p.doi   }] : [],
        p.arxiv ? [{ '@type': 'PropertyValue', 'propertyID': 'arXiv', 'value': p.arxiv }] : []
      ),
      'sameAs': [].concat(
        p.doi   ? [`https://doi.org/${p.doi.replace(/^https?:\/\/doi\.org\//, '')}`]   : [],
        p.arxiv ? [`https://arxiv.org/abs/${p.arxiv}`] : []
      ),
      'url': p.doi
        ? `https://doi.org/${p.doi.replace(/^https?:\/\/doi\.org\//, '')}`
        : (p.arxiv ? `https://arxiv.org/abs/${p.arxiv}` : undefined),
    }));
    const el = document.createElement('script');
    el.id = ldId;
    el.type = 'application/ld+json';
    el.textContent = JSON.stringify(ld, null, 2);
    document.head.appendChild(el);
  }

  /* ------------------------------------------------------------------ */
  /* Layout helper                                                        */
  /* ------------------------------------------------------------------ */

  /** Align the top of #pubList with the "Selected Works" card in the aside. */
  function alignPubsWithSelected() {
    const aside     = document.querySelector('#publications aside');
    const selectedBox = aside?.querySelector('.p-4');
    const pubListEl = document.getElementById('pubList');
    if (!aside || !selectedBox || !pubListEl) return;
    const aTop   = aside.getBoundingClientRect().top + window.scrollY;
    const sTop   = selectedBox.getBoundingClientRect().top + window.scrollY;
    const offset = Math.max(0, Math.round(sTop - aTop));
    pubListEl.style.marginTop = offset + 'px';
  }

  /* ------------------------------------------------------------------ */
  /* Section renderers                                                    */
  /* ------------------------------------------------------------------ */

  function renderPubs() {
    const { PUBS } = window.APP;
    const { activeFilter, showOnlySelected } = window.APP.filterState;
    const pubList    = document.getElementById('pubList');
    const selectedList = document.getElementById('selectedList');
    if (!pubList) return;

    const items = PUBS
      .filter(p => activeFilter === 'all' || (p.type || inferType(p)) === activeFilter)
      .filter(p => !showOnlySelected || p.selected)
      .sort((a, b) => (b.year || 0) - (a.year || 0));

    pubList.innerHTML = items.map(pubCard).join('');
    Array.from(pubList.children).forEach((el, i) => { el.id = items[i].id || ('pub-' + i); });

    const selected = PUBS
      .filter(p => p.selected)
      .sort((a, b) => (b.year || 0) - (a.year || 0));
    if (selectedList) {
      selectedList.innerHTML = selected.map(p =>
        `<li>
           <a href="#${p.id}" class="linkish">${p.title}</a>
           <div class="text-[11px] text-gray-500 dark:text-gray-400">${p.venue || ''} · ${p.year || ''}</div>
         </li>`
      ).join('');
    }

    pubList.querySelectorAll('.copy-bib').forEach(btn => {
      btn.addEventListener('click', () => {
        const bib = decodeURIComponent(btn.getAttribute('data-bib') || '');
        navigator.clipboard.writeText(bib).then(() => {
          btn.textContent = 'Copied';
          setTimeout(() => { btn.textContent = 'Copy'; }, 1200);
        });
      });
    });

    updateJSONLD(items);
    renderCvPubs();
    alignPubsWithSelected();
  }

  function renderExperience() {
    const ol = document.getElementById('expTimeline');
    if (!ol) return;
    ol.innerHTML = '';
    window.APP.EXPERIENCE.forEach(item => {
      const li = document.createElement('li');
      li.className = 'mb-8 ml-6';
      li.innerHTML = `
        <span class="absolute -left-3 flex h-6 w-6 items-center justify-center rounded-full
                     bg-indigo-600 ring-8 ring-white dark:ring-gray-950">
          <span class="h-2.5 w-2.5 rounded-full bg-white dark:bg-gray-900"></span>
        </span>
        <div class="card-surface p-4 sm:p-5">
          <div class="flex flex-wrap items-baseline justify-between gap-2">
            <h3 class="font-medium text-gray-900 dark:text-gray-100 leading-snug">
              ${item.org} — ${item.role}
            </h3>
            <span class="text-xs font-medium text-gray-500 dark:text-gray-400 rounded-full
                         border border-gray-200 dark:border-gray-700 px-2 py-0.5">${item.years}</span>
          </div>
          ${item.bullets?.length
            ? `<ul class="mt-3 list-disc pl-5 text-sm text-gray-700 dark:text-gray-300 space-y-1">
                 ${item.bullets.map(b => `<li>${b}</li>`).join('')}
               </ul>`
            : ''}
          ${item.tags?.length
            ? `<div class="mt-3 flex flex-wrap gap-2">${item.tags.map(chip).join('')}</div>`
            : ''}
        </div>`;
      ol.appendChild(li);
    });
  }

  function renderTalks() {
    const ul = document.getElementById('talkList');
    if (!ul) return;
    ul.innerHTML = '';
    [...window.APP.TALKS]
      .sort((a, b) => (b.year || 0) - (a.year || 0))
      .forEach(t => {
        const li = document.createElement('li');
        li.className = 'card-surface p-5';
        li.innerHTML = `
          <div class="flex flex-wrap items-baseline justify-between gap-2">
            <h4 class="font-medium leading-snug">${t.title}</h4>
            <span class="text-xs text-ink-500 dark:text-ink-300">${t.type || ''}</span>
          </div>
          <p class="mt-1 text-sm text-ink-600 dark:text-ink-300">
            <em>${t.venue || ''}</em> ${t.year ? `· ${t.year}` : ''}
          </p>
          ${t.link ? `<div class="mt-2 text-sm"><a class="underline" href="${t.link}">Materials</a></div>` : ''}`;
        ul.appendChild(li);
      });
  }

  function renderAwards() {
    const ul = document.getElementById('awardList');
    if (!ul) return;
    ul.innerHTML = '';
    [...window.APP.AWARDS]
      .sort((a, b) => (b.year || 0) - (a.year || 0))
      .forEach(a => {
        const li = document.createElement('li');
        li.className = 'card-surface p-5';
        li.innerHTML = `
          <h4 class="font-medium">${a.name}</h4>
          <p class="mt-1 text-sm text-ink-600 dark:text-ink-300">
            ${a.issuer || ''} ${a.year ? `· ${a.year}` : ''}
          </p>`;
        ul.appendChild(li);
      });
  }

  function renderCvPubs() {
    const ul = document.getElementById('cvPubs');
    if (!ul) return;
    ul.innerHTML = '';
    [...window.APP.PUBS]
      .sort((a, b) => (b.year || 0) - (a.year || 0))
      .forEach(p => {
        const li      = document.createElement('li');
        const authors = Array.isArray(p.authors) ? p.authors.join(', ') : (p.authors || '');
        li.textContent =
          `${p.title}${authors ? ' — ' + authors : ''}` +
          `${p.venue  ? ' — ' + p.venue  : ''}` +
          `${p.year   ? ' (' + p.year + ')' : ''}`;
        ul.appendChild(li);
      });
  }

  function renderCvExp() {
    const ul = document.getElementById('cvExp');
    if (!ul) return;
    ul.innerHTML = '';
    window.APP.EXPERIENCE.slice(0, 3).forEach(e => {
      const li = document.createElement('li');
      li.textContent = `${e.role} — ${e.org} — ${e.years}`;
      ul.appendChild(li);
    });
  }

  function renderExtracurricular() {
    const ul = document.getElementById('extraList');
    if (!ul) return;
    ul.innerHTML = '';
    window.APP.EXTRACURRICULAR.forEach(e => {
      const li = document.createElement('li');
      li.className = 'card-surface p-5';
      li.innerHTML = `
        <h4 class="font-medium">${e.name}</h4>
        <p class="mt-1 text-sm text-ink-600 dark:text-ink-300">
          ${e.place}${e.years ? ' · ' + e.years : ''}
        </p>`;
      ul.appendChild(li);
    });
  }

  window.Render = {
    renderPubs,
    renderExperience,
    renderTalks,
    renderAwards,
    renderCvPubs,
    renderCvExp,
    renderExtracurricular,
    alignPubsWithSelected,
    inferType,          // consumed by filters.js
  };
})();

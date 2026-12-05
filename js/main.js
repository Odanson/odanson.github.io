/**
 * main.js — Bootstrap: initialises app state, wires all event listeners,
 * and kicks off all section renders.
 *
 * Load order (required):
 *   data/site-data.js  → js/theme.js  → js/render.js  → js/filters.js  → js/main.js
 */
(function () {
  'use strict';

  /* ------------------------------------------------------------------ */
  /* 1. App state — single mutable object shared across modules          */
  /* ------------------------------------------------------------------ */

  const {
    PUBS: BASE_PUBS     = [],
    EXPERIENCE          = [],
    TALKS               = [],
    AWARDS              = [],
    EXTRACURRICULAR     = [],
  } = window.SITE_DATA || {};

  window.APP = {
    PUBS:             JSON.parse(JSON.stringify(BASE_PUBS)),
    DEFAULT_PUBS:     JSON.parse(JSON.stringify(BASE_PUBS)),
    EXPERIENCE,
    TALKS,
    AWARDS,
    EXTRACURRICULAR,
    filterState: {
      activeFilter:     'all',
      showOnlySelected: false,
    },
  };

  /* ------------------------------------------------------------------ */
  /* 2. Theme                                                             */
  /* ------------------------------------------------------------------ */

  // Theme.init() already ran on script load (in theme.js); just wire the button.
  Theme.wireToggle();

  /* ------------------------------------------------------------------ */
  /* 3. Utility interactions                                              */
  /* ------------------------------------------------------------------ */

  function setEmail(el) {
    const addr = `${el.dataset.user}@${el.dataset.domain}.${el.dataset.tld}`;
    el.textContent = addr;
    el.href = `mailto:${addr}`;
  }

  document.getElementById('emailReveal')?.addEventListener('click', e => {
    e.preventDefault(); setEmail(e.currentTarget);
  });
  const emailLink = document.getElementById('emailLink');
  emailLink?.addEventListener('click', e => { e.preventDefault(); setEmail(emailLink); });
  document.getElementById('cvEmail')?.addEventListener('click', e => {
    e.preventDefault();
    const { user, domain, tld } = window.SITE_CONFIG.profile.email;
    const addr = `${user}@${domain}.${tld}`;
    e.currentTarget.textContent = addr;
    e.currentTarget.href = `mailto:${addr}`;
  });

  document.getElementById('year').textContent = new Date().getFullYear();

  /* ------------------------------------------------------------------ */
  /* 4. Print CV                                                          */
  /* ------------------------------------------------------------------ */

  document.getElementById('printCV')?.addEventListener('click', e => {
    e.preventDefault();
    const pdfUrl = document.getElementById('downloadCV').href;
    const w = window.open('', '_blank');
    if (!w) { window.location.href = pdfUrl; return; }
    w.document.write(`<!doctype html>
<html><head><meta charset="utf-8"><title>Print CV</title>
<style>
  html,body{height:100%;margin:0}
  iframe{width:100%;height:100%;border:0}
  .bar{position:fixed;left:0;right:0;bottom:0;padding:8px 12px;background:#111;color:#fff;
    font:14px/1.2 system-ui,-apple-system,Segoe UI,Roboto;display:flex;gap:10px;align-items:center}
  .bar button{padding:6px 10px;border:0;border-radius:6px;cursor:pointer}
  @media print {.bar{display:none}}
</style></head>
<body>
  <iframe id="cvframe" src="${pdfUrl}" title="CV PDF"></iframe>
  <div class="bar">
    <button onclick="window.print()">Print now</button>
    <span>If the dialog didn't open, use \u2318P / Ctrl+P.</span>
  </div>
  <script>
    const f = document.getElementById('cvframe');
    let tried = false;
    function tryPrint(){ if(tried) return; tried=true; setTimeout(()=>{ window.focus(); window.print(); },700); }
    f.addEventListener('load', tryPrint);
    setTimeout(tryPrint, 2000);
  <\/script>
</body></html>`);
  });

  /* ------------------------------------------------------------------ */
  /* 5. Generate OG image                                                 */
  /* ------------------------------------------------------------------ */

  document.getElementById('genOG')?.addEventListener('click', () => {
    const { headline, subheadline, contact } = window.SITE_CONFIG.ogGen;
    const c   = document.createElement('canvas');
    c.width   = 1200; c.height = 630;
    const ctx = c.getContext('2d');
    const g   = ctx.createLinearGradient(0, 0, 1200, 630);
    g.addColorStop(0, '#0f1226'); g.addColorStop(1, '#393c4f');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1200, 630);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 64px Inter, Arial, sans-serif'; ctx.fillText(headline, 80, 220);
    ctx.font = '28px Inter, Arial, sans-serif';      ctx.fillText(subheadline, 80, 280);
    ctx.font = '24px Inter, Arial, sans-serif';      ctx.fillText(contact, 80, 330);
    const a = document.createElement('a');
    a.download = 'og-image.png'; a.href = c.toDataURL('image/png'); a.click();
    alert('Saved og-image.png. Add it to the repo root and wire your meta tags to it.');
  });

  /* ------------------------------------------------------------------ */
  /* 6. Mobile off-canvas nav                                             */
  /* ------------------------------------------------------------------ */

  const navBtn   = document.getElementById('navToggle');
  const sidebar  = document.getElementById('sidebar');
  const backdrop = document.getElementById('backdrop');

  function setNav(open) {
    if (open) {
      sidebar.classList.remove('-translate-x-full');
      backdrop.classList.remove('hidden');
      document.body.classList.add('overflow-hidden');
      navBtn?.setAttribute('aria-expanded', 'true');
    } else {
      sidebar.classList.add('-translate-x-full');
      backdrop.classList.add('hidden');
      document.body.classList.remove('overflow-hidden');
      navBtn?.setAttribute('aria-expanded', 'false');
    }
  }

  navBtn?.addEventListener('click', () => setNav(sidebar.classList.contains('-translate-x-full')));
  backdrop?.addEventListener('click', () => setNav(false));
  window.addEventListener('keydown', e => { if (e.key === 'Escape') setNav(false); });
  sidebar?.querySelectorAll('a[href^="#"], a[href^="http"]').forEach(a => {
    a.addEventListener('click', () => { if (window.innerWidth < 1024) setNav(false); });
  });

  /* ------------------------------------------------------------------ */
  /* 7. Layout alignment listeners                                        */
  /* ------------------------------------------------------------------ */

  window.addEventListener('load',   Render.alignPubsWithSelected);
  window.addEventListener('resize', Render.alignPubsWithSelected);

  /* ------------------------------------------------------------------ */
  /* 8. Initial section renders (synchronous data)                       */
  /* ------------------------------------------------------------------ */

  Render.renderExperience();
  Render.renderTalks();
  Render.renderAwards();
  Render.renderCvExp();
  Render.renderExtracurricular();

  /* ------------------------------------------------------------------ */
  /* 9. Filters + admin importer                                          */
  /* ------------------------------------------------------------------ */

  Filters.initFilters();
  Filters.initImporter();

  /* ------------------------------------------------------------------ */
  /* 10. Publications: merge file + localStorage, then render            */
  /* ------------------------------------------------------------------ */

  (async function initPubs() {
    const filePubs  = await Filters.loadFromFile();
    const localPubs = Filters.loadLocal();
    window.APP.PUBS = Filters.dedupe([...window.APP.PUBS, ...filePubs, ...localPubs]);
    Render.renderPubs();
  })();
})();

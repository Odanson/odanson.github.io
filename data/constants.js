/**
 * constants.js — Shared labels, colours, sort helpers, and storage keys.
 *
 * Centralises every value that appears in more than one module so a single
 * edit propagates everywhere. Treat all exports as read-only after load.
 *
 * Exposes: window.SITE_CONSTANTS
 */
window.SITE_CONSTANTS = {

  /* ---- localStorage key for imported publications ---- */
  LS_KEY: 'samson_pubs_v1',

  /* ---- Publication type → Tailwind colour classes ---- */
  PUB_TYPE_COLOR: {
    preprint:   'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-700',
    journal:    'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-700',
    conference: 'bg-sky-50 dark:bg-sky-900/20 border-sky-200 dark:border-sky-700',
    project:    'bg-violet-50 dark:bg-violet-900/20 border-violet-200 dark:border-violet-700',
    default:    'bg-white/70 dark:bg-gray-900/60',
  },

  /* ---- Canonical list of publication types (used for filter buttons) ---- */
  PUB_TYPES: ['preprint', 'journal', 'conference', 'project'],

  /* ---- Display labels for publication types ---- */
  PUB_TYPE_LABEL: {
    preprint:   'Preprint',
    journal:    'Journal',
    conference: 'Conference',
    project:    'Project',
  },

  /* ---- Reusable sort comparators ---- */
  SORT: {
    /** Sort publications / talks newest-first. */
    byYearDesc: (a, b) => (b.year || 0) - (a.year || 0),
  },

};

/**
 * config.js — Site-wide profile metadata, social links, and supervisor links.
 *
 * Change values here; all modules and index.html derive from this single source.
 * Loaded before any js/ module so window.SITE_CONFIG is always available.
 *
 * Exposes: window.SITE_CONFIG
 */
window.SITE_CONFIG = {

  /* ---- Personal profile ---- */
  profile: {
    name:             'Samson Odan',
    title:            'PhD Candidate',
    affiliation:      'Max Planck School of Cognition & MPI MiS',
    affiliationYears: '2025–2029',
    /** Email stored split to frustrate scrapers; assembled by theme.js/main.js on click. */
    email: { user: 'odansamson', domain: 'gmail', tld: 'com' },
    cvPdf:            'Samson_Odan_CV.pdf',
    portrait:         'portrait.jpg',
  },

  /* ---- Social / academic profiles ---- */
  social: [
    { label: 'GitHub',   href: 'https://github.com/Odanson',                              rel: 'me' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/samson-odan-930399118',        rel: 'me' },
    { label: 'ORCID',    href: 'https://orcid.org/0009-0002-2909-0831',                   rel: 'me' },
    { label: 'X',        href: 'https://x.com/OdansonS',                                  rel: 'me' },
  ],

  /* ---- Doctoral supervisors ---- */
  supervisors: [
    { name: 'Prof. Emeritus Jurgen Jost', href: 'https://www.mis.mpg.de/geometry-complex-systems'      },
    { name: 'Dr Andrej Bicanski',          href: 'https://www.cbs.mpg.de/psychology/neural-computation' },
    { name: 'Prof. Lucia Melloni',         href: 'https://www.brainsinthewild.com/'                     },
  ],

  /* ---- Site / SEO metadata ---- */
  site: {
    title:       'Samson Odan \u2014 Research',
    description: 'PhD Candidate \u2022 Max Planck School of Cognition & MPI MiS \u2022 Consciousness, statistical complexity, neural RL.',
    url:         'https://odanson.github.io/',
    ogImage:     'https://odanson.github.io/og-image.png',
    repoEditBase: 'https://github.com/Odanson/odanson.github.io/blob/main/',
  },

  /* ---- OG image generator (used by main.js genOG) ---- */
  ogGen: {
    headline:    'Samson Odan',
    subheadline: 'Research \u2014 Complexity Science \u00b7 Consciousness \u00b7 Theory of Learning',
    contact:     'odansamson@gmail.com  \u00b7  odanson.github.io',
  },

};

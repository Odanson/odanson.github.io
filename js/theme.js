/**
 * theme.js — Dark mode toggle and theme state persistence.
 *
 * Applies/removes the 'dark' class on <html> and persists the choice in
 * localStorage under the key 'theme'. Auto-applies on script load to
 * minimise flash of unstyled content.
 *
 * Exposes: window.Theme = { apply, wireToggle }
 */
(function () {
  'use strict';

  const root = document.documentElement;

  /** Apply a theme ('light' | 'dark') and persist it. */
  function apply(t) {
    t === 'dark' ? root.classList.add('dark') : root.classList.remove('dark');
    localStorage.setItem('theme', t);
  }

  /** Wire the #themeToggle button. Call once the DOM is ready. */
  function wireToggle() {
    document.getElementById('themeToggle')?.addEventListener('click', () => {
      const next = root.classList.contains('dark') ? 'light' : 'dark';
      apply(next);
      document.getElementById('themeToggle')?.setAttribute('aria-pressed', String(next === 'dark'));
    });
  }

  // Auto-apply on load to prevent FOUC.
  const saved =
    localStorage.getItem('theme') ||
    (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  apply(saved);

  window.Theme = { apply, wireToggle };
})();

// Resolve the palette before loading the stylesheet. The static fallback is dark.
(() => {
  const root = document.documentElement;
  const italian = root.lang === 'it';
  // Remember how this document entered, including after :active-view-transition ends.
  window.addEventListener('pagereveal', event => {
    if (event.viewTransition) root.dataset.crossfade = '';
  });
  const system = matchMedia('(prefers-color-scheme: dark)');
  const icon = document.querySelector('link[rel="icon"]');
  const scheme = document.querySelector('meta[name="color-scheme"]');
  let choice;
  let button;

  try {
    // Explicit section URLs always win. Remember the choice on fresh visits to the homepage.
    if (location.pathname === '/' && !location.hash && localStorage.getItem('language') === 'it' &&
        performance.getEntriesByType('navigation')[0]?.type === 'navigate') {
      location.replace('./it/' + location.search);
      return;
    }
    const stored = localStorage.getItem('theme');
    if (stored === 'light' || stored === 'dark') choice = stored;
  } catch { /* Storage can be unavailable for local previews. */ }

  function apply() {
    const mode = choice || (system.matches ? 'dark' : 'light');
    root.dataset.mode = mode;
    scheme.content = mode;
    icon.href = (italian ? '../' : './') + (mode === 'dark' ? 'favicon-dark.png?v=rame' : 'favicon-96x96.png?v=rame');
    if (!button) return;
    document.querySelector('[data-astryx-theme]').dataset.theme = mode;
    button.title = italian
      ? (mode === 'dark' ? 'Passa al tema chiaro' : 'Passa al tema scuro')
      : (mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    button.setAttribute('aria-label', button.title);
  }

  apply();
  system.addEventListener('change', () => { if (!choice) apply(); });
  document.addEventListener('DOMContentLoaded', () => {
    const language = document.querySelector('.languages a');
    language?.addEventListener('click', event => {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const chapter = language.closest('header').dataset.chapter;
      language.hash = chapter ? (chapter === 'intro' ? '' : chapter) : location.hash;
      try { localStorage.setItem('language', language.hreflang); } catch { /* Links work without storage. */ }
    });
    button = document.querySelector('#mode-toggle');
    apply();
    button.addEventListener('click', () => {
      choice = root.dataset.mode === 'dark' ? 'light' : 'dark';
      apply();
      try { localStorage.setItem('theme', choice); } catch { /* Keep this tab usable. */ }
    });
    button.hidden = false;
  });
})();

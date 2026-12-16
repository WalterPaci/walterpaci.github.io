// Resolve the palette before loading the stylesheet. The static fallback is dark.
(() => {
  const root = document.documentElement;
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
    const stored = localStorage.getItem('theme');
    if (stored === 'light' || stored === 'dark') choice = stored;
  } catch { /* Storage can be unavailable for local previews. */ }

  function apply() {
    const mode = choice || (system.matches ? 'dark' : 'light');
    root.dataset.mode = mode;
    scheme.content = mode;
    icon.href = mode === 'dark' ? './favicon-dark.png?v=rame' : './favicon-96x96.png?v=rame';
    if (!button) return;
    document.querySelector('[data-astryx-theme]').dataset.theme = mode;
    button.title = mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
    button.setAttribute('aria-label', button.title);
  }

  apply();
  system.addEventListener('change', () => { if (!choice) apply(); });
  document.addEventListener('DOMContentLoaded', () => {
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

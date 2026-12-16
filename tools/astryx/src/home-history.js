// Restore the profile when this document is revisited from another page.
// Same-document hash navigation continues to use the browser's history.
(() => {
  const navigation = performance.getEntriesByType('navigation')[0];
  const restore = history.scrollRestoration;
  const reset = () => {
    history.scrollRestoration = 'manual';
    history.replaceState(history.state, '', location.pathname + location.search + '#profile');
    window.scrollTo({top: 0, left: 0, behavior: 'instant'});
  };
  if (navigation && (navigation.type === 'back_forward' || navigation.type === 'reload')) reset();
  window.addEventListener('pagehide', () => {
    // Prevent a cached home document from being repainted at its old position.
    history.scrollRestoration = 'manual';
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) reset();
    requestAnimationFrame(() => { history.scrollRestoration = restore; });
  });
})();

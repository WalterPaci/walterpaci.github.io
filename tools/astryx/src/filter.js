(() => {
  const form = document.querySelector('.facets');
  const papers = document.querySelectorAll('.papers li');
  const count = document.querySelector('.result-count');
  const [none, one, many] = document.documentElement.lang === 'it'
    ? ['Nessun risultato', 'pubblicazione', 'pubblicazioni']
    : ['No matches', 'publication', 'publications'];
  function filter() {
    const active = [...new FormData(form)].filter(([, value]) => value);
    let total = 0;
    for (const paper of papers) {
      paper.hidden = !active.every(([key, value]) => paper.dataset[key] === value);
      if (!paper.hidden) total++;
    }
    count.textContent = total ? total + ' ' + (total === 1 ? one : many) : none;
  }
  function showResults() {
    filter();
    window.scrollTo({top: 0, behavior: 'instant'});
  }
  form.addEventListener('change', showResults);
  form.addEventListener('reset', () => requestAnimationFrame(showResults));
  window.addEventListener('pageshow', filter);
  form.hidden = false;
  filter();
})();

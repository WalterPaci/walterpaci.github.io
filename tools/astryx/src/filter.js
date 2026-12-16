(() => {
  const form = document.querySelector('.facets');
  const papers = document.querySelectorAll('.papers li');
  const count = document.querySelector('.result-count');
  function filter() {
    const active = [...new FormData(form)].filter(([, value]) => value);
    let total = 0;
    for (const paper of papers) {
      paper.hidden = !active.every(([key, value]) => paper.dataset[key] === value);
      if (!paper.hidden) total++;
    }
    count.textContent = total ? total + (total === 1 ? ' publication' : ' publications')
      : 'No matches';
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

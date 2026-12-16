// Step through visible content with the wheel. Touch, zoom, keyboard, horizontal
// gestures and reduced motion keep the browser's own scrolling behavior.
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const header = document.querySelector('#profile header');
  const story = document.querySelector('.story');
  const work = document.getElementById('work-panel');
  const talks = story ? null : document.querySelector('.talks-page');
  const news = story ? null : document.querySelector('.news-archive');
  const papers = story ? null : document.querySelector('.publications-page');
  const archive = talks || news || papers;
  let readingTop = 0;

  if (archive) {
    const heading = archive.querySelector(talks ? '.talks-heading' : papers ? '.publications-heading' : 'h1');
    const atlas = talks?.querySelector('.atlas');
    const rowSelector = talks ? '.talks-list li' : papers ? '.papers li' : '.news-item';
    const rows = [...archive.querySelectorAll(rowSelector)];
    let visible = rows;
    const markers = new Map(Array.from(atlas?.querySelectorAll('svg a[data-city]') ?? [])
      .map(marker => [marker.dataset.city, marker]));
    let current, pending = false;

    function markCurrent() {
      pending = false;
      // Ignore the sliver of the preceding entry under the heading's fade.
      const row = visible.find(item => item.getBoundingClientRect().bottom > readingTop + 20) ?? visible.at(-1);
      const next = talks ? markers.get(row?.dataset.city) : row;
      if (next === current) return;
      current?.removeAttribute('aria-current');
      current = next;
      current?.setAttribute('aria-current', talks ? 'location' : 'true');
    }

    function fit() {
      if (papers) visible = rows.filter(row => !row.hidden);
      const last = visible.at(-1);
      readingTop = header.offsetHeight + heading.offsetHeight;
      if (talks) {
        talks.style.setProperty('--talks-top', readingTop + 'px');
        talks.style.setProperty('--talks-atlas', atlas.offsetHeight + 'px');
        if (getComputedStyle(atlas).gridColumnStart === '1') readingTop += atlas.offsetHeight;
        talks.style.setProperty('--talks-list-top', readingTop + 'px');
        talks.style.setProperty('--talks-last', last.offsetHeight + 'px');
      } else {
        archive.style.setProperty('--reading-top', readingTop + 'px');
        archive.style.setProperty('--reading-last', (last?.offsetHeight ?? 0) + 'px');
      }
      markCurrent();
    }

    archive.dataset.pinned = '';
    if (talks) {
      const stream = talks.querySelector('.talks-stream');
      let destination;
      archive.addEventListener('click', async event => {
        const link = event.target.closest('.atlas a[data-city]');
        if (!link || !stream.getAnimations || reduced.matches || event.defaultPrevented || event.button !== 0 ||
            event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const hash = link.getAttribute('href');
        if (!hash?.startsWith('#') || !document.getElementById(hash.slice(1))) return;
        event.preventDefault();
        // A second click during the fade changes only the destination.
        destination = hash;
        if (talks.hasAttribute('data-city-transition')) return;
        talks.dataset.cityTransition = '';
        await Promise.allSettled(stream.getAnimations().map(animation => animation.finished));
        // Use the same fragment and scroll margin as the native keyboard/no-script link.
        location.assign(destination);
        delete talks.dataset.cityTransition;
      });
    }
    const observer = new ResizeObserver(fit);
    // Filtering or expanding a summary can change which paper ends the list and its height.
    const watchedRows = papers ? rows : rows.slice(-1);
    for (const node of [header, heading, atlas, ...watchedRows]) if (node) observer.observe(node);
    window.addEventListener('resize', fit);
    window.addEventListener('scroll', () => {
      if (pending) return;
      pending = true;
      requestAnimationFrame(markCurrent);
    }, {passive: true});
    archive.addEventListener('focusin', event => {
      if (!event.target.closest(rowSelector)) return;
      const bounds = event.target.getBoundingClientRect();
      if (bounds.top < readingTop + 16 || bounds.bottom > innerHeight - 16) {
        window.scrollTo({top: scrollY + bounds.top - readingTop - 16, behavior: 'instant'});
      }
    });
    fit();
  }

  function stops() {
    const top = header.offsetHeight;
    const room = innerHeight - top;
    const end = document.documentElement.scrollHeight - innerHeight;
    const positions = [0, end];
    const start = node => node.getBoundingClientRect().top + scrollY - top;
    let rows, inset = top, shift = 0;
    if (story) {
      const publications = start(document.getElementById('work'));
      positions.push(publications, start(document.getElementById('contact')));
      const css = getComputedStyle(story);
      positions.push(parseFloat(css.getPropertyValue('--intro-extra')));
      inset = parseFloat(css.getPropertyValue('--work-top')) || top;
      // Sticky panels and entrance transforms leave their document anchors fixed.
      shift = publications - start(work);
      rows = work.querySelectorAll('.projects li');
    } else {
      rows = document.querySelectorAll('.papers li:not([hidden]), .talks-list li, .career-section, .news-item');
      if (archive) inset = readingTop;
    }
    const space = innerHeight - inset;
    for (const row of rows) {
      const rect = row.getBoundingClientRect();
      const gap = row.matches('.career-section') ? 28 : 0;
      const y = scrollY + rect.top - inset + shift - gap;
      if (rect.height + gap > space) positions.push(y, y + gap + rect.height - space);
      else positions.push(story ? y - (space - rect.height) / 2 : y);
    }
    // Keep an overlap when a single entry, expanded abstract or map fills the viewport.
    const step = Math.max(100, Math.min(room, space) * .8);
    return {step, positions: positions.filter(y => y >= 0 && y <= end).sort((a, b) => a - b)};
  }

  let delta = 0, last = 0, direction = 0, advancedAt = null;
  window.addEventListener('wheel', event => {
    if (reduced.matches || event.defaultPrevented || !event.cancelable ||
        event.ctrlKey || event.metaKey || event.altKey || event.shiftKey ||
        Math.abs(event.deltaX) >= Math.abs(event.deltaY) ||
        event.target.closest('input, textarea, select, [contenteditable]') ||
        (story && !story.hasAttribute('data-overlay'))) return;
    const sign = Math.sign(event.deltaY);
    if (sign < 0 ? scrollY <= 0 : scrollY + innerHeight >= document.documentElement.scrollHeight - 1) return;
    // Accumulate small trackpad events and let the momentum of one gesture settle.
    if (event.timeStamp - last > 140 || direction !== sign) {
      delta = 0;
      advancedAt = null;
    }
    last = event.timeStamp;
    direction = sign;
    event.preventDefault();
    // Ignore the motion tail during a step, but never require the user to pause.
    if (advancedAt !== null && event.timeStamp - advancedAt < 370) return;
    delta += Math.abs(event.deltaY) * (event.deltaMode ? 32 : 1);
    if (delta < (advancedAt === null ? 6 : 72)) return;
    delta = 0;
    advancedAt = event.timeStamp;
    const {positions, step} = stops();
    const target = sign > 0 ? positions.find(y => y > scrollY + 3)
      : positions.findLast(y => y < scrollY - 3);
    if (target === undefined) return;
    const distance = Math.abs(target - scrollY);
    window.scrollTo({top: scrollY + sign * distance / Math.ceil(distance / step), behavior: 'smooth'});
  }, {passive: false});
})();

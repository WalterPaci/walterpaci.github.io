// Native scrolling and anchor links drive the three chapters in document order.
(() => {
  const header = document.querySelector('#profile header');
  const story = document.querySelector('.story');
  const intro = story.querySelector('.intro');
  const news = story.querySelector('#news');
  const work = story.querySelector('#work-panel');
  const contact = story.querySelector('#contact-panel');
  const heading = work.querySelector('.work-head');
  const papers = [...work.querySelectorAll('.projects li')];
  const workMarker = document.getElementById('work');
  const contactMarker = document.getElementById('contact');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let pending = false;
  let introOverflow = 0;
  let workOverflow = 0;
  let workTop = 0;

  function update() {
    pending = false;
    const top = header.offsetHeight;
    const overlay = story.hasAttribute('data-overlay');
    const inWork = overlay
      ? top - story.getBoundingClientRect().top >= introOverflow + 48
      : workMarker.getBoundingClientRect().top <= innerHeight * .45;
    const inContact = overlay
      ? top - workMarker.getBoundingClientRect().top >= workOverflow + 48
      : contactMarker.getBoundingClientRect().top <= innerHeight * .45;
    const panel = inContact ? 'contact' : inWork ? 'work' : 'intro';
    // Measure the active publication against the center of the reading area.
    // The line advances only when the content changes, never between wheel ticks.
    let step = 0;
    if (inWork) {
      const middle = (innerHeight + workTop) / 2;
      let nearest = Infinity;
      papers.forEach((paper, index) => {
        const bounds = paper.getBoundingClientRect();
        const distance = Math.abs(bounds.top + bounds.height / 2 - middle);
        if (distance < nearest) {
          nearest = distance;
          step = index + 1;
        }
      });
    }
    header.style.setProperty('--progress', inContact ? 1 : step / (papers.length + 1));
    if (overlay) {
      story.dataset.overlay = panel;
    }
    // Keep only the visible chapter in the accessibility tree.
    intro.inert = overlay && panel !== 'intro';
    work.inert = overlay && panel !== 'work';
    contact.inert = overlay && panel !== 'contact';
    if (header.dataset.chapter === panel) return;
    header.dataset.chapter = panel;
    for (const link of header.querySelectorAll('nav a[href^="#"]')) {
      if (link.hash === '#' + panel) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }

  function fit() {
    story.style.setProperty('--news-height', news.offsetHeight + 'px');
    if (reduced.matches) {
      story.removeAttribute('data-overlay');
      workTop = header.offsetHeight;
    } else {
      const room = innerHeight - header.offsetHeight;
      introOverflow = Math.max(0, intro.offsetHeight - room);
      story.style.setProperty('--intro-extra', introOverflow + 'px');
      story.dataset.overlay ||= 'intro';
      const pinned = getComputedStyle(heading).position === 'sticky';
      const stacked = getComputedStyle(work).display !== 'grid';
      workTop = header.offsetHeight + (pinned && stacked ? heading.offsetHeight : 0);
      story.style.setProperty('--work-top', workTop + 'px');
      story.style.setProperty('--first-paper', papers[0].offsetHeight + 'px');
      story.style.setProperty('--last-paper', papers.at(-1).offsetHeight + 'px');
      workOverflow = Math.max(0, work.offsetHeight - room);
      const contactOverflow = Math.max(0, contact.offsetHeight - room);
      story.style.setProperty('--work-extra', workOverflow + 'px');
      story.style.setProperty('--contact-extra', contactOverflow + 'px');
    }
    update();
  }

  const start = node => node.getBoundingClientRect().top + scrollY - header.offsetHeight;
  function alignTarget() {
    if (!story.hasAttribute('data-overlay')) return;
    const target = location.hash === '#news' ? start(story) + introOverflow
      : location.hash === '#profile' ? 0
      : location.hash === '#work' ? start(workMarker)
      : location.hash === '#contact' ? start(contactMarker) : null;
    if (target !== null) {
      window.scrollTo({top: Math.max(0, target), behavior: 'instant'});
      update();
    }
  }

  // Never animate the initial stack of sections or a restored history entry.
  function initialize(align = false) {
    story.removeAttribute('data-ready');
    fit();
    if (align) alignTarget();
    requestAnimationFrame(() => {
      update();
      requestAnimationFrame(() => story.setAttribute('data-ready', ''));
    });
  }

  // Temporarily let the browser find the next Tab stop across a fade.
  // focusin reveals its chapter. Restore inert even if focus leaves the page.
  story.addEventListener('keydown', event => {
    if (event.key !== 'Tab' || event.defaultPrevented || !story.dataset.overlay ||
        event.ctrlKey || event.metaKey || event.altKey) return;
    const chapters = [intro, work, contact];
    const index = chapters.findIndex(chapter => chapter.contains(event.target));
    const next = chapters[index + (event.shiftKey ? -1 : 1)];
    if (index < 0 || !next) return;
    next.inert = false;
    requestAnimationFrame(update);
  });

  story.addEventListener('focusin', event => {
    const current = story.dataset.overlay;
    if (!current) return;
    if (news.contains(event.target)) {
      window.scrollTo({top: Math.max(0, start(story) + introOverflow), behavior: 'instant'});
    } else if (intro.contains(event.target) && current !== 'intro') {
      const bounds = event.target.getBoundingClientRect();
      const offset = bounds.top - intro.getBoundingClientRect().top;
      const center = offset - (innerHeight - header.offsetHeight - bounds.height) / 2;
      window.scrollTo({top: Math.max(0, start(story) + Math.min(introOverflow, Math.max(0, center))), behavior: 'instant'});
    } else if (work.contains(event.target) && (current !== 'work' || event.target.matches(':focus-visible'))) {
      const row = event.target.closest('.projects li');
      if (row) {
        const bounds = row.getBoundingClientRect();
        const space = innerHeight - workTop;
        let offset = bounds.top - work.getBoundingClientRect().top - (workTop - header.offsetHeight);
        if (bounds.height <= space) offset -= (space - bounds.height) / 2;
        else if (contact.contains(event.relatedTarget)) offset += bounds.height - space;
        window.scrollTo({top: Math.max(0, start(workMarker) + offset), behavior: 'instant'});
      } else if (current !== 'work') workMarker.scrollIntoView({behavior: 'instant'});
    } else if (contact.contains(event.target) && current !== 'contact') {
      contactMarker.scrollIntoView({behavior: 'instant'});
    }
    update();
  });
  const observer = new ResizeObserver(fit);
  for (const part of [intro, news, contact, work, heading, ...papers, header]) observer.observe(part);
  // News lives inside the bio. Native anchor alignment would scroll past it
  // when the bio is shorter than a viewport, activating the publications.
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button > 0 || event.metaKey || event.ctrlKey ||
        event.shiftKey || event.altKey || !story.hasAttribute('data-overlay')) return;
    const link = event.target.closest('a[href]');
    if (!link || link.hash !== '#news' || link.pathname !== location.pathname ||
        link.search !== location.search) return;
    event.preventDefault();
    if (location.hash !== '#news') history.pushState(null, '', '#news');
    alignTarget();
    news.querySelector('.news-board-track').focus({preventScroll: true});
  });
  window.addEventListener('scroll', () => {
    if (!pending) requestAnimationFrame(update);
    pending = true;
  }, {passive: true});
  window.addEventListener('resize', fit);
  window.addEventListener('hashchange', alignTarget);
  window.addEventListener('pageshow', event => { if (event.persisted) initialize(true); });
  reduced.addEventListener('change', () => initialize());
  initialize(true);
})();

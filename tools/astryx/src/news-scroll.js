// Keep native touch and a scrollable strip when JavaScript is unavailable.
document.querySelectorAll('.news-board').forEach(board => {
  const track = board.querySelector('.news-board-track');
  const archive = board.querySelector('.news-invitation a');
  const announcement = board.querySelector('.news-announcement');
  if (!track || !archive) return;
  const items = [...track.querySelectorAll('.news-board-entry')];
  if (!items.length) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const slideDuration = 760;
  const clamp = index => Math.max(0, Math.min(items.length - 1, index));
  const width = () => items[0].getBoundingClientRect().width || 1;
  let active = 0, requested = null, frame = null, drag = null;
  let suppressClick = false;

  const update = () => {
    const position = track.scrollLeft / width();
    const previous = active;
    active = clamp(Math.round(position));
    if (announcement && active !== previous) announcement.textContent = items[active].innerText;
    items.forEach((item, index) => {
      const distance = Math.min(1, Math.abs(index - position));
      item.style.opacity = reduced.matches ? '1' : String(1 - Math.min(1, distance * 1.6) * .54);
      if (index === active) item.setAttribute('aria-current', 'true');
      else item.removeAttribute('aria-current');
    });
    archive.tabIndex = active === items.length - 1 ? 0 : -1;
  };
  const cancel = (keepUnsnapped = false) => {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    requested = null;
    if (!keepUnsnapped) track.removeAttribute('data-moving');
  };
  const go = index => {
    // At most one neighboring destination can be pending. Repeated input never
    // leaves a queue running after the visitor has stopped using the controls.
    const target = clamp(Math.max(active - 1, Math.min(active + 1, index)));
    if (target === requested) return;
    cancel(true);
    const start = track.scrollLeft;
    const end = target * width();
    if (reduced.matches || Math.abs(end - start) < .5) {
      track.scrollTo({left: end, behavior: 'instant'});
      track.removeAttribute('data-moving');
      update();
      return;
    }
    requested = target;
    track.setAttribute('data-moving', '');
    const duration = slideDuration * Math.max(.65, Math.min(1.35, Math.abs(end - start) / width()));
    let started;
    const tick = time => {
      started ??= time;
      const progress = Math.min(1, (time - started) / duration);
      const eased = (1 - Math.cos(progress * Math.PI)) / 2;
      track.scrollTo({left: start + (end - start) * eased, behavior: 'instant'});
      update();
      if (progress < 1) frame = requestAnimationFrame(tick);
      else {
        frame = null;
        requested = null;
        track.removeAttribute('data-moving');
        update();
      }
    };
    update();
    frame = requestAnimationFrame(tick);
  };

  update();
  track.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      if (event.target === archive) track.focus({preventScroll: true});
      go((requested ?? active) + (event.key === 'ArrowLeft' ? -1 : 1));
    }
  });

  let wheelLast = -Infinity, wheelStep = -Infinity, wheelDirection = 0, wheelDelta = 0;
  track.addEventListener('wheel', event => {
    if (!event.cancelable || event.ctrlKey || event.metaKey || event.altKey) return;
    const horizontal = Math.abs(event.deltaX) > Math.abs(event.deltaY);
    if (!horizontal && !event.shiftKey) return;
    const delta = horizontal ? event.deltaX : event.deltaY;
    const direction = Math.sign(delta);
    if (!direction) return;
    event.preventDefault();
    if (event.timeStamp - wheelLast > 180 || direction !== wheelDirection) {
      wheelDelta = 0;
      wheelStep = -Infinity;
    }
    wheelLast = event.timeStamp;
    wheelDirection = direction;
    wheelDelta += Math.abs(delta) * (event.deltaMode ? 32 : 1);
    if (wheelDelta < 4 || event.timeStamp - wheelStep < slideDuration) return;
    wheelDelta = 0;
    wheelStep = event.timeStamp;
    go((requested ?? active) + direction);
  }, {passive: false});

  track.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    suppressClick = false;
    drag = {id: event.pointerId, x: event.clientX, left: track.scrollLeft, moved: false};
  });
  track.addEventListener('pointermove', event => {
    if (!drag || drag.id !== event.pointerId) return;
    if (event.buttons === 0) { release(event); return; }
    const distance = event.clientX - drag.x;
    if (!drag.moved && Math.abs(distance) < 6) return;
    if (!drag.moved) {
      drag.left = track.scrollLeft;
      cancel(true);
      track.setAttribute('data-moving', '');
      track.setPointerCapture(event.pointerId);
      drag.moved = true;
    }
    event.preventDefault();
    track.scrollTo({left: drag.left - distance, behavior: 'instant'});
    update();
  });
  const release = event => {
    if (!drag || drag.id !== event.pointerId) return;
    const {moved, left} = drag;
    drag = null;
    if (track.hasPointerCapture(event.pointerId)) track.releasePointerCapture(event.pointerId);
    if (moved) {
      suppressClick = true;
      // A short deliberate drag should also work on wide desktop strips.
      const step = width();
      const distance = track.scrollLeft - left;
      const origin = Math.round(left / step);
      let destination = Math.round(track.scrollLeft / step);
      if (destination === origin && Math.abs(distance) >= Math.min(64, step * .22)) {
        destination += Math.sign(distance);
      }
      go(destination);
    }
  };
  track.addEventListener('pointerup', release);
  track.addEventListener('pointercancel', release);
  track.addEventListener('lostpointercapture', release);
  track.addEventListener('click', event => {
    if (suppressClick) {
      event.preventDefault();
      suppressClick = false;
      return;
    }
    const index = items.indexOf(event.target.closest('.news-board-entry'));
    if (index >= 0 && index !== active) {
      event.preventDefault();
      go(index);
    }
  });
  track.addEventListener('touchstart', () => cancel(), {passive: true});
  track.addEventListener('scroll', update, {passive: true});
  const realign = () => {
    const target = requested ?? active;
    cancel();
    track.scrollTo({left: target * width(), behavior: 'instant'});
    update();
  };
  window.addEventListener('resize', realign);
  reduced.addEventListener('change', realign);
});

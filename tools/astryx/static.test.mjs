import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';
import sharp from 'sharp';
import { news } from './src/news.mjs';
import { publications, researchDatasets, resumePublications } from './src/publications.mjs';

async function newsFixture() {
  const script = await readFile(new URL('./src/news-scroll.js', import.meta.url), 'utf8');
  const listeners = () => ({
    events: {},
    addEventListener(name, callback) { this.events[name] = callback; },
  });
  const items = [...news, null].map(item => ({
    style: {}, attrs: {}, innerText: item?.summary ?? 'Visit the news archive',
    getBoundingClientRect: () => ({width: 100}),
    setAttribute(name, value) { this.attrs[name] = value; },
    removeAttribute(name) { delete this.attrs[name]; },
  }));
  const track = {
    ...listeners(), scrollLeft: 0, attrs: {}, captured: null,
    querySelectorAll: () => items,
    scrollTo({left}) { this.scrollLeft = Math.max(0, Math.min((items.length - 1) * 100, left)); this.events.scroll?.(); },
    setAttribute(name, value) { this.attrs[name] = value; },
    removeAttribute(name) { delete this.attrs[name]; },
    setPointerCapture(id) { this.captured = id; },
    hasPointerCapture(id) { return this.captured === id; },
    releasePointerCapture() { this.captured = null; },
  };
  const archive = {};
  const announcement = {};
  const nodes = {'.news-board-track': track, '.news-invitation a': archive, '.news-announcement': announcement};
  const reduced = {...listeners(), matches: false};
  const window = listeners();
  let time = 0, id = 0;
  const frames = new Map();
  runInNewContext(script, {
    document: {querySelectorAll: () => [{querySelector: name => nodes[name]}]},
    matchMedia: () => reduced, window,
    requestAnimationFrame(fn) { frames.set(++id, fn); return id; },
    cancelAnimationFrame(id) { frames.delete(id); },
  });
  const tick = elapsed => {
    time += elapsed;
    const batch = [...frames.values()];
    frames.clear();
    batch.forEach(fn => fn(time));
  };
  const finish = () => { tick(0); tick(1300); };
  const wheel = values => {
    let prevented = false;
    track.events.wheel({deltaX: 0, deltaY: 0, timeStamp: time, cancelable: true,
      preventDefault() { prevented = true; }, ...values});
    return prevented;
  };
  const step = key => track.events.keydown({target: track, key, preventDefault() {}});
  return {track, items, archive, announcement, reduced, tick, finish, frames, wheel, step};
}

test('News stop at the archive invitation and can return to the newest slide without wrapping', async () => {
  const {track, items, archive, announcement, tick, finish, frames, reduced, step} = await newsFixture();
  assert.equal(archive.tabIndex, -1);
  step('ArrowRight');
  tick(0);
  tick(190);
  assert.ok(track.scrollLeft > 0 && track.scrollLeft < 20, 'The first quarter of the animation remains near the starting news');
  for (let i = 0; i < 10; i++) step('ArrowRight');
  tick(190);
  assert.ok(Math.abs(track.scrollLeft - 50) < .001);
  tick(380);
  assert.equal(track.scrollLeft, 100);
  assert.equal(frames.size, 0, 'Rapid clicks do not leave a queue of future slides');
  assert.equal(items[1].attrs['aria-current'], 'true');
  assert.equal(announcement.textContent, news[1].summary);
  assert.ok(Math.abs(Number(items[0].style.opacity) - .46) < .001);

  step('ArrowRight');
  tick(0); tick(225);
  step('ArrowLeft');
  finish();
  assert.equal(track.scrollLeft, 100, 'Reversing during movement returns to the previous destination');
  assert.equal(frames.size, 0);
  for (let i = 2; i < items.length - 1; i++) { step('ArrowRight'); finish(); }
  let prevented = false;
  const preview = {target: {closest: () => items.at(-1)}, preventDefault() { prevented = true; }};
  track.events.click(preview);
  assert.ok(prevented, 'Clicking a faded archive teaser centers it before following the link');
  finish();
  assert.equal(archive.tabIndex, 0);
  prevented = false;
  track.events.click(preview);
  assert.ok(!prevented);
  step('ArrowRight'); finish();
  assert.equal(track.scrollLeft, (items.length - 1) * 100);
  for (let i = items.length - 2; i >= 0; i--) {
    step('ArrowLeft'); finish();
    assert.equal(items[i].attrs['aria-current'], 'true');
  }
  assert.equal(track.scrollLeft, 0);
  assert.equal(archive.tabIndex, -1);

  reduced.matches = true;
  reduced.events.change();
  step('ArrowRight');
  assert.equal(track.scrollLeft, 100);
  assert.equal(frames.size, 0);
  assert.ok(items.every(item => item.style.opacity === '1'));
});

test('Single horizontal wheel, keyboard, mouse drag and faded previews navigate the news', async () => {
  const {track, items, tick, finish, wheel} = await newsFixture();
  assert.ok(!wheel({deltaY: 100}), 'Vertical wheel remains available for the next home chapter');
  assert.ok(!wheel({deltaX: 100, ctrlKey: true}), 'Zoom shortcuts remain native');
  assert.ok(wheel({deltaX: 100}));
  tick(0); tick(380);
  assert.ok(Math.abs(track.scrollLeft - 50) < .001, 'A single wheel impulse takes the same slow path as a button');
  for (let i = 0; i < 4; i++) wheel({deltaX: 3});
  tick(380);
  assert.equal(track.scrollLeft, 100, 'Wheel momentum does not skip several news items');

  tick(250);
  assert.ok(wheel({deltaY: -100, shiftKey: true}));
  finish();
  assert.equal(track.scrollLeft, 0);
  let prevented = false;
  track.events.keydown({target: track, key: 'ArrowRight', preventDefault() { prevented = true; }});
  finish();
  assert.ok(prevented);
  assert.equal(track.scrollLeft, 100);
  track.events.click({target: {closest: () => items[2]}, preventDefault() {}});
  finish();
  assert.equal(track.scrollLeft, 200);

  track.events.pointerdown({pointerType: 'mouse', button: 0, pointerId: 7, clientX: 250});
  track.events.pointermove({pointerId: 7, clientX: 190, preventDefault() {}});
  assert.equal(track.scrollLeft, 260);
  track.events.pointerup({pointerId: 7});
  finish();
  assert.equal(track.scrollLeft, 300);
  let suppressed = false;
  track.events.click({target: {closest: () => items[4]}, preventDefault() { suppressed = true; }});
  assert.ok(suppressed, 'The click generated after dragging cannot advance another item');
  assert.equal(track.scrollLeft, 300);

  track.events.pointerdown({pointerType: 'mouse', button: 0, pointerId: 8, clientX: 100});
  track.events.pointermove({pointerId: 8, clientX: 126, buttons: 1, preventDefault() {}});
  track.events.pointerup({pointerId: 8});
  finish();
  assert.equal(track.scrollLeft, 200, 'A short drag moves one item without crossing half of the strip');

  // A native touch scroll still updates selection without running an animation.
  track.events.touchstart();
  track.scrollLeft = 400;
  track.events.scroll();
  assert.equal(items[4].attrs['aria-current'], 'true');
});

async function chaptersFixture(hash = '') {
  const script = await readFile(new URL('./src/chapters.js', import.meta.url), 'utf8');
  const frames = [];
  const listeners = {};
  const style = () => ({setProperty(name, value) { this[name] = value; }});
  const header = {style: style(), offsetHeight: 80, dataset: {}, querySelectorAll: () => []};
  const intro = {
    offsetHeight: 700, contains: target => target === bioLink,
    getBoundingClientRect: () => ({top: Math.max(80 - context.scrollY, -100)}),
  };
  const bioLink = {getBoundingClientRect: () => ({top: intro.getBoundingClientRect().top + 100, height: 20})};
  const newsPanel = {
    offsetHeight: 100, contains: target => target === 'news-button',
    querySelector: () => ({focus: options => { context.newsFocus = options; }}),
  };
  const papers = [0, 1, 2, 3].map(index => ({
    offsetHeight: 300,
    getBoundingClientRect: () => ({top: work.getBoundingClientRect().top + 110 + index * 300, height: 300}),
  }));
  const work = {
    offsetHeight: 1420, querySelector: () => ({offsetHeight: 120}), querySelectorAll: () => papers,
    contains: target => target === 'paper-button' || papers.includes(target.closest?.('.projects li')),
    getBoundingClientRect: () => ({top: Math.max(360 - context.scrollY, -820)}),
  };
  const contact = {offsetHeight: 620, contains: target => target === 'mail'};
  const sections = {'.intro': intro, '#news': newsPanel, '#work-panel': work, '#contact-panel': contact};
  const markers = {work: 280, contact: 1280};
  const story = {
    style: style(), dataset: {}, querySelector: key => sections[key],
    addEventListener: (name, fn) => { listeners['story:' + name] = fn; },
    hasAttribute: () => 'overlay' in story.dataset,
    removeAttribute: key => { delete story.dataset[key.slice(5)]; },
    setAttribute: key => { story.dataset[key.slice(5)] = true; },
    getBoundingClientRect: () => ({top: 80 - context.scrollY}),
  };
  const reduced = {matches: false, addEventListener(_, fn) { this.change = fn; }};
  const context = {
    document: {
      documentElement: {scrollHeight: 1980},
      addEventListener: (name, fn) => { listeners['document:' + name] = fn; },
      querySelector: key => key === '.story' ? story : header,
      getElementById: key => ({
        getBoundingClientRect: () => ({top: 80 + markers[key] - context.scrollY}),
        scrollIntoView: () => { context.scrollY = markers[key]; },
      }),
    },
    location: {hash, pathname: '/ombra.html', search: ''},
    history: {pushState: (_, __, hash) => { context.location.hash = hash; }},
    innerHeight: 600, scrollY: 0, matchMedia: () => reduced,
    getComputedStyle: () => ({position: 'sticky', display: 'grid'}),
    ResizeObserver: class { observe() {} },
    window: {
      addEventListener: (name, fn) => { listeners[name] = fn; },
      scrollTo: ({top}) => { context.scrollY = top; },
    },
    requestAnimationFrame: fn => frames.push(fn),
  };
  runInNewContext(script, context);
  const flush = () => { while (frames.length) frames.shift()(); };
  return {context, story, header, intro, work, contact, papers, bioLink, reduced, listeners, flush};
}

test('Ombra fades bio, centered papers and contact after reading oversized content', async () => {
  const {context, story, header, intro, work, contact, reduced, listeners, flush} = await chaptersFixture();
  assert.equal(story.dataset.overlay, 'intro');
  assert.equal(story.dataset.ready, undefined);
  assert.equal(story.style['--intro-extra'], '180px');
  assert.equal(story.style['--news-height'], '100px');
  assert.equal(story.style['--work-extra'], '900px');
  assert.equal(story.style['--contact-extra'], '100px');
  flush();
  assert.ok(story.dataset.ready);
  for (const [y, panel, step] of [[180, 'intro', 0], [227, 'intro', 0], [228, 'work', 1],
    [280, 'work', 1], [580, 'work', 2], [880, 'work', 3], [1180, 'work', 4],
    [1227, 'work', 4], [1228, 'contact', 5], [1380, 'contact', 5], [0, 'intro', 0]]) {
    context.scrollY = y;
    listeners.scroll();
    flush();
    assert.equal(story.dataset.overlay, panel);
    assert.equal(header.style['--progress'], step / 5);
    assert.equal(intro.inert, panel !== 'intro');
    assert.equal(work.inert, panel !== 'work');
    assert.equal(contact.inert, panel !== 'contact');
  }
  reduced.matches = true;
  reduced.change();
  assert.equal(story.dataset.overlay, undefined);
  assert.ok(!intro.inert && !work.inert && !contact.inert);
});

test('Tab makes the adjacent chapter focusable in either direction and restores inert', async () => {
  const {listeners, intro, work, contact, papers, flush} = await chaptersFixture('#work');
  flush();
  const target = {closest: selector => selector === '.projects li' ? papers[0] : null};
  for (const shiftKey of [true, false]) {
    listeners['story:keydown']({key: 'Tab', shiftKey, target});
    assert.equal(intro.inert, !shiftKey);
    assert.equal(contact.inert, shiftKey);
    flush();
    assert.ok(intro.inert && contact.inert && !work.inert);
  }
});

test('News links show the bio news strip and direct links and focus skip intervening panels', async () => {
  const {context, story, papers, bioLink, listeners, flush} = await chaptersFixture('#news');
  flush();
  assert.equal(context.scrollY, 180);
  assert.equal(story.dataset.overlay, 'intro');
  for (const [hash, y, panel] of [['#work', 280, 'work'], ['#contact', 1280, 'contact'],
    ['#news', 180, 'intro'], ['#profile', 0, 'intro']]) {
    context.location.hash = hash;
    listeners.hashchange();
    assert.equal(context.scrollY, y);
    assert.equal(story.dataset.overlay, panel);
  }
  context.scrollY = 1380;
  let prevented = false;
  listeners['document:click']({
    target: {closest: () => ({hash: '#news', pathname: '/ombra.html', search: ''})},
    preventDefault: () => { prevented = true; },
  });
  assert.ok(prevented);
  assert.equal(context.location.hash, '#news');
  assert.ok(context.newsFocus.preventScroll);
  assert.equal(context.scrollY, 180);
  assert.equal(story.dataset.overlay, 'intro');
  const firstPaper = {closest: () => papers[0]};
  const lastPaper = {closest: () => papers.at(-1)};
  for (const [target, y, panel] of [[firstPaper, 280, 'work'], ['mail', 1280, 'contact'],
    [lastPaper, 1180, 'work'], [bioLink, 0, 'intro'],
    ['news-button', 180, 'intro']]) {
    listeners['story:focusin']({target});
    assert.equal(context.scrollY, y);
    assert.equal(story.dataset.overlay, panel);
  }
});

const dark = ['eco', 'ombra', 'ombra-rame', 'ombra-granata', 'ombra-vino', 'ombra-ambra', 'indice'];
const pagesOnly = process.argv.includes('--pages') || !existsSync(new URL('./portrait.png', import.meta.url));
for (const name of pagesOnly ? ['ombra'] : ['index', 'atlante', 'studio', ...dark]) {
  test(name + ' renders its content at build time', async () => {
    const html = await readFile(new URL('./dist/' + name + '.html', import.meta.url), 'utf8');
    const ombra = name.startsWith('ombra');
    if (ombra) {
      assert.match(html, /<script src="\.\/mode\.js"><\/script>/);
      assert.match(html, /<link rel="icon"[^>]+href="\.\/favicon-dark\.png\?v=rame"/);
      assert.match(html, /<button id="mode-toggle"[^>]+hidden/);
      assert.doesNotMatch(html, /<details|<summary|work-filter|AI-powered creative workflows/);
      assert.match(html, /Selected publications/);
      assert.ok(html.includes('<div class="bio-opening"><p>— <em>When</em> will AI write better than us?</p><p>— You skipped the <em>“if”</em>.</p></div>'));
      assert.match(html, /class="bio"[^]*?datasets[^]*?language models[^]*?implicit meaning[^]*?manipulate their audience[^]*?University of Florence[^]*?FairyMinds[^]*?illustrating personalized children’s books/);
      assert.match(html, /aria-label="Walter Paci, home"/);
      const nav = html.slice(html.indexOf('<nav'), html.indexOf('</nav>'));
      assert.match(nav, /href="news.html">News<\/a>/);
      assert.match(nav, /href="publications.html">Publications<\/a>/);
      assert.doesNotMatch(nav, /href="#work"/);
      assert.match(html, /<h2 id="news-heading">News<\/h2>/);
      assert.match(html, /<section class="intro">[\s\S]*class="chiaroscuro"[\s\S]*class="news-board" id="news"/);
      assert.doesNotMatch(html, /id="news-panel"|<footer/);
      assert.match(html, /id="work-panel"[\s\S]*id="contact"[\s\S]*id="contact-panel"/);
      const contact = html.slice(html.indexOf('id="contact-panel"'));
      assert.match(contact, />Academia<.*href="mailto:walter\.paci@unifi\.it".*>Industry<.*href="mailto:walter\.paci@gmail\.com"/s);
      for (const service of ['Google Scholar', 'GitHub', 'LinkedIn']) assert.ok(contact.includes(service));
      assert.match(html, /src="\.\/chapters\.js"/);
      const strip = html.slice(html.indexOf('id="news-updates"'), html.indexOf('id="work"'));
      assert.doesNotMatch(html, /All news|news-older|news-newer|href="#news"/);
      assert.equal(strip.match(/class="news-board-entry\b/g)?.length, news.length + 1);
      assert.equal(strip.match(/<a /g)?.length, 1);
      assert.match(strip, /<\/time>[^]*class="news-board-entry news-invitation"><p>[^<]+<a href="news.html"[^>]*>news archive<\/a>\.<\/p>/);
      assert.doesNotMatch(strip, /<dialog|aria-haspopup|<time[^>]+>\d/);
      assert.match(strip, />November 2026<\/time>/);
      assert.doesNotMatch(strip, /class="news-position"/);
      assert.match(strip, /class="news-announcement" role="status"/);
      assert.match(html, /src="\.\/news-scroll\.js"/);
      for (const item of news) {
        assert.ok(strip.includes('dateTime="' + item.date + '"'));
        assert.ok(strip.includes(item.summary));
      }
      assert.match(html, /Proceedings of the 15th Workshop on Cognitive Modeling and Computational Linguistics/);
      assert.match(html, /src="ombra-light\.webp"/);
      for (const page of ['publications', 'talks', 'cv']) assert.ok(html.includes('href="' + page + '.html"'));
      assert.match(html, /IMPOLS at EVALITA 2026: Overview of the IMPOLS Task/);
    } else assert.doesNotMatch(html, /<script\b/i);
    assert.match(html, /<h1>Walter/);
    assert.match(html, /2026-11-30/);
    assert.match(html, /href="#work"/);
    assert.match(html, /id="work"/);
    if (dark.includes(name)) {
      assert.match(html, /data-theme="dark"/);
      assert.match(html, /name="color-scheme" content="dark"/);
      const [design, accent = 'rame'] = name.split('-');
      assert.match(html, new RegExp('src="' + design + '\\.(webp|svg)"'));
      if (design === 'ombra') assert.ok(html.includes('data-accent="' + accent + '"'));
    }
    assert.equal(html.match(/<input type="radio"/g)?.length ?? 0, ombra ? 0 : 3);
    assert.equal(html.match(/data-type="Research"/g)?.length, 4);
    assert.equal(html.match(/data-type="Industry"/g)?.length ?? 0, ombra ? 0 : 1);
    assert.equal(html.includes('landscape.webp'), name === 'studio');
  });
}

test('The news archive contains the full Jekyll timeline with links and readable emoji', async () => {
  const html = await readFile(new URL('./dist/news.html', import.meta.url), 'utf8');
  const source = await readFile(new URL('../../_includes/news-box.html', import.meta.url), 'utf8');
  assert.equal(html.match(/class="news-item"/g).length, source.match(/class="news-item"/g).length);
  assert.match(html, /November 2026[\s\S]*On November 30[\s\S]*November 2022/);
  assert.match(html, /href="https:\/\/fairyminds.it\/"/);
  assert.doesNotMatch(html, /:[a-z_]+:|<dialog|news-scroll\.js/);
});

test('Archive pages share the Contact screen and link directly to the news archive', async () => {
  for (const name of ['publications', 'talks', 'cv', 'news']) {
    const html = await readFile(new URL('./dist/' + name + '.html', import.meta.url), 'utf8');
    assert.match(html, /href="ombra.html#contact"/);
    assert.match(html, /href="news.html"( aria-current="page")?>News<\/a>/);
    if (name === 'news') assert.match(html, /href="news.html" aria-current="page"/);
    assert.doesNotMatch(html, /href="ombra.html#news"/);
    assert.doesNotMatch(html, /href="#contact"/);
  }
});

for (const name of ['ombra', 'ombra-light']) test(name + ' has transparent space around an opaque face', async () => {
  const portrait = sharp(await readFile(new URL('./dist/' + name + '.webp', import.meta.url)));
  const {data, info} = await portrait.extractChannel('alpha').raw().toBuffer({resolveWithObject: true});
  const middle = Math.floor(info.height / 2) * info.width;
  assert.equal(data[middle], 0);
  assert.equal(data[middle + info.width - 1], 0);
  const face = data[middle + Math.floor(info.width / 2)];
  assert.ok(face >= (name === 'ombra' ? 255 : 253));
});

test('The archive renders all records and filter metadata before JavaScript runs', async () => {
  const html = await readFile(new URL('./dist/publications.html', import.meta.url), 'utf8');
  assert.equal(new Set(publications.map(p => p.id)).size, publications.length);
  assert.equal(html.match(/data-topic=/g)?.length, publications.length);
  for (const paper of publications) {
    assert.ok(html.includes('id="' + paper.id + '"'));
    assert.ok(html.includes('href="' + paper.url + '"'));
    assert.ok(html.includes('data-year="' + paper.year + '"'));
  }
});

test('Both publication archives disclose the same complete abstracts in their original language', async () => {
  for (const prefix of ['', 'it/']) {
    const html = await readFile(new URL('./dist/' + prefix + 'publications.html', import.meta.url), 'utf8');
    for (const paper of publications) {
      const entry = html.split('id="' + paper.id + '"')[1].split('</li>')[0];
      const disclosure = entry.match(/<details><summary>Abstract<\/summary><p lang="(\w+)">(.*?)<\/p><\/details>/s);
      assert.ok(disclosure, paper.id);
      assert.equal(disclosure[1], paper.abstractLang);
      const text = disclosure[2].replace(/<[^>]+>/g, '').replaceAll('&amp;', '&').replaceAll('&#x27;', "'").replaceAll('&quot;', '"');
      assert.equal(text, paper.abstract);
      assert.notEqual(text, paper.summary);
      assert.notEqual(text, paper.summaryIt);
    }
  }
});

test('Both archives preserve author order, highlight Walter and link documented collaborators', async () => {
  for (const prefix of ['', 'it/']) {
    const read = page => readFile(new URL('./dist/' + prefix + page + '.html', import.meta.url), 'utf8');
    const papers = await read('publications');
    const profiles = new Map();
    for (const paper of publications) {
      const entry = papers.split('id="' + paper.id + '"')[1].split('</li>')[0];
      const byline = entry.match(/<p class="authors">(.*?)<\/p>/)[1];
      assert.equal(byline.replace(/<[^>]*>/g, ''), paper.authors);
      assert.equal(byline.match(/<strong>Walter Paci<\/strong>/g)?.length, 1);
      const links = [...byline.matchAll(/<a class="person-link" href="(https:\/\/[^"]+)">([^<]+)<\/a>/g)];
      assert.deepEqual(links.map(([, , name]) => name), paper.authors.split(', ').filter(name => name !== 'Walter Paci'));
      for (const [, href, name] of links) {
        if (profiles.has(name)) assert.equal(href, profiles.get(name));
        profiles.set(name, href);
      }
    }
    const talks = await read('talks');
    const seminar = talks.split('Seminario su ironia')[1].split('</li>')[0];
    assert.ok(seminar.includes('>Greta Mazzaggio</a>'));
    assert.ok(seminar.includes('href="' + profiles.get('Valentina Saccone') + '">Valentina Saccone</a>'));
    const campobasso = talks.split('data-city="Campobasso"><div class="talks-meta">')[1].split('</li>')[0];
    assert.ok(campobasso.includes('href="' + profiles.get('Lorenzo Gregori') + '">Lorenzo Gregori</a>'));
    if (prefix) {
      assert.ok(talks.includes('Laurea magistrale in Informatica umanistica, Università di Pisa'));
      assert.ok((await read('news')).includes('laurea magistrale in Informatica umanistica'));
    }
  }
});

test('Map links reach the documented visiting seminars and the rest of the chronology', async () => {
  const html = await readFile(new URL('./dist/talks.html', import.meta.url), 'utf8');
  const css = await readFile(new URL('./src/chapters.css', import.meta.url), 'utf8');
  assert.match(css, /:root:has\(\.talks-page \.talks-list li:target\)\s*\{\s*scroll-behavior: auto/,
    'City links skip intermediate markers during fragment navigation');
  assert.doesNotMatch(html, /atlas-index|city-years|Browse by city and year/);
  const talks = new Set(Array.from(html.matchAll(/id="(talk-\d+)"/g), match => match[1]));
  assert.ok(talks.size >= 14);
  const targets = Array.from(html.matchAll(/href="#(talk-\d+)"/g), match => match[1]);
  assert.ok(targets.length >= 10);
  for (const id of targets) assert.ok(talks.has(id));
  const cities = new Set(Array.from(html.matchAll(/<a data-city="([^"]+)"/g), match => match[1]));
  const venues = Array.from(html.matchAll(/<li id="talk-\d+" data-city="([^"]+)"/g), match => match[1]);
  assert.equal(venues.length, talks.size);
  assert.deepEqual(new Set(venues), cities);
  assert.match(html, /University of Amsterdam · 28 November/);
  assert.match(html, /MaiNLP Lab, LMU Munich/);
  for (const city of ['Amsterdam', 'Munich']) {
    const target = html.match(new RegExp('href="#(talk-\\d+)" aria-label="Go to ' + city + '"'));
    assert.ok(target);
    assert.ok(html.split('id="' + target[1] + '"')[1].split('</li>')[0].includes(city));
  }
});

test('Publication resources distinguish released data, evaluation code and paper-only references', async () => {
  const pid = 'https://github.com/WalterPaci/IMPAQTS-PID';
  const impols = 'https://github.com/liu-dilef/IMPOLS-task';
  const links = {
    'impols-evalita': [impols + '/tree/main/data', impols + '/blob/main/impols_eval.py'],
    'pretend-not-to-understand': [pid + '/tree/main/data', pid],
    'teaching-llms': [pid + '/tree/main/data'],
  };
  for (const prefix of ['', 'it/']) {
    const read = page => readFile(new URL('./dist/' + prefix + page + '.html', import.meta.url), 'utf8');
    const papers = await read('publications');
    for (const {id} of publications) {
      const entry = papers.split('id="' + id + '"')[1].split('</li>')[0].split('class="paper-links"')[1];
      const resources = [...entry.matchAll(/<a href="([^"]+)">(Dataset|Code|Codice)<\/a>/g)];
      assert.deepEqual(resources.map(match => match[1]), links[id] ?? [], id);
      if (resources.length === 2) assert.equal(resources[1][2], prefix ? 'Codice' : 'Code');
    }
    const datasets = (await read('cv')).split('id="datasets-heading"')[1].split('</section>')[0];
    assert.ok(datasets.includes('href="' + impols + '">IMPOLS</a>'));
    assert.ok(datasets.includes('href="' + impols + '/tree/main/data"'));
    assert.ok(datasets.includes(prefix ? '2.637' : '2,637'));
    assert.ok(datasets.includes('href="https://aclanthology.org/2026.politicalnlp-1.18/">IMPAQTS-PIDMM</a>'));
  }
});

test('CV offers separate reviewed academic and industry downloads', async () => {
  const cv = await readFile(new URL('./dist/cv.html', import.meta.url), 'utf8');
  assert.match(cv, /Walter-Paci-Academic-CV\.pdf" download="">Academic CV \(PDF\)/);
  assert.match(cv, /Walter-Paci-Industry-Resume\.pdf" download="">Industry CV \(PDF\)/);
  assert.match(cv, /April 2026–present/);
  assert.match(cv, /30 November 2026/);
  assert.doesNotMatch(cv, /CV_Walter_Paci\.pdf/);
  const print = await readFile(new URL('./dist/cv-print.html', import.meta.url), 'utf8');
  assert.equal(print.match(/class="cv-sheet"/g)?.length, 2);
  assert.match(print, /30 November 2026/);
  assert.match(print, /walter\.paci@unifi\.it/);
  const visits = print.match(/<h2>Visiting research<\/h2>([\s\S]*?)<h2>/)?.[1];
  assert.ok(visits);
  assert.equal(visits.match(/Visiting PhD Researcher/g)?.length, 3);
  assert.doesNotMatch(visits, /seminar|presented|lecture|talk|invited/i);
  assert.match(print, /Selected talks &amp; lectures[\s\S]*MaiNLP Lab[\s\S]*Universidad Autónoma de Madrid[\s\S]*Dialogue Modelling Group/);
  const selectedTalks = print.split('Selected talks &amp; lectures')[1];
  assert.match(selectedTalks, /From Grice to LLMs: Interpreting Implicatures and Presuppositions/);
  assert.ok(!selectedTalks.includes(publications.find(paper => paper.id === 'pretend-not-to-understand').title));
  assert.match(print, /Research profile[\s\S]*Academic appointments[\s\S]*LABLITA/);
  assert.match(print, /Teaching &amp; academic service[\s\S]*IMPOLS[\s\S]*FLUI/);
  assert.match(print, /Gregori†, <b>Walter Paci<\/b>†, Valentina Saccone†[\s\S]*† Equal contribution/);
  assert.equal(print.match(/<b>Walter Paci<\/b>/g)?.length, publications.length);
  for (const paper of publications) {
    assert.ok(print.includes('href="' + paper.url + '"'));
    if (paper.doi) assert.ok(print.includes('href="https://doi.org/' + paper.doi + '"'));
  }
  const css = await readFile(new URL('./dist/cv-print.css', import.meta.url), 'utf8');
  const industry = await readFile(new URL('./dist/industry-print.html', import.meta.url), 'utf8');
  assert.equal(industry.match(/class="cv-sheet"/g)?.length, 1);
  assert.deepEqual([...industry.matchAll(/<h2>(.*?)<\/h2>/g)].map(match => match[1]),
    ['Summary', 'Experience', 'Selected Publications', 'Education', 'Skills']);
  assert.match(industry, /AI Researcher · NLP &amp; LLM Evaluation/);
  assert.match(industry, /<h2>Education<\/h2>.*?<time>Nov 2026<\/time>.*?<time>May 2022<\/time>/);
  const selected = industry.split('<h2>Selected Publications</h2>')[1].split('<h2>Education</h2>')[0];
  assert.equal(selected.match(/<li>/g)?.length, 3);
  for (const [label, paper] of Object.entries(resumePublications)) {
    const entry = selected.split('<li>').find(block => block.includes('href="' + paper.url + '"'));
    assert.ok(entry?.includes(paper.title), label);
    assert.ok(entry.includes(paper.authors.replace('Walter Paci', '<b>Walter Paci</b>')));
    assert.ok(entry.includes('<em>' + label + '</em></p><p>'));
    assert.ok(label.endsWith(String(paper.year)));
  }
  for (const page of [print, industry]) {
    assert.match(page, /Unveiling[\s\S]*BiRefNet[\s\S]*mixed-effects models in R/);
    assert.match(page, /href="\.\/cv-print\.css"/);
    assert.match(page, /class="cv-heading"><h1>Walter <b>Paci<\/b><\/h1>/);
    assert.match(page, /class="cv-entry"/);
  }
  for (const profile of [cv, print, industry]) {
    assert.equal(profile.match(/Unveiling/g)?.length, 1);
    const intro = profile.match(/(?:class="career-intro">|<h2>(?:Summary|Research profile)<\/h2><p>)(.*?)<\/p>/)?.[1];
    assert.ok(intro?.includes('implicit meaning'));
    assert.doesNotMatch(intro, /politic|Unveiling|butterfl|aesthetics/i);
    assert.doesNotMatch(profile, /experience of nature|relationship between people and nature/i);
  }
  assert.match(industry, /walter\.paci@gmail\.com/);
  assert.match(industry, /natural language processing \(NLP\)/i);
  assert.match(print, /Computational linguist · Computational pragmatics/);
  assert.deepEqual(researchDatasets.map(item => item.name), ['IMPAQTS-PID', 'IMPAQTS-X', 'Iron-IMPAQTS', 'IMPAQTS-PIDMM', 'IMPOLS']);
  assert.match(industry, /IMPOLS<\/b><\/a> at EVALITA 2026.*2,637/);
  const resources = cv.split('id="datasets-heading"')[1].split('</section>')[0];
  for (const {name, url, summary} of researchDatasets) {
    for (const block of [resources, print]) {
      assert.ok(block.includes('href="' + url + '">' + name + '</a>'), name);
      assert.ok(block.includes(summary), name);
    }
    if (['IMPAQTS-PID', 'IMPAQTS-X', 'IMPOLS'].includes(name)) {
      assert.ok(industry.includes('href="' + url + '"><b>' + name + '</b></a>'));
    }
  }
  assert.ok(selected.includes('IMPAQTS-PIDMM'));
  const fairyMinds = industry.split('FairyMinds Technologies</h3>')[1].split('</ul>')[0];
  assert.equal(fairyMinds.match(/<li>/g)?.length, 4);
  assert.match(fairyMinds, /generative AI pipelines in Python[\s\S]*character identity[\s\S]*LLM-as-a-judge[\s\S]*inference latency/);
  assert.doesNotMatch(fairyMinds, /\d+\s+(?:titles|books|covers|stories)\b/i);
  for (const [file, source, expected] of [
    ['Walter-Paci-Academic-CV.pdf', print + css, 'de74864b2bee097422e4768bcaa8a2eaa976c32eda10b601115666f0bea089a0'],
    ['Walter-Paci-Industry-Resume.pdf', industry + css, 'c794a4e018b0e50cb6a22c10be7c33bbb756877ef6613907f37e59ff46039935'],
  ]) {
    assert.ok(cv.includes('href="./' + file + '" download'));
    const pdf = await readFile(new URL('./dist/' + file, import.meta.url));
    assert.equal(pdf.toString('ascii', 0, 5), '%PDF-');
    assert.deepEqual(pdf, await readFile(new URL('./output/pdf/' + file, import.meta.url)));
    const fingerprint = createHash('sha256').update(source.replaceAll('\r\n', '\n')).update(pdf).digest('hex');
    assert.equal(fingerprint, expected, 'Re-export and review ' + file + ' before refreshing its fingerprint');
  }
});

test('Ombra keeps its palette and lightsaber in sync across system changes, clicks and reloads', async () => {
  const script = await readFile(new URL('./dist/mode.js', import.meta.url), 'utf8');
  const preferences = new Map();
  function load(storage = preferences, pathname = '/', hash = '', type = 'navigate') {
    const root = {lang: pathname.startsWith('/it/') ? 'it' : 'en', dataset: {}};
    const location = {pathname, hash, search: '?visit=1', replace(url) { this.redirect = url; }};
    const icon = {};
    const scheme = {};
    const theme = {dataset: {}};
    const button = {
      hidden: true,
      setAttribute(key, value) { this[key] = value; },
      addEventListener(event, callback) { this[event] = callback; },
    };
    const language = {
      hreflang: root.lang === 'it' ? 'en' : 'it',
      closest: () => ({dataset: {chapter: pathname === '/' ? 'work' : undefined}}),
      addEventListener(event, callback) { this[event] = callback; },
    };
    const nodes = {
      '.languages a': language,
      'link[rel="icon"]': icon, 'meta[name="color-scheme"]': scheme,
      '#mode-toggle': button, '[data-astryx-theme]': theme,
    };
    const system = {matches: false, addEventListener(event, callback) { this[event] = callback; }};
    const events = {};
    runInNewContext(script, {
      location,
      performance: {getEntriesByType: () => [{type}]},
      window: {addEventListener: (name, handler) => { events[name] = handler; }},
      document: {
        documentElement: root,
        querySelector: selector => nodes[selector],
        addEventListener(event, callback) { if (event === 'DOMContentLoaded') callback(); },
      },
      matchMedia: () => system,
      localStorage: {getItem: key => storage.get(key), setItem: (key, value) => storage.set(key, value)},
    });
    function check(mode) {
      assert.equal(root.dataset.mode, mode);
      assert.equal(theme.dataset.theme, mode);
      assert.equal(scheme.content, mode);
      assert.equal(icon.href, mode === 'dark' ? './favicon-dark.png?v=rame' : './favicon-96x96.png?v=rame');
      assert.equal(button.hidden, false);
      assert.equal(button['aria-label'], mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    }
    return {system, button, check, events, root, location, language, icon};
  }
  const page = load();
  page.events.pagereveal({viewTransition: null});
  assert.equal(page.root.dataset.crossfade, undefined);
  page.events.pagereveal({viewTransition: {}});
  assert.equal(page.root.dataset.crossfade, '', 'Keep the fallback off after a native page transition');
  page.check('light');
  page.system.matches = true;
  page.system.change();
  page.check('dark');
  page.button.click();
  page.check('light');
  page.system.change();
  page.check('light');
  page.button.click();
  load().check('dark');
  const blocked = load(null);
  blocked.button.click();
  blocked.check('dark');
  blocked.language.click({});
  page.language.click({ctrlKey: true});
  assert.equal(preferences.has('language'), false);
  page.language.click({});
  assert.equal(page.language.hash, 'work');
  assert.equal(preferences.get('language'), 'it');
  assert.equal(load().location.redirect, './it/?visit=1');
  assert.equal(load(preferences, '/cv.html').location.redirect, undefined);
  assert.equal(load(preferences, '/', '#contact').location.redirect, undefined);
  assert.equal(load(preferences, '/', '', 'back_forward').location.redirect, undefined);
  const italian = load(preferences, '/it/talks.html', '#talk-3');
  assert.equal(italian.location.redirect, undefined);
  assert.equal(italian.icon.href, '../favicon-dark.png?v=rame');
  assert.equal(italian.button.title, 'Passa al tema chiaro');
  italian.language.click({});
  assert.equal(italian.language.hash, '#talk-3');
  assert.equal(preferences.get('language'), 'en');
  assert.equal(load().location.redirect, undefined);
});

test('A sustained trackpad gesture advances multiple items while small trailing deltas settle', async () => {
  const script = await readFile(new URL('./src/reading.js', import.meta.url), 'utf8');
  let wheel;
  const reduced = {matches: false};
  const positions = [];
  const context = {
    innerHeight: 700, scrollY: 0, matchMedia: () => reduced,
    document: {
      documentElement: {scrollHeight: 2100},
      getElementById: () => null,
      querySelector: key => key === '#profile header' ? {offsetHeight: 80} : null,
      querySelectorAll: () => [240, 460, 750, 990].map(y => ({
        matches: () => false,
        getBoundingClientRect: () => ({top: y + 80 - context.scrollY, height: 200}),
      })),
    },
    window: {
      addEventListener(name, fn) { if (name === 'wheel') wheel = fn; },
      scrollTo({top}) { positions.push(top); context.scrollY = top; },
    },
  };
  runInNewContext(script, context);
  const dispatch = (timeStamp, deltaY, overrides = {}) => {
    let consumed = false;
    wheel({timeStamp, deltaY, deltaX: 0, cancelable: true, target: {closest: () => null},
      preventDefault() { consumed = true; }, ...overrides});
    return consumed;
  };
  for (let t = 0; t <= 550; t += 50) dispatch(t, 24);
  assert.deepEqual(positions, [240, 460]);
  for (let t = 600; t <= 950; t += 50) dispatch(t, 1);
  assert.deepEqual(positions, [240, 460]);
  dispatch(1000, -96);
  assert.equal(positions.at(-1), 240);
  assert.equal(dispatch(1300, 40, {ctrlKey: true}), false);
  assert.equal(dispatch(1400, 10, {deltaX: 70}), false);
  assert.equal(dispatch(1500, 96, {target: {closest: () => true}}), false);
  reduced.matches = true;
  assert.equal(dispatch(1600, 96), false);
});

test('Home wheel steps skip the news strip and keep the last paper centered before contact', async () => {
  const script = await readFile(new URL('./src/reading.js', import.meta.url), 'utf8');
  const positions = [];
  let wheel;
  const work = {
    getBoundingClientRect: () => ({top: Math.max(180 - context.scrollY, -820)}),
    querySelectorAll: () => [0, 1, 2, 3].map(index => ({
      matches: () => false,
      getBoundingClientRect: () => ({top: work.getBoundingClientRect().top + 110 + index * 300, height: 300}),
    })),
  };
  const context = {
    innerHeight: 600, scrollY: 0, matchMedia: () => ({matches: false}),
    getComputedStyle: () => ({getPropertyValue: name => name === '--intro-extra' ? '0px' : '80px'}),
    document: {
      documentElement: {scrollHeight: 1700},
      querySelector: key => key === '#profile header' ? {offsetHeight: 80} : {hasAttribute: () => true},
      getElementById: key => {
        if (key === 'work-panel') return work;
        assert.ok(key === 'work' || key === 'contact', 'News must not become a vertical wheel stop');
        return {getBoundingClientRect: () => ({top: 80 + (key === 'work' ? 100 : 1100) - context.scrollY})};
      },
    },
    window: {
      addEventListener(name, fn) { if (name === 'wheel') wheel = fn; },
      scrollTo({top}) { positions.push(top); context.scrollY = top; },
    },
  };
  runInNewContext(script, context);
  for (let timeStamp = 200; timeStamp <= 1000; timeStamp += 200) {
    wheel({timeStamp, deltaY: 80, deltaX: 0, cancelable: true,
      target: {closest: () => null}, preventDefault() {}});
  }
  assert.deepEqual(positions, [100, 400, 700, 1000, 1100]);
  wheel({timeStamp: 1200, deltaY: -80, deltaX: 0, cancelable: true,
    target: {closest: () => null}, preventDefault() {}});
  assert.equal(positions.at(-1), 1000);
  let consumed = false;
  wheel({timeStamp: 1400, deltaY: -80, deltaX: 0, cancelable: true,
    target: {closest: selector => selector.includes('select')},
    preventDefault() { consumed = true; }});
  assert.ok(!consumed);
  assert.equal(positions.at(-1), 1000);
});

test('Home history restores the profile on document return while preserving direct chapter links', async () => {
  const script = await readFile(new URL('./dist/home-history.js', import.meta.url), 'utf8');
  function visit(type) {
    const listeners = {};
    const frames = [];
    const calls = [];
    const history = {
      state: {example: true},
      scrollRestoration: 'auto',
      replaceState(state, title, url) { calls.push(['url', state, title, url]); },
    };
    runInNewContext(script, {
      history,
      location: {pathname: '/ombra.html', search: '?preview=1'},
      performance: {getEntriesByType: () => [{type}]},
      window: {
        addEventListener(name, callback) { listeners[name] = callback; },
        scrollTo(options) { calls.push(['scroll', options.top]); },
      },
      requestAnimationFrame(fn) { frames.push(fn); },
    });
    return {history, listeners, frames, calls};
  }
  const direct = visit('navigate');
  assert.equal(direct.calls.length, 0);
  direct.listeners.pageshow({persisted: false});
  direct.frames.shift()();
  assert.equal(direct.calls.length, 0);
  direct.listeners.pagehide();
  assert.equal(direct.history.scrollRestoration, 'manual');
  direct.listeners.pageshow({persisted: true});
  assert.equal(direct.calls[0][3], '/ombra.html?preview=1#profile');
  assert.equal(direct.calls[1][1], 0);
  direct.frames.shift()();
  assert.equal(direct.history.scrollRestoration, 'auto');
  for (const type of ['reload', 'back_forward']) {
    const restored = visit(type);
    assert.equal(restored.calls[0][3], '/ombra.html?preview=1#profile');
    assert.equal(restored.calls[1][1], 0);
  }
});

test('Talks wheel stops and keyboard focus account for the pinned title and map', async () => {
  const script = await readFile(new URL('./src/reading.js', import.meta.url), 'utf8');
  const style = {setProperty(name, value) { this[name] = value; }};
  const listeners = {};
  const rows = [0, 1, 2].map(index => ({
    offsetHeight: 200, dataset: {city: ['Florence', 'Munich', 'Florence'][index]},
    matches: () => false,
    getBoundingClientRect: () => ({top: 440 + index * 200 - context.scrollY, bottom: 640 + index * 200 - context.scrollY, height: 200}),
  }));
  const cities = ['Florence', 'Munich'].map(city => ({
    dataset: {city}, attrs: {},
    setAttribute(name, value) { this.attrs[name] = value; },
    removeAttribute(name) { delete this.attrs[name]; },
  }));
  const atlas = {offsetHeight: 240, querySelectorAll: () => cities};
  const stream = {};
  const talks = {
    style, dataset: {},
    querySelector: key => key === '.talks-heading' ? {offsetHeight: 120} : key === '.atlas' ? atlas : stream,
    querySelectorAll: () => rows,
    addEventListener: (name, fn) => { listeners[name] = fn; },
  };
  const context = {
    innerHeight: 900, scrollY: 0,
    requestAnimationFrame: fn => fn(),
    matchMedia: () => ({matches: false}),
    ResizeObserver: class { observe() {} },
    getComputedStyle: node => node === atlas ? {gridColumnStart: '1'} : {getPropertyValue: name => style[name]},
    document: {
      documentElement: {scrollHeight: 1800},
      addEventListener: (name, fn) => { listeners[name] = fn; },
      getElementById: () => null,
      querySelector: key => key === '#profile header' ? {offsetHeight: 80} : key === '.talks-page' ? talks : null,
      querySelectorAll: () => rows,
    },
    window: {
      addEventListener: (name, fn) => { listeners[name] = fn; },
      scrollTo: ({top}) => { context.scrollY = top; },
    },
  };
  runInNewContext(script, context);
  assert.equal(talks.dataset.pinned, '');
  assert.equal(style['--talks-top'], '200px');
  assert.equal(style['--talks-list-top'], '440px');
  assert.equal(cities[0].attrs['aria-current'], 'location');
  listeners.wheel({timeStamp: 200, deltaY: 90, deltaX: 0, cancelable: true,
    target: {closest: () => null}, preventDefault() {}});
  assert.equal(context.scrollY, 200, 'The next conference aligns below the pinned title and map');
  listeners.scroll();
  assert.equal(cities[1].attrs['aria-current'], 'location');
  assert.equal(cities[0].attrs['aria-current'], undefined);
  context.scrollY = 400;
  listeners.scroll();
  assert.equal(cities[0].attrs['aria-current'], 'location', 'Repeated cities remain mapped to the same marker');
  context.scrollY = 800;
  listeners.focusin({target: {closest: () => rows[0], getBoundingClientRect: () => ({top: 100, bottom: 130})}});
  assert.equal(context.scrollY, 444, 'A focused talk link is revealed below the pinned reading area');

  const visits = [];
  let finish;
  const finished = new Promise(resolve => { finish = resolve; });
  stream.getAnimations = () => [{finished}];
  talks.hasAttribute = () => 'cityTransition' in talks.dataset;
  context.location = {assign: hash => visits.push(hash)};
  context.document.getElementById = id => rows[Number(id.slice(5))];
  function choose(index, options) {
    return listeners.click({button: 0, target: {closest: () => ({getAttribute: () => '#talk-' + index})},
      preventDefault() {}, ...options});
  }
  await choose(1, {ctrlKey: true, preventDefault: assert.fail});
  assert.equal(talks.dataset.cityTransition, undefined);
  const first = choose(0);
  assert.equal(talks.dataset.cityTransition, '');
  await choose(1);
  assert.deepEqual(visits, []);
  finish();
  await first;
  assert.deepEqual(visits, ['#talk-1'], 'Finish fading before jumping directly to the last city selected');
  assert.equal(talks.dataset.cityTransition, undefined);
});

async function archiveFixture(page) {
  const script = await readFile(new URL('./src/reading.js', import.meta.url), 'utf8');
  const listeners = {};
  const style = {setProperty(name, value) { this[name] = value; }};
  const rows = [0, 1, 2].map(index => ({
    offsetHeight: 220, attrs: {}, matches: () => false,
    getBoundingClientRect: () => ({top: 200 + index * 220 - context.scrollY, bottom: 420 + index * 220 - context.scrollY, height: 220}),
    setAttribute(name, value) { this.attrs[name] = value; },
    removeAttribute(name) { delete this.attrs[name]; },
  }));
  const archive = {
    style, dataset: {},
    querySelector: key => key === (page === '.news-archive' ? 'h1' : '.publications-heading') ? {offsetHeight: 120} : null,
    querySelectorAll: () => rows,
    addEventListener(name, fn) { listeners['archive:' + name] = fn; },
  };
  const context = {
    innerHeight: 900, scrollY: 0,
    matchMedia: () => ({matches: false}),
    requestAnimationFrame: fn => fn(),
    ResizeObserver: class {
      constructor(fit) { this.fit = fit; }
      observe(node) { node.resize = this.fit; }
    },
    getComputedStyle: () => ({getPropertyValue: name => style[name]}),
    document: {
      documentElement: {scrollHeight: 1800}, getElementById: () => null,
      querySelector: key => key === '#profile header' ? {offsetHeight: 80} : key === page ? archive : null,
      querySelectorAll: () => rows,
    },
    window: {
      addEventListener(name, fn) { listeners[name] = fn; },
      scrollTo({top}) { context.scrollY = top; },
    },
  };
  runInNewContext(script, context);
  assert.equal(archive.dataset.pinned, '');
  assert.equal(style['--reading-top'], '200px');
  assert.equal(style['--reading-last'], '220px');
  return {context, listeners, rows, style};
}

test('News archive measures its reading area and tracks the upper visible item', async () => {
  const {context, listeners, rows} = await archiveFixture('.news-archive');
  assert.equal(rows[0].attrs['aria-current'], 'true');
  listeners.wheel({timeStamp: 200, deltaY: 100, deltaX: 0, cancelable: true,
    target: {closest: () => null}, preventDefault() {}});
  assert.equal(context.scrollY, 220);
  listeners.scroll();
  assert.equal(rows[1].attrs['aria-current'], 'true');
  assert.equal(rows[0].attrs['aria-current'], undefined);
  context.scrollY = 500;
  listeners.scroll();
  assert.equal(rows[2].attrs['aria-current'], 'true');
  listeners['archive:focusin']({target: {closest: () => rows[2], getBoundingClientRect: () => ({top: 100, bottom: 120})}});
  assert.equal(context.scrollY, 384, 'A focused article link is revealed below the pinned title');
});

test('Publications follow the reading position, filters and expanded summaries', async () => {
  const {context, listeners, rows, style} = await archiveFixture('.publications-page');
  assert.equal(rows[0].attrs['aria-current'], 'true');
  listeners.wheel({timeStamp: 200, deltaY: 100, deltaX: 0, cancelable: true,
    target: {closest: () => null}, preventDefault() {}});
  assert.equal(context.scrollY, 220);
  listeners.scroll();
  assert.equal(rows[1].attrs['aria-current'], 'true');
  context.scrollY = 0;
  rows[0].hidden = rows[2].hidden = true;
  rows[0].resize();
  assert.equal(rows[1].attrs['aria-current'], 'true');
  rows[1].offsetHeight = 490;
  rows[1].resize();
  assert.equal(style['--reading-last'], '490px');
  rows[1].hidden = true;
  rows[1].resize();
  assert.equal(style['--reading-last'], '0px');
  assert.ok(rows.every(row => !row.attrs['aria-current']));
  rows.forEach(row => row.hidden = false);
  rows[0].resize();
  assert.equal(rows[0].attrs['aria-current'], 'true');
  assert.equal(style['--reading-last'], '220px');
});

import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';

const root = new URL('./pages/', import.meta.url);
const origin = 'https://walterpaci.github.io';
const files = (await readdir(root, {recursive: true})).map(file => file.replaceAll('\\', '/'));
const read = file => readFile(new URL(file, root), 'utf8');

test('Only production pages and public downloads are available', async () => {
  const sections = ['index.html', 'cv.html', 'news.html', 'publications.html', 'talks.html'].flatMap(file => [file, 'it/' + file]);
  const aliases = {CV: 'cv', publications: 'publications', talks_and_conf: 'talks'};
  const app = ['index.html', 'privacy.html', 'termini.html', 'style.css'].map(name => 'maneggioapp/' + name);
  const html = [...sections, ...app, ...Object.keys(aliases).map(dir => dir + '/index.html')];
  assert.deepEqual(files.filter(f => f.endsWith('.html')).sort(), html.filter(f => f.endsWith('.html')).sort());
  const sitemap = await read('sitemap.xml');
  for (const file of sections) {
    const url = origin + '/' + file.replace('index.html', '');
    const path = file.replace(/^it\//, '').replace('index.html', '');
    const page = await read(file);
    const it = file.startsWith('it/');
    assert.ok(page.includes('<html lang="' + (it ? 'it' : 'en') + '"'));
    assert.ok(page.includes('hreflang="it" href="' + origin + '/it/' + path + '"'));
    assert.ok(page.includes('hreflang="en" href="' + origin + '/' + path + '"'));
    assert.ok(page.includes('<a href="' + (it ? '../' : './it/') + path + '" hrefLang="' + (it ? 'en' : 'it') + '"'));
    assert.match(page, /data-design="ombra" data-accent="rame"/);
    assert.ok(page.includes('rel="canonical" href="' + url + '"'));
    assert.ok(sitemap.includes('<loc>' + url + '</loc>'));
    assert.doesNotMatch(page, /ombra\.html|compare\.html|talks_and_conf/);
  }
  for (const [dir, target] of Object.entries(aliases)) {
    assert.ok((await read(dir + '/index.html')).includes('content="0; url=/' + target + '.html"'));
  }
  for (const file of app) assert.equal(await read(file), await read('../../../' + file));
  const academic = 'Walter-Paci-Academic-CV.pdf';
  const industry = 'Walter-Paci-Industry-Resume.pdf';
  for (const name of [academic, industry, 'assets/cv/CV_PACI_03-26.pdf']) {
    const source = name === industry ? industry : academic;
    assert.deepEqual(await readFile(new URL(name, root)), await readFile(new URL('../output/pdf/' + source, root)));
  }
  assert.ok(!files.some(file => /\.docx$|\.md$|CV_Walter|\.cjs$|\.map$|\.jsx$/.test(file)));
});

test('Italian pages preserve the full archive, original titles, data and downloads', async () => {
  const home = await read('it/index.html');
  assert.ok(home.includes('<div class="bio-opening"><p>— <em>Quando</em> l’IA scriverà meglio di noi?</p><p>— Hai saltato il <em>«se»</em>.</p></div>'));
  assert.match(home, /class="bio">[^<]*impliciti[^<]*manipolare chi ascolta/);
  assert.match(home, /borsista di ricerca/);
  assert.match(home, /Pubblicazioni scelte/);
  assert.match(home, /Novembre 2026/);
  assert.match(home, /Contatti/);
  assert.equal((home.match(/class="news-board-entry\b/g) ?? []).length, (await read('index.html')).match(/class="news-board-entry\b/g).length);
  const news = await read('it/news.html');
  const original = await read('news.html');
  assert.deepEqual(news.match(/https?:[^"]+/g)?.filter(x => !x.startsWith(origin)), original.match(/https?:[^"]+/g)?.filter(x => !x.startsWith(origin)));
  assert.equal(news.match(/class="news-item"/g).length, original.match(/class="news-item"/g).length);
  assert.doesNotMatch(news, /:[a-z_]+:|assegnista di ricerca/);
  for (const section of ['talks.html', 'publications.html']) {
    const titles = page => Array.from(page.matchAll(/<h2>(.*?)<\/h2>/gs), m => m[1]);
    const expected = titles(await read(section));
    assert.ok(expected.length >= 8);
    assert.deepEqual(titles(await read('it/' + section)), expected);
  }
  const cv = await read('it/cv.html');
  assert.match(cv, /Borsista di ricerca · Unveiling/);
  assert.equal(cv.match(/PDF in inglese/g).length, 2);
});

test('Local links, fragments and stylesheet resources resolve in the published tree', async () => {
  for (const file of files.filter(f => /\.(html|css)$/.test(f))) {
    for (const [, ref] of (await read(file)).matchAll(/(?:\b(?:src|href)="|url\(["']?)([^"')\s]+)/g)) {
      const url = new URL(ref, origin + '/' + file);
      if (url.origin !== origin) continue;
      const target = decodeURIComponent(url.pathname.slice(1)) + (url.pathname.endsWith('/') ? 'index.html' : '');
      assert.ok(files.includes(target), file + ' → ' + ref);
      if (url.hash && target.endsWith('.html')) {
        assert.ok((await read(target)).includes('id="' + url.hash.slice(1) + '"'), file + ' → ' + ref);
      }
    }
  }
});

test('The retired worker clears only Chirpy caches and unregisters itself', async () => {
  const handlers = {}, calls = [];
  runInNewContext(await read('sw.min.js'), {
    self: {
      addEventListener: (name, fn) => { handlers[name] = fn; },
      skipWaiting: () => calls.push('skip'),
      registration: {unregister: () => calls.push('unregister')},
    },
    caches: {keys: () => ['chirpy-123', 'other'], delete: key => calls.push(key)},
  });
  for (const name of ['install', 'activate']) {
    let task;
    handlers[name]({waitUntil: promise => { task = promise; }});
    await task;
  }
  assert.deepEqual(calls, ['skip', 'chirpy-123', 'unregister']);
});

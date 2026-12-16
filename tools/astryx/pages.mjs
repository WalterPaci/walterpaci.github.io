import { copyFile, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const repository = resolve(root, '../..');
const output = join(root, 'pages');
const dist = join(root, 'dist');
const origin = 'https://walterpaci.github.io';

// This fixed child is the only directory the packager may remove.
if (resolve(output) !== resolve(root, 'pages') || dirname(output) !== root) {
  throw new Error('Invalid Pages output directory');
}
await rm(output, { recursive: true, force: true });
await mkdir(join(output, 'it'), { recursive: true });

async function copy(source, target) {
  const destination = join(output, target);
  await mkdir(dirname(destination), { recursive: true });
  await copyFile(source, destination);
}

const pages = [
  ['ombra.html', 'index.html', '/', 'Computational linguistics, implicit meaning and language model evaluation.', 'Linguistica computazionale, significato implicito e valutazione dei modelli linguistici.'],
  ['news.html', 'news.html', '/news.html', 'News and updates from Walter Paci.', 'Novità e aggiornamenti di Walter Paci.'],
  ['publications.html', 'publications.html', '/publications.html', 'Research publications by Walter Paci.', 'Pubblicazioni scientifiche di Walter Paci.'],
  ['talks.html', 'talks.html', '/talks.html', 'Talks and conference presentations by Walter Paci.', 'Interventi, seminari e conferenze di Walter Paci.'],
  ['cv.html', 'cv.html', '/cv.html', 'Academic and industry CVs of Walter Paci.', 'Formazione, ricerca ed esperienze professionali di Walter Paci.'],
];
for (const [source, target, path, en, it] of pages) {
  for (const [folder, description] of [['', en], ['it', it]]) {
    let html = await readFile(join(dist, folder, source), 'utf8');
    html = html.replaceAll('href="ombra.html#', 'href="./#')
      .replace('href="./it/ombra.html"', 'href="./it/"').replace('href="../ombra.html"', 'href="../"');
    html = html.replace('</head>', `  <link rel="canonical" href="${origin}${folder ? '/it' : ''}${path}">
  <link rel="alternate" hreflang="en" href="${origin}${path}">
  <link rel="alternate" hreflang="it" href="${origin}/it${path}">
  <link rel="alternate" hreflang="x-default" href="${origin}${path}">
  <meta name="description" content="${description}">
</head>`);
    await writeFile(join(output, folder, target), html);
  }
}

for (const name of ['site.css', 'mode.js', 'home-history.js', 'news-scroll.js', 'chapters.js',
  'filter.js', 'reading.js', 'ombra.webp', 'ombra-light.webp', 'favicon-dark.png', 'favicon-96x96.png',
  'Walter-Paci-Academic-CV.pdf', 'Walter-Paci-Industry-Resume.pdf']) {
  await copy(join(dist, name), name);
}
const css = await readFile(join(dist, 'site.css'), 'utf8');
for (const match of css.matchAll(/url\(["']?(\.\/assets\/[^"')?#]+\.woff2)["']?\)/g)) {
  await copy(join(dist, match[1]), match[1]);
}
for (const directory of ['assets/pdf', 'assets/bibtex']) {
  const extension = directory.endsWith('pdf') ? '.pdf' : '.bib';
  for (const name of await readdir(join(repository, directory))) {
    if (name.endsWith(extension)) await copy(join(repository, directory, name), join(directory, name));
  }
}
for (const name of ['index.html', 'privacy.html', 'termini.html', 'style.css']) {
  await copy(join(repository, 'maneggioapp', name), join('maneggioapp', name));
}
await copy(join(dist, 'Walter-Paci-Academic-CV.pdf'), 'assets/cv/CV_PACI_03-26.pdf');
await copy(join(root, 'src/retire-chirpy.js'), 'sw.min.js');

for (const [path, destination, title] of [
  ['CV', '/cv.html', 'CV'],
  ['publications', '/publications.html', 'Publications'],
  ['talks_and_conf', '/talks.html', 'Talks and conferences'],
]) {
  const target = join(output, path, 'index.html');
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="refresh" content="0; url=${destination}"><link rel="canonical" href="${origin}${destination}">
<title>${title} · Walter Paci</title></head><body><main><h1>${title}</h1>
<p>This page has moved. <a href="${destination}">Continue to ${title}</a>.</p></main></body></html>\n`);
}

const sitemap = [...pages.flatMap(([, , path]) => [path, '/it' + path]), '/maneggioapp/', '/maneggioapp/privacy.html', '/maneggioapp/termini.html'];
await writeFile(join(output, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemap.map(path => `  <url><loc>${origin}${path}</loc></url>`).join('\n')}\n</urlset>\n`);
await writeFile(join(output, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`);
console.log(`Packaged Pages artifact at ${output}`);

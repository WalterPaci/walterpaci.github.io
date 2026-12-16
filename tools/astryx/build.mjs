import { copyFile, mkdir, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import sharp from 'sharp';
import { wave } from './src/wave.mjs';

const root = dirname(fileURLToPath(import.meta.url));
const output = join(root, 'dist');
const pagesOnly = process.argv.includes('--pages') || !existsSync(join(root, 'portrait.png'));

await mkdir(join(output, 'it'), { recursive: true });

const serverBundle = join(output, 'site.cjs');
await build({
  entryPoints: [join(root, 'src/main.jsx')],
  outfile: serverBundle,
  bundle: true,
  minify: true,
  platform: 'node',
  format: 'cjs',
  jsx: 'automatic',
  define: { 'process.env.NODE_ENV': '"production"' },
  loader: { '.woff2': 'file', '.html': 'text', '.md': 'text' },
  external: ['./landscape.webp', 'react', 'react/*', 'react-dom', 'react-dom/*'],
  assetNames: 'assets/[name]-[hash]',
});

const { App } = createRequire(import.meta.url)(serverBundle);
await rm(serverBundle);
await rm(join(output, 'site.js'), { force: true });

const pages = [
  ['index.html', 'rivista'],
  ['atlante.html', 'atlante'],
  ['studio.html', 'studio'],
  ['eco.html', 'eco', true],
  ['ombra.html', 'ombra', true, 'rame'],
  ['ombra-rame.html', 'ombra', true, 'rame'],
  ['ombra-granata.html', 'ombra', true, 'granata'],
  ['ombra-vino.html', 'ombra', true, 'vino'],
  ['ombra-ambra.html', 'ombra', true, 'ambra'],
  ['publications.html', 'ombra', true, 'rame', 'publications'],
  ['news.html', 'ombra', true, 'rame', 'news'],
  ['talks.html', 'ombra', true, 'rame', 'talks'],
  ['cv.html', 'ombra', true, 'rame', 'cv'],
  ['cv-print.html', 'print', false, null, 'cv-print'],
  ['industry-print.html', 'print', false, null, 'industry-print'],
  ['indice.html', 'indice', true],
].filter(([name, design, , accent]) =>
  !pagesOnly || design === 'print' || (accent === 'rame' && name !== 'ombra-rame.html'));

for (const [name, design, dark, accent, page] of pages.slice()) {
  if (design === 'ombra' && (page || name === 'ombra.html')) {
    pages.push(['it/' + name, design, dark, accent, page, true]);
  }
}
const enTitles = {publications:'Publications', news:'News archive', talks:'Talks &amp; conferences', cv:'CV', 'cv-print':'Curriculum vitae', 'industry-print':'Industry résumé'};
const itTitles = {publications:'Pubblicazioni', news:'Archivio news', talks:'Interventi e conferenze', cv:'CV'};

await Promise.all([
  copyFile(join(root, 'src/cv-print.css'), join(output, 'cv-print.css')),
  ...['Walter-Paci-Academic-CV.pdf', 'Walter-Paci-Industry-Resume.pdf'].map(file =>
    copyFile(join(root, 'output/pdf', file), join(output, file))),
  copyFile(join(root, 'ombra-light.webp'), join(output, 'ombra-light.webp')),
  copyFile(join(root, 'src/filter.js'), join(output, 'filter.js')),
  copyFile(join(root, 'src/mode.js'), join(output, 'mode.js')),
  copyFile(join(root, 'src/home-history.js'), join(output, 'home-history.js')),
  copyFile(join(root, 'src/reading.js'), join(output, 'reading.js')),
  copyFile(join(root, 'src/news-scroll.js'), join(output, 'news-scroll.js')),
  copyFile(join(root, 'src/chapters.js'), join(output, 'chapters.js')),
  ...['favicon-96x96.png', 'favicon-dark.png'].map(file =>
    copyFile(resolve(root, '../../assets/img/favicons', file), join(output, file))),
  // Keep the approved portrait and use only the alpha channel from the cutout.
  sharp(join(root, 'ombra.webp'))
    .joinChannel(join(root, 'ombra-alpha.png'))
    .webp({quality: 94})
    .toFile(join(output, 'ombra.webp')),
  ...pages.map(([name, design, dark = false, accent, page, it = false]) => {
    const base = it ? '../' : './';
    const titles = it ? itTitles : enTitles;
    return writeFile(join(output, name), `<!doctype html>
<html lang="${it ? 'it' : 'en'}" data-design="${design}"${accent ? ` data-accent="${accent}"` : ''}>
<head>
  <meta charset="utf-8">
  <meta name="color-scheme" content="${dark ? 'dark' : 'light'}">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${page ? titles[page] + ' · ' : ''}Walter Paci</title>
  ${design === 'ombra' ? `<link rel="icon" type="image/png" sizes="96x96" href="${base}favicon-dark.png?v=rame">
  <style media="(prefers-reduced-motion: no-preference)">@view-transition { navigation: auto; }</style>
  <script src="${base}mode.js"></script>` : ''}
  ${design === 'ombra' && !page ? `<script src="${base}home-history.js"></script><script defer src="${base}news-scroll.js"></script><script defer src="${base}chapters.js"></script>` : ''}
  ${page === 'publications' ? `<script defer src="${base}filter.js"></script>` : ''}${design === 'ombra' ? `<script defer src="${base}reading.js"></script>` : ''}
  <link rel="stylesheet" href="${base}site.css">
  ${design === 'print' ? '<link rel="stylesheet" href="./cv-print.css">' : ''}
  ${design === 'studio' ? '<link rel="preload" href="./landscape.webp" as="image"><style>:root{--studio-image:url(./landscape.webp)}</style>' : ''}
</head>
<body><div id="root">${renderToStaticMarkup(createElement(App, {design, dark, page, it}))}</div></body>
</html>
`);
  }),
]);

if (!pagesOnly) await Promise.all([
  copyFile(join(root, 'src/compare.html'), join(output, 'compare.html')),
  copyFile(join(root, 'indice.webp'), join(output, 'indice.webp')),
  writeFile(join(output, 'eco.svg'), wave()),
  sharp(join(root, 'portrait.png'))
    .resize({ width: 970, withoutEnlargement: true })
    .webp({ quality: 84 })
    .toFile(join(output, 'portrait.webp')),
  sharp(join(root, 'landscape.png'))
    .webp({ quality: 90 })
    .toFile(join(output, 'landscape.webp')),
  sharp(resolve(root, '../../assets/img/avatar.png'))
    .resize({ width: 970, withoutEnlargement: true })
    .webp({ quality: 84 })
    .toFile(join(output, 'original.webp')),
]);

console.log(`Built ${pages.length} previews in ${output}`);

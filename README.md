# Walter Paci

[walterpaci.github.io](https://walterpaci.github.io/) is a static site rendered with React and Astryx. GitHub Actions builds and tests the site on pushes to `main`. Only `tools/astryx/pages/` is deployed.

## Local build

With Node.js 24 installed, run the following from the repository root.

```sh
cd tools/astryx
npm ci
npm run build:pages
python -m http.server 8000 --directory pages
```

Open [localhost:8000](http://localhost:8000/). See the [editing guide](tools/astryx/README.md) for news, publications, talks and the two CVs. Keep the public information pages in `maneggioapp/` at their existing URLs.

The [Italian site](https://walterpaci.github.io/it/) mirrors the five English pages. Use EN / IT to switch languages. Both versions use the same portraits, scripts, stylesheets and English CV downloads.

## Previous site

The [legacy Jekyll release](https://github.com/WalterPaci/walterpaci.github.io/tree/legacy-jekyll-2026-09-23) is retained in Git. Its site generator and theme are no longer deployed. The old CV, publications and talks routes point to their current equivalents.

# Solonova Studio

An independent web design studio with an interactive filmstrip, six self-initiated portfolio studies, five service chapters and an INR estimate that carries into an editable WhatsApp brief. [Live website](https://benramakrishnan.github.io/solonova-studio/)

## Development

Use Node.js 24 or newer.

```sh
npm ci
npm run dev
```

To validate, build, and preview the production site locally, run the following commands. Browser checks use an installed Chrome. Set `CHROME_PATH` if its executable is in a custom location.

```sh
npm run check
npm run test:browser
npm run preview -- --host 127.0.0.1 --port 4173
```

The automated gate checks lint, behavior, the static build, page links, responsive images, metadata, and discovery files. The browser suite serves the build under a GitHub Pages project path and checks all studies, mobile layouts, keyboard interaction, reduced motion, and the editable inquiry flow. Set `PREVIEW_URL` to run that suite against another deployment.

## Publishing

Pushing to `main` runs the GitHub Pages workflow. It uses the Pages configuration for `SITE_URL` and records the commit in each document’s `build-revision` meta tag. Set `SITE_URL` when building for a different host.

## Maintaining the site

- [Architecture and build](docs/architecture.md)
- [Design direction, references and artwork](DESIGN.md)
- [Product brief](PRODUCT.md)
- [Typography and color](docs/design-tokens.md)

Regenerate PNG/SVG mark exports and the social card with `node scripts/generate-brand-assets.mjs`. The six original interface previews are in `public/showcase/`. Run `python scripts/optimize-previews.py` with Pillow to regenerate their smaller sizes.

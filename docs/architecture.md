# Site architecture

Vite builds one homepage and six static study documents. The site publishes under GitHub Pages project paths and custom domains. Native links, study content, the studio process, and direct contact details are available in the first HTML response.

| Location | Responsibility |
| --- | --- |
| `config/pages.js`, `index.html`, `work/*/index.html` | Compose the shared page shell at build time and emit each study at its own URL. |
| `src/views/` | Render the navigation, sculpture, work archive, study pages, studio, estimator, and brief. |
| `src/data/projects.js`, `src/data/offers.js` | Define the six concepts, project paths, build prices, and extras. |
| `src/interactions/`, `src/main.js` | Enhance the cover, filtering, mobile navigation, estimate, and draft. |
| `src/utils/` | Calculate scope, format the draft, escape HTML, and handle focus and contact links. |
| `src/styles/` | Define fonts and shared tokens, followed by cover, archive, and studio layouts. |
| `public/art/`, `public/showcase/`, `public/brand/` | Serve responsive artwork, interface previews, and mark exports. |
| `config/site.js`, `content/seo/` | Generate canonical and social metadata, the sitemap, robots file, and public studio information. |

The estimator recomputes price and business days in the browser. A visitor can transfer that estimate into the brief alongside their notes. The inquiry prepares an encoded WhatsApp link. Fields stay in the current page until the visitor follows the link.

The cover’s pointer listener schedules a maximum of one frame per input batch. It releases its transform when the pointer leaves, the tab is hidden, or motion preferences change. Lighting choices are native radio inputs with CSS treatments.

The Pages workflow uses `npm ci` and `npm run check` before uploading `dist/`. The local `npm run test:browser` suite exercises the deployed directory structure and interactions in Chrome.

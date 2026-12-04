# Site architecture

Vite prerenders nine static pages from one HTML shell. The homepage, work index, services and six concept studies have independent URLs, canonical metadata and structured data. Navigation, service chapters, permanent study pages and direct contact details are present in their HTML.

| Location | Responsibility |
| --- | --- |
| `config/pages.js`, `index.html`, `work/`, `services/` | Page entries, shell and metadata |
| `src/views/` | Studio navigation, home sections, services, work archive, studies and booking |
| `src/data/` | Concept studies, prices, extras, services, process and reel selection |
| `src/interactions/reel.js` | Project portrait cards around a ring, animate the camera into the strip and manage playback |
| `src/interactions/paper.js`, `sections.js` | Draw bending posters, synchronize pinned sections and handle manual selections |
| `src/interactions/archive.js` | Work filters, hover previews, detail dialog and project links |
| `src/interactions/estimate.js`, `brief.js` | Transfer the INR estimate and study reference into an editable WhatsApp draft |
| `public/reel/`, `public/art/`, `public/showcase/`, `public/brand/` | Optimized scene media, project artwork, interfaces and identity assets |
| `config/site.js`, `content/seo/` | Canonical origin, build revision, sitemap and discovery files |

The homepage pauses offscreen animation and video. Reduced motion presents the finished filmstrip and manual service and process controls. Native dialogs supply keyboard focus containment and Escape handling. The permanent study pages and services remain usable with scripts disabled.

Pushes to `main` run the Pages workflow, validate the site and upload `dist/`. The local browser suite runs the production files under a project subpath and covers the interactions, 45 viewport sizes, all nine routes and the estimate-to-inquiry handoff.

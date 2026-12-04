import { archive } from '../data/projects.js';
import { escapeHtml as e } from '../utils/html.js';
import { previewImage, previewSources } from '../utils/images.js';
import { arrow } from './layout.js';

const categories = [
  ['all', 'All project types'],
  ['web', 'Web apps & portfolios'],
  ['ecom', 'Commerce'],
  ['saas', 'SaaS & tech'],
  ['landing', 'Landing pages']
];

function coverArt(project, sizes, eager = false) {
  const file = '/art/' + project.cover;
  return `<img src="${file}-880.webp" srcset="${file}-480.webp 480w, ${file}-880.webp 880w, ${file}-1440.webp 1440w"
    sizes="${sizes}" width="1536" height="1024" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" alt="${e(project.coverAlt)}">`;
}
function interfaceArt(project, sizes, eager = false, decorative = false) {
  const source = project.image.replace(/^\.\//, '/');
  return `<img src="${e(previewImage(source))}" srcset="${e(previewSources(source))}" sizes="${sizes}" width="960" height="536"
    ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" alt="${decorative ? '' : e(project.displayTitle + ' website concept, interface preview')}">`;
}
function galleryImage(project) {
  if (project.cover) return coverArt(project, '(max-width: 700px) 96vw, 43vw');
  if (project.galleryAlt)
    return `<img src="/reel/cover-${project.slug}.webp" width="510" height="1022" alt="${e(project.galleryAlt)}" loading="lazy" decoding="async">`;
  return interfaceArt(project, '(max-width: 700px) 96vw, 43vw');
}
export function work() {
  return `<section id="work" class="work-gallery" data-header="dark" aria-labelledby="work-heading"><h2 id="work-heading">Selected concept studies</h2><div class="work-list">
    ${archive
      .slice(0, 5)
      .map(
        p => `<article data-study="${p.slug}" data-title="${e(p.displayTitle)}"><a href="work/?p=${p.slug}">
      <div class="gallery-picture" data-dissolve>${galleryImage(p)}<div class="gallery-interface"><template>${interfaceArt(p, '(max-width: 700px) 96vw, 45vw', false, true)}</template></div></div>
      <div class="gallery-caption"><div><h3>${e(p.displayTitle)}</h3><span>Concept study</span></div><p>Website design<br>${e(p.discipline)}</p></div></a></article>`
      )
      .join('')}
    </div><a class="gallery-all" href="work/">All six studies →</a></section>`;
}

export function archivePage() {
  return `<section class="archive-screen" data-header="dark"><div class="archive-utility">
    <h1>Selected websites</h1><div class="archive-filters" aria-label="Filter studies" hidden>${categories.map(([value, label]) => `<button type="button" data-filter="${value}" aria-pressed="${value === 'all'}">[ ${value === 'all' ? 'All' : e(label)} ]</button>`).join('')}</div></div>
    <div class="index-grid"><div class="index-list">${archive.map((p, i) => `<a href="${p.slug}/" data-entry="${p.slug}" data-category="${p.category}" data-summary="${e(p.summary)}" aria-current="${i === 0 ? 'true' : 'false'}"><span>${e(p.displayTitle)}</span><small>( ${e(p.discipline)} )</small></a>`).join('')}</div>
    <div class="archive-preview"><div class="preview-caption"><span class="mono">Self-initiated concept</span><a class="mono" data-open-study href="${archive[0].slug}/">[ View case study ]</a></div>
    <div class="index-images">${archive.map((p, i) => `<img src="/showcase/${p.slug}-960.webp" alt="${e(p.displayTitle)} website preview" width="960" height="536" ${i ? 'loading="lazy" hidden' : ''} data-preview="${p.slug}">`).join('')}</div></div></div>
    <p class="sr-only" role="status" id="filter-status"></p>
    <dialog class="study-viewer" aria-labelledby="viewer-title"><div class="viewer-top"><span class="mono">Solonova Studio ×</span><h2 id="viewer-title"></h2></div><div class="viewer-image"></div>
    <div class="viewer-caption" hidden><p></p></div><div class="viewer-controls mono"><button type="button" data-close>[ Close ]</button><button type="button" data-details aria-expanded="false">[ Details ]</button><a data-read>[ Read study ↗ ]</a><button type="button" data-next>[ Next project ]</button><span data-index></span></div></dialog>
    </section>`;
}
export function caseStudy(project) {
  const name = e(project.displayTitle),
    idx = archive.indexOf(project),
    next = archive[(idx + 1) % archive.length];
  const source = '../../' + project.image.replace(/^\.\//, '');
  const fullPreview = `<a class="text-link" href="${e(source)}" target="_blank" rel="noopener">Full-size interface preview ${arrow()}</a>`;
  const srcSizes = '(max-width: 750px) 94vw, (max-width: 1500px) 90vw, 1350px';
  return `<article class="case-page" data-header="dark">
    <header class="frame case-head">
      <a class="text-link case-back" href="../">${arrow('back')} All studies</a>
      <h1>${name}</h1>
      <div class="case-intro"><div class="case-summary"><p>${e(project.summary)}</p>${project.cover ? `<a class="text-link" href="#interface">View the interface ${arrow('down')}</a>` : ''}</div><dl><div><dt>Discipline</dt><dd>${e(project.discipline)}</dd></div><div><dt>Project type</dt><dd>Self-initiated concept</dd></div></dl></div>
    </header>
    <figure class="frame case-lead ${project.cover ? 'case-cover' : 'case-interface'}">
      ${project.cover ? coverArt(project, srcSizes, true) : interfaceArt(project, srcSizes, true)}
      <figcaption>${project.cover ? 'Art direction for the concept' : fullPreview}</figcaption>
    </figure>
    <section class="case-notes" data-header="light"><div class="frame case-note-grid"><h2>Design direction</h2>
      <div><p class="case-narrative">${e(project.fullDescription)}</p>
        <h3>Design goals</h3><ul>${project.designGoals.map(f => `<li>${e(f)}</li>`).join('')}</ul>
        <h3>Proposed build</h3><p>${project.proposedStack.map(e).join(', ')}</p>
      </div></div></section>
    ${project.cover ? `<figure id="interface" class="frame case-interface case-detail-image">${interfaceArt(project, srcSizes)}<figcaption>${fullPreview}</figcaption></figure>` : ''}
    <div class="frame case-brief" data-header="light"><p>Want to explore this direction for your site?</p><a class="action action-dark" href="../../?study=${project.slug}#contact">Start a brief ${arrow()}</a><a class="text-link" href="../../#calculator">Get an estimate ${arrow('forward')}</a></div>
    <a class="next-study" href="../${next.slug}/"><div class="frame next-inner"><span>Next study</span><strong>${e(next.displayTitle)}</strong>${arrow('forward')}</div></a>
  </article>`;
}

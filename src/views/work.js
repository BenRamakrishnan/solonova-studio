import { archive, studyPath } from '../data/projects.js';
import { escapeHtml as e } from '../utils/html.js';
import { previewImage, previewSources } from '../utils/images.js';
import { arrow } from './layout.js';

const categories = [['all', 'All project types'], ['web', 'Web apps & portfolios'], ['ecom', 'Commerce'], ['saas', 'SaaS & tech'], ['landing', 'Landing pages']];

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
function listing(project) {
  const name = e(project.displayTitle), label = e(project.discipline);
  const link = studyPath(project);
  if (project.cover) return `<article class="featured-study" data-category="${project.category}" data-study="${project.slug}" data-title="${name}">
    <a class="feature-link" href="${link}">
      <div class="feature-image">${coverArt(project, '(max-width: 700px) 92vw, 48vw')}</div>
      <div class="feature-caption"><div><p>${label}</p><h3>${name}</h3></div><span class="circle-arrow">${arrow()}</span></div>
    </a></article>`;
  return `<article class="study-row" data-category="${project.category}" data-study="${project.slug}" data-title="${name}">
    <a href="${link}"><span class="index-image">${interfaceArt(project, '100px', false, true)}</span>
      <h3>${name}</h3><span class="row-discipline">${label}</span><span class="row-arrow">${arrow()}</span></a></article>`;
}
export function work() {
  return `<section class="work section-space" id="work" aria-labelledby="work-heading"><div class="frame">
    <div class="work-head"><h2 id="work-heading">Selected studies<span class="count" aria-hidden="true">(6)</span></h2>
      <p>Self-initiated concepts exploring how a website can feel as distinct as the business behind it.</p></div>
    <div class="archive-tools" hidden><label for="work-filter">Filter by project type</label><select id="work-filter">${categories.map(([value, label]) => `<option value="${value}">${e(label)}</option>`).join('')}</select><span id="filter-status" class="sr-only" role="status"></span></div>
    <div class="work-list">${archive.map(listing).join('')}</div>
  </div></section>`;
}
export function caseStudy(project) {
  const name = e(project.displayTitle), idx = archive.indexOf(project), next = archive[(idx + 1) % archive.length];
  const source = '../../' + project.image.replace(/^\.\//, '');
  const fullPreview = `<a class="text-link" href="${e(source)}" target="_blank" rel="noopener">Full-size interface preview ${arrow()}</a>`;
  const srcSizes = '(max-width: 750px) 94vw, (max-width: 1500px) 90vw, 1350px';
  return `<article class="case-page">
    <header class="frame case-head">
      <a class="text-link case-back" href="../../#work">${arrow('back')} All studies</a>
      <h1>${name}</h1>
      <div class="case-intro"><div class="case-summary"><p>${e(project.summary)}</p>${project.cover ? `<a class="text-link" href="#interface">View the interface ${arrow('down')}</a>` : ''}</div><dl><div><dt>Discipline</dt><dd>${e(project.discipline)}</dd></div><div><dt>Project type</dt><dd>Self-initiated concept</dd></div></dl></div>
    </header>
    <figure class="frame case-lead ${project.cover ? 'case-cover' : 'case-interface'}">
      ${project.cover ? coverArt(project, srcSizes, true) : interfaceArt(project, srcSizes, true)}
      <figcaption>${project.cover ? 'Art direction for the concept' : fullPreview}</figcaption>
    </figure>
    <section class="case-notes"><div class="frame case-note-grid"><h2>Design direction</h2>
      <div><p class="case-narrative">${e(project.fullDescription)}</p>
        <h3>Design goals</h3><ul>${project.designGoals.map(f=>`<li>${e(f)}</li>`).join('')}</ul>
        <h3>Proposed build</h3><p>${project.proposedStack.map(e).join(', ')}</p>
      </div></div></section>
    ${project.cover ? `<figure id="interface" class="frame case-interface case-detail-image">${interfaceArt(project, srcSizes)}<figcaption>${fullPreview}</figcaption></figure>` : ''}
    <div class="frame case-brief"><p>Want to explore this direction for your site?</p><a class="action action-dark" href="../../?study=${project.slug}#contact">Start a brief ${arrow()}</a><a class="text-link" href="../../#calculator">Get an estimate ${arrow('forward')}</a></div>
    <a class="next-study" href="../${next.slug}/"><div class="frame next-inner"><span>Next study</span><strong>${e(next.displayTitle)}</strong>${arrow('forward')}</div></a>
  </article>`;
}

import { readFileSync } from 'node:fs';
import { basename, dirname } from 'node:path';
import { navigation, footer } from '../src/views/layout.js';
import { hero } from '../src/views/hero.js';
import { manifesto, serviceDeck, approach, whyStudio, servicesPage } from '../src/views/studio.js';
import { work, caseStudy, archivePage } from '../src/views/work.js';
import { contact } from '../src/views/forms.js';
import { archive, studyPath } from '../src/data/projects.js';
import { studioContact } from '../src/utils/contact.js';
import { escapeHtml } from '../src/utils/html.js';

export const entries = [
  'index.html',
  'work/index.html',
  'services/index.html',
  ...archive.map(p => studyPath(p) + 'index.html')
];
const sections = {
  home: {
    path: '',
    base: '',
    title: 'Solonova Studio — Independent web design & development',
    description:
      'Independent web design and development by Ben. Explore six concept studies, estimate your website in INR, and start a project brief.',
    render: () => [hero(), work(), manifesto(), serviceDeck(), approach(), whyStudio(), contact()].join('\n')
  },
  archive: {
    path: 'work/',
    base: '../',
    title: 'Selected websites — Solonova Studio',
    description:
      'Explore six independent website concepts across architecture, commerce, digital products, and technology.',
    render: archivePage
  },
  services: {
    path: 'services/',
    base: '../',
    title: 'Studio services — Solonova Studio',
    description:
      'Explore art direction, website design, storefronts, digital products, and launch support from Solonova Studio.',
    render: servicesPage
  }
};
export function studioPages() {
  const shell = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  return {
    name: 'solonova-static-pages',
    transformIndexHtml: {
      order: 'pre',
      handler(source, ctx) {
        const isStudy = source.includes('<!--studio-study-->');
        const page = isStudy
          ? 'study'
          : source.includes('<!--studio-index-->')
            ? 'archive'
            : source.includes('<!--studio-services-->')
              ? 'services'
              : 'home';
        const project = isStudy ? archive.find(p => p.slug === basename(dirname(ctx.filename))) : null;
        if (isStudy && !project) throw Error('Unknown study ' + ctx.filename);
        const info = project
          ? {
              path: studyPath(project),
              base: '../../',
              title: project.displayTitle + ' — Solonova design study',
              description: project.summary,
              render: () => caseStudy(project)
            }
          : sections[page];
        const url = '__SITE_URL__' + info.path,
          image = project ? '__SITE_URL__' + project.image.replace(/^\.\//, '') : '__SOCIAL_IMAGE_URL__';
        const type = {
          home: 'ProfessionalService',
          archive: 'CollectionPage',
          services: 'WebPage',
          study: 'CreativeWork'
        }[page];
        const schema = {
          '@context': 'https://schema.org',
          '@type': type,
          name: project?.displayTitle || (page === 'home' ? 'Solonova Studio' : info.title),
          description: info.description,
          url,
          image
        };
        if (page === 'home')
          Object.assign(schema, {
            email: studioContact.email,
            telephone: studioContact.phone,
            priceRange: 'From INR 14,999'
          });
        else schema.publisher = { '@type': 'Organization', name: 'Solonova Studio', url: '__SITE_URL__' };
        return (page === 'home' ? source : shell)
          .replaceAll('__PAGE_BASE__', info.base || './')
          .replaceAll('__PAGE_TITLE__', escapeHtml(info.title))
          .replaceAll('__PAGE_DESCRIPTION__', escapeHtml(info.description))
          .replaceAll('__PAGE_URL__', url)
          .replaceAll('__PAGE_IMAGE__', image)
          .replaceAll(
            '__PAGE_IMAGE_ALT__',
            escapeHtml(
              project
                ? project.displayTitle + ' interface concept'
                : 'The Solonova studio reel against a sunset sky'
            )
          )
          .replace(
            '<!--page-schema-->',
            () =>
              `<script type="application/ld+json">${JSON.stringify(schema).replaceAll('<', '\\u003c')}</script>`
          )
          .replace(
            '<!--page-content-->',
            () =>
              `${navigation(info.base, page)}<main id="main-content" tabindex="-1">${info.render()}</main>${footer(info.base, page === 'archive' || page === 'services')}`
          );
      }
    }
  };
}

import { readFileSync } from 'node:fs';
import { basename, dirname } from 'node:path';
import { navigation, footer } from '../src/views/layout.js';
import { hero } from '../src/views/hero.js';
import { studio } from '../src/views/studio.js';
import { work, caseStudy } from '../src/views/work.js';
import { estimator, contact } from '../src/views/forms.js';
import { archive, studyPath } from '../src/data/projects.js';
import { studioContact } from '../src/utils/contact.js';
import { escapeHtml } from '../src/utils/html.js';

export const entries = ['index.html', ...archive.map(p => studyPath(p) + 'index.html')];
export function studioPages() {
  const shell = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  return {
    name: 'solonova-static-pages',
    transformIndexHtml: {
      order: 'pre',
      handler(source, ctx) {
        const isStudy = source.includes('<!--studio-study-->');
        const project = isStudy && archive.find(p => p.slug === basename(dirname(ctx.filename)));
        if (isStudy && !project) throw Error('Unknown study entry: ' + ctx.filename);
        const base = project ? '../../' : '';
        const url = '__SITE_URL__' + (project ? studyPath(project) : '');
        const title = project ? project.displayTitle + ' — Solonova design study' : 'Solonova Studio — Independent web design & development';
        const description = project ? project.summary : 'Independent web design and development by Ben. Explore six concept studies, estimate your website in INR, and start a project brief.';
        const image = project ? '__SITE_URL__' + project.image.replace(/^\.\//, '') : '__SOCIAL_IMAGE_URL__';
        const schema = project
          ? { '@context': 'https://schema.org', '@type': 'CreativeWork', name: project.displayTitle, description, url, image, creator: { '@type': 'Organization', name: 'Solonova Studio', url: '__SITE_URL__' } }
          : { '@context': 'https://schema.org', '@type': 'ProfessionalService', name: 'Solonova Studio', description, url, email: studioContact.email, telephone: studioContact.phone, priceRange: 'From INR 14,999' };
        const body = project ? caseStudy(project) : [hero(), work(), studio(), estimator(), contact()].join('\n');
        return (project ? shell : source)
          .replaceAll('__PAGE_TITLE__', escapeHtml(title))
          .replaceAll('__PAGE_DESCRIPTION__', escapeHtml(description))
          .replaceAll('__PAGE_URL__', url)
          .replaceAll('__PAGE_IMAGE__', image)
          .replaceAll('__PAGE_IMAGE_ALT__', escapeHtml(project ? project.displayTitle + ' interface concept' : 'Solonova Studio and its sculptural resin monogram'))
          .replace('<!--page-schema-->', () => `<script type="application/ld+json">${JSON.stringify(schema).replaceAll('<', '\\u003c')}</script>`)
          .replace('<!--page-content-->', () => `${navigation(base)}<main id="main-content" tabindex="-1">${body}</main>${footer(base)}`);
      }
    }
  };
}

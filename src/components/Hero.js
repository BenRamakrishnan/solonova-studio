import { projects } from '../data/projects.js';
import { previewImage, previewSources } from '../utils/images.js';
import { escapeHtml } from '../utils/html.js';

export function renderHero() {
  const container = document.getElementById('hero-root');
  const featuredProject = projects[0];
  if (!container || !featuredProject) return;

  const title = escapeHtml(featuredProject.displayTitle || featuredProject.title);

  container.innerHTML = `
    <div class="section hero-section">
      <div class="container hero-layout">
        <div class="hero-copy">
          <h1 id="hero-title">Your next<br />website, built<br /><span>around you.</span></h1>
          <p class="hero-lede">Custom websites, online stores, and web apps—designed and developed directly with the founder, from first brief to launch.</p>

          <div class="hero-cta-group">
            <a href="#work" class="btn btn-primary hero-cta-btn">
              <span>Explore the work</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path d="M7 17 17 7M8 7h9v9" />
              </svg>
            </a>
            <a href="#calculator" class="btn btn-secondary hero-cta-btn">Plan your project</a>
          </div>

          <div class="hero-motion-row">
            <p class="hero-sprint-note">Focused sprints from 48 hours, with timing agreed around your scope.</p>
            <div class="motion-controls">
              <span class="pointer-hint">Move to bend the mesh · click for a ripple</span>
              <button id="motion-toggle" type="button" aria-pressed="false">Pause motion</button>
            </div>
          </div>
        </div>

        <figure class="hero-featured-study" aria-labelledby="hero-featured-title">
          <a class="hero-study-image-link" href="#work" aria-label="Explore the design studies, including ${title}">
            <img
              class="hero-study-image"
              src="${escapeHtml(previewImage(featuredProject.image, 960))}"
              srcset="${escapeHtml(previewSources(featuredProject.image))}"
              sizes="(max-width: 860px) 92vw, 48vw"
              width="960"
              height="536"
              fetchpriority="high"
              decoding="async"
              alt="${title} interface concept showing an AI workspace and connected agent workflows"
            />
          </a>
          <figcaption class="hero-study-caption">
            <div>
              <p class="hero-study-kicker">Self-initiated concept · ${escapeHtml(featuredProject.tag)}</p>
              <h2 id="hero-featured-title">${title}</h2>
            </div>
            <a class="hero-study-link" href="#work">
              See all studies
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path d="M7 17 17 7M8 7h9v9" />
              </svg>
            </a>
          </figcaption>
        </figure>
      </div>
    </div>
  `;

  const previewLink = container.querySelector('.hero-study-image-link');
  const finePointer = window.matchMedia?.('(hover: hover) and (pointer: fine)').matches;
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  if (previewLink && finePointer && !reducedMotion) {
    previewLink.addEventListener('pointermove', (event) => {
      const bounds = previewLink.getBoundingClientRect();
      previewLink.style.setProperty('--pointer-x', `${event.clientX - bounds.left}px`);
      previewLink.style.setProperty('--pointer-y', `${event.clientY - bounds.top}px`);
      previewLink.dataset.pointerActive = 'true';
    });
    previewLink.addEventListener('pointerleave', () => {
      delete previewLink.dataset.pointerActive;
    });
  }
}

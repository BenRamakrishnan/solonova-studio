import { arrow } from './layout.js';

const steps = [
  ['Brief & direction', 'In a 30-minute kickoff we agree on what the website must do, its visual direction, and what belongs in this sprint. You get a written scope and moodboard.'],
  ['Design & build', 'You see a working site early. We review the layout, navigation, and core features together while changes are still easy to make.'],
  ['Review & refine', 'I check phone layouts, keyboard navigation, loading speed, and the details we agreed in the brief. The handoff includes a performance and device report.'],
  ['Launch & handover', 'I launch on your domain and hand over the source code and Git history. The sprint includes 14 days of post-launch warranty and revisions.']
];
export function studio() {
  return `<section id="studio" class="studio section-space" aria-labelledby="studio-heading">
    <div class="frame studio-layout">
      <div class="studio-intro">
        <h2 id="studio-heading">A studio<br>of one.</h2>
        <p>You work directly with Ben, the designer who writes the code. From your first sketch to the live site, there’s one person to talk to.</p>
        <a class="text-link" href="#contact">Talk to Ben ${arrow()}</a>
      </div>
      <div class="studio-process" id="process">
        <h3>From brief to launch</h3>
        <ol class="steps">${steps.map(([label, body], i) => `<li><details ${i === 0 ? 'open' : ''}>
          <summary><span class="step-number">0${i + 1}</span><span>${label}</span><span class="disclose" aria-hidden="true"></span></summary>
          <p>${body}</p></details></li>`).join('')}</ol>
        <details class="terms" id="comparison">
          <summary>Booking &amp; delivery terms <span class="disclose" aria-hidden="true"></span></summary>
          <p>Focused sprints start at ₹14,999 and can begin with a two-day build. Timing depends on the agreed scope. Pay 50% at booking and 50% at verified launch via UPI, Razorpay, or bank transfer.</p>
          <p>If the staging review link misses the agreed sprint window or the build fails the agreed specification, you receive a full refund. We confirm the terms before kickoff.</p>
        </details>
      </div>
    </div>
  </section>`;
}

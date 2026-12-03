export function renderMetrics() {
  const container = document.getElementById('metrics-root');
  if (!container) return;

  const stats = [
    { value: '1:1', label: 'Direct collaboration', sub: 'Work with the founder from brief to launch.' },
    { value: '95+', label: 'Performance target', sub: 'Lighthouse goal checked before handoff.' },
    { value: '48h', label: 'Earliest sprint', sub: 'For focused work with an agreed scope.' },
    { value: '100%', label: 'Code ownership', sub: 'Your project, source code, and Git history.' }
  ];

  container.innerHTML = `
    <div class="studio-principles">
      <div class="container">
        <dl class="studio-metrics-grid">
          ${stats.map(s => `
            <div class="studio-metric">
              <dt class="studio-metric-label">${s.label}</dt>
              <dd class="studio-metric-value">${s.value}</dd>
              <dd class="studio-metric-detail">${s.sub}</dd>
            </div>
          `).join('')}
        </dl>
      </div>
    </div>
  `;
}

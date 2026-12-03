import { createPreviewServer } from './preview-server.js';

export async function withSitePreview(run) {
  if (process.env.PREVIEW_URL) return run(new URL(process.env.PREVIEW_URL));
  const server = createPreviewServer();
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(Number(process.env.PREVIEW_PORT || 0), '127.0.0.1', resolve);
  });
  try {
    return await run(new URL(`http://127.0.0.1:${server.address().port}/solonova-studio/`));
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
}

import './server/envBoot';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import express from 'express';
import { createApp } from './server/app';
import { renderRouteSeoHtml, resolveRequestOrigin } from './server/seoHtml';
import { store } from './server/store';
import { INITIAL_COMPANIONS } from './src/data/sathiData';

export { createApp };

async function startServer() {
  const app = createApp();
  const httpServer = http.createServer(app);
  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(path.resolve(process.cwd(), 'dist'));

  if (isProd) {
    const distDir = path.resolve(process.cwd(), 'dist');
    const htmlTemplate = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
    app.use(express.static(distDir, { index: false }));
    app.get('*', async (req, res) => {
      const origin = resolveRequestOrigin(req);
      let companions = INITIAL_COMPANIONS;
      if (req.path.startsWith('/companions/')) {
        const slug = req.path.slice('/companions/'.length).replace(/\/+$/, '');
        if (slug) {
          try {
            const match = await store.getApprovedCompanionBySlugOrId(slug);
            if (match) {
              companions = [match, ...INITIAL_COMPANIONS.filter((c) => c.id !== match.id)];
            }
          } catch {
            // Fall back cleanly to static companion catalog
          }
        }
      }
      const search = req.originalUrl.includes('?') ? req.originalUrl.slice(req.originalUrl.indexOf('?')) : '';
      const html = renderRouteSeoHtml(htmlTemplate, req.path, search, origin, companions);
      res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=300, stale-while-revalidate=86400');
      res.type('text/html').send(html);
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        ws: { server: httpServer },
        hmr: process.env.DISABLE_HMR === 'true' ? false : {},
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const port = Number(process.env.PORT || 3000);
  httpServer.listen(port, '0.0.0.0', () => {
    console.log(`SathiSarthi Full-Stack Marketplace running on http://0.0.0.0:${port}`);
  });
}

if (!process.env.VERCEL && !process.env.SATHI_SKIP_AUTO_LISTEN) {
  startServer();
}

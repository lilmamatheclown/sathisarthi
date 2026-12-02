import './server/envBoot';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import express from 'express';
import { createApp } from './server/app';

export { createApp };

async function startServer() {
  const app = createApp();
  const httpServer = http.createServer(app);
  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(path.resolve(process.cwd(), 'dist'));

  if (isProd) {
    const distDir = path.resolve(process.cwd(), 'dist');
    const htmlTemplate = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
    app.use(express.static(distDir, { index: false }));
    app.get('*', (req, res) => {
      const origin = (process.env.APP_URL || `${req.protocol}://${req.get('host')}`).replace(/\/+$/, '');
      const absOg = `${origin}/og-image.jpg`;
      const html = htmlTemplate
        .replace(/https:\/\/sathisarthi\.vercel\.app\/og-image\.jpg/g, absOg)
        .replace(/content="\/og-image\.jpg"/g, `content="${absOg}"`)
        .replace(/href="\/og-image\.jpg"/g, `href="${absOg}"`)
        .replace(/content="https:\/\/sathisarthi\.vercel\.app\/"/g, `content="${origin}/"`)
        .replace(/href="https:\/\/sathisarthi\.vercel\.app\/"/g, `href="${origin}/"`);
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

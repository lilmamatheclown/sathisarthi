import crypto from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { createApp } from './app';

let cachedApp: ReturnType<typeof createApp> | null = null;
let initError: unknown = null;

function getApp() {
  if (cachedApp) return cachedApp;
  if (initError) throw initError;
  try {
    cachedApp = createApp({ enableSsrHtml: true });
    return cachedApp;
  } catch (err) {
    initError = err;
    throw err;
  }
}

export default function handler(req: IncomingMessage, res: ServerResponse) {
  try {
    const app = getApp();
    return app(req as any, res as any);
  } catch (err) {
    const requestId = crypto.randomBytes(6).toString('hex');
    console.error(`[SathiSarthi Vercel Init Error] [reqId=${requestId}]`, err);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('X-Request-Id', requestId);
      res.end(
        JSON.stringify({
          error: 'Internal server error',
          message: 'Serverless API handler failed during startup.',
          requestId,
        })
      );
    }
  }
}

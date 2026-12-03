import fs from 'node:fs';
import path from 'node:path';
import type { Request } from 'express';
import { BLOG_ARTICLES } from '../src/data/cmsContent';
import { INITIAL_COMPANIONS } from '../src/data/sathiData';
import { Companion } from '../src/types/sathi';
import { parseLocationToRoute, resolveRouteSeoMeta } from '../src/utils/seoManager';

export function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function resolveRequestOrigin(req: Pick<Request, 'protocol' | 'get' | 'headers'>): string {
  const host = (req.get('x-forwarded-host') || req.get('host') || '').trim();
  const forwardedProto = String(req.headers['x-forwarded-proto'] || req.protocol || 'https')
    .split(',')[0]
    .trim()
    .toLowerCase();
  if (host) {
    const scheme =
      process.env.VERCEL === '1' || host.endsWith('.vercel.app') ? 'https' : forwardedProto || 'http';
    return `${scheme}://${host}`.replace(/\/+$/, '');
  }
  const envUrl = (process.env.APP_URL || process.env.VITE_APP_URL || '').trim();
  if (envUrl) return envUrl.replace(/\/+$/, '');
  return 'https://sathisarthi.vercel.app';
}

let cachedTemplateHtml: string | null = null;
let cachedTemplatePath: string | null = null;

export function loadBuiltHtmlTemplate(): string {
  const candidates = [
    path.resolve(process.cwd(), 'dist/index.html'),
    path.resolve(process.cwd(), '../dist/index.html'),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      if (cachedTemplateHtml && cachedTemplatePath === candidate && process.env.VERCEL === '1') {
        return cachedTemplateHtml;
      }
      cachedTemplateHtml = fs.readFileSync(candidate, 'utf8');
      cachedTemplatePath = candidate;
      return cachedTemplateHtml;
    }
  }
  const rawIndex = path.resolve(process.cwd(), 'index.html');
  if (fs.existsSync(rawIndex)) {
    return fs.readFileSync(rawIndex, 'utf8');
  }
  return `<!doctype html><html lang="en" prefix="og: https://ogp.me/ns#"><head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /><!-- SATHI_META_START --><title>SathiSarthi</title><!-- SATHI_META_END --></head><body><div id="root"></div></body></html>`;
}

export function renderRouteSeoHtml(
  htmlTemplate: string,
  pathname: string,
  search: string,
  origin: string,
  companions: Companion[] = INITIAL_COMPANIONS
): string {
  const parsed = parseLocationToRoute(pathname || '/', companions, search || '');
  const matchedCompanion =
    parsed.route === 'profile' && parsed.companionSlug
      ? companions.find(
          (c) =>
            c.slug.toLowerCase() === parsed.companionSlug?.toLowerCase() ||
            c.id.toLowerCase() === parsed.companionSlug?.toLowerCase()
        )
      : undefined;
  const matchedBlog =
    parsed.route === 'blog' && parsed.blogSlug
      ? BLOG_ARTICLES.find((b) => b.slug.toLowerCase() === parsed.blogSlug?.toLowerCase())
      : undefined;

  const meta = resolveRouteSeoMeta(
    {
      route: parsed.route,
      city: parsed.city || matchedCompanion?.city || 'Jaipur',
      companion: matchedCompanion,
      activitySlug: parsed.activitySlug,
      blogArticle: matchedBlog,
      legalKey: parsed.legalKey,
    },
    origin
  );

  const robots = meta.noindex ? 'noindex, nofollow' : 'index, follow';
  const themeColor = parsed.route === 'lgbtq' ? '#5b21b6' : '#a83223';

  const block = [
    '<!-- SATHI_META_START -->',
    `    <title>${escapeHtmlAttr(meta.title)}</title>`,
    `    <meta name="description" content="${escapeHtmlAttr(meta.description)}" />`,
    `    <meta name="keywords" content="${escapeHtmlAttr(meta.keywords)}" />`,
    `    <meta name="robots" content="${robots}" />`,
    `    <meta name="theme-color" content="${themeColor}" />`,
    `    <link rel="canonical" href="${escapeHtmlAttr(meta.canonicalUrl)}" />`,
    `    <link rel="image_src" href="${escapeHtmlAttr(meta.ogImage)}" />`,
    `    <meta property="og:url" content="${escapeHtmlAttr(meta.canonicalUrl)}" />`,
    `    <meta property="og:type" content="${meta.ogType}" />`,
    `    <meta property="og:locale" content="en_IN" />`,
    `    <meta property="og:site_name" content="SathiSarthi — Apni Vibe. Apne Log." />`,
    `    <meta property="og:title" content="${escapeHtmlAttr(meta.ogTitle)}" />`,
    `    <meta property="og:description" content="${escapeHtmlAttr(meta.ogDescription)}" />`,
    `    <meta property="og:image" content="${escapeHtmlAttr(meta.ogImage)}" />`,
    `    <meta property="og:image:url" content="${escapeHtmlAttr(meta.ogImage)}" />`,
    `    <meta property="og:image:secure_url" content="${escapeHtmlAttr(meta.ogImage)}" />`,
    `    <meta property="og:image:type" content="image/jpeg" />`,
    `    <meta property="og:image:width" content="1200" />`,
    `    <meta property="og:image:height" content="630" />`,
    `    <meta property="og:image:alt" content="${escapeHtmlAttr(meta.ogImageAlt)}" />`,
    `    <meta name="twitter:card" content="summary_large_image" />`,
    `    <meta name="twitter:url" content="${escapeHtmlAttr(meta.canonicalUrl)}" />`,
    `    <meta name="twitter:title" content="${escapeHtmlAttr(meta.ogTitle)}" />`,
    `    <meta name="twitter:description" content="${escapeHtmlAttr(meta.ogDescription)}" />`,
    `    <meta name="twitter:image" content="${escapeHtmlAttr(meta.ogImage)}" />`,
    `    <meta name="twitter:image:alt" content="${escapeHtmlAttr(meta.ogImageAlt)}" />`,
    '    <!-- SATHI_META_END -->',
  ].join('\n');

  let out = htmlTemplate;
  if (!/prefix="og:\s*https:\/\/ogp\.me\/ns#"/i.test(out)) {
    out = out.replace(/<html(\s+[^>]*?)?>/i, (m, attrs = '') =>
      m.includes('prefix=') ? m : `<html${attrs} prefix="og: https://ogp.me/ns#">`
    );
  }
  if (/<!-- SATHI_META_START -->[\s\S]*?<!-- SATHI_META_END -->/.test(out)) {
    return out.replace(
      /<!-- SATHI_META_START -->[\s\S]*?<!-- SATHI_META_END -->/,
      block
    );
  }
  return out.replace(/<title>[\s\S]*?<\/title>/i, block);
}

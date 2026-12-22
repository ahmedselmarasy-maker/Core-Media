/* /sitemap.xml and /robots.txt, always on the domain the visitor used. */
import { readFile } from 'node:fs/promises';
import { sitePages, originOf, escapeHtml } from '../lib/seo.mjs';

export default {
  async fetch(request) {
    const origin = originOf(request);
    const url = new URL(request.url);
    if (url.searchParams.get('type') === 'robots' || url.pathname === '/robots.txt') {
      return new Response(`User-agent: *\nDisallow: /admin.html\nDisallow: /api/\n\nSitemap: ${origin}/sitemap.xml\n`, {
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      });
    }
    const cms = JSON.parse(await readFile(new URL('../data/cms.json', import.meta.url), 'utf8'));
    const urls = ['/', ...sitePages(cms).map((page) => page.path)]
      .map((path) => `  <url><loc>${escapeHtml(origin + path)}</loc></url>`).join('\n');
    return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`, {
      headers: { 'Content-Type': 'application/xml; charset=utf-8' },
    });
  },
};

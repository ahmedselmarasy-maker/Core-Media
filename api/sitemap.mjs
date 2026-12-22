/* /sitemap.xml and /robots.txt, always on the domain the visitor used. */
import { readFile } from 'node:fs/promises';
import { staticPaths } from '../lib/site-pages.mjs';
import { sitePages, originOf, escapeHtml } from '../lib/seo.mjs';

export default {
  async fetch(request) {
    const origin = originOf(request);
    const url = new URL(request.url);
    if (url.searchParams.get('type') === 'robots' || url.pathname === '/robots.txt') {
      return new Response(`User-agent: *\nDisallow: /admin.html\nDisallow: /api/\nAllow: /api/playlist\n\nSitemap: ${origin}/sitemap.xml\n`, {
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      });
    }
    const cms = JSON.parse(await readFile(new URL('../data/cms.json', import.meta.url), 'utf8'));
    const translated = staticPaths().flatMap((pair) => [pair.ar, pair.en]);
    const urls = [...translated, ...sitePages(cms).map((page) => page.path)]
      .map((path) => `  <url><loc>${escapeHtml(origin + path)}</loc></url>`).join('\n');
    return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`, {
      headers: { 'Content-Type': 'application/xml; charset=utf-8' },
    });
  },
};

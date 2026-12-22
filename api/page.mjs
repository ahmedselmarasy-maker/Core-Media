/* Serves index.html on /about, /contact and /works/<section> with that page's own title,
   description and sharing data, so search engines and link previews see the right page. */
import { readFile } from 'node:fs/promises';
import { sitePages, originOf, escapeHtml } from '../lib/seo.mjs';

const root = new URL('../', import.meta.url);

export function renderPage(html, page, origin) {
  const title = escapeHtml(page.title);
  const description = escapeHtml(page.description);
  const url = escapeHtml(origin + page.path);
  const seo = `<title>${title}</title>
    <meta name="description" content="${description}" />
    <link rel="canonical" href="${url}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Core Media" />
    <meta property="og:locale" content="ar_EG" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${description}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:image" content="${escapeHtml(origin)}/og-image.jpg" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta name="twitter:card" content="summary_large_image" />`;
  return html.replace(/<!-- seo:start -->[\s\S]*?<!-- seo:end -->/, () => seo);
}

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const path = (url.searchParams.get('path') || url.pathname).replace(/\/+$/, '');
    const [html, cms] = await Promise.all([
      readFile(new URL('index.html', root), 'utf8'),
      readFile(new URL('data/cms.json', root), 'utf8').then(JSON.parse),
    ]);
    const page = sitePages(cms).find((entry) => entry.path === path);
    // Unknown or emptied section: send the visitor to the section chooser.
    if (!page) return new Response(null, { status: 302, headers: { Location: '/' } });
    return new Response(renderPage(html, page, originOf(request)), {
      headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=0, must-revalidate' },
    });
  },
};

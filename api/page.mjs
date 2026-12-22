/* Serves index.html on /about, /contact and /works/<section> with that page's own title,
   description and sharing data, so search engines and link previews see the right page. */
import { readFile } from 'node:fs/promises';
import { sitePages, originOf, escapeHtml } from '../lib/seo.mjs';
import { organization, breadcrumbs, jsonLd } from '../lib/company.mjs';
import { loadPlaylist } from './playlist.mjs';

const root = new URL('../', import.meta.url);

const PLAYLIST = /[?&]list=([\w-]+)/;
// Names of the section's videos, so the page says what it holds before any script runs.
async function videoNames(cms, category) {
  const items = (cms.site.galleryItems || []).filter((item) => item?.visible !== false && item.file && (item.category || 'other') === category.id);
  const lists = await Promise.all(items.map((item) => {
    const id = item.file.match(PLAYLIST)?.[1];
    if (!id) return [item.title];
    const timeout = new Promise((resolve) => { setTimeout(resolve, 3000, []); });
    return Promise.race([loadPlaylist(id).then((videos) => videos.map((video) => video.title)), timeout]).catch(() => []);
  }));
  return [...new Set(lists.flat().filter(Boolean))];
}

export function renderPage(html, page, origin, names = []) {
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
    <meta name="twitter:card" content="summary_large_image" />
    ${jsonLd(organization(origin), breadcrumbs(origin, [['الرئيسية', '/'], [page.name, page.path]]))}`;
  // The opened page's own title becomes its h1 instead of the landing page's.
  const heading = page.category ? 'portfolio-title' : `${page.path.slice(1)}-title`;
  let result = html.replace(/<!-- seo:start -->[\s\S]*?<!-- seo:end -->/, () => seo)
    .replace(/<h1 id="category-guide-title">([\s\S]*?)<\/h1>/, (_, text) => `<p class="cm-guide-title" id="category-guide-title">${text}</p>`)
    .replace(new RegExp(`<h2([^>]*data-cm="${heading}"[^>]*)>([\\s\\S]*?)</h2>`), (_, attributes, text) =>
      `<h1${attributes}>${page.category ? escapeHtml(page.name) : text}</h1>`);
  if (page.category) {
    result = result.replace('<p data-section-text></p>', () => `<p data-section-text>${escapeHtml(page.category.description)}</p>`)
      .replace(/(<div id="portfolio-groups"[^>]*>)/, (tag) => `${tag}<ul>${names.map((name) => `<li>${escapeHtml(name)}</li>`).join('')}</ul>`);
  }
  return result;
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
    const names = page.category ? await videoNames(cms, page.category) : [];
    return new Response(renderPage(html, page, originOf(request), names), {
      headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=0, s-maxage=1800, stale-while-revalidate=86400' },
    });
  },
};

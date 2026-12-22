/* Serves the service pages (/services/<slug>, /en/services/<slug>) and the English home (/en). */
import { renderSitePage } from '../lib/site-pages.mjs';
import { originOf } from '../lib/seo.mjs';

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const path = (url.searchParams.get('path') || url.pathname).replace(/\/+$/, '');
    const html = renderSitePage(path, originOf(request));
    if (!html) {
      return new Response('<!DOCTYPE html><html lang="ar" dir="rtl"><meta charset="utf-8"><title>الصفحة مش موجودة | Core Media</title><p>الصفحة مش موجودة. <a href="/">ارجع للصفحة الرئيسية</a></p>', {
        status: 404, headers: { 'Content-Type': 'text/html; charset=utf-8' },
      });
    }
    return new Response(html, {
      headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=0, must-revalidate' },
    });
  },
};

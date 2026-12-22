import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import page from '../api/page.mjs';
import sitemap from '../api/sitemap.mjs';
import { cleanTitle } from '../api/playlist.mjs';

// YouTube view counts never reach the site as part of a client's name.
for (const [raw, expected] of [
  ['مركز الفيروز, لا مشاهدات - تشغيل فيديو Shorts', 'مركز الفيروز'],
  ['Bono 3, مشاهدتان (2) - تشغيل فيديو Shorts', 'Bono 3'],
  ['د آيه1, مشاهدة واحدة - تشغيل فيديو Shorts', 'د آيه1'],
  ['Clip, 1,234 views - play Short', 'Clip'],
  ['درس, الجزء الأول', 'درس, الجزء الأول'],
]) assert.equal(cleanTitle(raw), expected);

const get = (handler, path) => handler.fetch(new Request(`https://example.com${path}`, { headers: { 'x-forwarded-host': 'example.com' } }));
let res = await get(page, '/api/page?path=/works/medical');
let html = await res.text();
assert.equal(res.status, 200);
assert.match(html, /<title>طبي \| أعمال Core Media<\/title>/);
assert.match(html, /<link rel="canonical" href="https:\/\/example\.com\/works\/medical"/);
assert.equal(html.match(/<title>/g).length, 1);
res = await get(page, '/about');
assert.match(await res.text(), /<title>من نحن/);
res = await get(page, '/api/page?path=/works/restaurants');
assert.equal(res.status, 302, 'An empty section returns to the landing page');

const xml = await (await get(sitemap, '/api/sitemap')).text();
assert.ok(xml.includes('https://example.com/works/lectures') && !xml.includes('/works/restaurants'));
assert.match(await (await get(sitemap, '/api/sitemap?type=robots')).text(), /Sitemap: https:\/\/example\.com\/sitemap\.xml/);

const context = { window: {} };
vm.runInNewContext(fs.readFileSync(new URL('../client-groups.js', import.meta.url), 'utf8'), context);
const groups = context.window.cmClients.group(
  ['د محمدشوقي1', 'د محمد شوقي 2', 'Arkid2', 'اركيد', 'شرح | فيزياء | د. أحمد السنباوي', 'مس ريهام'], (title) => title);
assert.deepEqual(Array.from(groups, (g) => [g.label, g.items.length].join(':')),
  ['د محمد شوقي:2', 'اركيد:2', 'د. أحمد السنباوي:1', 'مس ريهام:1']);
console.log('PASS: clean titles, page titles, empty sections, sitemap, robots, client grouping.');

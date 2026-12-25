import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import page from '../api/page.mjs';
import site from '../api/site.mjs';
import sitemap from '../api/sitemap.mjs';
import { applyOverrides, cleanTitle, collectPlaylistVideos, loadCoreReels, markShorts } from '../api/playlist.mjs';

// YouTube view counts never reach the site as part of a client's name.
for (const [raw, expected] of [
  ['مركز الفيروز, لا مشاهدات - تشغيل فيديو Shorts', 'مركز الفيروز'],
  ['Bono 3, مشاهدتان (2) - تشغيل فيديو Shorts', 'Bono 3'],
  ['د آيه1, مشاهدة واحدة - تشغيل فيديو Shorts', 'د آيه1'],
  ['Clip, 1,234 views - play Short', 'Clip'],
  ['د. محمد شوقي | علاج الخشونة، ١٢ مشاهدة - تشغيل فيديو Shorts', 'د. محمد شوقي | علاج الخشونة'],
  ['د. محمد شوقي | علاج الخشونة • 3 آلاف مشاهدة', 'د. محمد شوقي | علاج الخشونة'],
  ['درس, الجزء الأول', 'درس, الجزء الأول'],
]) assert.equal(cleanTitle(raw), expected);

// Playlists of full-length videos, renamed videos and replaced uploads.
const lockup = { lockupViewModel: { contentId: '4fGmSfsDaIg', contentType: 'LOCKUP_CONTENT_TYPE_VIDEO',
  metadata: { lockupMetadataViewModel: { title: { content: 'شرح التوالي' } } } } };
assert.deepEqual(collectPlaylistVideos([lockup], 'PL1234567890'), [{ id: '4fGmSfsDaIg', title: 'شرح التوالي' }]);
assert.deepEqual(await markShorts([{ id: 'a' }, { id: 'b' }], 'PL1234567890', async () => [{ id: 'b' }]), [{ id: 'a' }, { id: 'b', short: true }]);
assert.deepEqual(applyOverrides([{ id: 'refused', title: 'x' }, { id: 'keep', title: 'y' }], { hidden: ['refused'] }).map((v) => v.id), ['keep']);
assert.deepEqual(applyOverrides([{ id: 'old', title: 'x' }, { id: 'keep', title: 'y' }], { names: { keep: 'z' }, replacedBy: { old: 'new' } }),
  [{ id: 'keep', title: 'z' }]);

// Core's own reels: the channel's uploads by title, plus the playlist, once each.
const reel = { id: 'new', title: 'كور ميديا | جديد' }, listed = { id: 'old', title: 'كور ميديا | قديم' };
const lists = { UUKDzLCZKhhWu2YBNsHUjIUQ: [reel, { id: 'client', title: 'د. محمد | كور ميديا | عنوان' }, listed], PLCsOqA2hXOEI: [listed, { id: 'extra', title: 'كواليس' }] };
assert.deepEqual((await loadCoreReels(async (id) => lists[id])).map((video) => video.id), ['new', 'old', 'extra']);
const without = (missing) => async (id) => { if (id === missing) throw new Error('test: list unavailable'); return lists[id]; };
assert.deepEqual((await loadCoreReels(without('UUKDzLCZKhhWu2YBNsHUjIUQ'))).map((video) => video.id), ['old', 'extra']);
assert.deepEqual((await loadCoreReels(without('PLCsOqA2hXOEI'))).map((video) => video.id), ['new', 'old']);

const get = (handler, path) => handler.fetch(new Request(`https://example.com${path}`, { headers: { 'x-forwarded-host': 'example.com' } }));
let res = await get(page, '/api/page?path=/works/medical');
let html = await res.text();
assert.equal(res.status, 200);
assert.match(html, /<title>تصوير فيديوهات للدكاترة والعيادات \| كور ميديا Core Media<\/title>/);
assert.match(html, /<link rel="canonical" href="https:\/\/example\.com\/works\/medical"/);
assert.equal(html.match(/<title>/g).length, 1);
res = await get(page, '/about');
assert.match(await res.text(), /<title>من نحن/);
res = await get(page, '/api/page?path=/works/other-projects');
assert.equal(res.status, 302, 'An empty section returns to the landing page');

const xml = await (await get(sitemap, '/api/sitemap')).text();
assert.ok(xml.includes('https://example.com/works/lectures') && xml.includes('/works/restaurants') && !xml.includes('/works/other-projects'));
assert.match(await (await get(sitemap, '/api/sitemap?type=robots')).text(), /Sitemap: https:\/\/example\.com\/sitemap\.xml/);

// Every address in the sitemap opens, has one h1 and one title, and translations point at each other.
const robots = await (await get(sitemap, '/api/sitemap?type=robots')).text();
assert.match(robots, /Allow: \/api\/playlist/);
const titles = new Set();
for (const path of [...xml.matchAll(/<loc>https:\/\/example\.com([^<]*)<\/loc>/g)].map((match) => match[1])) {
  if (path === '/') continue;
  const handler = /^\/(en|services)/.test(path) ? site : page;
  const response = await get(handler, path);
  const text = await response.text();
  assert.equal(response.status, 200, path);
  assert.equal(text.match(/<h1[ >]/g).length, 1, path);
  const title = text.match(/<title>(.*?)<\/title>/)[1];
  assert.ok(!titles.has(title), `Repeated title ${title}`);
  titles.add(title);
  JSON.parse(text.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1]);
  for (const [, href] of text.matchAll(/hreflang="(?:ar|en)" href="https:\/\/example\.com([^"]*)"/g)) assert.ok(xml.includes(`example.com${href}<`), href);
}
assert.ok(titles.size > 20);
assert.equal((await get(site, '/services/nothing')).status, 404);
const { SERVICES, SAMPLES } = await import('../lib/services.mjs');
for (const service of SERVICES) for (const id of service.samples) assert.ok(xml.includes(`/works/${SAMPLES[id].works}<`), id);

const context = { window: {} };
vm.runInNewContext(fs.readFileSync(new URL('../client-groups.js', import.meta.url), 'utf8'), context);
const groups = context.window.cmClients.group(
  ['د محمدشوقي1', 'د محمد شوقي 2', 'Arkid2', 'اركيد', 'شرح | فيزياء | د. أحمد السنباوي', 'مس ريهام'], (title) => title);
assert.deepEqual(Array.from(groups, (g) => [g.label, g.items.length].join(':')),
  ['د محمد شوقي:2', 'اركيد:2', 'د. أحمد السنباوي:1', 'مس ريهام:1']);
assert.equal(context.window.cmClients.group(['أ. محمود قابيل | ملخص', 'مستر محمود قابيل3'], (t) => t).length, 1);
const parse = (name) => ({ ...context.window.cmClients.parse(name) });
assert.deepEqual(parse('د. محمد شوقي | علاج الخشونة'), { client: 'د. محمد شوقي', title: 'علاج الخشونة' });
assert.deepEqual(parse('شرح التوالي | فيزياء 3 ثانوي | د. أحمد السنباوي'), { client: 'د. أحمد السنباوي', title: 'شرح التوالي · فيزياء 3 ثانوي' });
assert.deepEqual(parse('Bono | إعلان الافتتاح'), { client: 'Bono', title: 'إعلان الافتتاح' });
assert.deepEqual(parse('د محمد شوقي14'), { client: 'د محمد شوقي', title: '' });
assert.deepEqual(parse('كور ميديا | دكتور وعايز عيادتك تظهر بشكل احترافي؟'), { client: 'كور ميديا', title: 'دكتور وعايز عيادتك تظهر بشكل احترافي؟' });
console.log('PASS: clean titles, page titles, empty sections, sitemap, robots, client grouping.');

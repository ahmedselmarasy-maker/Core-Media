/* Public, read-only playlist discovery.
   Prefer YouTube Data API when configured; otherwise read the public playlist page. */
import { readFile } from 'node:fs/promises';

const ID_RE = /^[A-Za-z0-9_-]{10,100}$/;
const VIDEO_RE = /^[A-Za-z0-9_-]{11}$/;
// YouTube's automatic list of every public Short on the Core Media Production channel.
const CORE_SHORTS_LIST = 'UUSHKDzLCZKhhWu2YBNsHUjIUQ';
// Core Media's own reels. New ones are published straight to the channel, so this section
// also takes every public upload whose title starts with the company name.
const CORE_REELS_LIST = 'PLCsOqA2hXOEI';
const CORE_UPLOADS_LIST = 'UUKDzLCZKhhWu2YBNsHUjIUQ';
const CORE_TITLE = /^\s*كور ميديا\s*\|/;
const cacheHeaders = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'public, max-age=0, s-maxage=1800, stale-while-revalidate=86400',
};
// Short enough for a reel to show within minutes of its publishing time.
const REELS_CACHE = 'public, max-age=0, s-maxage=120, stale-while-revalidate=60';
const json = (body, status = 200, cacheControl = cacheHeaders['Cache-Control']) => new Response(JSON.stringify(body), {
  status, headers: { ...cacheHeaders, 'Cache-Control': status === 200 ? cacheControl : 'no-store' },
});

function parseInitialData(html) {
  const marker = 'var ytInitialData = ';
  const markerAt = html.indexOf(marker);
  if (markerAt < 0) throw new Error('YouTube playlist data was not found');
  const start = html.indexOf('{', markerAt + marker.length);
  if (start < 0) throw new Error('YouTube playlist data is incomplete');
  let depth = 0, inString = false, escaped = false;
  for (let i = start; i < html.length; i += 1) {
    const char = html[i];
    if (inString) {
      if (escaped) escaped = false;
      else if (char === '\\') escaped = true;
      else if (char === '"') inString = false;
      continue;
    }
    if (char === '"') inString = true;
    else if (char === '{') depth += 1;
    else if (char === '}') {
      depth -= 1;
      if (depth === 0) return JSON.parse(html.slice(start, i + 1));
    }
  }
  throw new Error('YouTube playlist data could not be parsed');
}

// Shorts titles arrive as "<title>, <view count> - play Short"; keep only the title.
// View counts must never show on the site, whichever separator YouTube uses.
export function cleanTitle(value) {
  return String(value || '')
    .replace(/\s*-\s*(?:play Short|تشغيل فيديو Shorts)$/i, '')
    .replace(/\s*[,،·•|–-]\s*(?:(?:no|[\d.,]+\s*(?:thousand|million|[KMB])?)\s+views?|(?:لا\s+)?مشاهد\S*(?:\s+\S+)?|[\d.,\u0660-\u0669]+\s*(?:ألف|آلاف|مليون)?\s*مشاهد\S*)$/i, '')
    .trim();
}
function rendererTitle(renderer) {
  const title = renderer?.title;
  if (typeof title?.simpleText === 'string') return cleanTitle(title.simpleText);
  if (Array.isArray(title?.runs)) return cleanTitle(title.runs.map((run) => run?.text || '').join(''));
  return cleanTitle(renderer?.accessibilityText);
}
// data/video-overrides.json: `hidden` videos never show (the client refused them),
// names to show instead of the YouTube title, and old
// uploads to hide because the same video now exists under a newer id.
export function applyOverrides(videos, { names = {}, replacedBy = {}, hidden = [] } = {}) {
  return videos.filter((video) => !Object.hasOwn(replacedBy, video.id) && !hidden.includes(video.id))
    .map((video) => (Object.hasOwn(names, video.id) ? { ...video, title: names[video.id] } : video));
}
async function readOverrides() {
  try { return JSON.parse(await readFile(new URL('../data/video-overrides.json', import.meta.url), 'utf8')); }
  catch (error) { console.error('Unable to read video overrides', error); return {}; }
}
export function collectPlaylistVideos(data, playlistId) {
  const videos = [], seen = new Set();
  const add = (id, title, short = false) => {
    if (!VIDEO_RE.test(String(id || '')) || seen.has(id)) return;
    seen.add(id);
    videos.push({ id, title: cleanTitle(title) || `فيديو ${videos.length + 1}`, ...(short ? { short } : {}) });
  };
  const visit = (node) => {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) { for (const item of node) visit(item); return; }
    const shorts = node.shortsLockupViewModel;
    if (shorts) {
      const findReel = (value) => {
        if (!value || typeof value !== 'object') return;
        if (Array.isArray(value)) { for (const item of value) findReel(item); return; }
        const endpoint = value.reelWatchEndpoint;
        if (endpoint?.playlistId === playlistId) add(endpoint.videoId, shorts.accessibilityText, true);
        for (const child of Object.values(value)) findReel(child);
      };
      findReel(shorts);
    }
    for (const key of ['playlistVideoRenderer', 'playlistPanelVideoRenderer']) {
      const renderer = node[key];
      if (renderer) {
        const endpoint = renderer.navigationEndpoint?.watchEndpoint;
        if (!endpoint?.playlistId || endpoint.playlistId === playlistId) add(renderer.videoId, rendererTitle(renderer));
      }
    }
    // Current layout of playlists that hold full-length videos.
    const lockup = node.lockupViewModel;
    if (lockup?.contentType === 'LOCKUP_CONTENT_TYPE_VIDEO') {
      add(lockup.contentId, lockup.metadata?.lockupMetadataViewModel?.title?.content);
    }
    for (const child of Object.values(node)) visit(child);
  };
  visit(data);
  return videos.slice(0, 250);
}
// YouTube sometimes answers one request badly and the next one fine.
async function fromPublicPlaylistPage(playlistId) {
  try { return await readPublicPlaylistPage(playlistId); }
  catch (_) { return readPublicPlaylistPage(playlistId); }
}
async function readPublicPlaylistPage(playlistId) {
  const response = await fetch(`https://www.youtube.com/playlist?list=${encodeURIComponent(playlistId)}`, {
    headers: { 'User-Agent': 'Mozilla/5.0 (compatible; CoreMediaPortfolio/1.0)', 'Accept-Language': 'ar,en;q=0.9' },
    signal: AbortSignal.timeout(6000),
  });
  if (!response.ok) throw new Error(`YouTube playlist page returned ${response.status}`);
  const videos = collectPlaylistVideos(parseInitialData(await response.text()), playlistId);
  if (!videos.length) throw new Error('No public videos were found in this playlist');
  return videos;
}
// Playlists that mix Shorts with full-length videos do not say which is which.
export async function markShorts(videos, playlistId, readList = fromPublicPlaylistPage) {
  if (playlistId === CORE_SHORTS_LIST || videos.every((video) => video.short)) return videos;
  try {
    const shorts = new Set((await readList(CORE_SHORTS_LIST)).map((video) => video.id));
    return videos.map((video) => (shorts.has(video.id) ? { ...video, short: true } : video));
  } catch (error) { console.error('Unable to read the Shorts list', error); return videos; }
}
async function fromYouTubeApi(playlistId, key) {
  let nextPage = '';
  const videos = [], seen = new Set();
  for (let page = 0; page < 5; page += 1) {
    const url = new URL('https://www.googleapis.com/youtube/v3/playlistItems');
    url.searchParams.set('part', 'snippet,contentDetails');
    url.searchParams.set('playlistId', playlistId);
    url.searchParams.set('maxResults', '50');
    url.searchParams.set('key', key);
    if (nextPage) url.searchParams.set('pageToken', nextPage);
    const response = await fetch(url.toString(), { signal: AbortSignal.timeout(10000) });
    if (!response.ok) throw new Error(`YouTube Data API returned ${response.status}`);
    const data = await response.json();
    for (const item of data.items || []) {
      const id = item?.contentDetails?.videoId || item?.snippet?.resourceId?.videoId;
      const title = String(item?.snippet?.title || '').trim();
      if (VIDEO_RE.test(String(id || '')) && !seen.has(id) && !['Private video', 'Deleted video'].includes(title)) {
        seen.add(id); videos.push({ id, title: title || `فيديو ${videos.length + 1}` });
      }
    }
    nextPage = data.nextPageToken || '';
    if (!nextPage) break;
  }
  if (!videos.length) throw new Error('No public videos were found in this playlist');
  return videos;
}
async function readList(playlistId) {
  if (process.env.YOUTUBE_API_KEY) {
    try { return await fromYouTubeApi(playlistId, process.env.YOUTUBE_API_KEY); }
    catch (_) { /* read the public page instead */ }
  }
  return fromPublicPlaylistPage(playlistId);
}
// Newest uploads first, then whatever else the playlist holds. Either list may fail alone.
export async function loadCoreReels(read = readList) {
  const [uploads, playlist] = await Promise.allSettled([read(CORE_UPLOADS_LIST), read(CORE_REELS_LIST)]);
  for (const result of [uploads, playlist]) if (result.status === 'rejected') console.error('Unable to read a Core reels list', result.reason);
  const reels = [...(uploads.value || []).filter((video) => CORE_TITLE.test(video.title)), ...(playlist.value || [])];
  if (!reels.length) throw new Error('No public videos were found in this playlist');
  return [...new Map(reels.map((video) => [video.id, video])).values()];
}
// Every visible video of a playlist: { id, title, short }.
export async function loadPlaylist(playlistId) {
  const videos = playlistId === CORE_REELS_LIST ? await loadCoreReels() : await readList(playlistId);
  return applyOverrides(await markShorts(videos, playlistId), await readOverrides());
}
export default {
  async fetch(request) {
    if (request.method !== 'GET') return json({ error: 'Method not allowed' }, 405);
    const playlistId = new URL(request.url).searchParams.get('id') || '';
    if (!ID_RE.test(playlistId)) return json({ error: 'Invalid playlist ID' }, 400);
    try {
      return json({ videos: await loadPlaylist(playlistId), playlistId }, 200, playlistId === CORE_REELS_LIST ? REELS_CACHE : undefined);
    } catch (error) {
      return json({ error: error?.message || 'Unable to read YouTube playlist' }, 502);
    }
  },
};

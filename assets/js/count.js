// Counts a page being opened and a Play button being tapped. It sends two words
// ("view mancala") to our own counter and nothing else: no cookie, no identifier,
// nothing kept in the browser. Off until COUNT_URL is set in site-config.js.
// What the counter keeps: services/visit-counter/worker.js. The promise: privacy.html.
import { COUNT_URL, REVIEW_BUILD } from './site-config.js';

export const LIVE_HOST = 'ontheaverages.com';

// Names a link we post may end with, as in ontheaverages.com/?from=facebook. A fixed list, so
// nothing else in an address is ever sent. The counter keeps the same list; a unit test compares them.
export const SOURCES = ['facebook', 'instagram', 'threads', 'tiktok', 'youtube', 'x', 'reddit', 'bluesky', 'discord', 'linkedin', 'pinterest',
  'facebook-ad', 'instagram-ad', 'tiktok-ad', 'youtube-ad', 'reddit-ad', 'google-ad', 'email', 'text', 'qr', 'itch', 'kofi', 'press', 'friend'];

/** Count only on the real site, for real visitors who haven't asked not to be counted. */
export function shouldCount(win, url = COUNT_URL, review = REVIEW_BUILD) {
  const nav = win?.navigator ?? {};
  if (!/^https:\/\/[a-z0-9.-]+\/c$/.test(url) || review) return false;
  if (win.location?.hostname !== LIVE_HOST) return false;                       // not local copies, previews or mirrors
  if (nav.globalPrivacyControl === true) return false;                         // Global Privacy Control
  if ([nav.doNotTrack, win.doNotTrack, nav.msDoNotTrack].some((v) => v === '1' || v === 'yes')) return false;
  if (nav.webdriver) return false;                                             // automated browsers, including our own tests
  return true;
}

/** Add one to today's tally. Never throws and never waits. */
export function count(kind, id, win = globalThis.window, url = COUNT_URL) {
  try {
    if (!shouldCount(win, url) || !/^[a-z0-9][a-z0-9-]{0,39}$/.test(id ?? '')) return false;
    win.fetch(url, { method: 'POST', body: JSON.stringify({ k: kind, id }), headers: { 'content-type': 'text/plain' }, mode: 'cors', credentials: 'omit', keepalive: true, referrerPolicy: 'no-referrer' }).catch(() => {});
    return true;
  } catch { return false; }
}

/** One view for this page, then one "play" for each tap on a Play button (a link with data-play="<game id>"). */
export function countPage(id, win = globalThis.window) {
  count('view', id, win);
  win?.document?.addEventListener('click', (e) => {
    const a = e.target?.closest?.('a[data-play]');
    if (a) count('play', a.getAttribute('data-play'), win);
  });
}

// Pages whose address isn't the game's id. The Brawler was named Bottom Tier after its id was published, and ids never change.
const RENAMED = { 'bottom-tier': 'brawler' };

/** Which tally this page belongs to: "home", "games", or a game's id for its own page. */
export function pageId(location) {
  const name = (location?.pathname ?? '').split('/').pop().replace(/\.html$/, '');
  if (name === '' || name === 'index') return 'home';
  if (name === 'game') return new URLSearchParams(location.search).get('id') ?? '';
  return RENAMED[name] ?? name;
}

/** The posted link someone arrived by ("facebook"), or "" if there is none or we don't know the name. */
export function sourceId(location) {
  const name = (new URLSearchParams(location?.search ?? '').get('from') ?? '').trim().toLowerCase();
  return SOURCES.includes(name) ? name : '';
}

/** Count the link once, then take it off the address so a reload or a shared copy doesn't count it again. */
export function countSource(win = globalThis.window, url = COUNT_URL) {
  const from = sourceId(win?.location);
  if (!from || !count('from', from, win, url)) return false;
  try {
    const q = new URLSearchParams(win.location.search);
    q.delete('from');
    win.history.replaceState(win.history.state, '', win.location.pathname + (q.size ? `?${q}` : '') + (win.location.hash ?? ''));
  } catch { /* the address keeps its ending; nothing else depends on it */ }
  return true;
}

export function startCounting(win = globalThis.window) {
  countPage(pageId(win?.location), win);
  countSource(win);
}

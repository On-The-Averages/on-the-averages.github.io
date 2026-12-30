// Small DOM helpers shared by pages. No framework; text is always set via
// textContent so catalog data can never inject markup.

import { STATUSES, isPlayable, isPreviewAllowed, shortDate } from './catalog.js';
import { REVIEW_BUILD } from './site-config.js';
import { setupInstall } from './install.js';
import { startCounting } from './count.js';

export function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'class') node.className = v;
    else if (k === 'text') node.textContent = v;
    else if (k === 'style') node.style.cssText = v;
    else if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
    else node.setAttribute(k, v === true ? '' : v);
  }
  for (const c of children.flat()) if (c != null && c !== false) node.append(c);
  return node;
}

const localPreview = isPreviewAllowed(globalThis.location);
/** Unpublished entries are listed in local preview or in a private review build. */
export const preview = REVIEW_BUILD || localPreview;

/** Carry ?preview=1 through internal links while previewing locally. */
export function link(href) {
  if (!localPreview) return href; // review builds need no query flag
  const [path, hash] = href.split('#');
  return path + (path.includes('?') ? '&' : '?') + 'preview=1' + (hash ? `#${hash}` : '');
}

/** A game's own landing page if it has one, otherwise the generic page. */
export function gameHref(game) {
  return link(game.landing ?? `game.html?id=${encodeURIComponent(game.id)}`);
}

export function statusBadge(status) {
  return el('span', { class: `badge badge--${status}`, text: STATUSES[status] ?? STATUSES['in-development'] });
}

/** One dated line: what's new in a game people can play, or where an unreleased one stands. */
export function newsLine(game) {
  if (!game.news) return null;
  const what = isPlayable(game, { preview }) ? 'New' : 'Where it stands';
  return el('p', { class: 'news' },
    el('strong', { text: game.updated ? `${what}, ${shortDate(game.updated)}: ` : `${what}: ` }), game.news);
}

function initials(title) {
  return title.split(/\s+/).filter((w) => /^[A-Za-z0-9]/.test(w) && !/^(of|the|and|a)$/i.test(w)).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || '·';
}

export function artwork(game, { eager = false } = {}) {
  if (game.artwork.src) {
    return el('div', { class: 'art' }, el('img', { src: game.artwork.src, alt: game.artwork.alt || '', loading: eager ? 'eager' : 'lazy' }));
  }
  return el(
    'div',
    { class: 'art art--placeholder', style: `--accent:${game.accent}`, role: 'img', 'aria-label': `Artwork placeholder for ${game.title}` },
    el('span', { class: 'art-initials', 'aria-hidden': 'true', text: initials(game.title) }),
    el('span', { class: 'art-label', 'aria-hidden': 'true', text: 'Artwork placeholder' }),
  );
}

export function setupChrome() {
  setupInstall();
  startCounting();
  const here = location.pathname.split('/').pop() || 'index.html';
  for (const a of document.querySelectorAll('.site-nav a')) {
    const target = a.getAttribute('href');
    if (target === here || (here === 'game.html' && target === 'games.html')) a.setAttribute('aria-current', 'page');
    a.href = link(target);
  }
  for (const a of document.querySelectorAll('a.wordmark')) a.href = link(a.getAttribute('href'));
  if (preview) {
    const banner = el(
      'div',
      { class: 'banner banner--preview', role: 'note' },
      el('div', { class: 'wrap' },
        el('span', { class: 'tag', text: REVIEW_BUILD ? 'Private review build' : 'Local preview' }),
        el('span', { text: REVIEW_BUILD
          ? 'Not a public release. Shows unpublished catalog entries for review. Feedback and telemetry stay local.'
          : 'Showing unpublished catalog entries. Visitors never see this view; it only works on localhost.' }),
        REVIEW_BUILD ? null : el('a', { href: location.pathname.split('/').pop() || 'index.html', text: 'Exit preview' }),
      ),
    );
    document.querySelector('.site-header')?.after(banner);
  }
}

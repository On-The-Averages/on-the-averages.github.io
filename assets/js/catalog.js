// Game catalog: normalization, validation and visibility/playability rules.
// Pure module (no DOM) so it runs in the browser and under `node --test`.

export const STATUSES = Object.freeze({
  playable: 'Playable',
  experimental: 'Experimental',
  'coming-soon': 'Coming Soon',
  'in-development': 'In Development',
});

export const VISIBILITIES = Object.freeze(['published', 'unpublished']);

const ID_PATTERN = /^[a-z0-9][a-z0-9-]{0,63}$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const LANDING_PATTERN = /^[a-z0-9-]+\.html$/; // a page of our own, at the site root
const COLOR_PATTERN = /^#[0-9a-fA-F]{6}$/;

function text(value, max = 600) {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

/**
 * A play/artwork URL is safe if it is an absolute https URL, or a relative
 * same-site path without traversal. Everything else (javascript:, data:,
 * http:, protocol-relative //host, backslashes) is rejected.
 */
export function isSafeUrl(value) {
  if (typeof value !== 'string') return false;
  const url = value.trim();
  if (!url || url.length > 500 || /[\s\\]/.test(url)) return false;
  if (url.startsWith('//')) return false;
  if (/^[a-z][a-z0-9+.-]*:/i.test(url)) {
    try {
      return new URL(url).protocol === 'https:';
    } catch {
      return false;
    }
  }
  return !url.split(/[/?#]/).includes('..');
}

/**
 * Normalize one raw catalog entry. Returns { game, problems } where game is
 * null if the entry cannot be used at all (missing/invalid id or title).
 * Missing optional fields fall back to the most conservative value.
 */
export function normalizeGame(raw, index = 0) {
  const problems = [];
  const where = `games[${index}]`;
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { game: null, problems: [`${where}: entry is not an object`] };
  }
  const id = text(raw.id, 64);
  if (!ID_PATTERN.test(id)) {
    return { game: null, problems: [`${where}: "id" must be lowercase letters, digits and dashes`] };
  }
  const title = text(raw.title, 80);
  if (!title) return { game: null, problems: [`${id}: "title" is required`] };

  let status = raw.status;
  if (!(status in STATUSES)) {
    if (status !== undefined) problems.push(`${id}: unknown status "${status}", using in-development`);
    status = 'in-development';
  }

  let visibility = raw.visibility;
  if (!VISIBILITIES.includes(visibility)) {
    if (visibility !== undefined) problems.push(`${id}: unknown visibility "${visibility}", using unpublished`);
    visibility = 'unpublished';
  }

  let playUrl = null;
  if (raw.playUrl != null && raw.playUrl !== '') {
    if (isSafeUrl(raw.playUrl)) playUrl = raw.playUrl.trim();
    else problems.push(`${id}: playUrl rejected as unsafe`);
  }

  const art = raw.artwork && typeof raw.artwork === 'object' ? raw.artwork : {};
  let artworkSrc = null;
  if (art.src) {
    if (isSafeUrl(art.src)) artworkSrc = art.src.trim();
    else problems.push(`${id}: artwork.src rejected as unsafe`);
  }

  const updated = DATE_PATTERN.test(raw.updated ?? '') ? raw.updated : null;
  if (raw.updated && !updated) problems.push(`${id}: "updated" must be YYYY-MM-DD, ignoring`);

  return {
    problems,
    game: {
      id,
      title,
      tagline: text(raw.tagline, 140),
      description: text(raw.description, 1200),
      genre: text(raw.genre, 60) || 'Genre to be announced',
      status,
      visibility,
      playApproved: raw.playApproved === true,
      playUrl,
      playLabel: text(raw.playLabel, 40) || 'Play',
      playExternal: !!playUrl && /^https:/i.test(playUrl),
      buildVersion: text(raw.buildVersion, 40) || null,
      updated,
      artwork: { src: artworkSrc, alt: text(art.alt, 200), ...Object.fromEntries(['poster', 'dot', 'preview'].map((k) => [k, isSafeUrl(art[k]) ? art[k].trim() : null])) },
      accent: COLOR_PATTERN.test(raw.accent ?? '') ? raw.accent : '#6b6a5e',
      landing: LANDING_PATTERN.test(raw.landing ?? '') ? raw.landing : null,
      note: text(raw.note, 120),
      news: text(raw.news, 200),
      shots: (Array.isArray(raw.shots) ? raw.shots : []).filter((s) => s && isSafeUrl(s.src) && text(s.alt))
        .map((s) => ({ src: s.src.trim(), alt: text(s.alt, 240), caption: text(s.caption, 120) })),
      platforms: Array.isArray(raw.platforms) ? raw.platforms.map((p) => text(p, 30)).filter(Boolean) : [],
      devNotes: Array.isArray(raw.devNotes) ? raw.devNotes.map((n) => text(n, 300)).filter(Boolean) : [],
      placeholder: raw.placeholder !== false,
      internal: raw.internal === true,
    },
  };
}

/** Normalize a whole catalog document. Never throws. */
export function normalizeCatalog(doc) {
  const problems = [];
  const games = [];
  const list = doc && Array.isArray(doc.games) ? doc.games : null;
  if (!list) return { games, problems: ['catalog: expected an object with a "games" array'] };
  const seen = new Set();
  list.forEach((raw, i) => {
    const { game, problems: p } = normalizeGame(raw, i);
    problems.push(...p);
    if (!game) return;
    if (seen.has(game.id)) {
      problems.push(`${game.id}: duplicate id, later entry ignored`);
      return;
    }
    seen.add(game.id);
    games.push(game);
  });
  return { games, problems };
}

/** Listed on the site? Published games always; unpublished only in local preview. */
export function isListed(game, { preview = false } = {}) {
  return game.visibility === 'published' || (preview && game.visibility === 'unpublished');
}

/**
 * Show a Play button? Requires explicit approval, a playable/experimental
 * status, and a safe URL. Approval is never implied by visibility.
 */
export function isPlayable(game, opts = {}) {
  return (
    isListed(game, opts) &&
    game.playApproved === true &&
    (game.status === 'playable' || game.status === 'experimental') &&
    isSafeUrl(game.playUrl)
  );
}

export function visibleGames(games, opts = {}) {
  return games.filter((g) => isListed(g, opts));
}

/** "December 29", for a YYYY-MM-DD date. Read as a plain calendar day, so it's the same in every time zone. */
export function shortDate(ymd) {
  return new Date(`${ymd}T00:00:00Z`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' });
}

/** Preview mode is only honored on a local development host. */
export function isPreviewAllowed(location) {
  if (!location) return false;
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  return local && new URLSearchParams(location.search).get('preview') === '1';
}

export async function loadCatalog(fetchImpl = globalThis.fetch, url = 'data/games.json') {
  try {
    const res = await fetchImpl(url, { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return { ...normalizeCatalog(await res.json()), error: null };
  } catch (err) {
    return { games: [], problems: [], error: `Catalog unavailable (${err.message})` };
  }
}

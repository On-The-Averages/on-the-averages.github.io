import { loadCatalog, visibleGames, isPlayable, STATUSES } from '../catalog.js';
import { el, preview, gameHref, statusBadge, newsLine, artwork, setupChrome } from '../ui.js';

setupChrome();

const grid = document.getElementById('game-grid');
const filters = document.getElementById('filters');
const count = document.getElementById('game-count');
let current = 'all';
let games = [];

function card(game) {
  const playable = isPlayable(game, { preview });
  const detail = gameHref(game);
  return el('li', {},
    el('article', { class: 'card', 'data-game-id': game.id },
      artwork(game),
      game.visibility !== 'published' ? el('span', { class: 'ribbon', text: 'Unpublished' }) : null,
      el('div', { class: 'card-body' },
        el('h3', {}, el('a', { href: detail, text: game.title })),
        el('p', { text: game.tagline || game.description.slice(0, 140) || 'Details to be announced.' }),
        newsLine(game),
        el('div', { class: 'card-meta' }, statusBadge(game.status), el('span', { class: 'genre', text: game.genre })),
        el('div', { class: 'card-actions' },
          playable
            ? el('a', { class: 'btn', href: game.playUrl, 'data-play': game.id,
                'aria-label': `Play ${game.title}${game.playExternal ? ' (opens the game’s own site)' : ''}` },
                game.playExternal ? '▶ Play ↗' : '▶ Play')
            : el('a', { class: 'more', href: detail, text: 'See what we have so far', 'aria-label': `See ${game.title} so far` }),
        ),
      ),
    ),
  );
}

function render() {
  const shown = games.filter((g) => current === 'all' || g.status === current);
  // What people can play comes first, then what's still being built.
  const ready = shown.filter((g) => isPlayable(g, { preview }));
  const group = (id, title, list) => (list.length
    ? el('section', { 'aria-labelledby': id }, el('h2', { id, class: 'section-title', text: title }), el('ul', { class: 'grid' }, list.map(card)))
    : null);
  grid.replaceChildren(...[
    group('ready-title', 'Ready to play', ready),
    group('bench-title', 'On the workbench', shown.filter((g) => !ready.includes(g))),
  ].filter(Boolean));
  count.textContent = `${shown.length} ${shown.length === 1 ? 'game' : 'games'} shown`;
  if (!shown.length && games.length) {
    grid.replaceChildren(el('div', { class: 'state' }, el('h3', { text: 'Nothing here yet' }), el('p', { text: `No ${STATUSES[current] ?? ''} games right now.` })));
  }
}

function emptyState(title, message, extra) {
  grid.replaceWith(el('div', { class: 'state', id: 'game-grid', role: 'status' }, el('h3', { text: title }), el('p', { text: message }), extra ?? null));
  filters.hidden = true;
}

const { games: all, error, problems } = await loadCatalog();
if (problems.length) console.warn('[catalog]', problems);
games = visibleGames(all, { preview });

if (error) {
  emptyState('The game list could not be loaded', 'Please try again in a moment.');
} else if (!games.length) {
  const local = ['localhost', '127.0.0.1'].includes(location.hostname);
  emptyState(
    'New games are on the workbench',
    'Nothing has been published to the Arcade yet. Check back soon.',
    local && all.length ? el('p', {}, el('a', { href: '?preview=1', text: `Developers: preview ${all.length} unpublished entries locally` })) : null,
  );
} else {
  const present = Object.keys(STATUSES).filter((s) => games.some((g) => g.status === s));
  const chips = [['all', 'All'], ...present.map((s) => [s, STATUSES[s]])];
  filters.append(...chips.map(([value, label]) =>
    el('button', {
      type: 'button', class: 'chip', 'data-filter': value, 'aria-pressed': String(value === current), text: label,
      onclick: (e) => {
        current = value;
        for (const b of filters.querySelectorAll('.chip')) b.setAttribute('aria-pressed', String(b === e.currentTarget));
        render();
      },
    })));
  render();
}

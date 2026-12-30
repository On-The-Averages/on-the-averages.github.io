// Front page. The studio copy is plain HTML; games come from the catalog, so a
// game appears here only once it is published (or in preview).
import { loadCatalog, visibleGames, isPlayable } from '../catalog.js';
import { el, preview, link, gameHref, newsLine, statusBadge, setupChrome } from '../ui.js';
import { setupDeck } from '../deck.js';

setupChrome();

const slot = document.getElementById('home-games');
const { games: all } = await loadCatalog();
const games = visibleGames(all, { preview }).filter((g) => g.artwork.src && !g.internal);
const playable = games.filter((g) => isPlayable(g, { preview }));
const [feature] = playable;
const play = (g, text) => el('a', { class: 'btn', href: g.playUrl, 'data-play': g.id, text });

setupDeck(document.getElementById('deck'), games.filter((g) => g.artwork.dot));

for (const a of document.querySelectorAll('.cta a')) a.href = link(a.getAttribute('href'));

if (feature) {
  document.getElementById('hero-play').replaceChildren(
    play(feature, `Play ${feature.title}`),
    feature.note ? el('p', { class: 'fine', text: feature.note }) : '',
  );
  slot.append(el('section', { class: 'feature', 'aria-labelledby': 'feature-title' }, el('div', { class: 'wrap' },
    el('a', { href: gameHref(feature), tabindex: '-1', 'aria-hidden': 'true' }, el('img', { src: feature.artwork.poster ?? feature.artwork.src, alt: '' })),
    el('div', { class: 'say' },
      el('h2', { id: 'feature-title' }, el('a', { href: gameHref(feature), text: feature.title })),
      feature.tagline ? el('p', { class: 'big', text: feature.tagline }) : null,
      el('p', { text: feature.description }),
      newsLine(feature),
      el('div', { class: 'pair' }, play(feature, feature.playLabel), el('a', { class: 'more', href: gameHref(feature), text: 'See the game' })),
    ))));
}

function shelf(id, title, list) {
  if (!list.length) return;
  slot.append(el('section', { class: 'shop', 'aria-labelledby': id }, el('div', { class: 'wrap' },
    el('h2', { id, text: title }),
    el('div', { class: 'two' }, list.map((g) => el('article', { 'data-game-id': g.id },
      el('a', { href: gameHref(g), tabindex: '-1', 'aria-hidden': 'true' }, el('img', { src: g.artwork.src, alt: '', loading: 'lazy' })),
      el('h3', {}, el('a', { href: gameHref(g), text: g.title })),
      el('p', { text: g.description }),
      newsLine(g),
      isPlayable(g, { preview })
        ? el('div', { class: 'pair' }, play(g, g.playLabel), el('a', { class: 'more', href: gameHref(g), text: 'See the game', 'aria-label': `See ${g.title}` }))
        : el('div', { class: 'pair' }, statusBadge(g.status), el('a', { class: 'more', href: gameHref(g), text: 'See the game', 'aria-label': `See ${g.title}` }))))),
  )));
}
shelf('play-title', 'Also ready to play', playable.slice(1));
shelf('shop-title', 'On the workbench', games.filter((g) => !playable.includes(g)));

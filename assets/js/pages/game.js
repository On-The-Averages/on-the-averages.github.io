import { loadCatalog, isListed, isPlayable, shortDate, STATUSES } from '../catalog.js';
import { createFeedbackClient, REACTIONS } from '../feedback.js';
import { FEEDBACK_ENABLED } from '../site-config.js';
import { el, preview, link, statusBadge, newsLine, artwork, setupChrome } from '../ui.js';

setupChrome();

const main = document.getElementById('main');
const id = new URLSearchParams(location.search).get('id') ?? '';
const feedback = createFeedbackClient(); // local mock adapter: nothing leaves the page

function notFound(message) {
  document.title = 'Game not found · On The Averages';
  main.replaceChildren(el('div', { class: 'wrap' },
    el('div', { class: 'state state--top', role: 'status' },
      el('h1', { text: 'Game not found' }),
      el('p', { text: message }),
      el('p', {}, el('a', { href: link('games.html'), text: 'Back to all games' })),
    )));
}

function feedbackPanel(game, playable) {
  if (!playable) {
    return el('section', { class: 'panel', 'aria-labelledby': 'fb-title', id: 'feedback' },
      el('h2', { id: 'fb-title', text: 'Playtest feedback' }),
      el('p', { class: 'fine', text: 'Feedback opens once a build of this game is available to play here.' }));
  }
  const status = el('p', { class: 'feedback-status', role: 'status', 'aria-live': 'polite' });
  const buttons = Object.entries(REACTIONS).map(([key, r]) =>
    el('button', {
      type: 'button', class: 'reaction', 'data-reaction': key, 'aria-pressed': 'false',
      onclick: async (e) => {
        const btn = e.currentTarget;
        const res = await feedback.submit({ gameId: game.id, buildVersion: game.buildVersion, reaction: key });
        if (!res.ok) { status.textContent = 'Sorry, that did not save. Please try again.'; return; }
        for (const b of buttons) b.setAttribute('aria-pressed', String(b === btn));
        status.textContent = `Thanks! You told us this felt “${r.label}”. (Demo: saved on this page only, not sent anywhere.)`;
      },
    }, el('span', { class: 'icon', 'aria-hidden': 'true', text: r.icon }), r.label));

  return el('section', { class: 'panel', 'aria-labelledby': 'fb-title', id: 'feedback' },
    el('h2', { id: 'fb-title', text: 'How did it feel?' }),
    el('p', { class: 'fine', text: 'Pick one. No names, no typing, no account.' }),
    el('div', { class: 'reactions', role: 'group', 'aria-label': 'Feedback reactions' }, buttons),
    status,
    el('p', { class: 'fine', text: 'Prototype: feedback stays in this browser tab and is cleared when you leave. A real collection service will only be switched on after a privacy review.' }),
  );
}

const { games, error } = await loadCatalog();
const game = games.find((g) => g.id === id);

if (error) {
  notFound('The game list could not be loaded. Please try again in a moment.');
} else if (!game || !isListed(game, { preview })) {
  notFound('We could not find that game. It may not be published yet.');
} else {
  document.title = `${game.title} · On The Averages`;
  const playable = isPlayable(game, { preview });
  const facts = [
    ['Status', statusBadge(game.status)],
    ['Genre', game.genre],
    ['Platforms', game.platforms.join(', ') || 'To be announced'],
    ['Build', game.buildVersion ?? (playable && game.playExternal ? 'Updates continuously on its own site' : null)],
    [playable ? 'Last updated' : 'Status as of', game.updated && `${shortDate(game.updated)}, ${game.updated.slice(0, 4)}`],
  ].filter(([, v]) => v);
  main.replaceChildren(el('div', { class: 'wrap' },
    el('nav', { class: 'breadcrumb', 'aria-label': 'Breadcrumb' }, el('a', { href: link('games.html'), text: '← All games' })),
    el('div', { class: 'detail' },
      el('div', {}, artwork(game, { eager: true }),
        game.devNotes.length ? el('section', { class: 'panel', 'aria-labelledby': 'dev-title' },
          el('h2', { id: 'dev-title', text: 'Development notes' }),
          el('p', { class: 'fine', text: statusExplainer(game.status) }),
          el('ul', {}, game.devNotes.map((n) => el('li', { text: n }))),
        ) : null),
      el('div', {},
        game.visibility !== 'published' ? el('span', { class: 'tag', text: 'Unpublished · preview only' }) : null,
        el('h1', { text: game.title }),
        game.tagline ? el('p', { class: 'tagline', text: game.tagline }) : null,
        el('p', { text: game.description || 'Details to be announced.' }),
        newsLine({ ...game, updated: null }),
        el('dl', { class: 'facts' }, facts.flatMap(([k, v]) => [el('dt', { text: k }), el('dd', {}, v)])),
        playable
          ? el('div', { class: 'play' },
              el('a', { class: 'btn btn--play', href: game.playUrl, 'data-play': game.id,
                'aria-describedby': game.playExternal ? 'play-note' : null },
                `▶ ${game.playLabel === 'Play' ? `Play ${game.title}` : game.playLabel}${game.playExternal ? ' ↗' : ''}`),
              game.playExternal
                ? el('p', { class: 'fine', id: 'play-note', text: `Opens ${new URL(game.playUrl).host}, the game’s own site. Its saves and settings stay there.` })
                : null)
          : el('p', { class: 'not-playable', role: 'note', text: 'This game is not available to play here yet.' }),
        FEEDBACK_ENABLED ? feedbackPanel(game, playable) : null,
      ),
    ),
    game.shots.length ? el('section', { class: 'shots', 'aria-labelledby': 'shots-title' },
      el('h2', { id: 'shots-title', text: 'So far' }),
      el('div', { class: 'shot-row' }, game.shots.map((s) => el('figure', {},
        el('img', { src: s.src, alt: s.alt, loading: 'lazy' }),
        s.caption ? el('figcaption', { text: s.caption }) : null)))) : null,
  ));
}

function statusExplainer(status) {
  return {
    playable: 'Playable: a build approved for anyone to try.',
    experimental: 'Experimental: an early build. Expect rough edges and changes between visits.',
    'coming-soon': 'Coming soon: almost there. Not playable here yet.',
    'in-development': 'In Development: being built. Not playable here yet.',
  }[status] ?? STATUSES[status];
}

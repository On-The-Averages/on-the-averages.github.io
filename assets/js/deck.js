// The studio mark as a deck of games. Each game is a circle on the chart; a
// swipe, an arrow or a tap moves every circle along one place. The biggest
// circle is the current game, and its preview card sits under the chart.
import { el, gameHref, preview } from './ui.js';
import { isPlayable, STATUSES } from './catalog.js';

// Places along the chart in the drawing's own units: [offset from current, x, y, radius]
const PATH = [[-3, 204, 591, 24], [-2, 288, 560, 36], [-1, 414, 512, 60], [0, 578, 445, 90], [1, 751, 558, 62], [2, 852, 622, 22]];
const VIEW = { x: 150, y: 270, w: 730, h: 425 };

export function placeAt(d) {
  const c = Math.max(-3, Math.min(2, d));
  const i = Math.min(PATH.length - 2, Math.max(0, Math.floor(c) + 3));
  const [a, b] = [PATH[i], PATH[i + 1]];
  const t = c - a[0];
  return [1, 2, 3].map((k) => a[k] + (b[k] - a[k]) * t);
}

/** Signed distance of item i from position p, the short way round a ring of n. */
export function offset(i, p, n) {
  const d = (((i - p) % n) + n) % n;
  return d >= n / 2 ? d - n : d;
}

export function setupDeck(root, games) {
  if (!games.length) return null;
  const n = games.length;
  const stage = root.querySelector('.deck-stage');
  const layer = root.querySelector('.orbs');
  const card = root.querySelector('.deck-card');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let pos = 0, target = 0, frame = 0, drag = null, moved = false;

  root.setAttribute('role', 'group');
  root.setAttribute('aria-roledescription', 'carousel');
  root.setAttribute('aria-label', 'Our games');

  const orbs = games.map((g, i) => {
    const a = el('a', { class: 'orb', href: gameHref(g), 'aria-label': g.title, draggable: 'false', 'data-orb': g.id },
      el('img', { src: g.artwork.dot, alt: '', draggable: 'false' }));
    a.addEventListener('click', (e) => {
      if (moved || offset(i, target, n) !== 0) { e.preventDefault(); if (!moved) go(offset(i, target, n)); }
    });
    layer.append(a);
    return a;
  });

  function draw() {
    const half = n / 2;
    orbs.forEach((a, i) => {
      const d = offset(i, pos, n);
      const [x, y, r0] = placeAt(d);
      // Shrink to nothing where the ring wraps, so circles leave and arrive cleanly.
      const edge = n > 1 ? Math.min(1, Math.max(0, (Math.min(half, d < 0 ? 3.5 : 2.5) - Math.abs(d)) * 2)) : 1;
      const r = r0 * edge;
      a.style.left = `${((x - VIEW.x) / VIEW.w) * 100}%`;
      a.style.top = `${((y - VIEW.y) / VIEW.h) * 100}%`;
      a.style.width = `${((r * 2) / VIEW.w) * 100}%`;
      a.style.visibility = r < 2 ? 'hidden' : '';
      a.style.zIndex = String(10 - Math.round(Math.abs(d) * 2));
    });
    // Plain dots stand in for the places no game has reached yet.
    for (const g of root.querySelectorAll('.plain')) {
      const k = Number(g.dataset.slot);
      g.style.display = k === 0 || n > 2 * k ? 'none' : '';
    }
  }

  function step() {
    const gap = target - pos;
    if (Math.abs(gap) < 0.002 || calm.matches) { pos = target; frame = 0; draw(); return; }
    pos += gap * 0.16;
    draw();
    frame = requestAnimationFrame(step);
  }
  const run = () => { if (!frame) frame = requestAnimationFrame(step); };

  function describe() {
    const i = ((target % n) + n) % n;
    const g = games[i];
    const href = gameHref(g);
    orbs.forEach((a, k) => (k === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
    const arrow = (by, label, d) => {
      const b = el('button', { type: 'button', class: 'deck-arrow', 'aria-label': label, 'data-move': by, onclick: () => { go(by); card.querySelector(`[data-move="${by}"]`)?.focus(); } });
      b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
      return b;
    };
    card.replaceChildren(
      el('a', { class: 'deck-shot', href, tabindex: '-1', 'aria-hidden': 'true' }, el('img', { src: g.artwork.preview ?? g.artwork.src, alt: '' })),
      el('div', { class: 'deck-text' },
        el('p', { class: 'deck-status', text: isPlayable(g, { preview }) ? 'Play it now' : STATUSES[g.status] }),
        el('h2', {}, el('a', { href, text: g.title })),
        el('p', { text: g.tagline }),
        el('a', { class: 'more', href, text: 'See the game', 'aria-label': `See ${g.title}` })),
      n > 1 ? el('div', { class: 'deck-arrows' }, arrow(-1, 'Previous game', 'M15 5l-7 7 7 7'), arrow(1, 'Next game', 'M9 5l7 7-7 7')) : null,
    );
  }

  function go(by) { target = Math.round(target) + by; describe(); run(); }

  root.addEventListener('keydown', (e) => {
    const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (by) { e.preventDefault(); go(by); }
  });

  // Drag or swipe. Vertical movement is left to the page (touch-action: pan-y).
  stage.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    drag = { x: e.clientX, from: pos, id: e.pointerId };
    moved = false;
  });
  stage.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x;
    if (!moved && Math.abs(dx) < 7) return;
    if (!moved) { moved = true; stage.setPointerCapture(e.pointerId); cancelAnimationFrame(frame); frame = 0; }
    pos = drag.from - dx / (stage.clientWidth * 0.24);
    draw();
  });
  const release = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x;
    drag = null;
    if (!moved) return;
    const start = Math.round(target);
    let next = Math.round(pos);
    if (next === start && Math.abs(dx) > 30) next = start - Math.sign(dx);
    target = next;
    describe();
    run();
    setTimeout(() => { moved = false; }, 0); // swallow the click that follows a drag
  };
  stage.addEventListener('pointerup', release);
  stage.addEventListener('pointercancel', release);

  root.classList.add('ready');
  describe();
  draw();
  return { go };
}

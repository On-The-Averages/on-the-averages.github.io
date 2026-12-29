// Mancala. landing page: a small, rule-true board to try, and the four sets.
// The rules and the computer's thinking follow the game's main.gd line for line.
import { isPreviewAllowed } from '../../js/catalog.js';
import { startCounting } from '../../js/count.js';

startCounting();

const $ = (id) => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
if (isPreviewAllowed(location)) for (const a of document.querySelectorAll('a[href="index.html"], a[href="games.html"]')) a.href += '?preview=1';

/* ---------- the board. Pits 0-5 and store 6 are yours; 7-12 and store 13 are the computer's ---------- */
const board = $('board'), say = $('say'), quip = $('quip');
let a = [], turn = 0, busy = false, over = false, gen = 0, rounds = 0;
const wait = (ms) => new Promise((ok) => setTimeout(ok, calm.matches ? Math.min(ms, 60) : ms));
const pick = (list) => list[Math.floor(Math.random() * list.length)];

const cups = Array.from({ length: 14 }, (_, i) => {
  const mine = i < 6, store = i === 6 || i === 13;
  const c = document.createElement(mine ? 'button' : 'div');
  if (mine) { c.type = 'button'; c.addEventListener('click', () => sow(i, 0)); } else c.setAttribute('role', 'img');
  c.className = store ? 'cup store' : 'cup';
  c.dataset.i = i;
  return c;
});
// Your pits first, so the keyboard reaches them in order; the grid puts every cup in its place.
for (const i of [0, 1, 2, 3, 4, 5, 6, 12, 11, 10, 9, 8, 7, 13]) board.append(cups[i]);

function name(i) {
  if (i === 6) return 'Your store';
  if (i === 13) return 'The computer\'s store';
  return i < 6 ? `Your pit ${i + 1}` : `Computer pit ${i - 6}`;
}
function draw(landed = -1) {
  cups.forEach((c, i) => {
    const n = a[i], kids = c.querySelectorAll('.stone');
    for (let k = kids.length; k < n; k++) {          // same scatter as the game: _seed and _stone_pos
      const s = ((k + 3) * 43) % 101, st = document.createElement('span');
      st.className = `stone k${k % 8}`;
      st.style.left = `${27 + ((s * 17) % 47)}%`;
      st.style.top = `${27 + ((s * 29) % 47)}%`;
      c.append(st);
    }
    for (let k = kids.length - 1; k >= n; k--) kids[k].remove();
    let badge = c.querySelector('.n');
    if (!badge) { badge = document.createElement('span'); badge.className = 'n'; badge.setAttribute('aria-hidden', 'true'); }
    c.append(badge);
    badge.textContent = n;
    c.setAttribute('aria-label', `${name(i)}: ${n} ${n === 1 ? 'stone' : 'stones'}`);
    if (i < 6) {
      const open = !busy && !over && turn === 0 && n > 0;
      c.classList.toggle('open', open);
      c.setAttribute('aria-disabled', String(!open));
    }
    if (i === landed && !calm.matches) { c.classList.remove('landed'); void c.offsetWidth; c.classList.add('landed'); }
  });
}
function tell(status, line) { say.textContent = status; if (line !== undefined) quip.textContent = line; }

function simulate(b, i, p) {                         // [board, goes again]
  const s = b.slice(), skip = p === 0 ? 13 : 6, store = p === 0 ? 6 : 13;
  let n = s[i], pos = i;
  s[i] = 0;
  while (n > 0) { pos = (pos + 1) % 14; if (pos === skip) continue; s[pos]++; n--; }
  const own = p === 0 ? pos < 6 : pos >= 7 && pos < 13;
  if (own && s[pos] === 1 && s[12 - pos] > 0) { s[store] += s[12 - pos] + 1; s[12 - pos] = 0; s[pos] = 0; }
  return [s, pos === store];
}
function cpuChoice() {                               // greedy: store gain, a bonus for going again, minus your best reply
  let best = -1, bestScore = -Infinity;
  for (let i = 7; i < 13; i++) {
    if (a[i] <= 0) continue;
    const [s, again] = simulate(a, i, 1);
    let score = (s[13] - a[13]) * 2;
    if (again) score += 3;
    else {
      let reply = 0;
      for (let j = 0; j < 6; j++) if (s[j] > 0) { const [r, more] = simulate(s, j, 0); reply = Math.max(reply, r[6] - s[6] + (more ? 1.5 : 0)); }
      score -= reply;
    }
    if (score > bestScore) { bestScore = score; best = i; }
  }
  return best;
}

async function sow(i, p) {
  const ok = p === 0 ? i >= 0 && i < 6 : i >= 7 && i < 13;
  if (busy || over || turn !== p || !ok || a[i] <= 0) return;
  const g = gen, you = p === 0;
  busy = true;
  let n = a[i], pos = i;
  a[i] = 0;
  tell(`${you ? 'You lift' : 'CPU lifts'} ${n}`, you ? pick(['Off they go.', 'Confident. Good.', 'No taking it back.']) : pick(['It doesn\'t hesitate. Rude.', 'It thought about that for 0.6 seconds.', 'Watch it. It\'s up to something.']));
  draw();
  await wait(420);
  if (g !== gen) return;
  while (n > 0) {
    pos = (pos + 1) % 14;
    if ((you && pos === 13) || (!you && pos === 6)) continue;
    n--; a[pos]++;
    draw(pos);
    await wait(170);
    if (g !== gen) return;
  }
  const store = you ? 6 : 13, own = you ? pos < 6 : pos >= 7 && pos < 13;
  if (own && a[pos] === 1 && a[12 - pos] > 0) {
    const got = a[12 - pos] + 1;
    await wait(250);
    if (g !== gen) return;
    a[store] += got; a[12 - pos] = 0; a[pos] = 0;
    draw(store);
    tell(you ? 'Capture' : 'CPU captures', you ? `${got} stones. They were just sitting there.` : `${got} stones. It isn't sorry.`);
    await wait(900);
    if (g !== gen) return;
  }
  if (finish()) return;
  const again = pos === store;
  turn = again ? p : 1 - p;
  busy = false;
  if (turn === 1) {
    tell(again ? 'CPU · Again' : 'CPU move', again ? 'It gets another go. It knew it would.' : undefined);
    draw();
    await wait(again ? 1100 : 700);
    if (g !== gen) return;
    sow(cpuChoice(), 1);
  } else {
    tell(again ? 'Your store · Go again' : 'Your move', again ? pick(['Last stone in your store. This never gets old.', 'Another go. Try to look surprised.', 'Again. You could do this all day.']) : pick(['Count first. Or don\'t. It\'s your funeral.', 'An empty pit on your side is a trap. Yours, ideally.', 'Take your time. It won\'t.']));
    draw();
  }
}

function finish() {
  let mine = 0, theirs = 0;
  for (let i = 0; i < 6; i++) { mine += a[i]; theirs += a[i + 7]; }
  if (mine > 0 && theirs > 0) return false;
  a[6] += mine; a[13] += theirs;
  for (let i = 0; i < 6; i++) { a[i] = 0; a[i + 7] = 0; }
  over = true; busy = false;
  if (a[6] === a[13]) tell(`Draw · ${a[6]} all`, 'Nobody won. That needs fixing.');
  else if (a[6] > a[13]) tell(`You win · ${a[6]}–${a[13]}`, 'Well played. The full game has four sets and a friend can take the other side.');
  else tell(`CPU wins · ${a[13]}–${a[6]}`, 'It took what it could get. One more?');
  $('again').textContent = 'One more';
  draw();
  return true;
}

async function newRound() {
  const g = ++gen;
  a = Array(14).fill(0); turn = 0; busy = true; over = false;
  $('again').textContent = 'New round';
  tell('Setting up', rounds++ ? 'Same stones. New grudge.' : 'Any pit on your side. Your third pit has exactly enough stones to reach the store. Just saying.');
  draw();
  for (let r = 0; r < 4; r++) for (const i of [0, 1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12]) {
    a[i]++;
    if (!calm.matches) { draw(i); await wait(24); if (g !== gen) return; }
  }
  busy = false;
  tell('Your move');
  draw();
}
$('again').addEventListener('click', newRound);
// Deal when the board first comes into view, so the stones are seen arriving.
new IntersectionObserver(([e], io) => { if (e.isIntersecting) { io.disconnect(); newRound(); } }, { threshold: 0.3 }).observe(board);
a = Array(14).fill(0); draw();

/* ---------- four sets ---------- */
const SETS = {
  hearth: ['#cdbb91', 'Hearth. The one that\'s been on the shelf since before you were born.', 'In the game: the Hearth set, a warm wooden board on a sand-coloured table.'],
  sea: ['#aebec0', 'Sea Glass. Driftwood, and stones somebody definitely found on a beach.', 'In the game: the Sea Glass set, a pale driftwood board with green and blue stones on a grey-blue table.'],
  night: ['#252a2e', 'Night Game. Walnut after dark, for when everyone else has gone to bed.', 'In the game: the Night Game set, a dark walnut board with bright stones on a near-black table.'],
  candy: ['#d9aaa9', 'Candy Dish. Enamel and sweets. Please don\'t eat the stones.', 'In the game: the Candy Dish set, a cream enamel board with sweet-coloured stones on a pink table.'],
};
const choices = [...document.querySelectorAll('.chooser button')];
for (const b of choices) b.addEventListener('click', () => {
  const key = b.dataset.set, [env, line, alt] = SETS[key];
  document.documentElement.dataset.set = key;
  for (const c of choices) c.setAttribute('aria-pressed', String(c === b));
  const img = $('setshot');
  img.src = new URL(`set-${key}.jpg`, import.meta.url).href;
  img.alt = alt;
  $('setline').textContent = line;
  document.querySelector('meta[name="theme-color"]').content = env;
});

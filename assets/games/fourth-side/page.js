// Fourth Side landing page: three napkin sketches and one small board you can
// really play, drawn with the same wobbly marker as the game. The rules here are
// the game's rules: close a box, keep it, go again.
import { isPreviewAllowed } from '../../js/catalog.js';
import { startCounting } from '../../js/count.js';

startCounting();

if (isPreviewAllowed(location)) for (const a of document.querySelectorAll('a[href="index.html"], a[href="games.html"]')) a.href += '?preview=1';

const NS = 'http://www.w3.org/2000/svg';
const YOU = 1, AI = 2;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const $ = (id) => document.getElementById(id);
function el(name, attrs, parent) {
  const n = document.createElementNS(NS, name);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  if (parent) parent.append(n);
  return n;
}
// The same steady wobble the game uses, so a line never jitters when redrawn.
const hash = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return (x - Math.floor(x)) * 2 - 1; };

/* ---------- a board of rows x cols dots: lines are numbered across first, then down ---------- */
function topology(rows, cols) {
  const H = rows * (cols - 1), E = H + (rows - 1) * cols, bw = cols - 1, B = bw * (rows - 1);
  const ends = [], boxEdges = [], edgeBoxes = Array.from({ length: E }, () => []);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols - 1; c++) ends.push([c, r, c + 1, r]);
  for (let r = 0; r < rows - 1; r++) for (let c = 0; c < cols; c++) ends.push([c, r, c, r + 1]);
  for (let b = 0; b < B; b++) {
    const r = Math.floor(b / bw), c = b % bw;
    boxEdges.push([r * bw + c, (r + 1) * bw + c, H + r * cols + c, H + r * cols + c + 1]);
    for (const e of boxEdges[b]) edgeBoxes[e].push(b);
  }
  return { rows, cols, E, B, bw, ends, boxEdges, edgeBoxes };
}
function strokePath(t, i) {
  const [x1, y1, x2, y2] = t.ends[i], h = y1 === y2, w = hash(i, t.E) * 0.045, s = 0.07;
  const mx = (x1 + x2) / 2 + (h ? 0 : w), my = (y1 + y2) / 2 + (h ? w : 0);
  const a = h ? [x1 + s, y1 + hash(i, 2) * 0.02] : [x1 + hash(i, 2) * 0.02, y1 + s];
  const b = h ? [x2 - s, y2 + hash(i, 3) * 0.02] : [x2 + hash(i, 3) * 0.02, y2 - s];
  return `M${a[0].toFixed(3)} ${a[1].toFixed(3)}Q${mx.toFixed(3)} ${my.toFixed(3)} ${b[0].toFixed(3)} ${b[1].toFixed(3)}`;
}
function drawStroke(layer, t, i, p, fresh) {
  const g = el('g', { class: `stk p${p}${fresh ? ' new' : ''}` }, layer), d = strokePath(t, i);
  el('path', { d, class: 'm', pathLength: 1 }, g);
  el('path', { d, class: 'g', pathLength: 1, transform: 'translate(0 -0.012)' }, g);
}
function drawBox(layer, t, b, p, fresh) {
  const x = b % t.bw, y = Math.floor(b / t.bw), g = el('g', { class: `bx p${p}${fresh ? ' new' : ''}` }, layer);
  el('rect', { class: 'wash', x: x + 0.07, y: y + 0.07, width: 0.86, height: 0.86, rx: 0.06 }, g);
  const hatch = (flip) => {
    const d = [];
    for (let k = 0.25; k < 1.7; k += 0.25) {
      const a = Math.max(0, k - 0.8), z = Math.min(k, 0.8);
      d.push(flip ? `M${x + 0.9 - a} ${y + 0.1 + z}L${x + 0.9 - z} ${y + 0.1 + a}` : `M${x + 0.1 + a} ${y + 0.1 + z}L${x + 0.1 + z} ${y + 0.1 + a}`);
    }
    el('path', { class: 'hatch', d: d.join('') }, g);
  };
  hatch(false);
  const cx = x + 0.5, cy = y + 0.5;
  if (p === YOU) el('circle', { class: 'mk', cx, cy, r: 0.19 }, g);
  else { hatch(true); el('path', { class: 'mk', d: `M${cx - 0.17} ${cy - 0.17}L${cx + 0.17} ${cy + 0.17}M${cx + 0.17} ${cy - 0.17}L${cx - 0.17} ${cy + 0.17}` }, g); }
}
function drawDots(layer, t) {
  for (let r = 0; r < t.rows; r++) for (let c = 0; c < t.cols; c++) {
    const rr = 0.085 + hash(r, c) * 0.008;
    el('circle', { class: 'dot', cx: c + hash(c, r) * 0.012, cy: r + hash(r + 9, c) * 0.012, r: rr }, layer);
    el('circle', { class: 'shine', cx: c - 0.025, cy: r - 0.03, r: rr * 0.32 }, layer);
  }
}
function frame(svg, t, pad) {
  svg.textContent = '';
  svg.setAttribute('viewBox', `${-pad} ${-pad} ${t.cols - 1 + pad * 2} ${t.rows - 1 + pad * 2}`);
  return { b: el('g', {}, svg), s: el('g', {}, svg), e: el('g', {}, svg), d: el('g', {}, svg) };
}

/* ---------- the rules, the same ones the game plays by ---------- */
function newGame(t) { return { t, edges: new Array(t.E).fill(0), sides: new Array(t.B).fill(0), boxes: new Array(t.B).fill(0), score: [0, 0, 0], turn: YOU, left: t.E }; }
/** Draw line i for whoever's turn it is. Closing a box keeps the turn. Returns the boxes closed. */
function play(s, i) {
  const p = s.turn, closed = [];
  s.edges[i] = p; s.left--;
  for (const b of s.t.edgeBoxes[i]) if (++s.sides[b] === 4) { s.boxes[b] = p; s.score[p]++; closed.push(b); }
  if (!closed.length) s.turn = p === YOU ? AI : YOU;
  return { p, closed };
}
const open = (s) => s.edges.flatMap((o, i) => (o ? [] : [i]));
const closes = (s, i) => s.t.edgeBoxes[i].some((b) => s.sides[b] === 3);
const gives = (s, i) => s.t.edgeBoxes[i].some((b) => s.sides[b] === 2);
/** Boxes the other side can take, greedily, if line i is drawn. */
function cost(s, i) {
  const c = { ...s, edges: [...s.edges], sides: [...s.sides], boxes: [...s.boxes], score: [...s.score] };
  play(c, i);
  const them = c.turn; let n = 0;
  for (let m; c.left && c.turn === them && (m = open(c).find((e) => closes(c, e))) !== undefined;) n += play(c, m).closed.length;
  return n;
}
/** The computer: take a box if there is one, otherwise give nothing away, otherwise give the least. */
function think(s) {
  const all = open(s), any = (a) => a[Math.floor(Math.random() * a.length)];
  const take = all.filter((i) => closes(s, i));
  if (take.length) return take[0];
  const safe = all.filter((i) => !gives(s, i));
  if (safe.length) return any(safe);
  const costs = all.map((i) => cost(s, i)), least = Math.min(...costs);
  return any(all.filter((_, k) => costs[k] === least));
}

/* ---------- napkins: three still sketches ---------- */
function sketch(svg, rows, cols, moves) {
  const t = topology(rows, cols), L = frame(svg, t, 0.45), s = newGame(t);
  for (const [i, p] of moves) { s.turn = p; const r = play(s, i); drawStroke(L.s, t, i, p, false); for (const b of r.closed) drawBox(L.b, t, b, p, false); }
  drawDots(L.d, t);
}
const SKETCHES = {
  line: [2, 2, [[0, YOU]]],
  box: [2, 2, [[0, YOU], [2, AI], [1, AI], [3, YOU]]],
  // a whole legal game on four boxes: the computer takes three, you get the last one
  count: [3, 3, [[1, YOU], [2, AI], [4, YOU], [7, AI], [5, YOU], [11, AI], [10, YOU], [3, AI], [8, AI], [9, AI], [6, AI], [0, YOU]]],
};
for (const svg of document.querySelectorAll('svg[data-sketch]')) sketch(svg, ...SKETCHES[svg.dataset.sketch]);

/* ---------- the board you can play ---------- */
const toy = $('toy'), T = topology(3, 3);
// Eight lines in, four each, nobody has a box, and every line left is a third side. A legal position, and a bad one.
const TRAP = [[0, YOU], [1, AI], [4, YOU], [5, AI], [6, YOU], [9, AI], [8, YOU], [11, AI]];
const WHERE = ['top left', 'top right', 'across the middle, left', 'across the middle, right', 'bottom left', 'bottom right', 'left side, upper', 'down the middle, upper', 'right side, upper', 'left side, lower', 'down the middle, lower', 'right side, lower'];
const TOOK = ['', 'One.', 'Two.', 'Three.', 'Four. Thank you for the line.'];
const pick = (a) => a[Math.floor(Math.random() * a.length)];
let game, layers, timers = [], trap = true, round = 0;

const later = (f, ms) => timers.push(setTimeout(f, calm.matches ? Math.min(ms, 250) : ms));
function say(text, who) { const n = $('say'); n.textContent = text; n.classList.toggle('you', who === YOU); }
function scores() { $('scYou').textContent = game.score[YOU]; $('scAi').textContent = game.score[AI]; }

function start() {
  timers.forEach(clearTimeout); timers = [];
  game = newGame(T);
  layers = frame(toy, T, 0.42);
  if (trap) for (const [i, p] of TRAP) { game.turn = p; play(game, i); drawStroke(layers.s, T, i, p, false); }
  game.turn = YOU;
  drawDots(layers.d, T);
  hits(); scores();
  $('again').hidden = true;
  toy.classList.remove('wait');
}
function hits(focus) {
  layers.e.textContent = '';
  for (const i of open(game)) {
    const [x1, y1, x2, y2] = T.ends[i], h = y1 === y2;
    const g = el('g', { class: 'e', tabindex: 0, role: 'button', 'data-i': i, 'aria-label': `Draw the line: ${WHERE[i]}` }, layers.e);
    el('rect', h ? { x: x1 + 0.1, y: y1 - 0.2, width: 0.8, height: 0.4 } : { x: x1 - 0.2, y: y1 + 0.1, width: 0.4, height: 0.8 }, g);
    el('path', { d: strokePath(T, i) }, g);
  }
  if (focus) (layers.e.querySelector('.e') || $('again')).focus();
}
function mark(i, r) {
  drawStroke(layers.s, T, i, r.p, true);
  for (const b of r.closed) drawBox(layers.b, T, b, r.p, true);
  scores();
}
function finish() {
  const y = game.score[YOU], a = game.score[AI];
  toy.classList.add('wait');
  if (trap) say('Four to nothing. You drew one line. That\'s the third side for you.');
  else if (y > a) say(`${y} to ${a}. You win. I wasn't really trying. (I was.)`, YOU);
  else if (y === a) say('Two all. A tie. In the real game that doesn\'t open the next board.');
  else say(`${a} to ${y}. I'd say good game, but I was there.`);
  trap = false; round++;
  const b = $('again'); b.textContent = round === 1 ? 'A fair one, then' : 'Again'; b.hidden = false;
  if (toy.contains(document.activeElement)) b.focus();
}
function computer() {
  if (!game.left) return finish();
  const i = think(game), r = play(game, i);
  mark(i, r);
  if (r.closed.length) say(trap ? TOOK[game.score[AI]] : pick(['Mine.', 'Also mine.', 'Lovely. Thank you.', 'I\'ll have that.']));
  if (!game.left) return later(finish, 700);
  if (game.turn === AI) return later(computer, 620);
  if (!r.closed.length) say(T.edgeBoxes[i].some((b) => game.sides[b] === 3) ? 'There. A present. Don\'t think about why.' : pick(['Your turn.', 'Go on.', 'No rush. I have all day.']), YOU);
  hits(toy.dataset.keys === '1'); toy.classList.remove('wait');
}
function human(i) {
  if (game.turn !== YOU || game.edges[i] || toy.classList.contains('wait')) return;
  const gift = !closes(game, i) && gives(game, i), r = play(game, i);
  mark(i, r);
  if (!game.left) { hits(); return later(finish, 500); }
  if (r.closed.length) { say(pick(['Fine. That one\'s yours. Go again.', 'Yes, all right. Go again.', 'Beginner\'s luck. Go again.']), YOU); hits(toy.dataset.keys === '1'); return; }
  toy.classList.add('wait'); hits();
  say(trap ? 'Oh. You shouldn\'t have.' : gift ? 'A third side. For me?' : pick(['Hm.', 'Sensible.', 'Careful. I like that.']));
  later(computer, trap ? 900 : 620);
}
toy.addEventListener('click', (e) => { const g = e.target.closest('.e'); if (g) { toy.dataset.keys = '0'; human(+g.dataset.i); } });
toy.addEventListener('keydown', (e) => {
  const g = e.target.closest('.e'); if (!g) return;
  const i = +g.dataset.i, dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toy.dataset.keys = '1'; human(i); return; }
  if (!dir) return;
  e.preventDefault();
  // the nearest open line in that direction, measured between the lines' middles
  const mid = (k) => [(T.ends[k][0] + T.ends[k][2]) / 2, (T.ends[k][1] + T.ends[k][3]) / 2], [mx, my] = mid(i);
  let best = null, bd = Infinity;
  for (const k of open(game)) {
    if (k === i) continue;
    const [x, y] = mid(k), along = (x - mx) * dir[0] + (y - my) * dir[1], off = Math.abs((x - mx) * dir[1]) + Math.abs((y - my) * dir[0]);
    if (along <= 0) continue;
    const d = along + off * 1.5;
    if (d < bd) { bd = d; best = k; }
  }
  if (best !== null) layers.e.querySelector(`[data-i="${best}"]`).focus();
});
$('again').addEventListener('click', () => {
  start();
  say('Empty board. You start. The real game tosses a coin for it.', YOU);
  layers.e.querySelector('.e').focus({ preventScroll: true });
});
start();

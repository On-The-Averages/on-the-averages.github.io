// The Little Library landing page: dust in the lamplight, and a shelf you can
// knock books off. He puts every one back. He takes no orders.
import { isPreviewAllowed } from '../../js/catalog.js';
import { startCounting } from '../../js/count.js';

startCounting();

const $ = (id) => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
if (isPreviewAllowed(location)) for (const a of document.querySelectorAll('a[href="index.html"], a[href="games.html"]')) a.href += '?preview=1';

if (!calm.matches) {
  const box = document.querySelector('.motes');
  for (let i = 0; i < 14; i++) {
    const m = document.createElement('i');
    m.style.cssText = `left:${12 + ((i * 29) % 74)}%;top:${6 + ((i * 17) % 50)}%;animation-duration:${9 + ((i * 5) % 7)}s;animation-delay:${-((i * 13) % 11)}s;scale:${0.5 + ((i * 4) % 7) / 7}`;
    box.append(m);
  }
}

/* ---------- The shelf ---------- */
const BOOKS = [['red', '#a3372c', 88], ['green', '#2f6b52', 76], ['blue', '#33508a', 94], ['brown', '#8a5a2c', 70], ['plum', '#5b3943', 84], ['gold', '#b08d4a', 78], ['teal', '#2f6f78', 92]];
const LINES = {
  0: 'He\'s reading. Tap a book.', 1: 'He noticed. He always notices.', 2: 'A small sigh. Back it goes.', 3: 'He has looked directly at you.',
  5: 'He\'s stopped sitting all the way down.', 8: 'He isn\'t cross. He\'s just very, very tidy.', 12: 'He\'s made a note about you. It\'s filed under P, for person.',
  16: 'This is the job now. He accepts that.', 20: 'Twenty. He\'d like you to know the book is fine.', 30: 'Thirty. He\'s going to finish that chapter. Not tonight, though.',
};
const ORDERS = [
  ['“Tidy faster.”', 'He heard you. He\'s thinking it over. He\'ll be a while.'], ['“Leave that one on the floor.”', 'He can\'t. It\'s a book. It goes on the shelf.'],
  ['“Dance.”', 'No.'], ['“Make some tea.”', 'He turned a page instead.'], ['“Please?”', 'That was polite. Still no.'],
  ['“Read to me.”', 'He\'s reading to himself. It\'s going very well.'], ['“Fine. Do what you like.”', 'He was going to.'],
];
const SIGHS = ['Hm.', 'Ah.', '…', 'Tsk.', 'Well.', 'Again?', 'Right.'];
const stage = $('stage'), man = $('man'), sigh = $('sigh'), shelf = $('books');
const HOME = 76, wait = (ms) => new Promise((ok) => setTimeout(ok, calm.matches ? Math.min(ms, 120) : ms));
const queue = [];
let done = 0, busy = false, where = HOME, asked = 0;

const books = BOOKS.map(([name, colour, h], i) => {
  const li = document.createElement('li'), b = document.createElement('button');
  b.type = 'button'; b.className = 'book';
  b.setAttribute('aria-label', `Knock over the ${name} book`);
  b.style.setProperty('--c', colour); b.style.setProperty('--h', `${h}%`);
  b.addEventListener('click', () => knock(b, i));
  li.append(b); shelf.append(li);
  return b;
});

function knock(b, i) {
  if (b.dataset.down) return;
  b.dataset.down = '1'; b.setAttribute('aria-disabled', 'true'); b.classList.remove('back');
  const s = stage.getBoundingClientRect(), r = b.getBoundingClientRect();
  const drop = s.bottom - r.bottom - s.height * 0.1 - r.width / 2;
  b.style.transform = `translate(${i % 2 ? 14 : -14}%, ${drop}px) rotate(${i % 2 ? 84 : -84}deg)`;
  queue.push(b);
  if (!busy) tidy();
}

function say(text) {
  sigh.textContent = text; sigh.style.left = `${where + 8.5}%`; sigh.classList.add('on');
  setTimeout(() => sigh.classList.remove('on'), 1100);
}
async function walk(to) {
  const far = Math.abs(to - where);
  if (far < 0.5) return;
  man.classList.toggle('left', to < where); man.classList.add('walk');
  const ms = calm.matches ? 0 : far * 26;
  man.style.transitionDuration = `${ms}ms`; man.style.left = `${to}%`;
  where = to;
  await wait(ms + 30);
  man.classList.remove('walk');
}

async function tidy() {
  busy = true;
  man.classList.remove('sit'); man.classList.add('jump');
  say(SIGHS[done % SIGHS.length]);
  await wait(520);
  man.classList.remove('jump');
  while (queue.length) {
    const b = queue.shift();
    const s = stage.getBoundingClientRect(), r = b.parentElement.getBoundingClientRect();
    const spot = ((r.left + r.width / 2 - s.left) / s.width) * 100 - 8.5;
    await walk(spot + 7);
    man.classList.add('left', 'stoop');
    await wait(330);
    b.classList.add('held'); $('held').setAttribute('fill', getComputedStyle(b).getPropertyValue('--c'));
    man.classList.remove('stoop'); man.classList.add('carry');
    await wait(420);                                   // he looks it over
    b.classList.add('back'); b.style.transform = ''; b.classList.remove('held'); man.classList.remove('carry');
    await wait(560);
    delete b.dataset.down; b.removeAttribute('aria-disabled');
    done++;
    $('count').textContent = String(done);
    const at = Math.max(...Object.keys(LINES).map(Number).filter((n) => n <= done));
    $('line').textContent = LINES[at];
  }
  man.classList.remove('left'); man.classList.add('squint');   // the long look
  await wait(900);
  man.classList.remove('squint');
  if (queue.length) { tidy(); return; }
  await walk(HOME);
  if (queue.length) { tidy(); return; }
  man.classList.remove('left'); man.classList.add('sit');
  busy = false;
}

$('order').addEventListener('click', () => {
  const [order, answer] = ORDERS[asked++ % ORDERS.length];
  const b = document.createElement('b');
  b.textContent = order;
  $('reply').replaceChildren(b, answer);
});

// Bottom Tier landing page: one ninja to kick, and twelve people to choose from.
// Most lines are the game's own (brawler/words.json there: barks, why, style); two of the ninjas' goodbyes were written for this page.
import { isPreviewAllowed } from '../../js/catalog.js';
import { startCounting } from '../../js/count.js';

startCounting();

const $ = (id) => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
if (isPreviewAllowed(location)) for (const a of document.querySelectorAll('a[href="index.html"], a[href="games.html"]')) a.href += '?preview=1';

/* ---------- the teaser video ----------
   Empty until the studio has a YouTube channel and Kyle sends the address. It is a picture that links out, never a player
   in the page: YouTube's player brings its own trackers, and privacy.html promises there are none here. */
const TEASER = '';
if (/^https:\/\/(www\.youtube\.com\/watch\?v=|youtu\.be\/)[\w-]+$/.test(TEASER)) {
  const a = document.createElement('a'), img = new Image(1600, 900), t = document.createElement('span');
  a.href = TEASER; a.rel = 'noopener noreferrer';
  img.src = new URL('hero.jpg', import.meta.url).href; img.alt = 'A still from the teaser: ninjas in front of the carousel at night.';
  t.textContent = 'Watch the teaser on YouTube ↗';
  a.append(img, t); $('film').append(a); $('film').hidden = false;
}

/* ---------- the ninja ---------- */
const HITS = ['BONK!', 'THWAP!', 'OPE!', 'YOINK!', 'KAPOW!', 'WHOMP!', 'BAP!', 'CLONK!'];
const NINJAS = [   // what he says on arrival, what he says on the way out
  ["Sorry about this! It's the rent!", "It's what we TEACH!"],
  ['We tried a bake sale first!', 'Sold out in an hour! Still short!'],
  ['My mother loves that carousel!', "Please don't tell her!"],
  ["How's my form? Be honest!", 'THANK you!'],
  ['Half this town learned to kick from us!', 'You had a GREAT teacher!'],
  ['We need that ring back! To sell it again!', "That's fair!"],
];
const you = $('you'), them = $('them'), word = $('word'), line = $('line'), kick = $('kick');
let n = 0, busy = false;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
kick.addEventListener('click', async () => {
  if (busy) return;
  busy = true;
  const [, bye] = NINJAS[n % NINJAS.length];
  you.className = n % 2 ? 'you punch' : 'you kick';
  them.className = 'them hurt';
  word.textContent = HITS[n % HITS.length];
  await wait(calm.matches ? 300 : 160);
  them.className = 'them off';
  line.textContent = bye;
  n++;
  $('tally').textContent = `Ninjas kicked: ${n}. Apologies received: ${n + 1}.`;
  await wait(1100);
  you.className = 'you';
  word.textContent = '';
  them.className = 'them in';
  line.textContent = NINJAS[n % NINJAS.length][0];
  kick.textContent = n % NINJAS.length === 3 ? 'Kick him, but be honest' : 'Kick him';
  busy = false;
});

/* ---------- the twelve: why they are here, how they fight ---------- */
const FOLKS = [
  ['Only came out for milk.', 'Quick hands. Four jabs before the kick. In and out, like the milk aisle.'],
  ['Learned to ride on that carousel. Fell off it, too.', "Stays on the horse. Getting hit doesn't stop a move once it has started."],
  ['Has fixed that carousel twice. With tape.', 'Good as taped. A guard that never wears out. A perfect guard heals.'],
  ['Here for the quarters.', 'Loose change. Throws a quarter, and it goes through people.'],
  ['Left the car running.', 'Engine running. Dashes hit, and come back twice as fast.'],
  ['Was told there would be sandwiches.', 'Will fight for food. Eats, and then every hit is harder for a while.'],
  ['Has a coupon that expires tonight.', 'Buy one, throw one. Grabs from further away, and throws harder.'],
  ['Told everyone five minutes.', 'Five more minutes. Kicks only, with an extra jump, and stays up there longer.'],
  ["Rode it opening day. Won't say which year.", 'Seen it coming. Perfect guards are easier, and hit back.'],
  ['Double-parked. On principle.', 'Slow, and hard to move. Takes up two spaces: heavy hits on both sides.'],
  ['Was not consulted about ninjas.', 'Will escalate this. The more hits in a row, the bigger the specials.'],
  ['Needed the exercise. Regrets that.', 'Warming up. The lower the health, the faster and the stronger.'],
];
const row = $('row');
FOLKS.forEach(([why, how], i) => {
  const b = document.createElement('button'), pic = document.createElement('i');
  b.type = 'button'; b.setAttribute('aria-label', why); b.setAttribute('aria-pressed', String(i === 0));
  pic.style.backgroundPositionX = `${-100 * i}px`;
  b.append(pic);
  b.addEventListener('click', () => {
    [...row.children].forEach((c, k) => c.setAttribute('aria-pressed', String(k === i)));
    $('who').querySelector('b').textContent = why;
    $('who').querySelector('span').textContent = how;
  });
  row.append(b);
});

// Downhill Forever landing page: the six eras, and a small "will it break?" that uses the game's own numbers.
// Rules and numbers: core/mountain.gd (KINDS), core/run.gd (_hit) and core/progress.gd (power) in the game.
import { isPreviewAllowed } from '../../js/catalog.js';
import { startCounting } from '../../js/count.js';

startCounting();

const $ = (id) => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
if (isPreviewAllowed(location)) for (const a of document.querySelectorAll('a[href="index.html"], a[href="games.html"]')) a.href += '?preview=1';

/* ---------- eras: [theme color, line, what the village looks like, what the riders wear] ---------- */
const ERAS = {
  '1930s': ['#1b2a4a', '1930s. Skis made of wood, goggles made of optimism.', 'as a 1930s ski poster, with rays of sun behind the peaks', '1930s hats, caps and scarves'],
  '1950s': ['#fdf6e3', '1950s. Printed on linen, mailed to somebody who stayed home.', 'as a 1950s linen postcard, with a red cable car crossing a blue sky', '1950s felt hats and knit pom-pom hats'],
  '1960s': ['#ff6b00', '1960s-70s. The sun has become a rainbow. Nobody has asked why.', 'as an orange and blue 1960s screen print, with a rainbow around the sun', '1960s and 70s hoods, headbands and striped scarves'],
  '1980s': ['#120830', '1980s. The snow has a grid on it now. It\'s for speed.', 'in 1980s neon, with a pink grid on the snow and a striped sunset', '1980s neon headbands, hoods and mirrored goggles'],
  '1990s': ['#1c1c1c', '1990s. Run off on the copier at work when the boss wasn\'t looking.', 'as a gray 1990s photocopied zine, dotted and scratched', '1990s beanies and earmuffs'],
  modern: ['#ffffff', 'Modern. Clean lines, sensible layers, same fence.', 'as a pale modern trail map, with contour lines on the snow', 'modern headbands, hats and goggles'],
};
const choices = [...document.querySelectorAll('.chooser button')];
for (const b of choices) b.addEventListener('click', () => {
  const era = b.dataset.era, [color, line, village, hats] = ERAS[era], name = b.querySelector('b').textContent;
  document.documentElement.dataset.era = era;
  for (const c of choices) c.setAttribute('aria-pressed', String(c === b));
  const put = (id, file, alt) => { $(id).src = new URL(file, import.meta.url).href; $(id).alt = alt; };
  put('run', `run-${era}.jpg`, `In the game: the Alpine Village ${village}.`);
  put('riders', `riders-${era}.webp`, `The game's twelve riders in their ${hats}.`);
  put('start', `start-${era}.jpg`, `In the game, on a phone: the ${name} start screen, where you choose skis or a snowboard, one of twelve riders, and an era.`);
  $('line').textContent = line;
  document.querySelector('meta[name="theme-color"]').content = color;
});

/* ---------- will it break? ---------- */
const pine = (s) => `<path d="M54 96h12V80H54z" fill="#5a3625"/><path d="M60 ${60 - 60 * s}L${60 - 34 * s} 84h${68 * s}z" fill="#17544f"/><path d="M60 ${60 - 60 * s}l${-14 * s} ${32 * s}h${28 * s}z" fill="#fff"/>`;
const THINGS = [   // name, momentum needed, bonus tokens, debris color, picture, before you hit it, after it breaks
  ['Snowman', 3, 0, '#fff', '<circle cx="60" cy="76" r="22" fill="#fff" stroke="#9fb6bf" stroke-width="3"/><circle cx="60" cy="42" r="16" fill="#fff" stroke="#9fb6bf" stroke-width="3"/><path d="M60 42l18 4-18 3z" fill="#e8571c"/>', 'It has done nothing to you.', 'It was smiling. You saw that, right?'],
  ['Wooden fence', 14, 0, '#8a5530', '<path d="M4 44h112v9H4zM4 66h112v9H4zM14 36h10v60H14zM55 36h10v60H55zM96 36h10v60H96z" fill="#8a5530"/>', 'The first fence on the mountain. Everybody meets it.', 'That fence had it coming.'],
  ['Pine', 26, 0, '#17544f', pine(1), 'A tree. It has been practicing standing still for years.', 'Timber. Sorry. Timber, past tense.'],
  ['The Old Pine', 40, 0, '#17544f', pine(1.5), 'It has a name. That should tell you something.', 'It stood for two hundred years, and then there was you.'],
  ['Old-growth giant', 120, 0, '#0f3d39', pine(2), 'Near the bottom there is a whole wall of these.', 'You broke a tree the size of a building. With your face.'],
  ['Boulder', 150, 0, '#6d7780', '<path d="M8 96L22 48 62 28l40 22 12 46z" fill="#6d7780"/><path d="M22 48l40-20 40 22-34 8z" fill="#fff"/>', 'It\'s a rock. Think about it.', 'The rock lost. Geologists are upset.'],
  ['Chalet', Infinity, 0, '#8a5530', '<path d="M14 96V52h92v44z" fill="#8a5530"/><path d="M2 56L60 16l58 40z" fill="#fff" stroke="#9fb6bf" stroke-width="3"/><path d="M50 96V70h20v26z" fill="#33200f"/>', 'Somebody lives there.', ''],
];
const lane = $('lane'), mph = $('mph'), str = $('str'), quip = $('quip'), bar = document.querySelector('.bar2');
let pick = 1, timers = [];
const svg = (cls, box, inner) => `<svg class="${cls}" viewBox="${box}">${inner}</svg>`;
const ME = svg('me', '0 0 60 60', '<path d="M2 52l54 6" stroke="#1b2a4a" stroke-width="4" stroke-linecap="round"/><path d="M24 53l6-14 12 2-3 14z" fill="#1b2a4a"/><path d="M26 42l4-20 13 2 2 19z" fill="#d8303f"/><circle cx="39" cy="14" r="8" fill="#e9b824"/><path d="M40 28l-22 8-12 16" stroke="#1b2a4a" stroke-width="3" fill="none"/>');

function stage() {
  timers.forEach(clearTimeout); timers = [];
  lane.className = 'lane';
  lane.innerHTML = svg('thing', '0 0 120 96', THINGS[pick][4]) + ME;
  for (let i = 0; i < 16; i++) {
    const b = document.createElement('span');
    b.className = 'bit';
    b.style.background = THINGS[pick][3];
    b.style.setProperty('--x', `${Math.round(Math.cos(i * 2.4) * (60 + (i % 5) * 22))}px`);
    b.style.setProperty('--y', `${Math.round(Math.sin(i * 2.4) * 60 - 40)}px`);
    b.style.setProperty('--d', `${(i % 4) * 0.03}s`);
    lane.append(b);
  }
}
const speed = () => mph.value / 2.237;                         // the game runs on meters a second
const momentum = () => (1 + 0.35 * str.value) * speed();
function read() {
  const [name, need] = THINGS[pick], mom = momentum(), solid = need === Infinity;
  const state = mom >= need * 1.15 ? 1 : mom >= need ? 2 : 3;   // plenty, only just, no
  const top = Math.max(60, Math.max(mom, solid ? 0 : need) * 1.3);
  $('mph-out').textContent = `${mph.value} mph`;
  $('str-out').textContent = `${str.value} of 10`;
  $('mom').textContent = `Momentum ${Math.floor(mom)}`;
  $('need').textContent = solid ? `${name}: solid` : `${name}: takes ${need} ${state === 1 ? '✓' : state === 2 ? '!' : '✕'}`;
  bar.className = `bar2 s${state}`;
  $('fill').style.width = `${(mom / top) * 100}%`;
  $('mark').hidden = solid;
  $('mark').style.left = `${(need / top) * 100}%`;
}
THINGS.forEach(([name, , , , , before], i) => {
  const b = document.createElement('button');
  b.type = 'button'; b.textContent = name; b.setAttribute('aria-pressed', String(i === pick));
  b.addEventListener('click', () => {
    pick = i;
    [...$('things').children].forEach((c, k) => c.setAttribute('aria-pressed', String(k === i)));
    quip.textContent = before; stage(); read();
  });
  $('things').append(b);
});
for (const d of [mph, str]) d.addEventListener('input', () => { if (lane.className !== 'lane') stage(); read(); });

$('hit').addEventListener('click', () => {
  stage();
  const [name, need, bonus, , , , after] = THINGS[pick], mom = momentum(), sp = speed();
  void lane.offsetWidth;
  lane.classList.add('go');
  timers.push(setTimeout(() => {
    lane.classList.remove('go');
    if (mom >= need) {
      lane.classList.add('broke');
      const left = Math.max(sp * (1 - 0.45 * (need / mom) ** 1.5), Math.min(sp, 2)), paid = 1 + Math.floor(need / 6) + bonus;
      quip.textContent = `${after} You're still doing ${Math.round(left * 2.237)} mph. +${paid} ${paid === 1 ? 'token' : 'tokens'}.`;
    } else {
      lane.classList.add('crash');
      quip.textContent = need === Infinity ? 'It\'s a house. No amount of leg day fixes a house. Go around.' : `${name}: takes ${need}. You brought ${Math.floor(mom)}. ${str.value < 10 && mph.value < 60 ? 'Go faster, or get stronger, or turn.' : 'Turning is also free.'}`;
    }
  }, calm.matches ? 0 : 480));
});
stage(); read();

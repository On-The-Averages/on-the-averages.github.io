// Marshmallow Escape landing page: embers, the 16-jump stick, and a run across
// the campground at the game's own scale and speed.
import { isPreviewAllowed } from '../../js/catalog.js';
import { startCounting } from '../../js/count.js';

startCounting();

const $ = (id) => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
if (isPreviewAllowed(location)) for (const a of document.querySelectorAll('a[href="index.html"], a[href="games.html"]')) a.href += '?preview=1';

if (!calm.matches) {
  const box = document.querySelector('.embers');
  for (let i = 0; i < 16; i++) {
    const e = document.createElement('i');
    e.style.cssText = `left:${35 + ((i * 37) % 60)}%;animation-duration:${6 + ((i * 7) % 6)}s;animation-delay:${-((i * 13) % 11)}s;scale:${0.5 + ((i * 5) % 9) / 9}`;
    box.append(e);
  }
}

/* ---------- 16 jumps ---------- */
const LINES = {
  0: 'He believes in you.', 1: 'Good. Again.', 3: 'The stick has noticed.', 5: 'It smells like caramel. That\'s you.', 7: 'The dog has tilted his head.',
  8: 'Halfway. Warm, isn\'t it?', 10: 'Toasted on one side counts as character.', 12: 'Almost. Don\'t look down.', 14: 'Two more. Look a little braver.', 15: 'ONE MORE.',
  16: 'You\'re off! Now run. The dog can count too.',
};
const mallow = $('mallow'), turn = $('turn'), squash = $('squash');
let jumps = 0, busy = false;
const sounds = {};
function noise(name) {
  if (!$('sound').checked) return;
  const a = (sounds[name] ??= new Audio(new URL(`${name}.wav`, import.meta.url)));
  a.currentTime = 0;
  a.play().catch(() => {});
}
const along = (k) => [262 - k * 1.5, 176 + k * 4]; // slides down toward the tip
const place = ([x, y]) => mallow.setAttribute('transform', `translate(${x} ${y})`);

function reset() {
  jumps = 0; busy = false;
  for (const n of [mallow, turn, squash]) n.getAnimations().forEach((a) => a.cancel());
  place(along(0)); $('mouth').setAttribute('ry', 4);
  $('count').textContent = '0'; $('line').textContent = LINES[0]; $('jump').textContent = 'JUMP!';
}

function jump() {
  if (busy) return;
  if (jumps >= 16) { reset(); return; }
  jumps++;
  $('count').textContent = String(jumps);
  if (LINES[jumps]) $('line').textContent = LINES[jumps];
  const wild = 8 + jumps;
  if (!calm.matches) {
    turn.animate([{ transform: 'none' }, { transform: `translateY(-12px) rotate(${jumps % 2 ? wild : -wild}deg)` }, { transform: 'none' }], { duration: 230, easing: 'ease-out' });
    squash.animate([{ transform: 'scale(1.12,.88)' }, { transform: 'scale(.92,1.1)' }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
  }
  $('mouth').setAttribute('ry', 4 + jumps * 0.35);
  if (jumps < 16) { place(along(jumps)); noise(`squish_${1 + (jumps % 3)}`); return; }
  noise('boing');
  busy = true;
  const [x, y] = along(16), end = [92, 366];
  const done = () => { place(end); $('mouth').setAttribute('ry', 5); $('jump').textContent = 'Again?'; busy = false; };
  const upright = [{ transform: 'rotate(0deg)' }, { transform: 'rotate(-200deg)' }];
  turn.animate(upright, { duration: calm.matches ? 1 : 760, easing: 'cubic-bezier(.3,.1,.6,1)', fill: 'forwards' });
  if (calm.matches) { done(); return; }
  const t0 = performance.now();
  (function fall(now) {
    const t = Math.min(1, (now - t0) / 760);
    place([x + (end[0] - x) * t, y + (end[1] - y) * t - Math.sin(t * Math.PI) * 120]);
    if (t < 1) { requestAnimationFrame(fall); return; }
    done();
    squash.animate([{ transform: 'scale(1.35,.6)' }, { transform: 'scale(.88,1.14)' }, { transform: 'none' }], { duration: 420, easing: 'ease-out' });
  })(t0);
}
$('jump').addEventListener('click', jump);
$('scene').addEventListener('click', jump);

/* ---------- To scale: 1 drawing unit is 1 cm, and he runs 3.6 game units (15 cm) a second ---------- */
const runner = $('runner'), hop = $('hop');
let x = 12, last = 0, seen = false;
function run(now) {
  if (!seen) { last = 0; return; }
  if (last) x += Math.min(0.1, (now - last) / 1000) * 15;
  last = now;
  if (x > 436) x = -6;
  runner.setAttribute('transform', `translate(${x.toFixed(2)} 150)`);
  hop.setAttribute('transform', `translate(0 ${(-Math.abs(Math.sin((now / 1000) * Math.PI * 3.9)) * 2.6).toFixed(2)})`);
  requestAnimationFrame(run);
}
if (!calm.matches) new IntersectionObserver(([e]) => { const was = seen; seen = e.isIntersecting; if (seen && !was) requestAnimationFrame(run); }).observe(document.querySelector('.ruler'));

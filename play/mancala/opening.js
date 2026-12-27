/* Studio opening for Mancala: the On The Averages mark (five circles climbing a
   line) as four pits and a store being sown. About three seconds over the start of
   loading, once per page load; a tap or key skips it. It never waits for the game
   or holds it up. Drawn in a worker and faded by CSS, so it keeps moving while the
   engine starts. Reduced motion gets a still picture. Colours are the Hearth set,
   as in THEMES in main.gd. Lettering: the device's own font. */
(function () {
  var NAME = "On The Averages", SHOW = 2.9, FADE = 0.45;            // seconds
  var FONT = null;
  var FONT_DATA = null, WEIGHT = '900';
  var PICTURES = {};
  var WORKER = true;
  /* Crash guard: marked while loading, cleared once the game is up or the page is
     left normally. An iPhone that runs out of memory closes and reloads the page
     without doing either, and then the opening stays out of the way. */
  var MARK = 'mancala-opening-loading', died = false;
  try {
    died = Date.now() - (+localStorage.getItem(MARK) || 0) < 600000;
    localStorage.setItem(MARK, Date.now());
  } catch (e) {}
  function loaded() { clearInterval(watch); removeEventListener('pagehide', loaded); try { localStorage.removeItem(MARK); } catch (e) {} }
  var watch = setInterval(function () {
    if (document.readyState !== 'loading' && !document.getElementById('status')) loaded();   // the engine removes it when the game starts
  }, 1000);
  addEventListener('pagehide', loaded);
  if (died) return;

  /* The drawing. Self-contained, because it is also sent to a worker as text. */
  function kit() {
    var lander = null, phil = null, cafeArt = null;
    var CARD = {"name": ""};
    const DOTS = [[204, 591, 21], [288, 560, 40], [414, 512, 64], [578, 445, 95], [751, 558, 60]];
    const HIT = [.3, .55, .8, 1.1, 1.55], NAME = 1.95, END = 3.3;
    const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
    const run = (t, a, d) => clamp((t - a) / d);
    const out = u => 1 - (1 - u) ** 3;
    const pop = u => u <= 0 ? 0 : u >= 1 ? 1 : 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2;
    const TAU = Math.PI * 2;
    const rnd = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
    const SETS = {"hearth": {"env": "#CDBB91", "envLight": "#DDCDA7", "board": "#B97943", "boardLight": "#D19A61", "edge": "#68452F", "cup": "#956038", "depth": "#795039", "ink": "#30281F", "accent": "#E7B640", "stones": ["#E7B640", "#718B73", "#CF7C59", "#71899A", "#B57983", "#82A29B", "#C69762", "#D9CFB7"], "line": "#30281F"}};
    function fit(c, w, h, fn) { const k = Math.min(w / 800, h / 720); c.save(); c.translate(w / 2 - 515 * k, h / 2 - 550 * k); c.scale(k, k); fn(k); c.restore(); }
    function disc(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); c.fill(); }
    function title(c, t, font, col) {
      const u = out(run(t, NAME, .3)), g = out(run(t, NAME + .5, .4)); c.save(); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = CARD.ink || col;
      if (u) { c.globalAlpha = u * .92; c.font = (CARD.font || font).replace(/[\d.]+px/, '34px'); c.fillText('On The Averages', 515, 752, 700); }
      if (g) { c.globalAlpha = g; const f = CARD.font || font; c.font = f; const k = Math.min(1, 735 / c.measureText(CARD.name).width); c.font = f.replace(/([\d.]+)px/, (m, q) => q * k + 'px'); if (CARD.edge) { c.lineJoin = 'round'; c.lineWidth = 16; c.strokeStyle = CARD.edge; c.strokeText(CARD.name, 515, 862 + (1 - g) * 16); } c.fillStyle = CARD.big || CARD.ink || col; c.fillText(CARD.name, 515, 862 + (1 - g) * 16); }
      c.restore();
    }
    function pebble(c, x, y, r, n, M) {
      c.save(); c.translate(x, y); c.rotate((n * 43 % 43 - 21) / 57 + n); const a = r * (1 + .08 * rnd(n)), b = r * (.82 + .1 * rnd(n + 5));
      const path = (dx, dy) => { c.beginPath(); c.moveTo(dx + a, dy); c.bezierCurveTo(dx + a, dy + b * .62, dx + a * .5, dy + b, dx - a * .06, dy + b); c.bezierCurveTo(dx - a * .62, dy + b, dx - a, dy + b * .5, dx - a, dy - b * .05); c.bezierCurveTo(dx - a, dy - b * .6, dx - a * .5, dy - b, dx + a * .08, dy - b); c.bezierCurveTo(dx + a * .6, dy - b, dx + a, dy - b * .55, dx + a, dy); c.closePath(); };
      path(0, 0); c.fillStyle = M.stones[n % 8]; c.fill(); c.lineWidth = Math.max(3.5, r * .15); c.strokeStyle = M.line; c.stroke(); c.restore();
      c.save(); c.translate(x - r * .3, y - r * .32); c.rotate(-.5); c.scale(1, .6); disc(c, 0, 0, r * .32, '#ffffff66'); c.restore();
    }
    function mancala(c, t, w, h) {
      const M = SETS.hearth;
      const g0 = c.createLinearGradient(0, 0, w, h); g0.addColorStop(0, M.envLight); g0.addColorStop(1, M.env); c.fillStyle = g0; c.fillRect(0, 0, w, h);
      fit(c, w, h, () => {
        // the board slides in, then five cups climb across it: four pits and a store
        const s = out(run(t, 0, .32)); c.translate(0, (1 - s) * 620);
        c.fillStyle = '#0002'; c.beginPath(); c.roundRect(152, 322, 756, 372, 74); c.fill();
        const g = c.createLinearGradient(140, 310, 890, 680); g.addColorStop(0, M.boardLight); g.addColorStop(1, M.board); c.fillStyle = g; c.beginPath(); c.roundRect(137, 306, 756, 372, 74); c.fill(); c.strokeStyle = M.edge; c.lineWidth = 9; c.stroke();
        const LAND = [[[0, 0, .62]], [[-.3, .12, .46], [.38, -.12, .44]], [[-.4, -.2, .37], [.36, -.32, .35], [.05, .4, .38]], [[-.45, -.3, .3], [.12, -.5, .29], [.52, -.02, .3], [-.42, .32, .29], [.14, .3, .31]], [[-.38, -.26, .36], [.36, -.3, .36], [-.18, .4, .36], [.44, .3, .34]]];
        let n = 0; const fly = [];
        DOTS.forEach(([x, y, r], i) => {
          const last = i === 4, hit = t - HIT[i], k = 1 + (hit > 0 && hit < .28 ? .09 * Math.sin(hit / .28 * Math.PI) : 0); c.save(); c.translate(x, y); c.scale(k, k);
          disc(c, 0, 0, r, M.edge); const q = c.createRadialGradient(-r * .08, -r * .2, 0, 0, 0, r); q.addColorStop(0, M.cup); q.addColorStop(1, M.depth); disc(c, 0, 0, r - Math.max(3, r * .06), q);
          if (last) { const u = out(run(t, HIT[4] + .12, .25)); if (u) { c.globalAlpha = u; c.strokeStyle = M.accent; c.lineWidth = 8; c.beginPath(); c.arc(0, 0, r + 9 - (1 - u) * 6, 0, TAU); c.stroke(); c.globalAlpha = 1; } }
          LAND[i].forEach(([a, b, d], j) => { const m = n++, at = HIT[i] + j * .045, v = run(t, at - .3, .3); if (!v) return; const px = a * r, py = b * r, R = d * r;
            if (v >= 1) { const L = run(t, at, .14); pebble(c, px, py, R * (1 + .18 * (1 - L)), m, M); }
            else fly.push([x + px, y + py, R, m, v]); });
          c.restore(); });
        // sown: each handful arcs over from the cup before it
        fly.forEach(([x, y, R, m, v]) => pebble(c, x - (1 - v) * 150, y + (1 - v) * 40 - Math.sin(v * Math.PI) * 130, R * (1 + .25 * Math.sin(v * Math.PI)), m, M));
        c.translate(0, -(1 - s) * 620);
        const u = out(run(t, NAME, .35)); if (u) { c.globalAlpha = u; c.fillStyle = M.ink; c.textAlign = 'center'; c.font = "900 88px system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"; c.fillText('On The Averages', 515, 800 + (1 - u) * 14, 750); c.globalAlpha = 1; }
      });
    }
    return { draw: mancala, picture: function (p) { lander = p.lander; phil = p.phil; cafeArt = p.cafeArt; if (p.back) CARD.back = p.back; }, still: 4.5 };
  }
  function worker() {
    var k = kit(), c, t0 = 0, w = 1, h = 1, d = 1, still = false, next = self.requestAnimationFrame ? self.requestAnimationFrame.bind(self) : function (f) { setTimeout(f, 16); };
    function frame() { var t = still ? k.still : (performance.now() - t0) / 1000; c.setTransform(d, 0, 0, d, 0, 0); k.draw(c, t, w, h); if (t < 6) next(frame); }
    onmessage = function (e) {
      var m = e.data;
      if (m.canvas) {
        c = m.canvas.getContext('2d'); w = m.w; h = m.h; d = m.d; still = m.still; k.picture(m.picture);
        var go = function () { t0 = performance.now(); frame(); };
        if (m.font && self.FontFace) { var f = new FontFace(m.family, m.font, { weight: m.weight }); f.load().then(function () { self.fonts.add(f); go(); }, go); } else go();
      } else if (c) { w = m.w; h = m.h; c.canvas.width = w * d; c.canvas.height = h * d; }
    };
  }

  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var css = document.createElement('style');
  css.textContent = '#ota-opening{position:fixed;inset:0;z-index:2147483000;cursor:pointer;background:#cdbb91;touch-action:none}' +
    '#ota-opening.go{animation:ota-out ' + FADE + 's ease ' + (still ? 1.8 : SHOW) + 's forwards}@keyframes ota-out{to{opacity:0;visibility:hidden}}';
  var box = document.createElement('div'), cv = document.createElement('canvas'), gone = false;
  box.id = 'ota-opening'; box.setAttribute('role', 'img'); box.setAttribute('aria-label', NAME); 
  /* In a shadow root: Godot takes the first <canvas> it finds in the page as its
     own, so this one must not be findable, or the game does not start. */
  box.attachShadow({ mode: 'open' }).appendChild(cv); cv.style.cssText = 'display:block;width:100%;height:100%';
  document.documentElement.appendChild(css); document.documentElement.appendChild(box);
  function end() { if (gone) return; gone = true; box.remove(); css.remove(); removeEventListener('resize', size); removeEventListener('keydown', end); if (job) { job.postMessage({ w: 0, h: 0 }); setTimeout(function () { job.terminate(); }, 50); } else cv.width = cv.height = 0; }
  box.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); end(); });
  box.addEventListener('animationend', end);
  addEventListener('keydown', end);

  var job = null, d = Math.min(devicePixelRatio || 1, 1.5), resize = null;
  function size() { if (resize) resize(innerWidth, innerHeight); }
  addEventListener('resize', size);
  function start(picture) {
    if (gone) return;
    var w = innerWidth, h = innerHeight; cv.width = w * d; cv.height = h * d;
    if (WORKER && cv.transferControlToOffscreen && window.Worker) {
      try {
        job = new Worker(URL.createObjectURL(new Blob([kit.toString() + '(' + worker.toString() + ')()'], { type: 'text/javascript' })));
        var off = cv.transferControlToOffscreen(), font = FONT_DATA && Uint8Array.from(atob(FONT_DATA), function (x) { return x.charCodeAt(0); }).buffer;
        job.postMessage({ canvas: off, w: w, h: h, d: d, still: still, picture: picture, family: FONT, weight: WEIGHT, font: font }, [off].concat(Object.keys(picture).map(function (n) { return picture[n]; })));
        resize = function (w, h) { job.postMessage({ w: w, h: h }); };
        box.className = 'go'; return;
      } catch (err) { if (job) job.terminate(); job = null; end(); return; }
    }
    var k = kit(), c = cv.getContext('2d'), t0 = performance.now(); k.picture(picture);
    resize = function (nw, nh) { w = nw; h = nh; cv.width = w * d; cv.height = h * d; };
    (function frame() { if (gone) return; c.setTransform(d, 0, 0, d, 0, 0); k.draw(c, still ? k.still : (performance.now() - t0) / 1000, w, h); requestAnimationFrame(frame); })();
    box.className = 'go';
  }
  /* Never hold the game up: if the lettering or picture is slow, go without. */
  var waits = [];
  var got = {};
  if (window.createImageBitmap) Object.keys(PICTURES).forEach(function (n) { waits.push(new Promise(function (yes) { var i = new Image(); i.onload = function () { createImageBitmap(i).then(function (p) { got[n] = p; yes(); }, yes); }; i.onerror = yes; i.src = PICTURES[n]; })); });
  if (!WORKER && FONT && document.fonts) waits.push(document.fonts.load("bold 40px '" + FONT + "'").catch(function () {}));
  else if (FONT_DATA && document.fonts && !cv.transferControlToOffscreen) { var f = new FontFace(FONT, 'url(data:font/woff2;base64,' + FONT_DATA + ')', { weight: WEIGHT }); waits.push(f.load().then(function () { document.fonts.add(f); }).catch(function () {})); }
  Promise.race([Promise.all(waits), new Promise(function (yes) { setTimeout(yes, 900); })]).then(function () { start(got); });
})();

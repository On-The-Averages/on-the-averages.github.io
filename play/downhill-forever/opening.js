/* Studio opening for Downhill Forever: the On The Averages mark (five circles climbing a line) as a snow kicker. Four era
   badges come up as a skier rides over them, the skier launches past the gate, and the fifth circle is a black diamond.
   House rules: about three seconds over the start of loading, once per page load, a tap or a key skips it, a still
   picture with reduced motion. It never waits for the game or holds it up. Drawn in a worker where the host allows one,
   so it keeps moving while the engine starts. Same frame as Mancala's web/opening.js.
   web/pack_claude.py puts the lettering in window.OTA_FONT and the pictures in window.OTA_PICTURES before this runs. */
(function () {
	var SHOW = 3.3, FADE = 0.4;            // seconds
	/* Crash guard: marked while loading, cleared once the game is up or the page is left normally. A phone that runs out of
	   memory reloads the page without doing either, and then the opening stays out of the way. */
	var MARK = 'downhill-forever-opening-loading', died = false;
	try { died = Date.now() - (+localStorage.getItem(MARK) || 0) < 600000; localStorage.setItem(MARK, Date.now()); } catch (e) {}
	function loaded() { clearInterval(watch); removeEventListener('pagehide', loaded); try { localStorage.removeItem(MARK); } catch (e) {} }
	var watch = setInterval(function () { if (document.readyState !== 'loading' && !document.getElementById('status')) loaded(); }, 1000);
	addEventListener('pagehide', loaded);
	if (died) return;

	/* The drawing. Self-contained, because it is also sent to a worker as text. */
	function kit() {
		const DOTS = [[204, 591, 21], [288, 560, 40], [414, 512, 64], [578, 445, 95], [751, 558, 60]];
		const HIT = [.3, .5, .75, 1.05, 1.6], NAME = 1.95, TAU = Math.PI * 2, F = "900 40px 'Big Shoulders Display', 'Arial Narrow', Impact, sans-serif";
		const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), run = (t, a, d) => clamp((t - a) / d), out = u => 1 - (1 - u) ** 3;
		const pop = u => u <= 0 ? 0 : u >= 1 ? 1 : 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2;
		const rnd = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
		let pics = {};
		const poly = (c, col, ...p) => { c.fillStyle = col; c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.fill(); };
		const disc = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); c.fill(); };
		// the snow the skier rides: flat, then up the line of the mark to the lip
		const LIP = [686, 400], snowY = x => x < 40 ? 652 : x < 200 ? 652 - 57 * ((x - 40) / 160) ** 1.6 : 595 - (x - 200) * .401;
		function peak(c, x, y, w, h, a, b, s) {       // a faceted mountain: lit left, shaded right, snow on top
			poly(c, a, [x - w, y], [x, y - h], [x + w * .12, y - h * .5], [x - w * .1, y]); poly(c, b, [x, y - h], [x + w, y], [x - w * .1, y], [x + w * .12, y - h * .5]);
			poly(c, s, [x - w * .34, y - h * .66], [x, y - h], [x + w * .3, y - h * .7], [x + w * .12, y - h * .74], [x + w * .02, y - h * .58], [x - w * .12, y - h * .72]);
		}
		const BADGE = [
			(c, r) => { disc(c, 0, 0, r, '#b06a34'); disc(c, 0, r * .1, r * .45, '#f3dcae'); },
			(c, r) => { disc(c, 0, 0, r, '#4f7689'); c.strokeStyle = '#efe6cf'; c.lineWidth = r * .11; c.lineCap = 'round'; for (let q = 0; q < 6; q++) { c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -r * .7); c.moveTo(-r * .2, -r * .62); c.lineTo(0, -r * .42); c.lineTo(r * .2, -r * .62); c.stroke(); c.rotate(TAU / 6); } },
			(c, r) => { const g = c.createLinearGradient(0, -r, 0, r); g.addColorStop(0, '#3b1c86'); g.addColorStop(.6, '#b03493'); g.addColorStop(1, '#ff6f61'); c.fillStyle = g; c.fillRect(-r, -r, r * 2, r * 2);
				const s = c.createLinearGradient(0, -r * .6, 0, r * .5); s.addColorStop(0, '#ffe14d'); s.addColorStop(1, '#ff4f8e'); disc(c, 0, 0, r * .6, s); c.fillStyle = '#a83292'; for (let q = 0; q < 4; q++) c.fillRect(-r, r * (.08 + q * .13), r * 2, r * (.03 + q * .012));
				poly(c, '#1fb6c9', [-r, r], [-r, r * .62], [-r * .35, r * .32], [r * .1, r * .62], [r * .5, r * .42], [r, r * .7], [r, r]); },
			(c, r) => { const g = c.createLinearGradient(0, -r, 0, r); g.addColorStop(0, '#d92a1c'); g.addColorStop(1, '#ff7a4a'); c.fillStyle = g; c.fillRect(-r, -r, r * 2, r * 2); disc(c, r * .42, -r * .42, r * .2, '#ffe9c9');
				peak(c, r * .5, r, r * .8, r * .95, '#5f9fd4', '#2f6fae', '#ffffff'); peak(c, -r * .18, r, r * 1.05, r * 1.42, '#8fc3ea', '#2b63a3', '#ffffff'); poly(c, '#f4faff', [-r, r], [-r, r * .55], [r, r * .82], [r, r]); },
			(c, r) => { disc(c, 0, 0, r, '#ffffff'); poly(c, '#16181d', [0, -r * .62], [r * .56, 0], [0, r * .62], [-r * .56, 0]); poly(c, '#3a3f4a', [0, -r * .62], [r * .56, 0], [0, 0]); }];
		function draw(c, t, w, h) {
			const k = Math.min(w / 800, h / 720), X = w / k, Y = h / k, L = 515 - X / 2, R = 515 + X / 2, T = 550 - Y / 2, B = 550 + Y / 2;
			c.save(); c.translate(w / 2 - 515 * k, h / 2 - 550 * k); c.scale(k, k);
			const g = c.createLinearGradient(0, T, 0, 660); g.addColorStop(0, '#0f5cae'); g.addColorStop(.6, '#3f9fe0'); g.addColorStop(1, '#c9e9fb'); c.fillStyle = g; c.fillRect(L, T, X, Y);
			const d = (1 - out(run(t, 0, 2.6))) * 60;
			for (let i = -3; i < 5; i++) peak(c, 515 + i * 290 + d * .5, 660, 250, 190 + 90 * rnd(i + 4), '#8cc4ea', '#6fb0df', '#eaf6fd');
			for (let i = -3; i < 5; i++) peak(c, 400 + i * 380 + d, 660, 290, 130 + 80 * rnd(i + 11), '#5fa6da', '#3d87c4', '#ffffff');
			poly(c, '#eef6fc', [L, 652], [R, 652], [R, B], [L, B]); poly(c, '#dcebf6', [L, 652], [L + X * .3, 652], [L, 900]); poly(c, '#e4f0f9', [R, 652], [R, B], [R - X * .55, B]); poly(c, '#d3e5f3', [LIP[0], 652], [R, 652], [R, 676]);
			// the kicker
			const up = out(run(t, 0, .4)), sy = y => 652 + (y - 652) * up;
			c.fillStyle = '#f7fbfe'; c.beginPath(); c.moveTo(40, 653); for (let x = 40; x <= LIP[0]; x += 8) c.lineTo(x, sy(snowY(x))); c.lineTo(LIP[0], sy(LIP[1])); c.lineTo(LIP[0], 653); c.closePath(); c.fill();
			poly(c, '#d6e7f4', [260, 653], [470, sy(560)], [520, 653]); poly(c, '#c4dbed', [500, 653], [LIP[0], sy(LIP[1])], [LIP[0], 653]); poly(c, '#e6f1f9', [500, 653], [470, sy(560)], [LIP[0], sy(LIP[1])]);
			// the gate, right after the lip
			const p = out(run(t, 1.1, .3)); if (p) { c.lineCap = 'round'; c.strokeStyle = '#d6281d'; c.lineWidth = 9; c.beginPath(); c.moveTo(702, 660); c.lineTo(702, 660 - 360 * p); c.stroke(); const f = Math.sin(t * 7) * 4; if (p > .6) poly(c, '#d6281d', [702, 302], [640, 316 + f], [702, 352]); }
			// where the skier is: up the kicker, off the lip, and hanging over the last circle
			const ride = run(t, .1, 1.05), fly = run(t, 1.15, .75), e = fly < 1 ? 1 - (1 - fly) ** 2 : 1, x0 = L - 160;
			let x = x0 + (LIP[0] - 20 - x0) * ride ** 1.15, y = snowY(x), a = x < 60 ? 0 : -.38 * clamp((x - 60) / 120);
			if (fly > 0) { x = 666 + 122 * e; y = 408 + 52 * e - Math.sin(fly * Math.PI) * 120 + Math.sin(Math.max(0, t - 1.9) * 2.4) * 5; a = -.38 + .46 * e; }
			DOTS.forEach(([bx, by, r], i) => {
				const u = pop(run(t, HIT[i], .3)); if (!u) return;
				if (i === 4) { c.strokeStyle = '#7a5236'; c.lineWidth = 13; c.lineCap = 'butt'; c.beginPath(); c.moveTo(bx, by); c.lineTo(bx, by + 116 * clamp(u)); c.stroke(); }
				c.save(); c.translate(bx, by); c.scale(u, u); c.shadowColor = '#0b2c5566'; c.shadowBlur = 14; c.shadowOffsetY = 5; disc(c, 0, 0, r, i === 4 ? '#16181d' : '#ffffff'); c.shadowColor = 'transparent';
				const q = r - Math.max(3.5, r * .08); c.beginPath(); c.arc(0, 0, q, 0, TAU); c.clip(); BADGE[i](c, q); c.restore();
			});
			// snow off the skis
			for (let i = 0; i < 46; i++) { const at = .15 + i * .023, age = t - at; if (age < 0 || age > .8) continue; const q = clamp((at - .1) / 1.05), sx = x0 + (LIP[0] - 20 - x0) * q ** 1.15; c.globalAlpha = 1 - age / .8; disc(c, sx - 40 - rnd(i) * 70 * age, snowY(sx) - Math.sin(age / .8 * Math.PI) * (20 + 55 * rnd(i + 30)), 3 + 8 * rnd(i + 60), '#ffffff'); }
			for (let i = 0; i < 16; i++) { const age = t - 1.15; if (age < 0 || age > .7) continue; c.globalAlpha = 1 - age / .7; disc(c, LIP[0] - 10 + (rnd(i) - .3) * 170 * age, LIP[1] - 90 * rnd(i + 5) * Math.sin(age / .7 * Math.PI), 3 + 8 * rnd(i + 9), '#ffffff'); }
			c.globalAlpha = 1;
			const im = fly > 0 ? pics.air : pics.ride; if (im && t > .1) { const W = 236, H = W * im.height / im.width; c.save(); c.translate(x, y); c.rotate(a); c.drawImage(im, -W / 2, 4 - H, W, H); c.restore(); }
			for (let i = 0; i < 50; i++) { c.globalAlpha = .75; disc(c, L + ((rnd(i) * X - t * (90 + 90 * rnd(i + 8))) % X + X) % X, T + (rnd(i + 20) * Y + t * (50 + 50 * rnd(i + 3))) % Y, 1.6 + 3 * rnd(i + 5), '#ffffff'); }
			// the names
			c.globalAlpha = 1; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = '#14294d';
			const u = out(run(t, NAME, .3)), n = out(run(t, NAME + .35, .35));
			if (u) { c.globalAlpha = u; c.font = F.replace('40px', '46px'); c.fillText('On The Averages', 515, 736, 700); }
			if (n) { c.globalAlpha = n; c.fillStyle = '#d6281d'; const dy = (1 - n) * 18;
				if (B > 1060) { c.font = F.replace('40px', '170px'); c.fillText('DOWNHILL', 515, 902 + dy, 740); c.fillText('FOREVER', 515, 1050 + dy, 740); }      // room below: a phone held upright
				else { c.font = F.replace('40px', '116px'); c.fillText('DOWNHILL FOREVER', 515, 854 + dy, 760); } }
			c.restore();
		}
		return { draw: draw, picture: function (p) { pics = p; }, still: 5 };
	}
	function worker() {
		var k = kit(), c, t0 = 0, w = 1, h = 1, d = 1, still = false, next = self.requestAnimationFrame ? self.requestAnimationFrame.bind(self) : function (f) { setTimeout(f, 16); };
		function frame() { var t = still ? k.still : (performance.now() - t0) / 1000; c.setTransform(d, 0, 0, d, 0, 0); k.draw(c, t, w, h); if (t < 6) next(frame); }
		onmessage = function (e) {
			var m = e.data;
			if (m.canvas) {
				c = m.canvas.getContext('2d'); w = m.w; h = m.h; d = m.d; still = m.still; k.picture(m.picture);
				var go = function () { t0 = performance.now(); frame(); postMessage('drawn'); };
				if (m.font && self.FontFace) { var f = new FontFace('Big Shoulders Display', m.font, { weight: '900' }); f.load().then(function () { self.fonts.add(f); go(); }, go); } else go();
			} else if (c) { w = m.w; h = m.h; c.canvas.width = w * d; c.canvas.height = h * d; }
		};
		postMessage('ready');
	}

	var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
	var css = document.createElement('style');
	css.textContent = '#ota-opening{position:fixed;inset:0;z-index:2147483000;cursor:pointer;background:#3f9fe0;touch-action:none}' +
		'#ota-opening.go{animation:ota-out ' + FADE + 's ease ' + (still ? 1.8 : SHOW) + 's forwards}@keyframes ota-out{to{opacity:0;visibility:hidden}}';
	var box = document.createElement('div'), cv = document.createElement('canvas'), gone = false;
	box.id = 'ota-opening'; box.setAttribute('role', 'img'); box.setAttribute('aria-label', 'On The Averages. Downhill Forever');
	/* In a shadow root: Godot takes the first <canvas> it finds in the page as its own, so this one must not be findable. */
	box.attachShadow({ mode: 'open' }).appendChild(cv); cv.style.cssText = 'display:block;width:100%;height:100%';
	document.documentElement.appendChild(css); document.documentElement.appendChild(box);
	var job = null, d = Math.min(devicePixelRatio || 1, 2), resize = null;
	function size() { if (resize) resize(innerWidth, innerHeight); }
	function end() { if (gone) return; gone = true; box.remove(); css.remove(); removeEventListener('resize', size); removeEventListener('keydown', end); if (job) job.terminate(); else cv.width = cv.height = 0; }
	box.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); end(); });
	box.addEventListener('animationend', end);
	addEventListener('keydown', end); addEventListener('resize', size);

	function font() { return window.OTA_FONT ? Uint8Array.from(atob(window.OTA_FONT), function (x) { return x.charCodeAt(0); }).buffer : null; }
	function here(got) {                       // no worker: draw it in the page
		if (gone) return;
		var w = innerWidth, h = innerHeight, k = kit(), c = cv.getContext('2d'); k.picture(got);
		resize = function (nw, nh) { w = nw; h = nh; cv.width = w * d; cv.height = h * d; }; size();
		var go = function () { var t0 = performance.now(); (function frame() { if (gone) return; c.setTransform(d, 0, 0, d, 0, 0); k.draw(c, still ? k.still : (performance.now() - t0) / 1000, w, h); requestAnimationFrame(frame); })(); box.className = 'go'; };
		(document.fonts ? document.fonts.load("900 40px 'Big Shoulders Display'") : Promise.resolve()).then(go, go);
	}
	function start(got) {
		if (gone) return;
		var url, over = false, no = function () { if (over) return; over = true; if (job) job.terminate(); job = null; here(got); };
		if (!cv.transferControlToOffscreen || !window.Worker) return here(got);
		/* The canvas is only handed over once the worker has answered: some hosts refuse workers without saying so. */
		try { url = URL.createObjectURL(new Blob([kit.toString() + '(' + worker.toString() + ')()'], { type: 'text/javascript' })); job = new Worker(url); } catch (e) { return no(); }
		job.onerror = no; setTimeout(no, 500);
		job.onmessage = function (e) {
			if (gone || over && e.data === 'ready') return;
			if (e.data === 'drawn') { box.className = 'go'; return; }
			over = true; URL.revokeObjectURL(url);
			var w = innerWidth, h = innerHeight; cv.width = w * d; cv.height = h * d; var off = cv.transferControlToOffscreen();
			job.postMessage({ canvas: off, w: w, h: h, d: d, still: still, picture: got, font: font() }, [off].concat(Object.keys(got).map(function (n) { return got[n]; })));
			resize = function (w, h) { job.postMessage({ w: w, h: h }); };
			setTimeout(function () { box.className = 'go'; }, 1500);      // whatever happens, it leaves
		};
	}
	/* Never hold the game up: if a picture is slow, go without. */
	var got = {}, src = window.OTA_PICTURES || {};
	var waits = window.createImageBitmap ? Object.keys(src).map(function (n) { return new Promise(function (yes) { var i = new Image(); i.onload = function () { createImageBitmap(i).then(function (p) { got[n] = p; yes(); }, yes); }; i.onerror = yes; i.src = src[n]; }); }) : [];
	Promise.race([Promise.all(waits), new Promise(function (yes) { setTimeout(yes, 900); })]).then(function () { start(got); });
})();

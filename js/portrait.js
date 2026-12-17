// ASCII portrait that turns to look at the cursor. No dependencies.
// Frames come from a short video of small head movements; each frame was converted ahead of time
// into a grid of brightness levels (0 = empty, 1-9 = character) and tagged with its head pose,
// normalised to -1..1 (yaw: + = facing right; pitch: + = looking down).
(function () {
  'use strict';

  var RAMP = ' .:-=+*#%@', LEVELS = RAMP.length;
  var W = 540, H = 675;

  function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }

  // Resolve a CSS colour (e.g. the --accent token) to [r, g, b].
  function cssColor(value) {
    var c = document.createElement('canvas').getContext('2d');
    c.fillStyle = '#000'; c.fillStyle = (value || '').trim() || '#61dc6b';
    var s = c.fillStyle;
    if (s[0] === '#') return [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
    var m = s.match(/\d+(\.\d+)?/g) || [97, 220, 107];
    return [+m[0], +m[1], +m[2]];
  }

  function init(fig) {
    var canvas = fig.querySelector('canvas');
    var replay = fig.querySelector('[data-replay]');
    var ctx = canvas.getContext('2d');
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    var frames, COLS, CW, CH, font, styles = [], invert = false;
    var target = { yaw: 0, pitch: 0 }, cur = { yaw: 0, pitch: 0 };
    var shownIdx = -1, disp, entering = false, raf = 0;
    var seen = false, looked = false, rate = 0.35, directUntil = 0; // cursor known; first look done; morph speed

    function sizeCanvas() {
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    // Colours follow the site theme: the accent colour; in light mode the density is inverted so
    // the face still reads as a positive image (dark characters on a light page).
    function theme() {
      var cs = getComputedStyle(document.documentElement);
      var rgb = cssColor(cs.getPropertyValue('--accent'));
      var bg = cssColor(cs.getPropertyValue('--bg'));
      invert = (0.2126 * bg[0] + 0.7152 * bg[1] + 0.0722 * bg[2]) / 255 > 0.5;
      styles = [];
      for (var l = 0; l < LEVELS; l++) styles.push('rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',' + (0.3 + 0.7 * l / (LEVELS - 1)) + ')');
    }
    function lvl(v) { return v && invert ? LEVELS - v : v; }

    // Draw a grid of levels (whole numbers, or the in-between values of a morph), one colour at a time.
    var buckets = [];
    function drawGrid(g) {
      ctx.clearRect(0, 0, W, H);
      ctx.font = font; ctx.textBaseline = 'top';
      var l, i, b;
      for (l = 1; l < LEVELS; l++) buckets[l] = [];
      for (i = 0; i < g.length; i++) { l = lvl(Math.round(g[i])); if (l) buckets[l].push(i); }
      for (l = 1; l < LEVELS; l++) {
        b = buckets[l]; if (!b.length) continue;
        ctx.fillStyle = styles[l];
        for (var j = 0; j < b.length; j++) ctx.fillText(RAMP[l], (b[j] % COLS) * CW, ((b[j] / COLS) | 0) * CH);
      }
    }

    // Recorded frame closest to the current gaze (poses are normalised to -1..1), with a little
    // stickiness so the goal doesn't flicker between two near-equal frames.
    var goal = -1;
    function pickGoal() {
      var best = 0, bd = Infinity, gd = Infinity;
      for (var i = 0; i < frames.length; i++) {
        var f = frames[i], dy = f.yaw - cur.yaw, dp = f.pitch - cur.pitch, d = dy * dy + dp * dp;
        if (i === goal) gd = d;
        if (d < bd) { bd = d; best = i; }
      }
      return gd - bd < 0.0006 ? goal : best;
    }

    // Each frame links to the frames that look most like it. For every goal frame, precompute the
    // next step along the most similar route from any other frame, so the face only ever moves
    // between near-identical frames (no crossfading two different-looking moments of the video).
    var nextStep;
    function buildRoutes() {
      var n = frames.length, g, i, j, k;
      nextStep = new Int16Array(n * n);
      for (g = 0; g < n; g++) {
        var dist = new Float64Array(n).fill(Infinity), done = new Uint8Array(n), base = g * n;
        dist[g] = 0; nextStep[base + g] = g;
        for (k = 0; k < n; k++) {
          var u = -1, ud = Infinity;
          for (i = 0; i < n; i++) if (!done[i] && dist[i] < ud) { ud = dist[i]; u = i; }
          if (u < 0) break;
          done[u] = 1;
          var nb = frames[u].n, w = frames[u].w;
          for (j = 0; j < nb.length; j++) {
            var v = nb[j], nd = ud + w[j] * w[j]; // squared: prefers several small steps over one big one
            if (nd < dist[v]) { dist[v] = nd; nextStep[base + v] = u; }
          }
        }
      }
    }

    // Each animation frame: ease the gaze toward the cursor, take one step toward the goal frame,
    // and morph every character toward the frame on screen.
    function follow() {
      raf = 0;
      cur.yaw += (target.yaw - cur.yaw) * 0.08;
      cur.pitch += (target.pitch - cur.pitch) * 0.08;
      goal = pickGoal();
      if (shownIdx < 0) shownIdx = goal;
      if (shownIdx !== goal) {
        if (performance.now() < directUntil) { shownIdx = goal; rate = 0.15; } // first look: fade pose to pose
        else shownIdx = nextStep[goal * frames.length + shownIdx];
      }
      var g = frames[shownIdx].g, left = 0;
      for (var i = 0; i < g.length; i++) {
        var d = g[i] - disp[i];
        if (d > 0.02 || d < -0.02) { disp[i] += d * rate; left++; } else disp[i] = g[i];
      }
      if (!left) rate = 0.35;
      drawGrid(disp);
      if (left || shownIdx !== goal || Math.abs(target.yaw - cur.yaw) > 0.003 || Math.abs(target.pitch - cur.pitch) > 0.003) raf = requestAnimationFrame(follow);
    }
    function wake() { if (!raf && !entering && frames) raf = requestAnimationFrame(follow); }

    // For the first look after the entrance, the gaze still eases toward the cursor, but the face
    // fades straight to the nearest recorded pose at each step instead of walking linked frames.
    // The recording circles the centre pose rather than passing through it, so walking from the
    // centre would swing the head up and around before it reached the cursor.
    function lookNow() {
      if (!frames || entering) return;
      looked = true;
      directUntil = performance.now() + 1200;
    }

    // Cursor -> target gaze. Cursor to the right of the face turns it right; above makes it look up.
    // Each direction is scaled by the room on that side of the face (the portrait sits right of
    // centre and near the top), so reaching any edge of the window means a full turn that way.
    var CURVE = 1.6, CURVE_MAX = Math.tanh(CURVE);
    function axis(pos, centre, size) {
      var room = pos < centre ? centre : size - centre;
      room = Math.max(room, size * 0.2); // face scrolled near or past an edge: keep the response sane
      var n = Math.max(-1, Math.min(1, (pos - centre) / room));
      return Math.tanh(n * CURVE) / CURVE_MAX; // gentle near the face, reaches 1 at the edge
    }
    function aim(e) {
      var r = canvas.getBoundingClientRect();
      target.yaw = axis(e.clientX, r.left + r.width * 0.5, window.innerWidth);
      target.pitch = axis(e.clientY, r.top + r.height * 0.32, window.innerHeight);
      seen = true;
      if (!looked) lookNow();
      wake();
    }

    // Entrance: characters fly in from all over the viewport and settle into the portrait. The face
    // keeps following the cursor while it assembles: characters fly to every cell any frame uses, and
    // each landed cell shows the current pose (so a cell that pose leaves empty stays empty).
    var cells; // per cell: a level it has in some frame, 0 if no frame uses it
    function entrance() {
      cancelAnimationFrame(raf); raf = 0;
      entering = true; looked = false;
      // Cursor already known (e.g. the replay button was clicked): start out looking at it.
      if (seen) { cur.yaw = target.yaw; cur.pitch = target.pitch; shownIdx = goal = pickGoal(); }
      var n = frames[0].g.length, landed = new Uint8Array(n);
      disp = new Float32Array(n);
      var overlay = document.createElement('canvas');
      overlay.className = 'portrait-swarm';
      overlay.setAttribute('aria-hidden', 'true');
      document.body.appendChild(overlay);
      var octx = overlay.getContext('2d');
      var dpr = Math.min(2, window.devicePixelRatio || 1), vw = window.innerWidth, vh = window.innerHeight;
      overlay.width = vw * dpr; overlay.height = vh * dpr;
      octx.setTransform(dpr, 0, 0, dpr, 0, 0);

      var parts = [], g0 = frames[shownIdx].g;
      for (var i = 0; i < n; i++) {
        if (!cells[i]) continue;
        parts.push({
          i: i, lv: lvl(g0[i] || cells[i]),
          sx: Math.random() * vw * 1.2 - vw * 0.1, sy: Math.random() * vh * 1.2 - vh * 0.1,
          delay: Math.random() * 900, dur: 1100 + Math.random() * 600,
          swirl: (Math.random() < 0.5 ? -1 : 1) * (40 + Math.random() * 120),
          done: false,
        });
      }
      var startT = performance.now();
      function step(now) {
        var t = now - startT, r = canvas.getBoundingClientRect(), s = r.width / W, flying = 0;
        // Look at the cursor. Pose changes go straight to the nearest frame: the swarm hides the
        // jumps, and the morph below softens them.
        cur.yaw += (target.yaw - cur.yaw) * 0.08;
        cur.pitch += (target.pitch - cur.pitch) * 0.08;
        shownIdx = goal = pickGoal();
        var g = frames[shownIdx].g;
        octx.clearRect(0, 0, vw, vh);
        octx.font = (CH * 0.98 * s).toFixed(2) + 'px "Geist Mono", ui-monospace, "SF Mono", Menlo, Consolas, monospace';
        octx.textBaseline = 'top';
        for (var j = 0; j < parts.length; j++) {
          var p = parts[j];
          if (p.done) continue;
          var k = (t - p.delay) / p.dur;
          if (k >= 1) { p.done = true; landed[p.i] = 1; disp[p.i] = g[p.i]; continue; }
          flying++;
          if (k <= 0) continue;
          var tx = r.left + (p.i % COLS) * CW * s, ty = r.top + Math.floor(p.i / COLS) * CH * s;
          var e = easeOutCubic(k), dx = tx - p.sx, dy = ty - p.sy, len = Math.hypot(dx, dy) || 1, sw = Math.sin(k * Math.PI) * p.swirl;
          octx.globalAlpha = Math.min(1, k * 2.5);
          octx.fillStyle = styles[p.lv];
          octx.fillText(RAMP[p.lv], p.sx + dx * e + (-dy / len) * sw, p.sy + dy * e + (dx / len) * sw);
        }
        for (var c = 0; c < n; c++) if (landed[c]) disp[c] += (g[c] - disp[c]) * 0.35;
        drawGrid(disp);
        if (flying) { raf = requestAnimationFrame(step); return; }
        overlay.remove();
        entering = false; raf = 0;
        looked = seen; // already looking at the cursor if it moved during the entrance
        follow();
      }
      raf = requestAnimationFrame(step);
    }

    function start(data) {
      COLS = data.cols; CW = W / COLS; CH = H / data.rows;
      font = (CH * 0.98).toFixed(2) + 'px "Geist Mono", ui-monospace, "SF Mono", Menlo, Consolas, monospace';
      frames = data.frames.map(function (f) {
        var g = new Uint8Array(f.g.length);
        for (var i = 0; i < g.length; i++) g[i] = f.g.charCodeAt(i) - 48;
        return { yaw: f.yaw, pitch: f.pitch, t: f.t, g: g, n: f.n || [], w: f.w || [] };
      });
      sizeCanvas(); theme();
      cells = new Uint8Array(frames[0].g.length);
      frames.forEach(function (f) { for (var i = 0; i < f.g.length; i++) if (f.g[i] && !cells[i]) cells[i] = f.g[i]; });
      shownIdx = goal = pickGoal();
      disp = Float32Array.from(frames[shownIdx].g);
      if (reduce) { drawGrid(disp); return; }
      buildRoutes();
      entrance();
      window.addEventListener('pointermove', aim, { passive: true });
      // Keyboard users: look at whatever just got focus while tabbing (measured after any scroll).
      document.addEventListener('focusin', function (e) {
        var el = e.target;
        if (!el || !el.getBoundingClientRect || (el.matches && !el.matches(':focus-visible'))) return;
        requestAnimationFrame(function () {
          var b = el.getBoundingClientRect();
          aim({ clientX: b.left + b.width / 2, clientY: b.top + b.height / 2 });
        });
      });
      document.documentElement.addEventListener('mouseleave', function () { target.yaw = 0; target.pitch = 0; wake(); });
      if (replay) replay.addEventListener('click', function () { if (!entering) entrance(); });
      canvas.addEventListener('click', function () { if (!entering) entrance(); });
    }

    // Redraw in the new colours when the theme changes.
    function retheme() { if (!frames) return; theme(); if (!entering) drawGrid(disp); }
    new MutationObserver(retheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    if (window.matchMedia) window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', retheme);

    // If the frames can't load, keep the space (no layout shift) and just leave it empty.
    // Wait for the brand mono font so characters are drawn in it from the first frame.
    var fontReady = document.fonts && document.fonts.load ? document.fonts.load('16px "Geist Mono"').catch(function () {}) : Promise.resolve();
    fetch(fig.getAttribute('data-frames')).then(function (r) { return r.json(); })
      .then(function (data) { return fontReady.then(function () { start(data); }); })
      .catch(function () {});
  }

  function boot() { Array.prototype.forEach.call(document.querySelectorAll('[data-portrait]'), init); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

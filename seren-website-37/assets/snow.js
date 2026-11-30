/* Seren Christmas snow — gentle falling snow over the whole page.
 * Doesn't block clicks, switches off for reduced-motion users,
 * and uses very little battery. Remove in January by deleting
 * the snow.js script tag from each page. */
(function () {
  'use strict';
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:fixed;top:0;left:0;width:100vw;height:100vh;pointer-events:none;z-index:2147482000;';
  document.body.appendChild(canvas);

  var ctx = canvas.getContext('2d');
  var W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
  var flakes = [];

  function makeFlake(startAnywhere) {
    var blue = Math.random() < 0.3;
    return {
      x: Math.random() * W,
      y: startAnywhere ? Math.random() * H : -8,
      r: 1.3 + Math.random() * 2.2,
      vy: 0.35 + Math.random() * 0.75,
      drift: 0.15 + Math.random() * 0.35,
      phase: Math.random() * Math.PI * 2,
      colour: blue ? '199,217,238' : '255,255,255',
      o: 0.35 + Math.random() * 0.5
    };
  }

  function resize() {
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var want = Math.min(80, Math.max(30, Math.round((W * H) / 26000)));
    while (flakes.length < want) flakes.push(makeFlake(true));
    flakes.length = want;
  }

  var t = 0;
  function tick() {
    ctx.clearRect(0, 0, W, H);
    t += 0.01;
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.y += f.vy;
      f.x += Math.sin(t * 2 + f.phase) * f.drift;
      if (f.y > H + 8) { flakes[i] = makeFlake(false); f = flakes[i]; }
      if (f.x > W + 8) f.x = -8; else if (f.x < -8) f.x = W + 8;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, 6.2832);
      ctx.fillStyle = 'rgba(' + f.colour + ',' + f.o + ')';
      ctx.fill();
    }
    requestAnimationFrame(tick);
  }

  window.addEventListener('resize', resize);
  resize();
  requestAnimationFrame(tick);
})();

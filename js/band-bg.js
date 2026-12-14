/* ==========================================================================
   Moving background for the black touchpoints band ("endless" horizon).
   Turn it on with data-band-bg on a .band.

   Dots appear softly around the middle and drift outward toward you:
   small and sharp at first, growing and going out of focus as they reach
   the edges, where they fade away. The very center stays clear.

   Kept light on purpose:
   - one <canvas>, capped at 2x pixel density
   - soft dots are pre-drawn once (no live blur filters)
   - runs only while the band is on screen and the tab is visible
   - visitors who prefer reduced motion get one still frame
   ========================================================================== */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Dot sprites, from sharp (0) to very soft (4), drawn once */
  var SPRITE = 64, LEVELS = 5, sprites = [];
  for (var l = 0; l < LEVELS; l++) {
    var c = document.createElement("canvas");
    c.width = c.height = SPRITE;
    var g = c.getContext("2d");
    var core = 0.75 - l * 0.17;            /* solid part shrinks as blur grows */
    var grad = g.createRadialGradient(SPRITE / 2, SPRITE / 2, 0, SPRITE / 2, SPRITE / 2, SPRITE / 2);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(Math.max(0.01, core), "rgba(255,255,255," + (1 - l * 0.15) + ")");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, SPRITE, SPRITE);
    sprites.push(c);
  }

  var Z_NEAR = 0.2, Z_FAR = 1.3;   /* depth at the edges / where dots appear */

  function setup(band) {
    var canvas = document.createElement("canvas");
    canvas.className = "band-bg";
    canvas.setAttribute("aria-hidden", "true");
    /* Inside a scroll scene the dots live on the sticky stage */
    var host = band.querySelector(".scene__stage") || band;
    host.prepend(canvas);
    var ctx = canvas.getContext("2d");

    var w = 0, h = 0, dots = [], running = false, raf = 0, last = 0;

    /* The dots lean a little toward the cursor. Near dots move more than
       far ones, which gives a sense of depth. mx/my glide toward tx/ty. */
    var mx = 0, my = 0, tx = 0, ty = 0;
    window.addEventListener("pointermove", function (e) {
      tx = e.clientX / window.innerWidth - 0.5;
      ty = e.clientY / window.innerHeight - 0.5;
    }, { passive: true });

    /* A new dot appears far away (large z), just off the center */
    function newDot(anyDepth) {
      var a = Math.random() * Math.PI * 2;
      var r = 0.9 + Math.random() * 0.5;
      return {
        x: Math.cos(a) * r,
        y: Math.sin(a) * r,
        z: anyDepth ? Z_NEAR * Math.pow(Z_FAR / Z_NEAR, Math.random()) : Z_FAR * (1 - Math.random() * 0.1)
      };
    }

    function resize() {
      var rect = host.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width; h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.round(Math.min(150, (w * h) / 8500));   /* about 150 on a laptop screen */
      dots = [];
      for (var i = 0; i < count; i++) dots.push(newDot(true));
    }

    function draw(dt) {
      ctx.clearRect(0, 0, w, h);
      var cx = w / 2, cy = h / 2;
      var sx = w * 0.1, sy = h * 0.1;          /* how far out the edges start */
      var grow = 1 + dt * 0.0001;              /* speed outward */
      mx += (tx - mx) * 0.04;
      my += (ty - my) * 0.04;

      for (var i = 0; i < dots.length; i++) {
        var p = dots[i];
        p.z /= grow;
        if (p.z < Z_NEAR) { dots[i] = p = newDot(false); }

        var px = cx + (p.x * sx - mx * 14) / p.z;
        var py = cy + (p.y * sy - my * 14) / p.z;

        /* 0 at the edges (near you), 1 where the dot appears */
        var t = Math.log(p.z / Z_NEAR) / Math.log(Z_FAR / Z_NEAR);

        var blur = Math.round((1 - Math.min(1, t * 1.8)) * (LEVELS - 1));
        var size = 1.1 / p.z + 0.5;                   /* radius in px */
        size *= 1 + blur * 0.3;                      /* soft dots spread wider */

        var fadeIn = Math.min(1, (1 - t) * 3);   /* appears gently */
        var fadeOut = Math.min(1, t * 6);        /* leaves at the edges */
        ctx.globalAlpha = fadeIn * fadeOut * (0.25 + 0.45 * Math.min(1, t * 1.5));

        ctx.drawImage(sprites[blur], px - size, py - size, size * 2, size * 2);
      }
      ctx.globalAlpha = 1;
    }

    function frame(t) {
      var dt = last ? Math.min(t - last, 50) : 16;
      last = t;
      draw(dt);
      if (running) raf = requestAnimationFrame(frame);
    }

    function start() {
      if (running || reduceMotion) return;
      running = true; last = 0;
      raf = requestAnimationFrame(frame);
    }

    function stop() {
      running = false;
      cancelAnimationFrame(raf);
    }

    resize();
    draw(16);

    var onScreen = false;
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        onScreen = entries[0].isIntersecting;
        if (onScreen && !document.hidden) start(); else stop();
      }).observe(host);
    } else { onScreen = true; start(); }

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stop(); else if (onScreen) start();
    });

    /* Redraw at the right size whenever the area changes size (window
       resize, or a scroll scene turning on and making it full screen).
       Small height changes from a phone toolbar showing/hiding are ignored. */
    var resizeTimer, lastW = w, lastH = h;
    function onResize() {
      var r = host.getBoundingClientRect();
      if (Math.abs(r.width - lastW) < 1 && Math.abs(r.height - lastH) < 80) return;
      lastW = r.width; lastH = r.height;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () { resize(); draw(16); }, 100);
    }
    if ("ResizeObserver" in window) new ResizeObserver(onResize).observe(host);
    else window.addEventListener("resize", onResize);
  }

  document.querySelectorAll("[data-band-bg]").forEach(setup);
})();

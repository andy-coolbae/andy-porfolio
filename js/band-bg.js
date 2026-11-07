/* ==========================================================================
   Moving background for the black touchpoints band (lab: 3 options).
   Add data-band-bg="horizon" or "drift" to a .band. "grid" is CSS only.
   Lightweight on purpose:
   - one small <canvas>, capped at 2x pixel density
   - runs only while the band is on screen and the tab is visible
   - visitors who prefer reduced motion get one still frame
   ========================================================================== */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function setup(band) {
    var mode = band.getAttribute("data-band-bg");
    if (mode !== "horizon" && mode !== "drift") return;

    var canvas = document.createElement("canvas");
    canvas.className = "band-bg";
    canvas.setAttribute("aria-hidden", "true");
    band.prepend(canvas);
    var ctx = canvas.getContext("2d");

    var w = 0, h = 0, dpr = 1, dots = [], running = false, raf = 0, last = 0;

    function rand(a, b) { return a + Math.random() * (b - a); }

    /* Option 1, horizon: dots fly away from you toward a vanishing point
       on the right, shrinking and fading as they go. */
    function newHorizonDot(spread) {
      return { x: rand(-1, 1), y: rand(-1, 1), z: spread ? rand(0.15, 1) : rand(0.15, 0.3) };
    }

    /* Option 3, drift: three depth layers drift slowly to the right.
       Far dots are smaller, dimmer and slower (parallax). */
    function newDriftDot(spread) {
      var depth = Math.random();
      return { x: spread ? rand(0, w) : -4, y: rand(0, h), d: depth };
    }

    function resize() {
      var r = band.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width; h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.round(Math.min(130, (w * h) / 9000));
      dots = [];
      for (var i = 0; i < count; i++) dots.push(mode === "horizon" ? newHorizonDot(true) : newDriftDot(true));
    }

    function draw(dt) {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#fff";
      var i, p;
      if (mode === "horizon") {
        var vx = w * 0.8, vy = h * 0.2, spread = Math.max(w, h) * 0.12;
        for (i = 0; i < dots.length; i++) {
          p = dots[i];
          p.z += dt * 0.00009;                 /* speed of moving away */
          if (p.z > 1.6) { dots[i] = p = newHorizonDot(false); }
          var sx = vx + (p.x * spread) / p.z;
          var sy = vy + (p.y * spread) / p.z;
          var size = 1.6 / p.z;
          var alpha = Math.min(1, (1.6 - p.z) * 0.9) * Math.min(1, p.z * 3) * 0.45;
          ctx.globalAlpha = alpha;
          ctx.beginPath();
          ctx.arc(sx, sy, Math.max(0.4, size), 0, 6.283);
          ctx.fill();
        }
      } else {
        for (i = 0; i < dots.length; i++) {
          p = dots[i];
          p.x += dt * (0.004 + p.d * 0.018);
          if (p.x > w + 4) { dots[i] = p = newDriftDot(false); }
          ctx.globalAlpha = 0.12 + p.d * 0.45;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 0.6 + p.d * 1.4, 0, 6.283);
          ctx.fill();
        }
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
      }).observe(band);
    } else { onScreen = true; start(); }

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stop(); else if (onScreen) start();
    });

    var resizeTimer;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () { resize(); draw(16); }, 150);
    });
  }

  document.querySelectorAll("[data-band-bg]").forEach(setup);
})();

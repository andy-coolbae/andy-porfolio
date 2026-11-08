/* ==========================================================================
   Home page scroll scenes
   --------------------------------------------------------------------------
   Each [data-scene] is a tall wrapper with a sticky stage inside. While you
   scroll through it, this script writes two numbers on the wrapper:
     --enter  0 -> 1 while the scene slides into view
     --p      0 -> 1 while the stage is pinned (the scene "plays")
   css/home-motion.css turns those numbers into motion.

   The numbers glide toward the scroll position instead of jumping, which
   gives the soft, eased feel. Only transform and opacity change, so the
   browser can animate on the GPU.

   Scenes only run on wide screens without "reduce motion". Otherwise the
   page is a normal, static page (html without the .scenes class).
   ========================================================================== */
(function () {
  "use strict";

  var root = document.documentElement;
  var wide = window.matchMedia("(min-width: 960px)");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var scenes = [].slice.call(document.querySelectorAll("[data-scene]"));
  if (!scenes.length) return;

  var state = scenes.map(function (el) {
    return { el: el, p: 0, enter: 0, tp: 0, te: 0 };
  });

  /* The black band's scene turns the whole page dark, and it stays dark
     through the quotes and footer, so the page never splits into a light
     and a dark block */
  var tintScene = null;
  state.forEach(function (s) { if (s.el.classList.contains("scene--touch")) tintScene = s; });
  var dark = false;

  var raf = 0;
  var on = false;

  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

  /* Where each scene should be, from the scroll position */
  function measure() {
    var vh = window.innerHeight;
    state.forEach(function (s) {
      var r = s.el.getBoundingClientRect();
      s.te = clamp(1 - r.top / vh);
      var travel = r.height - vh;
      s.tp = travel > 0 ? clamp(-r.top / travel) : 0;
    });
  }

  /* Glide the current values toward the targets, then write them */
  function tick() {
    var moving = false;
    state.forEach(function (s) {
      var dp = s.tp - s.p, de = s.te - s.enter;
      s.p += dp * 0.14;
      s.enter += de * 0.14;
      if (Math.abs(dp) < 0.0005) s.p = s.tp; else moving = true;
      if (Math.abs(de) < 0.0005) s.enter = s.te; else moving = true;
      s.el.style.setProperty("--p", s.p.toFixed(4));
      s.el.style.setProperty("--enter", s.enter.toFixed(4));
    });
    if (tintScene) {
      /* dark from here to the end of the page (quotes and footer too) */
      var tint = clamp((tintScene.enter - 0.15) / 0.5);
      root.style.setProperty("--tint", tint.toFixed(3));
      var isDark = tint > 0.5;
      if (isDark !== dark) { dark = isDark; root.classList.toggle("is-dark-zone", dark); }
    }
    raf = moving ? requestAnimationFrame(tick) : 0;
  }

  function onScroll() {
    measure();
    if (!raf) raf = requestAnimationFrame(tick);
  }

  /* The hello line starts centred in the screen: how far down to push it */
  function layout() {
    var title = document.querySelector(".intro__title");
    var intro = document.querySelector(".intro");
    if (!title || !intro) return;
    title.style.setProperty("--shift", "0px");
    var stage = intro.closest(".scene__stage").getBoundingClientRect();
    var t = title.getBoundingClientRect();
    var shift = (stage.top + stage.height / 2) - (t.top + t.height / 2);
    title.style.setProperty("--shift", Math.round(shift) + "px");

    /* Same for the touchpoints heading */
    var th = document.querySelector(".scene--touch .touchpoints__intro");
    if (th) {
      th.style.transform = "none";
      var ts = th.closest(".scene__stage").getBoundingClientRect();
      var tr = th.getBoundingClientRect();
      th.style.transform = "";
      var tshift = (ts.top + ts.height / 2) - (tr.top + tr.height / 2);
      th.style.setProperty("--tshift", Math.round(tshift) + "px");
    }
  }

  function enable() {
    if (on) return;
    on = true;
    root.classList.add("scenes");
    layout();
    measure();
    state.forEach(function (s) { s.p = s.tp; s.enter = s.te; });
    tick();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
  }

  function disable() {
    if (!on) return;
    on = false;
    root.classList.remove("scenes", "is-dark-zone");
    root.style.removeProperty("--tint");
    dark = false;
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onResize);
    state.forEach(function (s) {
      s.el.style.removeProperty("--p");
      s.el.style.removeProperty("--enter");
    });
  }

  var resizeTimer;
  function onResize() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () { layout(); onScroll(); }, 120);
  }

  function update() {
    if (wide.matches && !reduce.matches) enable(); else disable();
  }

  update();
  (wide.addEventListener ? wide.addEventListener("change", update) : wide.addListener(update));
  (reduce.addEventListener ? reduce.addEventListener("change", update) : reduce.addListener(update));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (on) layout(); });

  /* --- Selected work: hovering a project shows its name in the centre --- */
  var hoverTitle = document.querySelector(".work-stage__hover");
  var stageEl = document.querySelector(".work-stage");
  document.querySelectorAll(".float-card__link").forEach(function (link) {
    link.addEventListener("pointerenter", function () {
      if (!hoverTitle) return;
      hoverTitle.textContent = link.getAttribute("data-title");
      stageEl.classList.add("is-hovering");
    });
    link.addEventListener("pointerleave", function () {
      stageEl.classList.remove("is-hovering");
    });
  });

  /* --- Quotes and project cards: soft light that follows the cursor --- */
  document.querySelectorAll("[data-spotlight]").forEach(function (card) {
    card.addEventListener("pointermove", function (e) {
      var r = card.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      card.style.setProperty("--mx", (x * 100).toFixed(1) + "%");
      card.style.setProperty("--my", (y * 100).toFixed(1) + "%");
      card.style.setProperty("--rx", ((0.5 - y) * 4).toFixed(2) + "deg");
      card.style.setProperty("--ry", ((x - 0.5) * 4).toFixed(2) + "deg");
    });
    card.addEventListener("pointerleave", function () {
      card.style.setProperty("--rx", "0deg");
      card.style.setProperty("--ry", "0deg");
    });
  });
})();

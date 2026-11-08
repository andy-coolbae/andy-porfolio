/* ==========================================================================
   Scroll scenes (Home and About)
   --------------------------------------------------------------------------
   Each [data-scene] is a tall wrapper with a sticky stage inside. While you
   scroll through it, this script writes two numbers on the wrapper:
     --enter  0 -> 1 while the scene slides into view
     --p      0 -> 1 while the stage is pinned (the scene "plays")
   css/motion.css turns those numbers into motion.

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

  /* The header turns dark while a black area ([data-dark]) is under it,
     unless a light area ([data-light]) has slid over that black area */
  var darkZones = [].slice.call(document.querySelectorAll("[data-dark]"));
  var lightZones = [].slice.call(document.querySelectorAll("[data-light]"));
  var header = document.querySelector(".site-header");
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
      /* Scenes with two layers in one spot (About): only the layer on show
         takes the mouse, so the hidden one can't block its hover */
      if (s.el.hasAttribute("data-swap")) s.el.classList.toggle("is-swapped", s.p >= parseFloat(s.el.getAttribute("data-swap")));
      s.el.style.setProperty("--enter", s.enter.toFixed(4));
    });
    raf = moving ? requestAnimationFrame(tick) : 0;
  }

  function updateHeader() {
    if (!header) return;
    /* Check what sits just under the header, so it turns dark as soon as
       black meets it (also at the very top of About) */
    var line = header.offsetHeight + 1;
    function under(z) {
      var r = z.getBoundingClientRect();
      return r.top <= line && r.bottom > line;
    }
    var isDark = darkZones.some(under) && !lightZones.some(under);
    if (isDark !== dark) { dark = isDark; root.classList.toggle("is-dark-zone", dark); }
  }

  function onScroll() {
    measure();
    updateHeader();
    if (!raf) raf = requestAnimationFrame(tick);
  }

  /* Big headings start in the middle of the screen: how far to move each
     one. "Middle" means the area under the header, lifted 3% because the
     true centre looks low to the eye. */
  function layout() {
    var vh = window.innerHeight;
    var hh = header ? header.offsetHeight : 0;
    var lift = vh * 0.03;
    root.style.setProperty("--header-h", hh + "px");

    /* Hello: at the top of the page its stage starts under the header */
    var title = document.querySelector(".intro__title");
    if (title) {
      title.style.setProperty("--shift", "0px");
      var stage = title.closest(".scene__stage").getBoundingClientRect();
      var t = title.getBoundingClientRect();
      var inStage = t.top + t.height / 2 - stage.top;
      title.style.setProperty("--shift", Math.round((vh - hh) / 2 - lift - inStage) + "px");
    }

    /* Touchpoints heading: its stage is pinned at the top, behind the header */
    var th = document.querySelector(".scene--touch .touchpoints__intro");
    if (th && on) {
      th.style.transform = "none";
      var ts = th.closest(".scene__stage").getBoundingClientRect();
      var tr = th.getBoundingClientRect();
      th.style.transform = "";
      var inTouch = tr.top + tr.height / 2 - ts.top;
      th.style.setProperty("--tshift", Math.round(hh + (vh - hh) / 2 - lift - inTouch) + "px");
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
    updateHeader();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
  }

  function disable() {
    if (!on) return;
    on = false;
    root.classList.remove("scenes");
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
  /* The header colour follows the page on every screen size */
  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });
  (wide.addEventListener ? wide.addEventListener("change", update) : wide.addListener(update));
  (reduce.addEventListener ? reduce.addEventListener("change", update) : reduce.addListener(update));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (on) layout(); });

  /* --- Selected work: hovering a project shows its name in the centre --- */
  var hoverTitle = document.querySelector(".work-stage__hover");
  var stageEl = document.querySelector(".work-stage");
  document.querySelectorAll(".float-card__link").forEach(function (link) {
    link.addEventListener("pointerenter", function () {
      if (!hoverTitle || !stageEl) return;
      hoverTitle.textContent = link.getAttribute("data-title");
      stageEl.classList.add("is-hovering");
    });
    link.addEventListener("pointerleave", function () {
      if (stageEl) stageEl.classList.remove("is-hovering");
    });
  });

  /* --- Cards on black (quotes, skill boxes, About boxes): soft light that
     follows the cursor, and a slight tilt toward it --- */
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

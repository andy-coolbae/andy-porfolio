/* ==========================================================================
   Andy Nguyen Portfolio: small scripts
   1. Light / dark toggle
   2. Fade-up on scroll
   3. Videos play only while on screen
   4. Certificate pop-up
   5. Sort projects (Work page)
   ========================================================================== */

(function () {
  "use strict";

  var root = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 1. Light / dark toggle
     The choice is remembered in this browser. Without a choice, the site
     follows the system setting. */
  var toggle = document.querySelector("[data-theme-toggle]");

  function isDark() {
    var picked = root.getAttribute("data-theme");
    if (picked) return picked === "dark";
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  }

  function updateToggleLabel() {
    if (!toggle) return;
    toggle.setAttribute("aria-label", isDark() ? "Switch to light mode" : "Switch to dark mode");
  }

  if (toggle) {
    updateToggleLabel();
    toggle.addEventListener("click", function () {
      var next = isDark() ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("theme", next); } catch (e) { /* storage blocked */ }
      updateToggleLabel();
    });
  }

  /* 2. Fade-up on scroll
     Any element with class "reveal" fades up when it enters the screen. */
  var revealItems = document.querySelectorAll(".reveal");

  if (!reduceMotion && "IntersectionObserver" in window) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -10% 0px" });

    revealItems.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealItems.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* 3. Videos play only while on screen
     Videos with data-autoplay start when visible and pause when not.
     Visitors who prefer reduced motion get the controls instead. */
  var videos = document.querySelectorAll("video[data-autoplay]");

  if (reduceMotion) {
    videos.forEach(function (video) { video.setAttribute("controls", ""); });
  } else if ("IntersectionObserver" in window) {
    var videoObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var video = entry.target;
        if (entry.isIntersecting) {
          var playing = video.play();
          if (playing && playing.catch) playing.catch(function () { video.setAttribute("controls", ""); });
        } else {
          video.pause();
        }
      });
    }, { threshold: 0.25 });

    videos.forEach(function (video) { videoObserver.observe(video); });
  }

  /* 4. Certificate pop-up
     A button with data-cert="path/to/image.jpg" opens the pop-up with that image.
     It closes with the X button, the Esc key, or a click on the dark backdrop. */
  var dialog = document.querySelector("[data-cert-dialog]");

  if (dialog && typeof dialog.showModal === "function") {
    var dialogImage = dialog.querySelector("img");

    document.querySelectorAll("[data-cert]").forEach(function (button) {
      button.addEventListener("click", function () {
        dialogImage.src = button.getAttribute("data-cert");
        dialogImage.alt = button.getAttribute("data-cert-alt") || "";
        dialog.showModal();
      });
    });

    dialog.querySelector("[data-cert-close]").addEventListener("click", function () {
      dialog.close();
    });

    // A click on the backdrop lands on the dialog element itself
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) dialog.close();
    });
  }
  /* 5. Sort projects (Work page)
     Each project <li> has data-date="YYYY-MM". Latest is the default order. */
  var sortList = document.querySelector("[data-sort-list]");
  var sortButtons = document.querySelectorAll("[data-sort-order]");

  if (sortList && sortButtons.length) {
    sortButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        var order = button.getAttribute("data-sort-order");
        var items = Array.prototype.slice.call(sortList.children);

        items.sort(function (a, b) {
          var da = a.getAttribute("data-date");
          var db = b.getAttribute("data-date");
          return order === "oldest" ? da.localeCompare(db) : db.localeCompare(da);
        });
        items.forEach(function (item) { sortList.appendChild(item); });

        sortButtons.forEach(function (other) {
          other.setAttribute("aria-pressed", other === button ? "true" : "false");
        });
      });
    });
  }
})();

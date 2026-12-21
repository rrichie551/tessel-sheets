/* Tessel — tiny site script. No dependencies. */
(function () {
  var root = document.documentElement;
  root.classList.remove("no-js");
  root.classList.add("js");
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  root.classList.add(reduce ? "reduced" : "js-anim");

  /* Header hairline once the page scrolls */
  var header = document.querySelector(".site-header");
  if (header) {
    var onScroll = function () { header.classList.toggle("is-scrolled", window.scrollY > 8); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* Mobile menu */
  var menuBtn = document.querySelector(".menu-btn");
  var mobileNav = document.getElementById("mobile-nav");
  if (menuBtn && mobileNav) {
    var setMenu = function (open) {
      menuBtn.setAttribute("aria-expanded", String(open));
      menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      mobileNav.classList.toggle("is-open", open);
    };
    menuBtn.addEventListener("click", function () { setMenu(menuBtn.getAttribute("aria-expanded") !== "true"); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menuBtn.getAttribute("aria-expanded") === "true") { setMenu(false); menuBtn.focus(); }
    });
    window.addEventListener("resize", function () { if (window.innerWidth > 880) setMenu(false); });
  }

  /* Pricing: monthly / yearly */
  document.querySelectorAll("[data-billing]").forEach(function (group) {
    var scope = document.querySelector(group.getAttribute("data-billing"));
    if (!scope) return;
    group.querySelectorAll("button[data-period-btn]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var period = btn.getAttribute("data-period-btn");
        scope.setAttribute("data-period", period);
        group.querySelectorAll("button[data-period-btn]").forEach(function (b) {
          b.setAttribute("aria-pressed", String(b === btn));
        });
      });
    });
  });

  /* Copy buttons on function pages */
  document.querySelectorAll("button.copy[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var text = btn.getAttribute("data-copy");
      var done = function () {
        btn.textContent = "Copied";
        btn.classList.add("is-done");
        setTimeout(function () { btn.textContent = "Copy"; btn.classList.remove("is-done"); }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () {});
      }
    });
  });

  /* Hero sheet: the column fills itself */
  var sheet = document.querySelector("[data-fill]");
  if (sheet) {
    var status = sheet.querySelector("[data-status]");
    var cells = sheet.querySelectorAll(".out");
    var total = cells.length;
    var replay = document.querySelector("[data-replay]");
    var timers = [];
    var runs = 0;
    var STEP = 360, FIRST = 760;
    var setStatus = function (t) { if (status) status.textContent = t; };
    var clear = function () { timers.forEach(clearTimeout); timers = []; };

    var finish = function () {
      sheet.classList.remove("is-running", "is-playing");
      sheet.classList.add("is-done");
      setStatus(runs > 1 ? "Recalculated \u00b7 0 calls, cached" : "Done \u00b7 " + total + " calls");
      if (replay) replay.disabled = false;
    };

    var play = function () {
      clear();
      runs += 1;
      if (reduce) { finish(); return; }
      sheet.classList.remove("is-done", "is-playing");
      void sheet.offsetWidth; // restart CSS animations
      sheet.classList.add("is-running", "is-playing");
      if (replay) replay.disabled = true;
      setStatus(runs > 1 ? "Recalculating\u2026" : "Filling 0 of " + total);
      for (var i = 0; i < total; i++) {
        (function (n) {
          timers.push(setTimeout(function () {
            setStatus(runs > 1 ? "Recalculating\u2026 " + n + " of " + total + " cached" : "Filling " + n + " of " + total);
          }, FIRST + (n - 1) * STEP + 200));
        })(i + 1);
      }
      timers.push(setTimeout(finish, FIRST + (total - 1) * STEP + 700));
    };

    if (reduce || !("IntersectionObserver" in window)) {
      play();
    } else {
      var started = false;
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting && !started) { started = true; io.disconnect(); play(); }
        });
      }, { threshold: 0.35 });
      io.observe(sheet);
      // never leave the column empty
      setTimeout(function () { if (!started) { started = true; io.disconnect(); play(); } }, 2500);
    }
    if (replay) replay.addEventListener("click", play);
  }
})();

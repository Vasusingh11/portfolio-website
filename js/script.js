/* Vasu Singh / vasusingh.com: theme, nav, scroll state, reveal */

(function () {
  "use strict";

  var root = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function store(key, value) {
    try { localStorage.setItem(key, value); } catch (e) { /* storage unavailable */ }
  }

  /* ---------- Theme ---------- */
  var themeBtn = document.querySelector(".theme-toggle");
  var themeMetas = document.querySelectorAll('meta[name="theme-color"]');
  var THEME_COLORS = { light: "#FAF8F5", dark: "#0E1116" };

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    if (themeBtn) {
      themeBtn.setAttribute("aria-label", theme === "dark" ? "Switch to light theme" : "Switch to dark theme");
    }
    themeMetas.forEach(function (m) {
      m.setAttribute("content", THEME_COLORS[theme]);
    });
  }

  applyTheme(root.getAttribute("data-theme") === "dark" ? "dark" : "light");

  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
      store("vs-theme", next);
    });
  }

  /* ---------- Header state on scroll ---------- */
  var header = document.querySelector(".site-header");
  function onScroll() {
    if (header) header.classList.toggle("scrolled", window.scrollY > 8);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  var menuBtn = document.querySelector(".menu-toggle");
  var nav = document.getElementById("site-nav");
  var desktopQuery = window.matchMedia("(min-width: 768px)");

  function menuFocusables() {
    var items = Array.prototype.slice.call(nav.querySelectorAll("a[href]"));
    items.unshift(menuBtn);
    return items;
  }

  function openMenu() {
    nav.classList.add("open");
    menuBtn.setAttribute("aria-expanded", "true");
    menuBtn.setAttribute("aria-label", "Close menu");
    var first = nav.querySelector("a[href]");
    if (first) first.focus();
  }

  function closeMenu(returnFocus) {
    nav.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", "false");
    menuBtn.setAttribute("aria-label", "Open menu");
    if (returnFocus) menuBtn.focus();
  }

  function isMenuOpen() {
    return nav && nav.classList.contains("open");
  }

  if (menuBtn && nav) {
    menuBtn.addEventListener("click", function () {
      isMenuOpen() ? closeMenu(false) : openMenu();
    });

    nav.addEventListener("click", function (e) {
      if (e.target.closest("a") && isMenuOpen()) closeMenu(false);
    });

    document.addEventListener("keydown", function (e) {
      if (!isMenuOpen()) return;
      if (e.key === "Escape") {
        e.preventDefault();
        closeMenu(true);
        return;
      }
      if (e.key !== "Tab") return;
      var items = menuFocusables();
      var first = items[0];
      var last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      } else if (items.indexOf(document.activeElement) === -1) {
        e.preventDefault();
        first.focus();
      }
    });

    document.addEventListener("click", function (e) {
      if (isMenuOpen() && !nav.contains(e.target) && !menuBtn.contains(e.target)) closeMenu(false);
    });

    var onBreakpoint = function (e) {
      if (e.matches && isMenuOpen()) closeMenu(false);
    };
    if (desktopQuery.addEventListener) desktopQuery.addEventListener("change", onBreakpoint);
    else if (desktopQuery.addListener) desktopQuery.addListener(onBreakpoint);
  }

  /* ---------- Active section in nav ---------- */
  var navLinks = document.querySelectorAll(".nav-link[data-section]");
  var sections = Array.prototype.map.call(navLinks, function (link) {
    return document.getElementById(link.getAttribute("data-section"));
  }).filter(Boolean);

  function setActive(id) {
    navLinks.forEach(function (link) {
      var on = link.getAttribute("data-section") === id;
      link.classList.toggle("active", on);
      if (on) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  }

  if ("IntersectionObserver" in window && sections.length) {
    var visible = {};
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        visible[entry.target.id] = entry.isIntersecting;
      });
      var current = null;
      for (var i = 0; i < sections.length; i++) {
        if (visible[sections[i].id]) { current = sections[i].id; break; }
      }
      setActive(current);
    }, { rootMargin: "-45% 0px -50% 0px", threshold: 0 });
    sections.forEach(function (s) { sectionObserver.observe(s); });
  }

  /* ---------- Reveal on scroll ---------- */
  var reveals = document.querySelectorAll(".reveal");

  if (reduceMotion || !("IntersectionObserver" in window)) {
    reveals.forEach(function (el) { el.classList.add("in"); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      var batch = entries.filter(function (entry) { return entry.isIntersecting; });
      batch.forEach(function (entry, i) {
        var el = entry.target;
        var delay = Math.min(i, 5) * 70;
        el.style.setProperty("--delay", delay + "ms");
        el.classList.add("in");
        setTimeout(function () { el.style.removeProperty("--delay"); }, delay + 550);
        revealObserver.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    reveals.forEach(function (el) { revealObserver.observe(el); });
  }
})();

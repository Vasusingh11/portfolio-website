/* ============================================================
   Vasu Singh / Portfolio
   Section navigation, mobile sidebar, card tilt,
   accent switcher
   ============================================================ */

(function () {
  "use strict";

  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const reduceMotion = motionQuery.matches;

  function storageGet(key) {
    try {
      return localStorage.getItem(key);
    } catch (err) {
      return null;
    }
  }

  function storageSet(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (err) {
      /* private mode */
    }
  }

  /* ---------- Section navigation (scroll + click) ---------- */
  const navLinks = document.querySelectorAll(".nav-link[data-section]");
  const sections = document.querySelectorAll(".section");
  const aside = document.querySelector(".aside");

  function setActiveNav(id) {
    document.querySelectorAll(".nav .nav-link").forEach((link) => {
      link.classList.toggle("active", link.getAttribute("data-section") === id);
    });
  }

  function scrollToSection(id) {
    const target = document.getElementById(id);
    if (!target) return;
    target.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start",
    });
    setActiveNav(id);
  }

  navLinks.forEach((link) => {
    link.addEventListener("click", function (e) {
      const id = this.getAttribute("data-section");
      if (!id) return;
      e.preventDefault();
      scrollToSection(id);
      if (aside && aside.classList.contains("open")) closeAside();
    });
  });

  /* Highlight nav link for the section in view while scrolling */
  let scrollTicking = false;
  function updateActiveOnScroll() {
    const offset = window.innerHeight * 0.35;
    let current = sections[0] && sections[0].id;
    sections.forEach((section) => {
      if (section.offsetTop - offset <= window.scrollY) {
        current = section.id;
      }
    });
    if (current) setActiveNav(current);
  }

  window.addEventListener(
    "scroll",
    () => {
      if (!scrollTicking) {
        scrollTicking = true;
        requestAnimationFrame(() => {
          updateActiveOnScroll();
          scrollTicking = false;
        });
      }
    },
    { passive: true }
  );

  updateActiveOnScroll();

  /* ---------- Mobile sidebar open/close ---------- */
  const navToggler = document.querySelector(".nav-toggler");

  function openAside() {
    if (!aside || !navToggler) return;
    aside.classList.add("open");
    navToggler.setAttribute("aria-expanded", "true");
    navToggler.setAttribute("aria-label", "Close navigation");
  }

  function closeAside() {
    if (!aside || !navToggler) return;
    aside.classList.remove("open");
    navToggler.setAttribute("aria-expanded", "false");
    navToggler.setAttribute("aria-label", "Open navigation");
  }

  if (navToggler) {
    navToggler.addEventListener("click", () => {
      aside.classList.contains("open") ? closeAside() : openAside();
    });
  }

  /* ---------- Card 3D tilt on mousemove ---------- */
  if (!reduceMotion) {
    const tiltCards = document.querySelectorAll(".card");
    const MAX_TILT = 6;

    tiltCards.forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform =
          "perspective(900px) rotateY(" +
          x * MAX_TILT +
          "deg) rotateX(" +
          -y * MAX_TILT +
          "deg) translateY(-3px)";
      });
      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
    });
  }

  /* ---------- Accent switcher ---------- */
  const themeSwitcher = document.getElementById("themeSwitcher");
  const themeToggler = document.getElementById("themeToggler");
  const themePanel = document.getElementById("themePanel");
  const swatches = document.querySelectorAll(".swatch");
  const root = document.documentElement;

  function setThemeOpen(open) {
    if (!themeSwitcher || !themeToggler) return;
    themeSwitcher.classList.toggle("open", open);
    themeToggler.setAttribute("aria-expanded", open ? "true" : "false");
    if (themePanel) themePanel.setAttribute("aria-hidden", open ? "false" : "true");
  }

  if (themeToggler) {
    themeToggler.addEventListener("click", () => {
      setThemeOpen(!themeSwitcher.classList.contains("open"));
    });
  }

  function applyAccent(accent, accentDim) {
    root.style.setProperty("--accent", accent);
    root.style.setProperty("--accent-dim", accentDim);
  }

  function syncSwatchPressed() {
    swatches.forEach((s) => {
      s.setAttribute("aria-pressed", s.classList.contains("active") ? "true" : "false");
    });
  }

  const savedAccent = storageGet("vs-accent");
  const savedAccentDim = storageGet("vs-accent-dim");
  if (savedAccent && savedAccentDim) {
    applyAccent(savedAccent, savedAccentDim);
    swatches.forEach((s) =>
      s.classList.toggle("active", s.getAttribute("data-accent") === savedAccent)
    );
  }
  syncSwatchPressed();

  swatches.forEach((swatch) => {
    swatch.addEventListener("click", function () {
      const accent = this.getAttribute("data-accent");
      const accentDim = this.getAttribute("data-accent-dim");
      applyAccent(accent, accentDim);
      storageSet("vs-accent", accent);
      storageSet("vs-accent-dim", accentDim);
      swatches.forEach((s) => s.classList.remove("active"));
      this.classList.add("active");
      syncSwatchPressed();
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (aside && aside.classList.contains("open")) closeAside();
    if (themeSwitcher && themeSwitcher.classList.contains("open")) setThemeOpen(false);
  });
})();

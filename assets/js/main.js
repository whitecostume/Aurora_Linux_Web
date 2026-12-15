/* Aurora official site — interaction only.
 *
 * Localization happens at build time: every language is a pre-rendered page
 * (see scripts/build.mjs), so this file never rewrites copy. It handles the
 * header, language menu, desktop theme preview, screenshot gallery and scroll
 * reveals. */
(function () {
  "use strict";

  document.documentElement.classList.add("js");

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Header state ---------- */

  var header = document.getElementById("header");
  function onScroll() {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 8);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */

  var menuToggle = document.getElementById("menu-toggle");
  var mobileMenu = document.getElementById("mobile-menu");
  var menuOpenLabel = menuToggle ? menuToggle.getAttribute("data-open-label") || "" : "";
  var menuCloseLabel = menuToggle ? menuToggle.getAttribute("data-close-label") || "" : "";

  function closeMenu() {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", menuOpenLabel);
    mobileMenu.hidden = true;
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener("click", function () {
      var open = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!open));
      mobileMenu.hidden = open;
      menuToggle.setAttribute("aria-label", open ? menuOpenLabel : menuCloseLabel);
    });

    mobileMenu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("click", function (event) {
      if (!header || menuToggle.getAttribute("aria-expanded") !== "true") return;
      if (!header.contains(event.target)) closeMenu();
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 1080) closeMenu();
    });
  }

  /* ---------- Language menu ---------- */

  var langToggle = document.getElementById("lang-toggle");
  var langMenu = document.getElementById("lang-menu");
  var LANG_KEY = "aurora.lang";

  function saveLocale(locale) {
    if (!locale) return;
    try {
      window.localStorage.setItem(LANG_KEY, locale);
    } catch (error) {
      // Storage can be unavailable in private modes; navigation still works.
    }
  }

  function closeLang() {
    if (!langToggle || !langMenu) return;
    langToggle.setAttribute("aria-expanded", "false");
    langMenu.hidden = true;
  }

  function openLang() {
    if (!langToggle || !langMenu) return;
    langToggle.setAttribute("aria-expanded", "true");
    langMenu.hidden = false;
    var active = langMenu.querySelector("a.is-active");
    if (active) active.focus();
  }

  function langItems() {
    return langMenu ? Array.prototype.slice.call(langMenu.querySelectorAll("a")) : [];
  }

  if (langToggle && langMenu) {
    langToggle.addEventListener("click", function (event) {
      event.stopPropagation();
      var open = langToggle.getAttribute("aria-expanded") === "true";
      if (open) closeLang();
      else openLang();
    });

    // Save on press as well as click so modifier-click opens the chosen
    // locale in a new tab without the root page redirecting it back.
    langMenu.addEventListener("pointerdown", function (event) {
      var link = event.target.closest ? event.target.closest("a") : null;
      if (link) saveLocale(link.getAttribute("data-locale"));
    });

    langMenu.addEventListener("click", function (event) {
      event.stopPropagation();
      var link = event.target.closest ? event.target.closest("a") : null;
      if (link) {
        saveLocale(link.getAttribute("data-locale"));
        closeLang();
      }
    });

    langMenu.addEventListener("keydown", function (event) {
      var items = langItems();
      var index = items.indexOf(document.activeElement);

      if (event.key === "ArrowDown") {
        event.preventDefault();
        items[(index + 1) % items.length].focus();
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        items[(index - 1 + items.length) % items.length].focus();
      } else if (event.key === "Home") {
        event.preventDefault();
        items[0].focus();
      } else if (event.key === "End") {
        event.preventDefault();
        items[items.length - 1].focus();
      } else if (event.key === "Escape") {
        event.preventDefault();
        closeLang();
        langToggle.focus();
      }
    });

    langToggle.addEventListener("keydown", function (event) {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        openLang();
      }
    });

    document.addEventListener("click", function () {
      closeLang();
    });

    document.addEventListener("focusin", function (event) {
      if (!langMenu.contains(event.target) && event.target !== langToggle) closeLang();
    });
  }

  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape") return;
    closeMenu();
    closeLang();
  });

  /* ---------- Hero desktop preview ---------- */

  var heroImage = document.getElementById("hero-shot");
  var state = document.getElementById("stage");
  var themeButtons = Array.prototype.slice.call(document.querySelectorAll(".theme-btn"));
  var themeRequest = 0;

  function setHeroTheme(theme) {
    if (!heroImage || !state || (theme !== "dark" && theme !== "light")) return;
    if (state.getAttribute("data-theme") === theme) return;
    state.setAttribute("data-theme", theme);

    themeButtons.forEach(function (button) {
      var active = button.getAttribute("data-theme") === theme;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });

    var src = heroImage.getAttribute("data-" + theme + "-src");
    var srcset = heroImage.getAttribute("data-" + theme + "-srcset");
    var alt = heroImage.getAttribute("data-" + theme + "-alt");
    if (!src) return;

    var request = (themeRequest += 1);
    var swap = function () {
      if (request !== themeRequest) return;
      if (srcset) heroImage.setAttribute("srcset", srcset);
      heroImage.setAttribute("src", src);
      if (alt) heroImage.setAttribute("alt", alt);
      requestAnimationFrame(function () {
        heroImage.classList.remove("is-switching");
      });
    };

    if (reduceMotion) {
      swap();
      return;
    }

    heroImage.classList.add("is-switching");
    var preload = new Image();
    preload.onload = swap;
    preload.onerror = swap;
    preload.src = src;
    if (preload.complete) swap();
  }

  themeButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      setHeroTheme(button.getAttribute("data-theme"));
    });
  });

  /* ---------- Showcase gallery ---------- */

  var showcaseImage = document.getElementById("showcase-image");
  var showcaseTitle = document.getElementById("showcase-title");
  var showcaseDesc = document.getElementById("showcase-desc");
  var showcasePanel = document.getElementById("showcase-panel");
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".showcase-tab"));
  var activeTab = tabs[0];
  var galleryRequest = 0;
  var preloaded = new Set();

  function preload(src) {
    if (!src || preloaded.has(src)) return;
    preloaded.add(src);
    var img = new Image();
    img.src = src;
  }

  function paintTab(tab) {
    if (!tab) return;
    if (showcaseTitle) showcaseTitle.textContent = tab.getAttribute("data-title") || "";
    if (showcaseDesc) showcaseDesc.textContent = tab.getAttribute("data-desc") || "";
    if (showcasePanel) showcasePanel.setAttribute("aria-labelledby", tab.id);
  }

  function selectTab(tab, moveFocus) {
    if (!tab) return;

    tabs.forEach(function (item) {
      var active = item === tab;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-selected", String(active));
      item.setAttribute("tabindex", active ? "0" : "-1");
    });

    if (moveFocus) tab.focus();
    if (tab === activeTab) return;
    activeTab = tab;

    var src = tab.getAttribute("data-image");
    var srcset = tab.getAttribute("data-srcset");
    var alt = tab.getAttribute("data-alt");
    if (!src || !showcaseImage) return;

    var request = (galleryRequest += 1);
    var swap = function () {
      if (request !== galleryRequest) return;
      if (srcset) showcaseImage.setAttribute("srcset", srcset);
      showcaseImage.setAttribute("src", src);
      if (alt) showcaseImage.setAttribute("alt", alt);
      paintTab(tab);
      requestAnimationFrame(function () {
        showcaseImage.classList.remove("is-swapping");
      });
    };

    if (reduceMotion) {
      swap();
      return;
    }

    showcaseImage.classList.add("is-swapping");
    var preloadImage = new Image();
    preloadImage.onload = swap;
    preloadImage.onerror = swap;
    preloadImage.src = src;
    if (preloadImage.complete) swap();
  }

  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      selectTab(tab, false);
    });
    tab.addEventListener("mouseenter", function () {
      preload(tab.getAttribute("data-image"));
    });
    tab.addEventListener("focus", function () {
      preload(tab.getAttribute("data-image"));
    });
  });

  var tabList = document.querySelector(".showcase-tabs");
  if (tabList) {
    tabList.addEventListener("keydown", function (event) {
      var current = event.target.closest ? event.target.closest(".showcase-tab") : null;
      if (!current) return;
      var index = tabs.indexOf(current);
      var next = null;

      if (event.key === "ArrowRight") next = tabs[(index + 1) % tabs.length];
      else if (event.key === "ArrowLeft") next = tabs[(index - 1 + tabs.length) % tabs.length];
      else if (event.key === "Home") next = tabs[0];
      else if (event.key === "End") next = tabs[tabs.length - 1];

      if (next) {
        event.preventDefault();
        selectTab(next, true);
      }
    });
  }

  /* ---------- Scroll reveal ---------- */

  var revealNodes = Array.prototype.slice.call(document.querySelectorAll(".reveal"));

  function revealSweep() {
    var limit = window.innerHeight * 0.96;
    for (var i = 0; i < revealNodes.length; i += 1) {
      var node = revealNodes[i];
      if (node.classList.contains("is-visible")) continue;
      if (node.getBoundingClientRect().top < limit) node.classList.add("is-visible");
    }
  }

  if ("IntersectionObserver" in window && !reduceMotion) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05, rootMargin: "0px 0px -6% 0px" }
    );
    revealNodes.forEach(function (node) { observer.observe(node); });

    // Anchor jumps and instant scrolls can skip the observer entirely, so sweep
    // once per frame while scrolling to catch anything already on screen.
    var sweepQueued = false;
    window.addEventListener("scroll", function () {
      if (sweepQueued) return;
      sweepQueued = true;
      requestAnimationFrame(function () {
        sweepQueued = false;
        revealSweep();
      });
    }, { passive: true });
    window.addEventListener("resize", revealSweep);

    revealSweep();
  } else {
    revealNodes.forEach(function (node) { node.classList.add("is-visible"); });
  }

  /* ---------- Footer year ---------- */

  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();

/* Aurora landing page — interaction only.
 *
 * Localization happens at build time: every language is a pre-rendered page
 * (see scripts/build.mjs), so this file never rewrites copy. It only handles
 * the header, the language menu, scroll reveals and the screenshot gallery. */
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
  var menuOpenLabel = menuToggle ? menuToggle.getAttribute("aria-label") : "";
  var menuCloseLabel = document.documentElement.lang.indexOf("zh") === 0 ? "关闭菜单" : "Close menu";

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

    window.addEventListener("resize", function () {
      if (window.innerWidth > 920) closeMenu();
    });
  }

  /* ---------- Language menu ---------- */

  var langToggle = document.getElementById("lang-toggle");
  var langMenu = document.getElementById("lang-menu");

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

    langMenu.addEventListener("click", function (event) {
      event.stopPropagation();
      var link = event.target.closest ? event.target.closest("a") : null;
      if (link) closeLang();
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

  /* ---------- Gallery ---------- */

  var galleryImage = document.getElementById("gallery-image");
  var galleryCaption = document.getElementById("gallery-caption");
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".gallery-tab"));
  var activeTab = tabs[0];
  var preloaded = new Set();

  function paintCaption(tab) {
    if (!tab) return;
    var caption = tab.getAttribute("data-caption");
    if (caption && galleryCaption) galleryCaption.textContent = caption;

    var title = tab.getAttribute("data-title") || "";
    if (galleryImage) {
      galleryImage.alt = title
        ? (document.documentElement.lang.indexOf("zh") === 0 ? "Aurora 界面 — " + title : "Aurora " + title + " screenshot")
        : title;
    }
  }

  function preload(src) {
    if (!src || preloaded.has(src)) return;
    preloaded.add(src);
    var img = new Image();
    img.src = src;
  }

  function selectGallery(tab) {
    if (!tab || tab === activeTab) return;

    tabs.forEach(function (item) {
      var active = item === tab;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-selected", String(active));
    });

    activeTab = tab;
    var src = tab.getAttribute("data-image");
    if (!src || !galleryImage) return;

    paintCaption(tab);
    galleryImage.classList.add("is-fading");
    preload(src);

    var swap = new Image();
    swap.onload = function () {
      galleryImage.src = src;
      requestAnimationFrame(function () {
        galleryImage.classList.remove("is-fading");
      });
    };
    swap.onerror = function () {
      galleryImage.classList.remove("is-fading");
    };
    swap.src = src;
  }

  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () { selectGallery(tab); });
    preload(tab.getAttribute("data-image"));
  });

  /* ---------- Footer year ---------- */

  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();

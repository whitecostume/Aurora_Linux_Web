/* Aurora landing page — interaction and bilingual copy */
(function () {
  "use strict";

  document.documentElement.classList.add("js");

  var STORAGE_KEY = "aurora-lang";
  var DEFAULT_LANG = "zh";

  var EN = {
    "a11y.skip": "Skip to content",
    "nav.principles": "Design",
    "nav.features": "Features",
    "nav.gallery": "Interface",
    "nav.architecture": "Architecture",
    "nav.roadmap": "Progress",
    "nav.security": "Permissions",

    "hero.badge": "linux_ai project · in early development",
    "hero.title1": "A desktop that",
    "hero.title2": "gets out of your way.",
    "hero.lead": "Aurora is a Linux desktop distribution built from scratch in Rust: spring-driven motion, pixel-level typography, and a deny-by-default permission model.",
    "hero.cta": "Explore features",
    "hero.cta2": "See the interface",
    "hero.caption": "Rendered on a real stack · QEMU / llvmpipe",
    "hero.floatA": "Spring motion",
    "hero.floatB": "Frame clock",

    "stats.rust": "Rust",
    "stats.rustLabel": "core language",
    "stats.waylandLabel": "native protocol",
    "stats.milestones": "milestones",
    "stats.scenes": "automated scenes",

    "principles.title": "Three non-negotiables.",
    "principles.lead": "Not a pile of features — the foundations of a desktop, made measurable and regression-tested.",
    "principles.motionTitle": "Motion has physics",
    "principles.motionBody": "A spring-based motion system paced by vblank. Window open and close, snapping, workspace switches and the overview share one timing model instead of scattered transitions.",
    "principles.motionTag1": "Spring",
    "principles.motionTag2": "60 / 120 / 144 Hz",
    "principles.motionTag3": "Reduce motion",
    "principles.typeTitle": "Typography is the interface",
    "principles.typeBody": "Inter, Noto Sans CJK and JetBrains Mono with explicit baselines, line heights and subpixel placement. Output is locked by golden-image tests, so regressions can't hide.",
    "principles.permTitle": "Deny by default",
    "principles.permBody": "Apps write only to their own space and the system is read-only. Network, D-Bus and Wayland capabilities are granted one by one. Every privileged operation goes through a narrow, auditable interface.",
    "principles.permTag3": "Ed25519 policies",

    "features.title": "Details are the whole desktop.",
    "features.lead": "From window blur to input methods, every component grows natively inside this system instead of being bolted on.",
    "features.mica": "A dual-Kawase blur chain samples the wallpaper into titlebars, panels and notifications. Turn off Reduce transparency and everything returns to opaque.",
    "features.micaMeta": "GPU · four-level chain",
    "features.snapTitle": "Window snapping",
    "features.snap": "Windows 11-style snap zones: halves, top maximize and quarters. Live preview while dragging, spring-driven placement on release.",
    "features.gestureTitle": "Three-finger workspaces",
    "features.gesture": "Workspaces follow three fingers 1:1. Past 28% travel or a quick flick it commits; otherwise it springs back.",
    "features.gestureMeta": "Touch · 1:1 tracking",
    "features.launcherTitle": "Launcher",
    "features.launcher": "Scans system .desktop entries and searches names and app-ids. Arrow keys and Enter, with every app launched into its own app space.",
    "features.termTitle": "Native terminal",
    "features.term": "A full alacritty_terminal VT parser on a real pty: colours, bold, cursor shapes, scrollback, SIGWINCH and exact monospace cells.",
    "features.filesTitle": "File manager",
    "features.files": "Sidebar, folders-first sorting, a detail panel and full keyboard navigation. Opening files goes through the document portal.",
    "features.filesMeta": "First-party app",
    "features.imeTitle": "Input methods",
    "features.ime": "text-input-v3, input popups and virtual-keyboard management are implemented natively. fcitx5 Pinyin has been verified end to end.",
    "features.lockTitle": "Lock screen",
    "features.lock": "ext-session-lock-v1 plus PAM unlock. Once a lock is requested only the lock surface renders, so no window pixel survives.",
    "features.centerTitle": "Control centre",
    "features.center": "Live battery and network readings, dark mode, reduce motion and reduce transparency switches that apply instantly. The volume and brightness OSDs are native too.",

    "gallery.title": "Not a mockup.",
    "gallery.lead": "Every frame below comes from the compositor under development. Pick an entry to switch the preview.",
    "gallery.settingsTitle": "Settings",
    "gallery.settingsDesc": "Five pages, applied live",
    "gallery.filesTitle": "Files",
    "gallery.filesDesc": "Browse, details, keyboard",
    "gallery.centerTitle": "Control centre",
    "gallery.centerDesc": "System status and switches",
    "gallery.lockTitle": "Lock screen",
    "gallery.lockDesc": "PAM unlock, zero leaks",
    "gallery.termTitle": "Terminal",
    "gallery.termDesc": "Full VT parser",

    "architecture.title": "From kernel to pixel, all accounted for.",
    "architecture.lead": "The compositor is built on Smithay in Rust; /usr is an immutable bootc image, so system updates are atomic and rollbackable. Third-party apps run behind Flatpak / bubblewrap and XDG portals.",
    "architecture.body": "The shell, settings, terminal and file manager are all first-party Wayland clients sharing the compositor's motion and text stacks. X11 apps are composited through XWayland.",

    "security.title": "Permissions aren't a dialog.<br>They're architecture.",
    "security.lead": "Every app gets its own app space and the system partition is read-only. Policy manifests are Ed25519-signed, and updates cannot downgrade them. Audit logs record the program, policy and signature state — never arguments.",
    "security.link": "See the milestones",
    "security.m1": "app-space mode",
    "security.m2": "read-only system",
    "security.m3": "default network access",
    "security.m4": "policy manifest signatures",
    "security.i1Title": "Namespace isolation",
    "security.i1": "user / PID / IPC / UTS / cgroup namespaces, a private /tmp and no capabilities.",
    "security.i2Title": "seccomp deny-list",
    "security.i2": "Blocks mount, ptrace, BPF, keyrings, perf, module loading and open_by_handle_at.",
    "security.i3Title": "Filtered D-Bus",
    "security.i3": "Only XDG portals and explicitly declared names are visible; the rest of the session bus stays hidden.",
    "security.i4Title": "Gated capabilities",
    "security.i4": "Screencopy, clipboard, input methods, the lock screen and Acrylic are restricted to trusted components by executable identity.",

    "roadmap.title": "Taking shape.",
    "roadmap.lead": "Eight milestones, from a compositor skeleton to an installer. Updated 2026-12-03; the repository tests are the source of truth.",
    "roadmap.done": "Done",
    "roadmap.todo": "Planned",
    "roadmap.m0Title": "Foundations",
    "roadmap.m0Desc": "workspace, motion tests, type specimen, three compositor backends",
    "roadmap.m1Title": "Compositor",
    "roadmap.m1Desc": "DRM / libseat / libinput / GBM, xdg-shell, QEMU harness",
    "roadmap.m2Title": "Motion",
    "roadmap.m2Desc": "springs, Win11 snapping, Mica / Acrylic, three-finger swipe",
    "roadmap.m3Title": "Shell & core apps",
    "roadmap.m3Desc": "launcher, workspaces, overview, notifications, settings, terminal, IME, document portal",
    "roadmap.m4Title": "Desktop experience",
    "roadmap.m4Desc": "lock screen, OSD, control centre, file manager, session restore, XWayland",
    "roadmap.m5Title": "Permission model",
    "roadmap.m5Desc": "app space, seccomp, signed policies, Flatpak, cgroups, audit, FUSE",
    "roadmap.m6Title": "Atomic updates",
    "roadmap.m6Desc": "Update1 D-Bus API and polkit; image build and update centre still open",
    "roadmap.m7Title": "Installer & performance",
    "roadmap.m7Desc": "installer, first-run wizard, performance gates",

    "cta.badge": "In development · follow along",
    "cta.title": "A quieter desktop,<br>taking shape.",
    "cta.lead": "Core code is dual-licensed MIT OR Apache-2.0. Follow the project, or start with the architecture and security model to see its trade-offs.",
    "cta.github": "Follow on GitHub",
    "cta.architecture": "Read the architecture",

    "footer.tagline": "A Linux desktop distribution built from scratch in Rust.",
    "footer.siteSource": "Site source",
    "footer.project": "project",
    "footer.license": "core code MIT OR Apache-2.0",
    "footer.built": "Static site · hosted on GitHub Pages"
  };

  var META = {
    zh: {
      title: "Aurora 极光 — 为专注而生的 Linux 桌面",
      description: "Aurora / 极光：一个用 Rust 从零构建的 Linux 桌面发行版。弹簧动效、像素级排版、默认拒绝的权限模型。"
    },
    en: {
      title: "Aurora — a Linux desktop that gets out of your way",
      description: "Aurora: a Linux desktop distribution built from scratch in Rust with spring-driven motion, precise typography and a deny-by-default permission model."
    }
  };

  var i18nNodes = Array.prototype.slice.call(document.querySelectorAll("[data-i18n]"));
  var zhCache = new Map();

  i18nNodes.forEach(function (node) {
    zhCache.set(node, node.innerHTML);
  });

  var langToggle = document.getElementById("lang-toggle");
  var lang = DEFAULT_LANG;

  try {
    var saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "zh" || saved === "en") lang = saved;
  } catch (err) {
    /* storage can be unavailable; keep the default */
  }

  function applyLanguage(next) {
    lang = next === "en" ? "en" : "zh";
    var isEn = lang === "en";

    document.documentElement.lang = isEn ? "en" : "zh-CN";

    i18nNodes.forEach(function (node) {
      var key = node.getAttribute("data-i18n");
      if (isEn && Object.prototype.hasOwnProperty.call(EN, key)) {
        node.innerHTML = EN[key];
      } else {
        node.innerHTML = zhCache.get(node);
      }
    });

    if (langToggle) {
      langToggle.textContent = isEn ? "中文" : "EN";
      langToggle.setAttribute("aria-label", isEn ? "Switch to Chinese" : "Switch to English");
    }

    if (menuToggle) {
      menuToggle.setAttribute("aria-label", menuLabel(menuToggle.getAttribute("aria-expanded") === "true"));
    }

    var meta = META[lang];
    document.title = meta.title;
    var desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute("content", meta.description);

    var ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute("content", meta.title);
    var ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute("content", meta.description);
    var ogLocale = document.querySelector('meta[property="og:locale"]');
    if (ogLocale) ogLocale.setAttribute("content", isEn ? "en_US" : "zh_CN");

    updateGalleryCaption();

    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (err) {
      /* ignore */
    }
  }

  if (langToggle) {
    langToggle.addEventListener("click", function () {
      applyLanguage(lang === "zh" ? "en" : "zh");
    });
  }

  /* Header state */
  var header = document.getElementById("header");
  function onScroll() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Mobile menu */
  var menuToggle = document.getElementById("menu-toggle");
  var mobileMenu = document.getElementById("mobile-menu");

  function menuLabel(open) {
    if (lang === "en") return open ? "Close menu" : "Open menu";
    return open ? "关闭菜单" : "打开菜单";
  }

  function closeMenu() {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", menuLabel(false));
    mobileMenu.hidden = true;
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener("click", function () {
      var open = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!open));
      mobileMenu.hidden = open;
      menuToggle.setAttribute("aria-label", menuLabel(!open));
    });

    mobileMenu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeMenu();
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 920) closeMenu();
    });
  }

  /* Scroll reveal */
  var revealNodes = Array.prototype.slice.call(document.querySelectorAll(".reveal"));

  function revealSweep() {
    var limit = window.innerHeight * 0.96;
    revealNodes.forEach(function (node) {
      if (node.classList.contains("is-visible")) return;
      var box = node.getBoundingClientRect();
      if (box.top < limit) node.classList.add("is-visible");
    });
  }

  if ("IntersectionObserver" in window) {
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

  /* Gallery */
  var galleryImage = document.getElementById("gallery-image");
  var galleryCaption = document.getElementById("gallery-caption");
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".gallery-tab"));
  var activeTab = tabs[0];
  var preloaded = new Set();

  function updateGalleryCaption() {
    if (!activeTab) return;
    var text = lang === "en"
      ? activeTab.getAttribute("data-caption-en")
      : activeTab.getAttribute("data-caption-zh");
    if (text && galleryCaption) galleryCaption.textContent = text;

    if (galleryImage) {
      var titleEl = activeTab.querySelector(".tab-text strong");
      var name = titleEl ? titleEl.textContent : "";
      galleryImage.alt = lang === "en"
        ? "Aurora " + name + " screenshot"
        : "Aurora 界面 — " + name;
    }
  }

  function preload(src) {
    if (preloaded.has(src)) return;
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

    updateGalleryCaption();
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

  /* Year */
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  applyLanguage(lang);
})();

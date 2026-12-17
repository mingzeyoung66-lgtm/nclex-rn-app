/* ============================================================================
 * NCLEX-RN Liquid Glass Engine — Deep Spatial & Chromatic Refraction Edition
 * - Living multi-orb ambient mesh backdrop injector
 * - Procedural SDF squircle bezel normal map + RGB Chromatic Dispersion SVG filter
 * - Delegated pointer specular caustics (desktop fine pointer)
 * - Liquid-stretching sliding glass lens gliders for navs & segmented controls
 * - Tactile Apple Liquid Glass switch (tap + horizontal drag)
 * - FSRS options mini-switch & range slider fill sync
 * ============================================================================ */
(function () {
  "use strict";

  var STORAGE_KEY = "rn_liquid_glass_enabled_v1";
  var root = document.documentElement;
  var prefersReducedMotion =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function readEnabledState() {
    try {
      var saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "0" || saved === "false") return false;
      return true;
    } catch (_) {
      return true;
    }
  }

  function writeEnabledState(val) {
    try {
      window.localStorage.setItem(STORAGE_KEY, val ? "1" : "0");
    } catch (_) {}
  }

  var glassEnabled = readEnabledState();
  root.classList.toggle("lg-enabled", glassEnabled);

  /* --------------------------------------------------------------------------
   * 1. Inject Living Ambient Mesh Orbs inside .lg-ambient-bg
   * -------------------------------------------------------------------------- */
  function initAmbientOrbs() {
    var bg = document.querySelector(".lg-ambient-bg");
    if (!bg || bg.children.length > 0) return;
    bg.innerHTML =
      '<div class="lg-orb lg-orb-1"></div>' +
      '<div class="lg-orb lg-orb-2"></div>' +
      '<div class="lg-orb lg-orb-3"></div>' +
      '<div class="lg-orb lg-orb-4"></div>';
  }

  /* --------------------------------------------------------------------------
   * 2. Procedural SDF Bezel Displacement Map + Chromatic Dispersion SVG Filters
   *     mimics liquidglass.onemorethink.dev bezel bendMode + RGB dispersion
   * -------------------------------------------------------------------------- */
  function createBezelDisplacementUrl(width, height, radius, bezelWidth) {
    try {
      var canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      var ctx = canvas.getContext("2d");
      if (!ctx) return "";

      var img = ctx.createImageData(width, height);
      var data = img.data;
      var halfW = width * 0.5;
      var halfH = height * 0.5;
      var r = Math.min(radius, halfW - 1, halfH - 1);
      var bw = Math.max(4, bezelWidth);

      for (var y = 0; y < height; y++) {
        var py = y + 0.5 - halfH;
        var ay = Math.abs(py) - (halfH - r);
        for (var x = 0; x < width; x++) {
          var px = x + 0.5 - halfW;
          var ax = Math.abs(px) - (halfW - r);

          var cx = Math.max(ax, 0);
          var cy = Math.max(ay, 0);
          var outside = Math.hypot(cx, cy);
          var inside = Math.min(Math.max(ax, ay), 0);
          var sd = outside + inside - r; // negative inside rounded rect

          var dispX = 0;
          var dispY = 0;

          if (sd < 0 && sd > -bw) {
            // Smooth optical Snell lens curvature along the outer bezel
            var t = 1 - -sd / bw; // 0 inner bezel -> 1 outer glass edge
            var curve = Math.pow(Math.sin(t * Math.PI * 0.5), 1.65);

            var nx = 0;
            var ny = 0;
            if (outside > 0.0001) {
              nx = (px >= 0 ? 1 : -1) * (cx / outside);
              ny = (py >= 0 ? 1 : -1) * (cy / outside);
            } else if (ax > ay) {
              nx = px >= 0 ? 1 : -1;
            } else {
              ny = py >= 0 ? 1 : -1;
            }

            // Refract inward like a convex rounded glass bevel
            dispX = -nx * curve;
            dispY = -ny * curve;
          }

          var idx = (y * width + x) * 4;
          data[idx] = Math.max(0, Math.min(255, Math.round(128 + dispX * 124)));
          data[idx + 1] = Math.max(0, Math.min(255, Math.round(128 + dispY * 124)));
          data[idx + 2] = 128;
          data[idx + 3] = 255;
        }
      }

      ctx.putImageData(img, 0, 0);
      return canvas.toDataURL("image/png");
    } catch (_) {
      return "";
    }
  }

  function injectSvgRefractionFilters() {
    if (prefersReducedMotion) return;
    if (window.innerWidth < 768) return;

    var ua = navigator.userAgent || "";
    var isIos = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    var isChromium = Boolean(window.chrome) && !isIos && /Chrome|Chromium|Edg\//.test(ua) && !/Firefox/.test(ua);
    if (!isChromium) return;

    if (document.getElementById("lg-svg-defs")) {
      root.classList.add("lg-svg-refract");
      return;
    }

    var barMapUrl = createBezelDisplacementUrl(256, 64, 30, 18);
    var cardMapUrl = createBezelDisplacementUrl(160, 120, 24, 20);
    var pillMapUrl = createBezelDisplacementUrl(140, 64, 30, 15);
    if (!barMapUrl || !cardMapUrl || !pillMapUrl) return;

    var svgNS = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("id", "lg-svg-defs");
    svg.setAttribute("aria-hidden", "true");
    svg.style.cssText = "position:absolute;width:0;height:0;overflow:hidden;pointer-events:none;";

    // Builds an optical displacement filter with RGB chromatic dispersion along the bezel
    function buildChromaticFilter(id, href, baseScale, dispersionDelta) {
      var filter = document.createElementNS(svgNS, "filter");
      filter.setAttribute("id", id);
      filter.setAttribute("x", "0%");
      filter.setAttribute("y", "0%");
      filter.setAttribute("width", "100%");
      filter.setAttribute("height", "100%");
      filter.setAttribute("color-interpolation-filters", "sRGB");

      var feImg = document.createElementNS(svgNS, "feImage");
      feImg.setAttribute("href", href);
      feImg.setAttribute("preserveAspectRatio", "none");
      feImg.setAttribute("result", "dispMap");
      filter.appendChild(feImg);

      function addChannel(chanName, scaleVal, matrixValues) {
        var disp = document.createElementNS(svgNS, "feDisplacementMap");
        disp.setAttribute("in", "SourceGraphic");
        disp.setAttribute("in2", "dispMap");
        disp.setAttribute("scale", String(scaleVal));
        disp.setAttribute("xChannelSelector", "R");
        disp.setAttribute("yChannelSelector", "G");
        disp.setAttribute("result", chanName + "Raw");
        filter.appendChild(disp);

        var cm = document.createElementNS(svgNS, "feColorMatrix");
        cm.setAttribute("in", chanName + "Raw");
        cm.setAttribute("type", "matrix");
        cm.setAttribute("values", matrixValues);
        cm.setAttribute("result", chanName + "Chan");
        filter.appendChild(cm);
      }

      addChannel("r", baseScale + dispersionDelta, "1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0");
      addChannel("g", baseScale,                   "0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0");
      addChannel("b", Math.max(2, baseScale - dispersionDelta), "0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0");

      var blendRG = document.createElementNS(svgNS, "feBlend");
      blendRG.setAttribute("in", "rChan");
      blendRG.setAttribute("in2", "gChan");
      blendRG.setAttribute("mode", "screen");
      blendRG.setAttribute("result", "rgChan");
      filter.appendChild(blendRG);

      var blendRGB = document.createElementNS(svgNS, "feBlend");
      blendRGB.setAttribute("in", "rgChan");
      blendRGB.setAttribute("in2", "bChan");
      blendRGB.setAttribute("mode", "screen");
      filter.appendChild(blendRGB);

      return filter;
    }

    var defs = document.createElementNS(svgNS, "defs");
    defs.appendChild(buildChromaticFilter("lg-refract-bar", barMapUrl, 18, 4));
    defs.appendChild(buildChromaticFilter("lg-refract-card", cardMapUrl, 16, 4));
    defs.appendChild(buildChromaticFilter("lg-refract-pill", pillMapUrl, 11, 3));
    svg.appendChild(defs);
    document.body.appendChild(svg);
    root.classList.add("lg-svg-refract");
  }

  /* --------------------------------------------------------------------------
   * 3. Delegated Dynamic Specular Lighting (desktop fine pointer only)
   * -------------------------------------------------------------------------- */
  function initPointerSpecular() {
    if (prefersReducedMotion) return;
    if (typeof window.matchMedia !== "function") return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    var TARGET_SELECTOR =
      ".cat-banner, .roots-hero-card, .gauge-card, .roots-stage, .practice-toolbar, .wo-panel, .btn, .fsrs-btn, .roots-rate-btn";
    var rafPending = false;
    var lastEvent = null;

    document.addEventListener(
      "pointermove",
      function (e) {
        if (!glassEnabled) return;
        lastEvent = e;
        if (rafPending) return;
        rafPending = true;
        window.requestAnimationFrame(function () {
          rafPending = false;
          if (!lastEvent || !lastEvent.target || typeof lastEvent.target.closest !== "function") return;
          var el = lastEvent.target.closest(TARGET_SELECTOR);
          if (!el) return;
          var rect = el.getBoundingClientRect();
          if (rect.width <= 0 || rect.height <= 0) return;
          var mx = Math.max(0, Math.min(100, ((lastEvent.clientX - rect.left) / rect.width) * 100));
          var my = Math.max(0, Math.min(100, ((lastEvent.clientY - rect.top) / rect.height) * 100));
          el.style.setProperty("--lg-mx", mx.toFixed(1) + "%");
          el.style.setProperty("--lg-my", my.toFixed(1) + "%");
        });
      },
      { passive: true }
    );
  }

  /* --------------------------------------------------------------------------
   * 4. Tactile Touch Press Feedback
   * -------------------------------------------------------------------------- */
  function initTouchFeedback() {
    var PRESS_SELECTOR = ".btn, .pill, .star-btn, .fsrs-btn, .roots-rate-btn, .seg-btn";
    var activeEl = null;

    function clearPressed() {
      if (activeEl) {
        activeEl.classList.remove("lg-pressed");
        activeEl = null;
      }
    }

    document.addEventListener(
      "pointerdown",
      function (e) {
        if (!glassEnabled || !e.target || typeof e.target.closest !== "function") return;
        var el = e.target.closest(PRESS_SELECTOR);
        if (!el || el.disabled) return;
        clearPressed();
        activeEl = el;
        el.classList.add("lg-pressed");
      },
      { passive: true }
    );

    document.addEventListener("pointerup", clearPressed, { passive: true });
    document.addEventListener("pointercancel", clearPressed, { passive: true });
  }

  /* --------------------------------------------------------------------------
   * 5. Sliding Liquid Glass Lens Gliders (.desktop-nav, .bottom-nav, .segmented)
   *    Includes horizontal liquid stretch impulse when traveling across items
   * -------------------------------------------------------------------------- */
  var gliderContainers = [];

  function syncGlider(container, animate) {
    if (!container) return;
    var glider = container.querySelector(":scope > .lg-glider");
    if (!glider) return;

    if (!glassEnabled || container.offsetParent === null) {
      glider.style.opacity = "0";
      return;
    }

    var active = container.querySelector(":scope > .active");
    if (!active || active.offsetWidth <= 0 || active.offsetHeight <= 0) {
      glider.style.opacity = "0";
      container.classList.remove("has-glider");
      return;
    }

    container.classList.add("has-glider");
    var x = active.offsetLeft;
    var y = active.offsetTop;
    var w = active.offsetWidth;
    var h = active.offsetHeight;

    if (!animate) {
      glider.style.transition = "none";
    }

    glider.style.opacity = "1";
    glider.style.width = w + "px";
    glider.style.height = h + "px";

    if (animate && !prefersReducedMotion) {
      glider.classList.add("lg-gliding");
      glider.style.transform = "translate3d(" + x + "px, " + y + "px, 0) scaleX(1.045) scaleY(0.965)";
      window.clearTimeout(glider._lgTimer);
      glider._lgTimer = window.setTimeout(function () {
        glider.classList.remove("lg-gliding");
        glider.style.transform = "translate3d(" + x + "px, " + y + "px, 0) scale(1)";
      }, 220);
    } else {
      glider.style.transform = "translate3d(" + x + "px, " + y + "px, 0) scale(1)";
    }

    if (!animate) {
      void glider.offsetWidth;
      glider.style.transition = "";
    }
  }

  function syncAllGliders(animate) {
    for (var i = 0; i < gliderContainers.length; i++) {
      syncGlider(gliderContainers[i], animate);
    }
  }

  function initGliders() {
    var containers = document.querySelectorAll(".desktop-nav, .bottom-nav, .segmented");
    var resizeObs =
      typeof ResizeObserver === "function"
        ? new ResizeObserver(function (entries) {
            for (var i = 0; i < entries.length; i++) {
              syncGlider(entries[i].target, false);
            }
          })
        : null;

    containers.forEach(function (container) {
      if (!container.querySelector(":scope > .lg-glider")) {
        var glider = document.createElement("span");
        glider.className = "lg-glider";
        glider.setAttribute("aria-hidden", "true");
        container.insertBefore(glider, container.firstChild);
      }
      gliderContainers.push(container);

      var mutObs = new MutationObserver(function () {
        window.requestAnimationFrame(function () {
          syncGlider(container, true);
        });
      });
      mutObs.observe(container, {
        subtree: true,
        attributes: true,
        attributeFilter: ["class"]
      });

      if (resizeObs) resizeObs.observe(container);
      syncGlider(container, false);
    });

    document.querySelectorAll(".view").forEach(function (viewEl) {
      var viewObs = new MutationObserver(function () {
        if (viewEl.classList.contains("active")) {
          window.requestAnimationFrame(function () {
            syncAllGliders(false);
          });
        }
      });
      viewObs.observe(viewEl, { attributes: true, attributeFilter: ["class"] });
    });

    window.addEventListener("resize", function () {
      syncAllGliders(false);
    });

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () {
        syncAllGliders(false);
      });
    }
  }

  /* --------------------------------------------------------------------------
   * 6. Topbar Apple Liquid Glass Switch (tap + horizontal drag gesture)
   * -------------------------------------------------------------------------- */
  function initTopbarGlassSwitch() {
    var meta = document.querySelector(".topbar-meta");
    if (!meta || document.getElementById("lgModeSwitch")) return;

    var wrap = document.createElement("div");
    wrap.className = "lg-switch-wrap";
    wrap.innerHTML =
      '<span class="lg-switch-label" id="lgSwitchLabel">液态玻璃</span>' +
      '<button type="button" class="lg-switch" id="lgModeSwitch" role="switch" aria-checked="' +
      (glassEnabled ? "true" : "false") +
      '" aria-labelledby="lgSwitchLabel" title="切换 Apple Liquid Glass 空间玻璃质感">' +
      '  <span class="lg-switch-thumb" aria-hidden="true"></span>' +
      "</button>";

    meta.appendChild(wrap);

    var sw = document.getElementById("lgModeSwitch");
    var label = document.getElementById("lgSwitchLabel");

    function setGlassState(next) {
      glassEnabled = Boolean(next);
      root.classList.toggle("lg-enabled", glassEnabled);
      sw.setAttribute("aria-checked", glassEnabled ? "true" : "false");
      writeEnabledState(glassEnabled);
      if (glassEnabled) injectSvgRefractionFilters();
      window.requestAnimationFrame(function () {
        syncAllGliders(false);
      });
    }

    var dragStartX = 0;
    var dragged = false;

    sw.addEventListener("pointerdown", function (e) {
      dragStartX = e.clientX;
      dragged = false;
      sw.classList.add("lg-dragging");
      if (typeof sw.setPointerCapture === "function") {
        try {
          sw.setPointerCapture(e.pointerId);
        } catch (_) {}
      }
    });

    sw.addEventListener("pointermove", function (e) {
      if (!sw.classList.contains("lg-dragging")) return;
      var dx = e.clientX - dragStartX;
      if (Math.abs(dx) > 10) {
        dragged = true;
        if (dx > 12 && !glassEnabled) setGlassState(true);
        if (dx < -12 && glassEnabled) setGlassState(false);
      }
    });

    function endDrag() {
      sw.classList.remove("lg-dragging");
    }

    sw.addEventListener("pointerup", endDrag);
    sw.addEventListener("pointercancel", endDrag);

    sw.addEventListener("click", function () {
      if (dragged) {
        dragged = false;
        return;
      }
      setGlassState(!glassEnabled);
    });

    label.addEventListener("click", function () {
      setGlassState(!glassEnabled);
    });
  }

  /* --------------------------------------------------------------------------
   * 7. FSRS Show/Hide Options Mini-Switch Decorator
   * -------------------------------------------------------------------------- */
  function decorateFsrsToggleButton() {
    var btn = document.getElementById("fsrsToggleOptBtn");
    if (!btn) return;
    var isShowing = btn.textContent.indexOf("隐藏选项") !== -1;
    var mini = btn.querySelector(".lg-mini-switch");
    if (!mini) {
      mini = document.createElement("span");
      mini.className = "lg-mini-switch";
      mini.setAttribute("aria-hidden", "true");
      btn.appendChild(mini);
    }
    mini.classList.toggle("on", isShowing);
  }

  function initFsrsSwitchEnhancer() {
    var container = document.getElementById("fsrsCardContainer");
    if (!container) return;
    decorateFsrsToggleButton();
    var obs = new MutationObserver(function () {
      decorateFsrsToggleButton();
    });
    obs.observe(container, { childList: true });
  }

  /* --------------------------------------------------------------------------
   * 8. Liquid Glass Range Slider Sync (#fsrsRetentionInput)
   * -------------------------------------------------------------------------- */
  function syncSliderFill(input) {
    if (!input) return;
    var min = parseFloat(input.min || "0");
    var max = parseFloat(input.max || "100");
    var val = parseFloat(input.value || "0");
    var pct = max > min ? ((val - min) / (max - min)) * 100 : 0;
    input.style.setProperty("--lg-range-pct", pct.toFixed(1) + "%");
  }

  function initGlassSliders() {
    var slider = document.getElementById("fsrsRetentionInput");
    if (!slider) return;
    syncSliderFill(slider);
    slider.addEventListener("input", function () {
      syncSliderFill(slider);
    });
    slider.addEventListener("change", function () {
      syncSliderFill(slider);
    });

    var resetBtn = document.getElementById("resetFsrsSettingsBtn");
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        window.requestAnimationFrame(function () {
          syncSliderFill(slider);
        });
      });
    }
  }

  /* --------------------------------------------------------------------------
   * Bootstrap
   * -------------------------------------------------------------------------- */
  function init() {
    initAmbientOrbs();
    if (glassEnabled) injectSvgRefractionFilters();
    initTopbarGlassSwitch();
    initGliders();
    initPointerSpecular();
    initTouchFeedback();
    initFsrsSwitchEnhancer();
    initGlassSliders();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

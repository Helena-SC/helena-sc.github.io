/* Shichang Lian · personal site interactions. No dependencies. */
(function () {
  "use strict";

  var root = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (sel, el) { return (el || document).querySelector(sel); };
  var $$ = function (sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); };

  var year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  /* ------------------------------------------------------------ theme toggle */
  var darkQuery = window.matchMedia("(prefers-color-scheme: dark)");
  function currentTheme() { return root.dataset.theme || (darkQuery.matches ? "dark" : "light"); }
  function syncTheme() {
    var dark = currentTheme() === "dark";
    $$(".theme-toggle").forEach(function (b) {
      b.setAttribute("aria-pressed", String(dark));
      b.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
      b.title = dark ? "Light mode" : "Dark mode";
    });
    window.dispatchEvent(new Event("themechange"));
  }
  $$(".theme-toggle").forEach(function (b) {
    b.addEventListener("click", function () {
      var next = currentTheme() === "dark" ? "light" : "dark";
      root.dataset.theme = next;
      try { localStorage.setItem("theme", next); } catch (e) { /* private mode */ }
      syncTheme();
    });
  });
  if (darkQuery.addEventListener) darkQuery.addEventListener("change", syncTheme);
  syncTheme();

  /* ------------------------------------------------------------ scroll spy (top nav + sidebar) */
  (function () {
    var links = $$(".nav li a, .toc a");
    var byId = {};
    links.forEach(function (a) {
      var id = a.getAttribute("href").slice(1);
      (byId[id] = byId[id] || []).push(a);
    });
    function activate(id) {
      links.forEach(function (a) { a.classList.remove("active"); });
      (byId[id] || []).forEach(function (a) { a.classList.add("active"); });
    }
    if (!("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) activate(e.target.id); });
    }, { rootMargin: "-40% 0px -55% 0px" });
    Object.keys(byId).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) io.observe(el);
    });
    window.addEventListener("scroll", function () {
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) activate("contact");
    }, { passive: true });
  })();

  /* ------------------------------------------------------------ scroll progress bar */
  (function () {
    var bar = $(".progress span");
    if (!bar) return;
    var queued = false;
    function update() {
      queued = false;
      var max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.setProperty("--p", max > 0 ? Math.min(1, window.scrollY / max).toFixed(4) : 0);
    }
    window.addEventListener("scroll", function () {
      if (!queued) { queued = true; requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener("resize", update);
    update();
  })();

  /* ------------------------------------------------------------ count-up numbers */
  function countUp(el) {
    var to = parseFloat(el.dataset.to);
    var decimals = parseInt(el.dataset.decimals || "0", 10);
    var final = el.textContent;
    if (reduceMotion || isNaN(to)) return;
    var start = null, dur = 1200;
    function frame(t) {
      if (start === null) start = t;
      var k = Math.min(1, (t - start) / dur);
      var eased = 1 - Math.pow(1 - k, 3);
      el.textContent = (to * eased).toFixed(decimals);
      if (k < 1) requestAnimationFrame(frame); else el.textContent = final;
    }
    requestAnimationFrame(frame);
  }

  /* ------------------------------------------------------------ reveal on scroll + spotlight */
  var spotTargets = $$(".card, .pub, .highlights li");
  spotTargets.forEach(function (el) { el.classList.add("spot"); });
  document.addEventListener("pointermove", function (e) {
    if (e.pointerType !== "mouse") return;
    var el = e.target.closest && e.target.closest(".spot");
    if (!el) return;
    var r = el.getBoundingClientRect();
    el.style.setProperty("--mx", (e.clientX - r.left) + "px");
    el.style.setProperty("--my", (e.clientY - r.top) + "px");
  }, { passive: true });

  var revealTargets = $$(".section-head, .lead p, .card, .pub, .timeline > li, .highlights li, " +
    ".gallery figure, .beyond li, .note, .gallery-note, .contact, .sub");
  if ("IntersectionObserver" in window && !reduceMotion) {
    revealTargets.forEach(function (el) {
      var sibs = Array.prototype.filter.call(el.parentNode.children, function (c) { return revealTargets.indexOf(c) !== -1; });
      el.style.setProperty("--d", Math.min(sibs.indexOf(el), 5) * 70 + "ms");
      el.classList.add("reveal");
    });
    var rio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("in");
        $$(".count", e.target).forEach(countUp);
        rio.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    revealTargets.forEach(function (el) { rio.observe(el); });
    // Count-ups outside revealed elements (none today, but keep them working).
    $$(".count").forEach(function (el) { if (!el.closest(".reveal")) countUp(el); });
  } else {
    revealTargets.forEach(function (el) { el.classList.add("in"); });
  }

  /* ------------------------------------------------------------ toast + copy email */
  var toast = $(".toast"), toastTimer;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove("show"); }, 1800);
  }
  $$("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var text = btn.dataset.copy;
      function done() { showToast("Email copied: " + text); }
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(done, function () { prompt("Copy this email address:", text); });
      } else {
        prompt("Copy this email address:", text);
      }
    });
  });

  /* ------------------------------------------------------------ lightbox */
  (function () {
    var dlg = $(".lightbox");
    if (!dlg || typeof dlg.showModal !== "function") return; // fall back to plain links
    var img = $("img", dlg), cap = $("figcaption", dlg);
    var group = [], index = 0;
    function show(i) {
      index = (i + group.length) % group.length;
      var a = group[index], thumb = $("img", a);
      var fig = a.closest("figure");
      var caption = (fig && $("figcaption", fig)) ? $("figcaption", fig).textContent : (thumb ? thumb.alt : "");
      img.src = a.getAttribute("href");
      img.alt = thumb ? thumb.alt : "";
      cap.textContent = caption;
    }
    $$("a[data-lightbox]").forEach(function (a) {
      a.addEventListener("click", function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return; // let users open in a new tab
        e.preventDefault();
        group = $$('a[data-lightbox="' + a.dataset.lightbox + '"]');
        dlg.classList.toggle("single", group.length < 2);
        show(group.indexOf(a));
        dlg.showModal();
      });
    });
    $(".lb-close", dlg).addEventListener("click", function () { dlg.close(); });
    $(".lb-prev", dlg).addEventListener("click", function () { show(index - 1); });
    $(".lb-next", dlg).addEventListener("click", function () { show(index + 1); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") show(index - 1);
      if (e.key === "ArrowRight") show(index + 1);
    });
    dlg.addEventListener("close", function () { img.removeAttribute("src"); });
  })();

  /* ------------------------------------------------------------ interactive tissue (hero)
     A Greenberg-Hastings excitable medium: each node rests, fires, then stays refractory
     for a few steps. Neighbourhoods are elongated along the fibre direction, so waves travel
     faster along the fibres (anisotropic conduction). The trace is a toy "pseudo-ECG": the
     direction of the moving wavefronts projected onto a lead axis. Illustrative only. */
  (function () {
    var canvas = $(".tissue-canvas"), ecgCanvas = $(".ecg-canvas");
    if (!canvas || !canvas.getContext || !ecgCanvas) return;
    var ctx = canvas.getContext("2d"), ectx = ecgCanvas.getContext("2d");

    var REFRACT = 7;              // states: 0 rest, 1 excited, 2..REFRACT refractory
    var SPACING = 12;             // px between nodes
    var STEP_MS = 34;             // simulation step
    var PACE_MS = 2600;           // sinus pacing interval
    var FIBRE = -24 * Math.PI / 180;
    var LEAD = 40 * Math.PI / 180; // lead axis (down-right, like lead II)
    var cosF = Math.cos(FIBRE), sinF = Math.sin(FIBRE);
    var leadX = Math.cos(LEAD), leadY = Math.sin(LEAD);

    var W = 0, H = 0, n = 0, xs, ys, nbStart, nbList, state, next;
    var ecg = [], ecgLen = 240, amp = 1e-6;
    var colors = { accent: "#b4232c", muted: "#5b5f6a" };
    var running = false, visible = true, lastStep = 0, lastPace = -1e9, lastPoke = 0;

    function readColors() {
      var cs = getComputedStyle(root);
      colors.accent = cs.getPropertyValue("--accent").trim() || colors.accent;
      colors.muted = cs.getPropertyValue("--muted").trim() || colors.muted;
    }

    function rng(seed) { // small deterministic PRNG so the layout is stable
      return function () {
        seed |= 0; seed = seed + 0x6D2B79F5 | 0;
        var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
        t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
        return ((t ^ t >>> 14) >>> 0) / 4294967296;
      };
    }

    function sizeCanvas(c, cx, w, h) {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function build() {
      var r = canvas.getBoundingClientRect();
      if (r.width < 10) return false;
      W = r.width; H = r.height;
      sizeCanvas(canvas, ctx, W, H);
      var er = ecgCanvas.getBoundingClientRect();
      sizeCanvas(ecgCanvas, ectx, er.width, er.height);
      ecgLen = Math.max(60, Math.round(er.width / 1.6));
      ecg = []; amp = 1e-6;

      var rand = rng(11), px = [], py = [];
      var rowH = SPACING * 0.866;
      for (var row = 0, y = SPACING * 0.6; y < H - 2; row++, y += rowH) {
        for (var x = (row % 2 ? SPACING : SPACING / 2); x < W - 2; x += SPACING) {
          px.push(x + (rand() - 0.5) * 2.6);
          py.push(y + (rand() - 0.5) * 2.6);
        }
      }
      n = px.length;
      xs = new Float32Array(px); ys = new Float32Array(py);
      // Elliptical neighbourhood, long axis along the fibres.
      var a = SPACING * 2.1, b = SPACING * 1.12, lists = [], total = 0;
      for (var i = 0; i < n; i++) {
        var li = [];
        for (var j = 0; j < n; j++) {
          if (i === j) continue;
          var dx = xs[j] - xs[i], dy = ys[j] - ys[i];
          if (dx > a || dx < -a || dy > a || dy < -a) continue;
          var u = dx * cosF + dy * sinF, v = -dx * sinF + dy * cosF;
          if ((u * u) / (a * a) + (v * v) / (b * b) <= 1) li.push(j);
        }
        lists.push(li); total += li.length;
      }
      nbStart = new Int32Array(n + 1); nbList = new Int32Array(total);
      for (var k = 0, p = 0; k < n; k++) {
        nbStart[k] = p;
        for (var m = 0; m < lists[k].length; m++) nbList[p++] = lists[k][m];
      }
      nbStart[n] = p;
      state = new Uint8Array(n); next = new Uint8Array(n);
      return true;
    }

    function stimulate(x, y, radius) {
      var r2 = radius * radius, hit = false;
      for (var i = 0; i < n; i++) {
        var dx = xs[i] - x, dy = ys[i] - y;
        if (dx * dx + dy * dy <= r2 && state[i] === 0) { state[i] = 1; hit = true; }
      }
      return hit;
    }

    function step() {
      var phi = 0;
      for (var i = 0; i < n; i++) {
        var s = state[i];
        if (s === 0) {
          var fire = 0;
          for (var p = nbStart[i]; p < nbStart[i + 1]; p++) if (state[nbList[p]] === 1) { fire = 1; break; }
          next[i] = fire;
        } else {
          next[i] = s >= REFRACT ? 0 : s + 1;
        }
      }
      var tmp = state; state = next; next = tmp;
      // Pseudo-ECG: wavefront direction (away from earlier-activated neighbours) · lead axis.
      for (var q = 0; q < n; q++) {
        var st = state[q], ref, w;
        if (st === 1) { ref = 2; w = 1; } else if (st === REFRACT - 1) { ref = REFRACT; w = 0.32; } else continue;
        var vx = 0, vy = 0;
        for (var t = nbStart[q]; t < nbStart[q + 1]; t++) {
          var j = nbList[t];
          if (state[j] === ref) { vx += xs[q] - xs[j]; vy += ys[q] - ys[j]; }
        }
        phi += w * (vx * leadX + vy * leadY);
      }
      ecg.push(phi);
      if (ecg.length > ecgLen) ecg.shift();
      amp = Math.max(amp * 0.997, Math.abs(phi));
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = colors.muted;
      ctx.globalAlpha = 0.28;
      ctx.beginPath();
      for (var i = 0; i < n; i++) if (state[i] === 0) { ctx.moveTo(xs[i] + 1.25, ys[i]); ctx.arc(xs[i], ys[i], 1.25, 0, 6.2832); }
      ctx.fill();
      ctx.fillStyle = colors.accent;
      for (var s = REFRACT; s >= 1; s--) {
        var k = (s - 1) / REFRACT;
        var rad = s === 1 ? 3.6 : 3.1 - k * 1.6;
        ctx.globalAlpha = s === 1 ? 1 : 0.75 * (1 - k);
        ctx.beginPath();
        for (var j = 0; j < n; j++) if (state[j] === s) { ctx.moveTo(xs[j] + rad, ys[j]); ctx.arc(xs[j], ys[j], rad, 0, 6.2832); }
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      var ew = ecgCanvas.width / Math.min(window.devicePixelRatio || 1, 2);
      var eh = ecgCanvas.height / Math.min(window.devicePixelRatio || 1, 2);
      ectx.clearRect(0, 0, ew, eh);
      var mid = eh * 0.62, scale = eh * 0.5 / (amp * 1.05);
      ectx.strokeStyle = colors.muted; ectx.globalAlpha = 0.25; ectx.lineWidth = 1;
      ectx.beginPath(); ectx.moveTo(0, mid); ectx.lineTo(ew, mid); ectx.stroke();
      ectx.globalAlpha = 1; ectx.strokeStyle = colors.accent; ectx.lineWidth = 1.7;
      ectx.lineJoin = "round"; ectx.lineCap = "round";
      ectx.beginPath();
      var dx = ew / (ecgLen - 1), off = ecgLen - ecg.length, lx = 0, ly = mid;
      for (var e = 0; e < ecg.length; e++) {
        lx = (off + e) * dx; ly = mid - ecg[e] * scale;
        if (e === 0) ectx.moveTo(lx, ly); else ectx.lineTo(lx, ly);
      }
      ectx.stroke();
      if (ecg.length) {
        ectx.fillStyle = colors.accent;
        ectx.beginPath(); ectx.arc(lx, ly, 2.6, 0, 6.2832); ectx.fill();
      }
    }

    function pace(now) {
      if (now - lastPace >= PACE_MS) { lastPace = now; stimulate(W * 0.1, H * 0.14, SPACING * 1.6); }
    }

    function loop(now) {
      if (!running) return;
      if (now - lastStep >= STEP_MS) {
        // catch up at most a few steps after a stall
        var steps = Math.min(3, Math.floor((now - lastStep) / STEP_MS));
        for (var s = 0; s < steps; s++) { pace(now); step(); }
        lastStep = now;
        draw();
      }
      requestAnimationFrame(loop);
    }
    function start() {
      if (running || reduceMotion || !visible || document.hidden) return;
      running = true; lastStep = performance.now(); requestAnimationFrame(loop);
    }
    function stop() { running = false; }

    function staticFrame() { // reduced motion: one wave caught mid-flight, plus its trace
      stimulate(W * 0.1, H * 0.14, SPACING * 1.6);
      for (var i = 0; i < 16; i++) step();
      draw();
    }

    function pointerPos(e) {
      var r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    }
    canvas.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse" || reduceMotion) return;
      var now = performance.now();
      if (now - lastPoke < 70) return;
      lastPoke = now;
      var p = pointerPos(e);
      stimulate(p.x, p.y, SPACING * 0.75);
    });
    canvas.addEventListener("pointerdown", function (e) {
      var p = pointerPos(e);
      stimulate(p.x, p.y, SPACING * 1.8);
      if (reduceMotion) { for (var i = 0; i < 12; i++) step(); draw(); }
    });
    var reset = $(".tissue-reset");
    if (reset) reset.addEventListener("click", function () {
      state.fill(0); next.fill(0); ecg = []; amp = 1e-6; lastPace = -1e9;
      if (reduceMotion) staticFrame(); else draw();
    });

    readColors();
    if (!build()) return;
    window.addEventListener("themechange", function () { readColors(); draw(); });

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible) start(); else stop();
      }).observe(canvas);
    }
    document.addEventListener("visibilitychange", function () { if (document.hidden) stop(); else start(); });

    var resizeTimer, lastW = W;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        var w = canvas.getBoundingClientRect().width;
        if (Math.abs(w - lastW) < 2) return;
        lastW = w;
        if (build()) { if (reduceMotion) staticFrame(); else draw(); }
      }, 200);
    });

    if (reduceMotion) staticFrame(); else { draw(); start(); }
  })();
})();

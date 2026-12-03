/* ozsert.com — /projects/ai-software-factory/ — figures and copy.
   Vanilla JS, inline SVG. All visible words come from OZ.t(). */
(function () {
  "use strict";

  var P = "project.ai-software-factory.";
  var MODEL_NAME = "Claude Opus 5.5";
  var NS = "http://www.w3.org/2000/svg";
  var RM = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------ utils */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function tp(k) { return window.OZ.t(P + k); }
  function parts(k, sep) { return tp(k).split(sep || "|").map(function (s) { return s.trim(); }); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function h(tag, cls, parent, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    if (parent) parent.appendChild(e);
    return e;
  }
  function s(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function rnd(seed) {
    var x = (seed * 9301 + 49297) % 233280;
    return function () { x = (x * 9301 + 49297) % 233280; return x / 233280; };
  }
  function j(r, a) { return (r() * 2 - 1) * a; }
  function f1(n) { return Math.round(n * 10) / 10; }
  function ease(p) { return p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  // A slightly bowed, hand-drawn line.
  function rl(x1, y1, x2, y2, r, a) {
    a = a == null ? 1.2 : a;
    var dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1;
    var nx = -dy / L, ny = dx / L, b = j(r, a) * Math.min(1.6, L / 60);
    var mx = (x1 + x2) / 2 + nx * b, my = (y1 + y2) / 2 + ny * b;
    return "M" + f1(x1 + j(r, a * .5)) + " " + f1(y1 + j(r, a * .5)) +
      " Q" + f1(mx) + " " + f1(my) + " " + f1(x2 + j(r, a * .5)) + " " + f1(y2 + j(r, a * .5));
  }
  function rrect(x, y, w, h2, r, a) {
    var o = 3;
    return [rl(x - o * r(), y, x + w + o * r(), y, r, a), rl(x + w, y - o * r(), x + w, y + h2 + o * r(), r, a),
      rl(x + w + o * r(), y + h2, x - o * r(), y + h2, r, a), rl(x, y + h2 + o * r(), x, y - o * r(), r, a)].join(" ");
  }
  function bubblePath(w, hh, r) {
    var R = 24, x = 2, y = 2, W = w - 4, H = hh - 26;
    function p(X, Y) { return f1(X + j(r, 1.3)) + " " + f1(Y + j(r, 1.3)); }
    return "M" + p(x + R, y) + " L" + p(x + W - R, y) + " Q" + p(x + W, y) + " " + p(x + W, y + R) +
      " L" + p(x + W, y + H - R) + " Q" + p(x + W, y + H) + " " + p(x + W - R, y + H) +
      " L" + p(x + 78, y + H) + " L" + p(x + 40, y + H + 22) + " L" + p(x + 50, y + H) +
      " L" + p(x + R, y + H) + " Q" + p(x, y + H) + " " + p(x, y + H - R) + " L" + p(x, y + R) + " Q" + p(x, y) + " " + p(x + R, y + 1);
  }
  // smooth closed-ish polyline from points (Catmull-Rom → Bézier)
  function smooth(pts) {
    var d = "M" + f1(pts[0][0]) + " " + f1(pts[0][1]);
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      d += " C" + f1(p1[0] + (p2[0] - p0[0]) / 6) + " " + f1(p1[1] + (p2[1] - p0[1]) / 6) + " " +
        f1(p2[0] - (p3[0] - p1[0]) / 6) + " " + f1(p2[1] - (p3[1] - p1[1]) / 6) + " " + f1(p2[0]) + " " + f1(p2[1]);
    }
    return d;
  }

  // Visibility-aware timing: animations pause when their figure is off-screen or the tab is hidden.
  function wait(ms, o) {
    return new Promise(function (res) {
      var left = ms, last = performance.now();
      function f(now) {
        var dt = Math.min(100, now - last); last = now;
        if (!o || (o.vis && !document.hidden)) left -= dt;
        if (left <= 0) res(); else requestAnimationFrame(f);
      }
      requestAnimationFrame(f);
    });
  }
  function tween(ms, o, fn) {
    return new Promise(function (res) {
      var t = 0, last = performance.now();
      function f(now) {
        var dt = Math.min(100, now - last); last = now;
        if (!o || (o.vis && !document.hidden)) t += dt;
        var p = Math.min(1, t / ms); fn(p);
        if (p < 1) requestAnimationFrame(f); else res();
      }
      requestAnimationFrame(f);
    });
  }
  function watch(el, o, onFirst, threshold) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        o.vis = e.isIntersecting;
        if (e.isIntersecting && !o.seen) { o.seen = true; if (onFirst) onFirst(); }
      });
    }, { threshold: threshold || 0.2 });
    io.observe(el);
  }

  /* ------------------------------------------------------------- sketching */
  var skRO = new ResizeObserver(function (es) { es.forEach(function (e) { drawSk(e.target); }); });
  function sketch(host, kind, seed) {
    var sv = host.querySelector(":scope > svg.vo55-sk");
    if (!sv) { sv = s("svg", { "class": "vo55-sk", "aria-hidden": "true" }); host.insertBefore(sv, host.firstChild); }
    host._sk = { kind: kind, seed: seed };
    if (getComputedStyle(host).position === "static") host.style.position = "relative";
    skRO.observe(host);
    drawSk(host);
  }
  function drawSk(host) {
    var w = host.offsetWidth, hh = host.offsetHeight;
    if (!w || !hh || !host._sk) return;
    var sv = host.querySelector(":scope > svg.vo55-sk"), r = rnd(host._sk.seed), k = host._sk.kind, d1, d2;
    sv.setAttribute("viewBox", "0 0 " + w + " " + hh);
    if (k === "bubble") { d1 = bubblePath(w, hh, r); d2 = bubblePath(w, hh, r); }
    else { d1 = rrect(1, 1, w - 2, hh - 2, r, 1.5); d2 = rrect(2, 2, w - 3, hh - 3, r, 1.8); }
    var draw = k === "frame" ? ' class="vo55-draw" pathLength="1"' : "";
    var draw2 = k === "frame" ? ' class="b vo55-draw" pathLength="1"' : ' class="b"';
    sv.innerHTML = "<path" + draw + ' d="' + d1 + '"/><path' + draw2 + ' d="' + d2 + '"/>';
  }

  /* ------------------------------------------------------- marks on titles */
  var markRO = new ResizeObserver(function (es) { es.forEach(function (e) { drawMark(e.target); }); });
  function tailPhrase(str) {
    var t = str.replace(/[.?!…]+$/, "");
    var re = /[.;?:]\s+/g, m, last = null;
    while ((m = re.exec(t))) last = m;
    if (last) return t.slice(last.index + last[0].length);
    var w = t.split(/\s+/);
    return w.slice(-2).join(" ");
  }
  function setMarked(el, text, phrase, style, seed, suffix) {
    el.textContent = "";
    var i = phrase ? text.lastIndexOf(phrase) : -1;
    if (i < 0) { el.textContent = text; return; }
    el.appendChild(document.createTextNode(text.slice(0, i)));
    var sp = h("span", "vo55-markw", el); sp.textContent = phrase;
    el.appendChild(document.createTextNode(text.slice(i + phrase.length)));
    if (suffix) el.appendChild(suffix);
    el.classList.add("vo55-markhost");
    el._mark = { sp: sp, style: style, seed: seed };
    markRO.observe(el);
    drawMark(el);
  }
  function drawMark(el) {
    var m = el._mark; if (!m) return;
    var sv = el.querySelector(":scope > svg.vo55-marksvg");
    if (!sv) { sv = s("svg", { "class": "vo55-marksvg", "aria-hidden": "true" }); el.appendChild(sv); }
    var hr = el.getBoundingClientRect();
    sv.setAttribute("width", hr.width); sv.setAttribute("height", hr.height);
    sv.setAttribute("viewBox", "0 0 " + f1(hr.width) + " " + f1(hr.height));
    var r = rnd(m.seed), out = "";
    var rects = Array.prototype.slice.call(m.sp.getClientRects()).filter(function (x) { return x.width > 3; });
    rects.forEach(function (rc) {
      var x1 = rc.left - hr.left, x2 = rc.right - hr.left, top = rc.top - hr.top, bot = rc.bottom - hr.top;
      var y = bot - rc.height * .06, P2 = ' pathLength="1" class="vo55-draw"';
      if (m.style === "line") out += "<path" + P2 + ' d="' + rl(x1 - 4, y, x2 + 6, y - 3, r, 2.2) + '"/>';
      else if (m.style === "double") {
        out += "<path" + P2 + ' d="' + rl(x1 - 4, y - 2, x2 + 4, y - 3, r, 2) + '"/>';
        out += "<path" + P2 + ' style="transition-delay:.35s" d="' + rl(x1 + 8, y + 5, x2 - 10, y + 4, r, 2) + '"/>';
      } else if (m.style === "dash") {
        var x = x1 - 2, k = 0;
        while (x < x2 - 6) {
          var e = Math.min(x2 + 2, x + 16 + r() * 6);
          out += "<path" + P2 + ' style="transition-delay:' + (k * .05).toFixed(2) + 's" d="' + rl(x, y + j(r, 1.5), e, y + j(r, 1.5), r, .8) + '"/>';
          x = e + 8; k++;
        }
      } else if (m.style === "wave") {
        var d = "M" + f1(x1 - 2) + " " + f1(y), amp = 3.2, step = 9, n = 0;
        for (var xx = x1 - 2 + step; xx <= x2 + 4; xx += step) {
          d += " Q" + f1(xx - step / 2) + " " + f1(y + (n % 2 ? amp : -amp) + j(r, .6)) + " " + f1(xx) + " " + f1(y + j(r, .4));
          n++;
        }
        out += "<path" + P2 + ' d="' + d + '"/>';
      } else if (m.style === "circle") {
        var cx = (x1 + x2) / 2, cy = (top + bot) / 2 + rc.height * .04, rx = (x2 - x1) / 2 + 7, ry = rc.height / 2 - 2, pts = [];
        var a0 = -2.5, steps = 28;
        for (var q = 0; q <= steps; q++) {
          var a = a0 + (q / steps) * (Math.PI * 2 + .55), wob = 1 + j(r, .025) + (q / steps) * .05;
          pts.push([cx + Math.cos(a) * rx * wob, cy + Math.sin(a) * ry * wob]);
        }
        out += "<path" + P2 + ' d="' + smooth(pts) + '"/>';
      }
    });
    sv.innerHTML = out;
  }

  /* ------------------------------------------------------------------ icons */
  var ICON = {
    issue: '<rect x="5" y="3.5" width="14" height="17" rx="1.5"/><path d="M8.5 8.5h7M8.5 12h7M8.5 15.5h4"/>',
    spec: '<path d="M6 3h8.5L19 7.5V21H6z"/><path d="M14.5 3v4.5H19"/><path d="M9 12h7M9 15.5h5"/>',
    owner: '<rect x="7" y="2.5" width="10" height="19" rx="2.2"/><path d="M11 18.3h2"/><path d="M9.8 10.6l1.6 1.6 3-3.2"/>',
    build: '<path d="M14.8 3.6a4.6 4.6 0 0 0-4.2 6.2l-6.3 6.3a1.9 1.9 0 0 0 2.7 2.7l6.3-6.3a4.6 4.6 0 0 0 6.2-4.2l-2.9 2.1-2.5-.8-.8-2.5z"/>',
    review: '<circle cx="10.5" cy="10.5" r="5.8"/><path d="M14.8 14.8 20.5 20.5"/><path d="M8 10.6l1.8 1.8 3-3.4"/>',
    merge: '<circle cx="7" cy="5" r="2"/><circle cx="7" cy="19" r="2"/><circle cx="17" cy="12" r="2"/><path d="M7 7v10"/><path d="M7 8.5c0 3 3 3.5 8 3.5"/>',
    ci: '<circle cx="12" cy="12" r="3.2"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.7 5.7l2.1 2.1M16.2 16.2l2.1 2.1M5.7 18.3l2.1-2.1M16.2 7.8l2.1-2.1"/>',
    qa: '<path d="M9 3h6M10 3v6.2L5.2 17.6A2.2 2.2 0 0 0 7.1 21h9.8a2.2 2.2 0 0 0 1.9-3.4L14 9.2V3"/><path d="M7.4 15h9.2"/>',
    coord: '<path d="M4 20.5 17.5 7"/><circle cx="18.6" cy="5.9" r="1.6"/><path d="M13.5 17.5c1.8-.2 3-1.4 3.1-3.2M16.5 20.5c3-.3 5-2.4 5.2-5.3"/>'
  };
  function icon(name, cls) { return '<svg viewBox="0 0 24 24" class="' + (cls || "") + '" aria-hidden="true">' + ICON[name] + "</svg>"; }

  var COL_ICONS = ["issue", "owner", "build", "review", "merge"];
  function buildCols(host) {
    host.innerHTML = "";
    for (var i = 0; i < 5; i++) {
      var c = h("div", "vo55-col", host);
      var hd = h("div", "vo55-colhead", c);
      h("span", "vo55-badge", hd, icon(COL_ICONS[i]));
      h("span", "vo55-colname", hd);
    }
  }
  function nameCols(host) {
    var cols = parts("c2.fig_cols");
    $$(".vo55-colname", host).forEach(function (n, i) { n.textContent = cols[i]; });
  }
  function lightCol(host, i, ms) {
    var c = $$(".vo55-col", host)[i]; if (!c) return;
    c.classList.add("is-lit");
    if (ms) setTimeout(function () { c.classList.remove("is-lit"); }, ms);
  }

  /* ======================================================== copy + chrome */
  var MARKS = {};
  function renderCopy() {
    var OZ = window.OZ;
    document.title = tp("title") + " — C. Murad Özsert";
    var md = $('meta[name="description"]'); if (md) md.setAttribute("content", tp("oneliner"));

    // hero title: circle the last word, accent full stop
    var title = tp("title"), words = title.split(/\s+/);
    var dot = h("span", "vo55-dot"); dot.textContent = "."; dot.setAttribute("aria-hidden", "true");
    setMarked($("#vo55-title"), title, words[words.length - 1], "circle", 11, dot);

    // chapter titles
    $$(".vo55-h2[data-ch]").forEach(function (el) {
      var n = el.getAttribute("data-ch"), txt = tp("c" + n + ".title");
      setMarked(el, txt, tailPhrase(txt), el.getAttribute("data-mark"), 20 + +n);
    });

    // figure numbers
    $$(".vo55-fign").forEach(function (el) { el.textContent = OZ.t("ui.fig") + " " + el.getAttribute("data-n") + " —"; });

    // stats: big number + mono unit
    $$(".vo55-stat").forEach(function (el) {
      var v = tp("stat" + el.getAttribute("data-stat")), m = v.match(/^(\d+)\s*(.*)$/);
      el.innerHTML = "";
      var b = h("span", "", el); b.textContent = m ? m[1] : v;
      if (m && m[2]) { var u = h("span", "u", el); u.textContent = m[2]; }
    });

    // stack tags (split on commas outside parentheses)
    var st = tp("stack"), tags = [], depth = 0, cur = "";
    for (var i = 0; i < st.length; i++) {
      var ch = st[i];
      if (ch === "(") depth++; if (ch === ")") depth--;
      if (ch === "," && depth === 0) { tags.push(cur.trim()); cur = ""; } else cur += ch;
    }
    if (cur.trim()) tags.push(cur.trim());
    var ul = $(".vo55-tags"); ul.innerHTML = "";
    var r = rnd(5);
    tags.forEach(function (t) { var li = h("li", "", ul); li.textContent = t; li.style.setProperty("--r", f1(j(r, 1.6)) + "deg"); });

    $(".vo55-credit").textContent = OZ.t("projects.credit").replace("{model}", MODEL_NAME);
  }

  /* ============================================== fig. 1 — the board, alive */
  var hero = { vis: false, cards: [], clock: 0, rc: 0 };
  function initHero() {
    var b = $("#vo55-heroboard");
    hero.board = b;
    buildCols($(".vo55-cols", b));
    var layer = $(".vo55-cardlayer", b), r = rnd(3);
    var start = RM ? [0, 1, 2, 3, 3, 4] : [0, 0, 1, 2, 3, 4];
    start.forEach(function (col, i) {
      var el = h("div", "vo55-hcard", layer, '<span class="ln a"></span><span class="ln b"></span><span class="dot"></span><span class="flag"></span>');
      el.style.setProperty("--r", f1(j(r, 1.8)) + "deg");
      hero.cards.push({ el: el, col: col, t: hero.clock++, hold: 0, flag: false });
    });
    if (RM) { hero.cards[3].flag = true; }
    layoutHero();
    watch($("#fig-hero"), hero);
    if (!RM) heroLoop();
  }
  function layoutHero() {
    for (var c = 0; c < 5; c++) {
      hero.cards.filter(function (k) { return k.col === c; })
        .sort(function (a, b) { return a.t - b.t; })
        .forEach(function (k, i) { k.el.style.setProperty("--c", c); k.el.style.setProperty("--s", i); });
    }
    hero.cards.forEach(function (k) { k.el.classList.toggle("is-flag", k.flag); });
  }
  function heroCount(c) { return hero.cards.filter(function (k) { return k.col === c; }).length; }
  async function heroLoop() {
    await wait(900, hero);
    for (;;) {
      await wait(1500, hero);
      hero.cards.forEach(function (k) { if (k.hold > 0) { k.hold--; if (!k.hold) k.flag = false; } });
      var cand = hero.cards.filter(function (k) {
        return !k.hold && (k.col < 4 ? heroCount(k.col + 1) < 3 : heroCount(0) < 3);
      }).sort(function (a, b) { return a.t - b.t; });
      var k = cand[0];
      if (!k) { layoutHero(); continue; }
      if (k.col === 4) {
        k.el.classList.add("is-out");
        await wait(460, hero);
        k.el.classList.add("no-tr");
        k.col = 0; k.t = hero.clock++;
        layoutHero();
        void k.el.offsetWidth;
        k.el.classList.remove("no-tr");
        requestAnimationFrame(function () { k.el.classList.remove("is-out"); });
        lightCol(hero.board, 0, 1100);
      } else {
        k.col++; k.t = hero.clock++;
        if (k.col === 3 && (hero.rc++ % 3) === 1) { k.hold = 2; k.flag = true; }
        k.el.classList.add("is-moving");
        (function (el) { setTimeout(function () { el.classList.remove("is-moving"); }, 1000); })(k.el);
        layoutHero();
        lightCol(hero.board, k.col, 1200);
      }
    }
  }

  /* ================================ fig. 2 — one chat does everything (c1) */
  var c1 = { vis: false, zone: null };
  var BUBBLE_ORDER = [3, 0, 5, 1, 4, 2];
  function initC1() {
    var root = $(".vo55-c1"); c1.root = root;
    var slots = $(".vo55-bubble-slots", root), desks = $(".vo55-desks", root), layer = $(".vo55-taglayer", root);
    var r = rnd(9);
    for (var i = 0; i < 6; i++) {
      h("span", "vo55-slot", slots);
      var d = h("div", "vo55-desk", desks);
      h("span", "vo55-slot", d);
      d.insertAdjacentHTML("beforeend",
        '<svg class="desk" viewBox="0 0 120 54" preserveAspectRatio="xMidYMax meet" aria-hidden="true">' +
        '<path d="' + rl(8, 22, 112, 21, r, 1.2) + '"/><path d="' + rl(16, 22, 14, 52, r, 1) + '"/><path d="' + rl(104, 22, 106, 52, r, 1) +
        '"/><path d="' + rl(16, 36, 104, 37, r, .8) + '" opacity=".5"/><path class="lamp" d="M92 21 L 88 8 L 80 4 M76 2 l8 0 -2 5z"/></svg>');
      var st = h("span", "vo55-deskstamp", d); st.textContent = "✓";
      st.style.transitionDelay = RM ? "0s" : (0.75 + i * 0.12).toFixed(2) + "s";
      var tg = h("span", "vo55-tag", layer); var tin = h("span", "vo55-tag-in", tg);
      tin.style.setProperty("--r", f1(j(r, 9)) + "deg");
      tin.style.setProperty("--d", (-r() * 1.6).toFixed(2) + "s");
      tg.style.transitionDelay = "0s";
    }
    sketch($(".vo55-bubble", root), "bubble", 7);
    $$("#fig-c1 .vo55-step").forEach(function (b) {
      b.addEventListener("click", function () { setC1(+b.getAttribute("data-s")); });
    });
    new ResizeObserver(function () { placeC1(); }).observe(root);
    watch($("#fig-c1"), c1);
    if (RM) setC1(1);
    else {
      var ticking = false;
      window.addEventListener("scroll", function () {
        if (ticking) return; ticking = true;
        requestAnimationFrame(function () { ticking = false; c1Scroll(); });
      }, { passive: true });
      c1Scroll();
    }
  }
  function c1Scroll() {
    var r = c1.root.getBoundingClientRect(), vh = window.innerHeight;
    var zone = r.top < vh * .55 ? 1 : r.top > vh * .85 ? 0 : null;
    if (zone !== null && zone !== c1.zone) { c1.zone = zone; setC1(zone); }
  }
  function setC1(n) {
    c1.root.setAttribute("data-state", String(n));
    $$("#fig-c1 .vo55-step").forEach(function (b) { b.setAttribute("aria-pressed", String(+b.getAttribute("data-s") === n)); });
    var tags = $$(".vo55-tag", c1.root);
    tags.forEach(function (t, i) { t.style.transitionDelay = n === 1 ? (i * .08).toFixed(2) + "s" : ((5 - i) * .05).toFixed(2) + "s"; });
    placeC1();
  }
  function textC1() {
    var jobs = parts("c1.fig_jobs"), root = c1.root;
    $(".vo55-done-word", root).textContent = parts("c2.fig_cols")[4];
    var tags = $$(".vo55-tag-in", root);
    tags.forEach(function (t, i) { t.textContent = jobs[i]; });
    placeC1();
  }
  function placeC1() {
    var root = c1.root; if (!root) return;
    var tags = $$(".vo55-tag", root), bSlots = $$(".vo55-bubble-slots .vo55-slot", root), dSlots = $$(".vo55-desk .vo55-slot", root);
    // size the slots to the tags
    tags.forEach(function (t, i) {
      var w = t.offsetWidth, hh = t.offsetHeight;
      var bs = bSlots[BUBBLE_ORDER.indexOf(i)];
      bs.style.width = w + "px"; bs.style.height = hh + "px";
      dSlots[i].style.width = w + "px"; dSlots[i].style.height = hh + "px";
    });
    var rr = root.getBoundingClientRect(), st = root.getAttribute("data-state") === "1";
    tags.forEach(function (t, i) {
      var slot = st ? dSlots[i] : bSlots[BUBBLE_ORDER.indexOf(i)], sr = slot.getBoundingClientRect();
      t.style.transform = "translate(" + f1(sr.left - rr.left) + "px," + f1(sr.top - rr.top) + "px)";
    });
  }

  /* ======================================= fig. 3 — one card's journey (c2) */
  var c2 = { step: 0, token: 0, playTok: 0, playing: false, depOverride: false, vis: false };
  function initC2() {
    var fig = $("#fig-c2"); c2.fig = fig;
    c2.board = $(".vo55-board--c2", fig);
    buildCols($(".vo55-cols", c2.board));
    c2.main = $(".vo55-icard--main", fig); c2.dep = $(".vo55-icard--dep", fig);
    var stepper = $(".vo55-stepper", fig);
    for (var i = 0; i < 5; i++) {
      var b = h("button", "vo55-step", stepper); b.type = "button"; b.textContent = pad(i + 1);
      b.setAttribute("data-s", i);
      (function (n) { b.addEventListener("click", function () { stopPlay(); c2Go(n); }); })(i);
    }
    $(".vo55-next", fig).addEventListener("click", function () { stopPlay(); c2Go((c2.step + 1) % 5); });
    $(".vo55-play", fig).addEventListener("click", function () { c2.playing ? stopPlay() : startPlay(); });
    watch(fig, c2);
    c2Render();
  }
  function c2Render() {
    var st = c2.step, depDone = st >= 2 || c2.depOverride;
    var depCol = depDone ? 4 : (st === 0 ? 2 : 3);
    c2.main.style.setProperty("--c", st); c2.main.style.setProperty("--s", 0);
    c2.dep.style.setProperty("--c", depCol); c2.dep.style.setProperty("--s", depCol === st ? 1 : 0);
    c2.dep.classList.toggle("is-done", depDone);
    $(".vo55-chip", c2.main).classList.toggle("ok", depDone);
    var ticks = [0, 0, 1, 2, 3][st];
    $$(".vo55-tick", c2.main).forEach(function (t, i) { t.classList.toggle("on", i < ticks); });
    c2.main.classList.toggle("is-done", st === 4);
    var ready = $(".vo55-ready", c2.fig);
    ready.setAttribute("data-ok", depDone ? "1" : "0");
    ready.classList.toggle("is-focus", st === 1);
    $$(".vo55-col", c2.board).forEach(function (c, i) { c.classList.toggle("is-lit", i === st); });
    $$(".vo55-step", c2.fig).forEach(function (b, i) { b.setAttribute("aria-pressed", String(i === st)); });
    textC2();
  }
  function textC2() {
    var cols = parts("c2.fig_cols"), who = parts("c2.fig_who"), st = c2.step;
    $(".vo55-who-n", c2.fig).textContent = pad(st + 1);
    $(".vo55-who-col", c2.fig).textContent = cols[st];
    $(".vo55-who-t", c2.fig).textContent = who[st];
    $$(".vo55-step", c2.fig).forEach(function (b, i) { b.setAttribute("aria-label", pad(i + 1) + " " + cols[i]); });
    $(".vo55-next", c2.fig).setAttribute("aria-label", "→ " + pad((st + 1) % 5 + 1) + " " + cols[(st + 1) % 5]);
    nameCols(c2.board);
  }
  async function c2Go(n) {
    var my = ++c2.token, prev = c2.step;
    if (!RM && prev < 2 && n >= 2) {
      c2.depOverride = true; c2Render();
      await wait(800);
      if (my !== c2.token) return;
    }
    c2.depOverride = false; c2.step = n;
    c2.main.classList.add("is-moving");
    setTimeout(function () { c2.main.classList.remove("is-moving"); }, 850);
    c2Render();
  }
  async function startPlay() {
    c2.playing = true;
    var btn = $(".vo55-play", c2.fig); btn.setAttribute("aria-pressed", "true");
    var my = ++c2.playTok;
    if (c2.step === 4) { await c2Go(0); await wait(900); }
    while (c2.playing && my === c2.playTok && c2.step < 4) {
      await wait(c2.step === 1 ? 1500 : 1700);
      if (!c2.playing || my !== c2.playTok) return;
      await c2Go(c2.step + 1);
    }
    if (my === c2.playTok) stopPlay();
  }
  function stopPlay() {
    c2.playing = false; c2.playTok = (c2.playTok || 0) + 1;
    $(".vo55-play", c2.fig).setAttribute("aria-pressed", "false");
  }

  /* ============================================ fig. 4 — the roles (c3) */
  var ROLE_ICONS = ["spec", "issue", "build", "review", "ci", "qa", "coord", "owner"];
  function initC3() {
    var ul = $(".vo55-roles"), r = rnd(13);
    for (var i = 0; i < 8; i++) {
      var li = h("li", "", ul);
      h("span", "vo55-pin", li).setAttribute("aria-hidden", "true");
      var b = h("button", "vo55-role", li); b.type = "button";
      b.setAttribute("aria-pressed", "false");
      b.style.setProperty("--r", f1(j(r, 2.2)) + "deg");
      b.innerHTML =
        '<span class="vo55-role-in">' +
          '<span class="vo55-face vo55-face-front"><span class="vo55-role-n"><span>' + pad(i + 1) + '</span><span class="flip" aria-hidden="true">↻</span></span>' +
            icon(ROLE_ICONS[i], "vo55-role-ico") + '<span class="vo55-role-word"></span></span>' +
          '<span class="vo55-face vo55-face-back"><span class="vo55-role-n"><span class="bn"></span></span>' +
            '<span class="vo55-does"><span class="s" aria-hidden="true">✓</span><span class="t"></span></span>' +
            '<span class="vo55-never"><span class="s" aria-hidden="true">✕</span><span class="x"></span></span></span>' +
        "</span>";
      wireRole(b);
    }
    ul.addEventListener("keydown", function (e) {
      var btns = $$(".vo55-role", ul), i = btns.indexOf(document.activeElement);
      if (i < 0) return;
      var cols = btns.filter(function (x) { return x.offsetTop === btns[0].offsetTop; }).length || 1;
      var n = null;
      if (e.key === "ArrowRight") n = i + 1; else if (e.key === "ArrowLeft") n = i - 1;
      else if (e.key === "ArrowDown") n = i + cols; else if (e.key === "ArrowUp") n = i - cols;
      else if (e.key === "Home") n = 0; else if (e.key === "End") n = btns.length - 1;
      if (n === null) return;
      e.preventDefault();
      btns[clamp(n, 0, btns.length - 1)].focus();
    });
  }
  function setFlip(b, on) { b.setAttribute("aria-pressed", String(on)); }
  function wireRole(b) {
    b.addEventListener("pointerdown", function () { b._pd = true; });
    b.addEventListener("focus", function () {
      if (b._pd) return;
      if (b.getAttribute("aria-pressed") !== "true") { setFlip(b, true); b._byFocus = true; }
    });
    b.addEventListener("blur", function () {
      b._pd = false;
      if (b._byFocus) { setFlip(b, false); b._byFocus = false; }
    });
    b.addEventListener("click", function () {
      b._byFocus = false; b._pd = false;
      setFlip(b, b.getAttribute("aria-pressed") !== "true");
    });
  }
  function textC3() {
    var roles = parts("c3.fig_roles"), does = parts("c3.fig_does"), never = parts("c3.fig_never");
    $$(".vo55-role").forEach(function (b, i) {
      var w = $(".vo55-role-word", b); w.textContent = roles[i]; w.classList.toggle("long", roles[i].length > 9);
      $(".bn", b).textContent = pad(i + 1) + " · " + roles[i];
      $(".vo55-does .t", b).textContent = does[i];
      var nv = $(".vo55-never", b), x = $(".x", nv);
      x.textContent = never[i];
      var none = never[i] === "—";
      $(".s", nv).style.visibility = none ? "hidden" : "";
      x.style.backgroundImage = none ? "none" : "";
    });
  }

  /* ===================================== fig. 5 — the coordinator's loop (c4) */
  var C4 = { cx: 300, cy: 210, R: 140 };
  var c4 = { vis: false, stuck: false, run: 0, ang: -90, arm: -90, inbox: 0 };
  function stAng(i) { return -90 + i * 60; }
  function pt(a, rr) { var t = a * Math.PI / 180; return [C4.cx + Math.cos(t) * rr, C4.cy + Math.sin(t) * rr]; }
  function initC4() {
    var fig = $("#fig-c4"); c4.fig = fig; c4.root = $(".vo55-c4", fig);
    var sv = $(".vo55-loop-svg", fig), r = rnd(31);
    // track
    var pts = [];
    for (var q = 0; q <= 48; q++) {
      var a = -95 + q * (366 / 48);
      var p = pt(a, C4.R + j(r, 1.6)); pts.push(p);
    }
    s("path", { "class": "track", d: smooth(pts) }, sv);
    var pts2 = [];
    for (q = 0; q <= 40; q++) pts2.push(pt(-80 + q * (350 / 40), C4.R + 4 + j(r, 2)));
    s("path", { "class": "track2", d: smooth(pts2) }, sv);
    // direction chevrons
    for (var i = 0; i < 6; i++) {
      var am = stAng(i) + 30, c = pt(am, C4.R), t = (am + 90) * Math.PI / 180, tx = Math.cos(t), ty = Math.sin(t), nx = -ty, ny = tx;
      var d = "M" + f1(c[0] - tx * 6 + nx * 5) + " " + f1(c[1] - ty * 6 + ny * 5) + " L" + f1(c[0] + tx * 2) + " " + f1(c[1] + ty * 2) +
        " L" + f1(c[0] - tx * 6 - nx * 5) + " " + f1(c[1] - ty * 6 - ny * 5);
      s("path", { "class": "arrowh", d: d }, sv);
    }
    // conductor (centre, never on the track)
    var g = s("g", {}, sv);
    s("path", { "class": "podium", d: rrect(262, 258, 76, 22, r, 1) }, g);
    s("circle", { "class": "man", cx: 300, cy: 177, r: 11 }, g);
    s("path", { "class": "man", d: rl(300, 188, 300, 230, r, .8) + " " + rl(300, 230, 289, 257, r, .6) + " " + rl(300, 230, 311, 257, r, .6) + " " + rl(300, 200, 284, 222, r, .6) }, g);
    var arm = s("g", { "class": "arm" }, g);
    s("path", { "class": "man", d: "M300 200 L 322 200" }, arm);
    s("path", { "class": "man baton", d: "M321 200 L 352 199" }, arm);
    s("circle", { cx: 353, cy: 199, r: 2, fill: "var(--ink)" }, arm);
    c4.arm = arm;
    // stations
    c4.st = [];
    for (i = 0; i < 6; i++) {
      var pp = pt(stAng(i), C4.R), gg = s("g", {}, sv);
      s("circle", { "class": "st", cx: f1(pp[0]), cy: f1(pp[1]), r: 15 }, gg);
      var tt = s("text", { "class": "st-n", x: f1(pp[0]), y: f1(pp[1]) + .5 }, gg); tt.textContent = pad(i + 1);
      c4.st.push(gg);
    }
    c4.halo = s("circle", { "class": "halo", r: 14 }, sv);
    c4.tok = s("circle", { "class": "token", r: 8 }, sv);
    // HTML labels
    var lab = $(".vo55-loop-labels", fig);
    c4.labels = [];
    for (i = 0; i < 6; i++) {
      var a2 = stAng(i), lp = pt(a2, C4.R + 28), co = Math.cos(a2 * Math.PI / 180);
      var L = h("span", "vo55-ll", lab);
      var X = lp[0] / 600 * 100, Y = lp[1] / 440 * 100;
      if (co > .3) { L.style.left = f1(X) + "%"; L.style.top = f1(Y) + "%"; L.style.transform = "translateY(-50%)"; }
      else if (co < -.3) { L.style.right = f1(100 - X) + "%"; L.style.top = f1(Y) + "%"; L.style.transform = "translateY(-50%)"; L.style.textAlign = "right"; }
      else {
        L.classList.add("center"); L.style.left = f1(X) + "%"; L.style.top = f1(Y) + "%";
        L.style.transform = Y < 50 ? "translate(-50%,-100%)" : "translate(-50%,0)";
      }
      c4.labels.push(L);
    }
    var cl = h("span", "vo55-ll coord", lab); cl.style.left = "50%"; cl.style.top = f1(286 / 440 * 100) + "%"; cl.style.transform = "translateX(-50%)";
    c4.coordL = cl;
    // inbox drawing
    var ib = $(".vo55-inbox-svg", fig);
    c4.ic = [];
    for (i = 0; i < 3; i++) c4.ic.push(s("rect", { "class": "ic hide", x: 30 + i * 4, y: 22 - i * 6, width: 56, height: 22, rx: 1.5 }, ib));
    s("path", { d: "M6 34 L 22 34 L 28 46 L 92 46 L 98 34 L 114 34 L 110 66 L 10 66 Z" }, ib);
    // toggle
    var tg = $(".vo55-toggle", fig);
    tg.addEventListener("click", function () {
      c4.stuck = !c4.stuck;
      tg.setAttribute("aria-checked", String(c4.stuck));
      c4.root.setAttribute("data-stuck", c4.stuck ? "1" : "0");
      if (RM) c4Static();
    });
    new ResizeObserver(wireC4).observe(c4.root);
    watch(fig, c4, function () { if (!RM) c4Run(); });
    setTok(stAng(0)); setStation(0); pointArm(0);
    if (RM) c4Static();
  }
  function textC4() {
    var steps = parts("c4.fig_steps"), stuck = parts("c4.fig_stuck", "→"), roles = parts("c3.fig_roles");
    c4.labels.forEach(function (L, i) { L.textContent = steps[i]; });
    c4.coordL.textContent = roles[6];
    var ol = $(".vo55-branch-steps", c4.fig); ol.innerHTML = "";
    stuck.forEach(function (t, i) { var li = h("li", i === 1 ? "ok" : "", ol); li.textContent = t; });
    $(".vo55-inbox-l", c4.fig).textContent = roles[7];
    $(".vo55-toggle-l", c4.fig).textContent = stuck[0];
    if (RM) c4Static();
    requestAnimationFrame(wireC4);
  }
  function setTok(a) {
    var p = pt(a, C4.R);
    c4.tok.setAttribute("cx", f1(p[0])); c4.tok.setAttribute("cy", f1(p[1]));
    c4.halo.setAttribute("cx", f1(p[0])); c4.halo.setAttribute("cy", f1(p[1]));
    c4.ang = a;
  }
  function setStation(i, bad) {
    c4.st.forEach(function (g, k) { g.classList.toggle("on", k === i && !bad); g.classList.toggle("bad", k === i && !!bad); });
    c4.labels.forEach(function (L, k) { L.classList.toggle("on", k === i && !bad); L.classList.toggle("bad", k === i && !!bad); });
  }
  function pointArm(i) {
    var target = stAng(i), d = ((target - c4.arm) % 360 + 540) % 360 - 180;
    c4.arm += d;
    var el = $(".arm", c4.fig);
    el.style.transformOrigin = "300px 200px";
    el.style.transform = "rotate(" + c4.arm + "deg)";
  }
  function branchLight(n, inbox) {
    $$(".vo55-branch-steps li", c4.fig).forEach(function (li, k) { li.classList.toggle("on", k < n); });
    $(".vo55-inbox", c4.fig).classList.toggle("on", !!inbox);
  }
  function showInbox(n) { c4.ic.forEach(function (r, i) { r.classList.toggle("hide", i >= n); }); }
  function c4Static() {
    setTok(stAng(c4.stuck ? 1 : 0)); setStation(c4.stuck ? 1 : 0, c4.stuck); pointArm(c4.stuck ? 1 : 0);
    c4.tok.classList.toggle("bad", c4.stuck);
    branchLight(c4.stuck ? 4 : 0, c4.stuck); showInbox(c4.stuck ? 1 : 0);
  }
  async function c4Run() {
    var my = ++c4.run, i = 0;
    setStation(0); pointArm(0);
    for (;;) {
      await wait(1100, c4); if (my !== c4.run) return;
      if (i === 1 && c4.stuck) {
        c4.tok.classList.add("bad"); setStation(1, true); branchLight(1);
        await wait(1000, c4);
        c4.tok.classList.remove("bad"); setStation(1); branchLight(2);
        await wait(1100, c4);
        c4.tok.classList.add("bad"); setStation(1, true); branchLight(3);
        await wait(1000, c4);
        branchLight(4);
        await wait(700, c4);
        c4.inbox = Math.min(3, c4.inbox + 1); showInbox(c4.inbox); branchLight(4, true);
        c4.tok.style.opacity = "0"; c4.halo.style.opacity = "0";
        await wait(1100, c4);
        c4.tok.classList.remove("bad"); branchLight(0); $(".vo55-inbox", c4.fig).classList.remove("on");
        i = 5; setTok(stAng(5)); setStation(5); pointArm(5);
        c4.tok.style.opacity = ""; c4.halo.style.opacity = "";
        if (c4.inbox >= 3) { c4.inbox = 0; setTimeout(function () { showInbox(0); }, 2500); }
        continue;
      }
      var n = (i + 1) % 6, a0 = stAng(i), a1 = a0 + 60;
      pointArm(n);
      setStation(-1);
      await tween(750, c4, function (p) { setTok(a0 + (a1 - a0) * ease(p)); });
      i = n; setStation(i);
    }
  }
  function wireC4() {
    if (!c4.root || !c4.labels) return;
    var sv = $(".vo55-c4-wire", c4.root), rr = c4.root.getBoundingClientRect();
    var L = c4.labels[1].getBoundingClientRect(), B = $(".vo55-branch", c4.root).getBoundingClientRect();
    sv.setAttribute("viewBox", "0 0 " + f1(rr.width) + " " + f1(rr.height));
    var x1, y1, x2, y2, d;
    if (B.left >= L.right - 4) { // side by side
      x1 = L.right - rr.left + 6; y1 = L.top - rr.top + L.height / 2;
      x2 = B.left - rr.left - 4; y2 = B.top - rr.top + 26;
      d = "M" + f1(x1) + " " + f1(y1) + " C" + f1(x1 + 30) + " " + f1(y1) + " " + f1(x2 - 30) + " " + f1(y2) + " " + f1(x2) + " " + f1(y2);
      d += " M" + f1(x2 - 7) + " " + f1(y2 - 5) + " L" + f1(x2) + " " + f1(y2) + " L" + f1(x2 - 7) + " " + f1(y2 + 5);
    } else { // stacked
      x1 = L.left - rr.left + L.width / 2; y1 = L.bottom - rr.top + 4;
      x2 = B.left - rr.left + B.width * .7; y2 = B.top - rr.top - 4;
      d = "M" + f1(x1) + " " + f1(y1) + " C" + f1(x1 + 20) + " " + f1(y1 + 60) + " " + f1(x2) + " " + f1(y2 - 60) + " " + f1(x2) + " " + f1(y2);
      d += " M" + f1(x2 - 5) + " " + f1(y2 - 7) + " L" + f1(x2) + " " + f1(y2) + " L" + f1(x2 + 5) + " " + f1(y2 - 7);
    }
    sv.innerHTML = '<path d="' + d + '"/>';
  }

  /* ============================================== fig. 6 — the gate (c5) */
  var PRS = [
    { files: [["add", "+ app/rules.py"], ["add", "+ tests/test_rules.py"], ["mod", "~ specs/rules.md"]], ci: "ok", lamps: ["ok", "ok", "ok", "ok", "ok"], out: 0 },
    { files: [["add", "+ app/rules.py"], ["mod", "~ specs/rules.md"]], ci: "bad", lamps: ["bad", null, null, null, null], out: 1 },
    { files: [["risk", "~ infra/main.tf"], ["risk", "~ .github/workflows/deploy.yml"], ["add", "+ app/rules.py"]], ci: "ok", lamps: ["ok", "ok", "ok", "ok", "bad"], out: 2 }
  ];
  var c5 = { vis: false, k: 0, token: 0, rot: 0, piles: [0, 0, 0] };
  function initC5() {
    var fig = $("#fig-c5"); c5.fig = fig;
    var sv = $(".vo55-gate-svg", fig), r = rnd(51);
    s("path", { "class": "ln2", d: rl(6, 192, 214, 191, r, 1) }, sv);
    s("path", { "class": "ln", d: rl(30, 30, 30, 191, r, 1) + " " + rl(190, 30, 190, 191, r, 1) + " " + rl(20, 30, 200, 30, r, 1) + " " + rl(20, 18, 200, 18, r, 1) + " " + rl(20, 18, 20, 30, r, .5) + " " + rl(200, 18, 200, 30, r, .5) }, sv);
    s("path", { "class": "ln", d: rrect(97, 142, 26, 49, r, 1) }, sv);
    var arms = s("g", { "class": "arms" }, sv);
    [0, 120, 240].forEach(function (a) {
      var t = a * Math.PI / 180;
      s("path", { "class": "ln", d: "M110 128 L " + f1(110 + Math.cos(t) * 62) + " " + f1(128 + Math.sin(t) * 62) }, arms);
    });
    s("circle", { "class": "ln", cx: 110, cy: 128, r: 6, fill: "var(--card)" }, arms);
    c5.arms = arms;
    c5.lamps = []; c5.glows = [];
    for (var i = 0; i < 5; i++) {
      c5.glows.push(s("circle", { "class": "glow", cx: 46 + i * 32, cy: 24, r: 11 }, sv));
      c5.lamps.push(s("circle", { "class": "lamp", cx: 46 + i * 32, cy: 24, r: 6.5 }, sv));
    }
    var outs = $(".vo55-outs", fig);
    for (i = 0; i < 3; i++) { var li = h("li", "vo55-out k" + i, outs); h("span", "l", li); h("span", "pile", li); }
    var ol = $(".vo55-checks", fig);
    for (i = 0; i < 5; i++) { var c = h("li", "", ol); h("span", "lmp", c, '<span class="n">' + (i + 1) + "</span>"); h("span", "t", c); }
    var tabs = $$(".vo55-tab", fig);
    tabs.forEach(function (tb, k) {
      tb.addEventListener("click", function () { selectPR(k, true); });
      tb.addEventListener("keydown", function (e) {
        var n = null;
        if (e.key === "ArrowRight") n = (k + 1) % 3; else if (e.key === "ArrowLeft") n = (k + 2) % 3;
        else if (e.key === "Home") n = 0; else if (e.key === "End") n = 2;
        if (n === null) return;
        e.preventDefault(); tabs[n].focus(); selectPR(n, true);
      });
    });
    watch(fig, c5, function () { selectPR(0, true); }, .35);
    showPR(0);
    if (RM) finishPR(0);
  }
  function textC5() {
    var checks = parts("c5.fig_checks"), outs = parts("c5.fig_outcomes");
    $$(".vo55-checks .t", c5.fig).forEach(function (t, i) { t.textContent = checks[i]; });
    $$(".vo55-out .l", c5.fig).forEach(function (t, i) { t.textContent = outs[i]; });
    var stp = $(".vo55-pr-stamp", c5.fig);
    if (stp.classList.contains("on")) stp.textContent = outs[PRS[c5.k].out];
  }
  function showPR(k) {
    var pr = PRS[k], fig = c5.fig;
    $(".vo55-pr-h", fig).textContent = "PR " + (k + 1);
    var ul = $(".vo55-pr-files", fig); ul.innerHTML = "";
    pr.files.forEach(function (f) { var li = h("li", f[0], ul); li.textContent = f[1]; });
    var ci = h("li", "ci " + pr.ci, ul); ci.textContent = "CI " + (pr.ci === "ok" ? "✓" : "✕");
    resetGate();
  }
  function resetGate() {
    var fig = c5.fig;
    c5.lamps.forEach(function (l, i) { l.setAttribute("class", "lamp"); c5.glows[i].setAttribute("class", "glow"); });
    $$(".vo55-checks li", fig).forEach(function (li) { li.className = ""; });
    $$(".vo55-out", fig).forEach(function (o) { o.classList.remove("on"); });
    var st = $(".vo55-pr-stamp", fig); st.className = "vo55-pr-stamp"; st.textContent = "";
    c5.arms.classList.remove("shake");
  }
  function lamp(i, v) {
    if (!v) return;
    c5.lamps[i].setAttribute("class", "lamp " + v); c5.glows[i].setAttribute("class", "glow " + v);
    $$(".vo55-checks li", c5.fig)[i].className = v;
  }
  function finishPR(k) {
    var pr = PRS[k], fig = c5.fig;
    pr.lamps.forEach(function (v, i) { lamp(i, v); });
    var out = $$(".vo55-out", fig)[pr.out];
    out.classList.add("on");
    var st = $(".vo55-pr-stamp", fig);
    st.textContent = parts("c5.fig_outcomes")[pr.out];
    st.className = "vo55-pr-stamp k" + pr.out + " on";
  }
  async function selectPR(k, run) {
    var my = ++c5.token; c5.k = k;
    $$(".vo55-tab", c5.fig).forEach(function (tb, i) {
      tb.setAttribute("aria-selected", String(i === k)); tb.tabIndex = i === k ? 0 : -1;
    });
    $("#vo55-gate").setAttribute("aria-labelledby", "vo55-pr-" + k);
    showPR(k);
    if (RM || !run) { finishPR(k); return; }
    var sheet = $(".vo55-pr-sheet", c5.fig), pr = PRS[k];
    sheet.classList.add("go");
    await wait(450);
    for (var i = 0; i < 5; i++) {
      if (my !== c5.token) return;
      if (!pr.lamps[i]) break;
      lamp(i, pr.lamps[i]);
      await wait(420);
      if (pr.lamps[i] === "bad") break;
    }
    if (my !== c5.token) return;
    if (pr.out === 0) { c5.rot += 120; c5.arms.style.transform = "rotate(" + c5.rot + "deg)"; }
    else { c5.arms.classList.remove("shake"); void c5.arms.getBBox(); c5.arms.classList.add("shake"); }
    await wait(500);
    if (my !== c5.token) return;
    sheet.classList.remove("go");
    finishPR(k);
    var pile = $$(".vo55-out .pile", c5.fig)[pr.out];
    if (pile.children.length >= 4) pile.innerHTML = "";
    h("i", "", pile);
  }

  /* ========================================= fig. 7 — the loop closes (c6) */
  var c6 = { vis: false, done: false, ticks: 0, pages: 0, f: [0.1, 0.26, 0.42, 0.58, 0.74, 0.9] };
  function initC6() {
    var fig = $("#fig-c6"); c6.fig = fig;
    var sv = $(".vo55-close-svg", fig), r = rnd(61), lab = $(".vo55-close-labels", fig);
    c6.colL = [];
    for (var i = 0; i < 5; i++) {
      var x = 40 + i * 103;
      s("rect", { "class": "col" + (i === 0 || i === 4 ? " end" : ""), x: x, y: 12, width: 96, height: 64, rx: 2 }, sv);
      s("rect", { "class": "mini", x: x + 14, y: 50, width: 30 + r() * 30, height: 4, rx: 2 }, sv);
      s("rect", { "class": "mini", x: x + 14, y: 60, width: 20 + r() * 26, height: 4, rx: 2 }, sv);
      var L = h("span", "vo55-cl colname" + (i === 0 || i === 4 ? " end" : ""), lab);
      L.style.left = f1((x + 48) / 600 * 100) + "%"; L.style.top = f1(18 / 430 * 100) + "%"; L.style.transform = "translateX(-50%)";
      c6.colL.push(L);
    }
    var D = "M500 80 C 600 150, 585 365, 420 392 C 350 404, 250 404, 180 392 C 15 365, 0 150, 88 84";
    s("path", { "class": "ghost", d: D }, sv);
    var path = s("path", { "class": "path", d: D, pathLength: "1" }, sv);
    path.style.strokeDasharray = "1"; path.style.strokeDashoffset = "1";
    c6.path = path;
    c6.ah = s("path", { "class": "ah", d: "M72.6 86.8 L 88 84 L 81 98", opacity: 0 }, sv);
    var len = path.getTotalLength(); c6.len = len;
    c6.stn = []; c6.lab = [];
    var C = [300, 240];
    c6.f.forEach(function (fr, i) {
      var p = path.getPointAtLength(len * fr);
      var cc = s("circle", { "class": "stn off" + (i === 5 ? " last" : ""), cx: f1(p.x), cy: f1(p.y), r: 7 }, sv);
      c6.stn.push(cc);
      var dx = C[0] - p.x, dy = C[1] - p.y, dl = Math.hypot(dx, dy), ax = p.x + dx / dl * 20, ay = p.y + dy / dl * 20;
      var L = h("span", "vo55-cl off" + (i === 5 ? " last" : ""), lab);
      var X = ax / 600 * 100, Y = ay / 430 * 100;
      if (p.x > 380) { L.style.right = f1(100 - X) + "%"; L.style.top = f1(Y) + "%"; L.style.transform = "translateY(-50%)"; L.style.textAlign = "right"; }
      else if (p.x < 220) { L.style.left = f1(X) + "%"; L.style.top = f1(Y) + "%"; L.style.transform = "translateY(-50%)"; }
      else if (p.x < 300) { L.style.right = f1(100 - (p.x + 4) / 600 * 100) + "%"; L.style.top = f1((p.y - 12) / 430 * 100) + "%"; L.style.transform = "translateY(-100%)"; L.style.textAlign = "right"; }
      else { L.style.left = f1((p.x - 4) / 600 * 100) + "%"; L.style.top = f1((p.y - 12) / 430 * 100) + "%"; L.style.transform = "translateY(-100%)"; }
      c6.lab.push(L);
    });
    c6.tok = s("circle", { "class": "tok", r: 6.5, opacity: 0 }, sv);
    initNotebook();
    watch(fig, c6);
    if (RM) { c6.ticks = 12; drawNotebook(); c6Progress(1); }
    else {
      var ticking = false;
      window.addEventListener("scroll", function () {
        if (ticking) return; ticking = true;
        requestAnimationFrame(function () { ticking = false; c6Scroll(); });
      }, { passive: true });
      c6Scroll();
    }
  }
  function textC6() {
    var steps = parts("c6.fig_steps"), cols = parts("c2.fig_cols");
    c6.lab.forEach(function (L, i) { L.innerHTML = '<span class="n">' + pad(i + 1) + "</span>"; L.appendChild(document.createTextNode(steps[i])); });
    c6.colL.forEach(function (L, i) { L.textContent = cols[i]; });
  }
  function c6Scroll() {
    if (c6.done) return;
    var r = $(".vo55-close", c6.fig).getBoundingClientRect(), vh = window.innerHeight;
    var p = clamp((vh * .88 - r.top) / (Math.min(vh * .55, r.height + vh * .2)), 0, 1);
    c6Progress(p);
  }
  function c6Progress(p) {
    c6.path.style.strokeDashoffset = String(1 - p);
    c6.f.forEach(function (fr, i) {
      var on = p >= fr;
      c6.stn[i].classList.toggle("off", !on);
      c6.lab[i].classList.toggle("off", !on);
    });
    c6.ah.setAttribute("opacity", p >= .995 ? 1 : 0);
    if (p >= .995 && !c6.done) {
      c6.done = true;
      if (!RM) c6Laps();
    }
  }
  async function c6Laps() {
    await wait(700, c6);
    for (;;) {
      c6.tok.setAttribute("opacity", 1);
      var hit = -1;
      await tween(5200, c6, function (p) {
        var pt2 = c6.path.getPointAtLength(c6.len * p);
        c6.tok.setAttribute("cx", f1(pt2.x)); c6.tok.setAttribute("cy", f1(pt2.y));
        var k = -1; c6.f.forEach(function (fr, i) { if (p >= fr) k = i; });
        if (k !== hit) {
          hit = k;
          c6.lab.forEach(function (L, i) { L.classList.toggle("hit", i === k); });
        }
      });
      c6.tok.setAttribute("opacity", 0);
      c6.lab.forEach(function (L) { L.classList.remove("hit"); });
      c6.colL[0].classList.add("hit"); setTimeout(function () { c6.colL[0].classList.remove("hit"); }, 900);
      addTick();
      await wait(1300, c6);
    }
  }
  function initNotebook() {
    var sv = $(".vo55-nb-svg", c6.fig);
    c6.nbPages = s("g", {}, sv);
    s("rect", { "class": "cover", x: 14, y: 10, width: 136, height: 182, rx: 3 }, sv);
    for (var y = 52; y < 186; y += 17) s("line", { "class": "rl", x1: 26, x2: 142, y1: y, y2: y }, sv);
    for (var k = 0; k < 9; k++) s("path", { "class": "ring", d: "M8 " + (24 + k * 19) + " a 7 5 0 1 1 12 3" }, sv);
    var t = s("text", { "class": "ttl", x: 34, y: 38 }, sv); t.textContent = "E2E";
    s("line", { x1: 34, x2: 70, y1: 44, y2: 44, stroke: "var(--ink)", "stroke-width": 1.5 }, sv);
    c6.nbTicks = s("g", {}, sv);
    drawNotebook();
  }
  function addTick() {
    c6.ticks++;
    if (c6.ticks > 30) { c6.ticks = 1; c6.pages = Math.min(4, c6.pages + 1); }
    drawNotebook(true);
  }
  function drawNotebook(animLast) {
    var g = c6.nbTicks, pg = c6.nbPages;
    g.innerHTML = ""; pg.innerHTML = "";
    for (var p = c6.pages; p > 0; p--) s("rect", { "class": "pg", x: 14 + p * 3, y: 10 + p * 3, width: 136, height: 182, rx: 3 }, pg);
    for (var i = 0; i < c6.ticks; i++) {
      var grp = Math.floor(i / 5), inG = i % 5, gx = 34 + (grp % 3) * 36, gy = 58 + Math.floor(grp / 3) * 34;
      var el = inG < 4
        ? s("line", { "class": "tk", x1: gx + inG * 6, x2: gx + inG * 6 + 1, y1: gy, y2: gy + 22 }, g)
        : s("line", { "class": "tk", x1: gx - 3, x2: gx + 23, y1: gy + 18, y2: gy + 4 }, g);
      if (animLast && i === c6.ticks - 1) el.classList.add("new");
    }
  }

  /* ================================================================ boot */
  function renderAll() {
    renderCopy();
    nameCols($("#vo55-heroboard .vo55-cols"));
    textC1(); textC2(); textC3(); textC4(); textC5(); textC6();
  }
  function reveal() {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
    }, { threshold: .15 });
    $$(".vo55-ch, .vo55-fig, .vo55-hero").forEach(function (el) { io.observe(el); });
  }
  function boot() {
    initHero(); initC1(); initC2(); initC3(); initC4(); initC5(); initC6();
    $$(".vo55-paper").forEach(function (p, i) { sketch(p, "frame", 100 + i); });
    renderAll();
    reveal();
    document.addEventListener("oz:langchange", function () { renderAll(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () {
      $$(".vo55-markhost").forEach(drawMark); placeC1(); wireC4();
    });
  }
  if (window.OZ && window.OZ.ready) window.OZ.ready.then(boot);
  else document.addEventListener("oz:ready", boot, { once: true });
})();

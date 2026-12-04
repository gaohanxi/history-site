/* 历史闯关站 · 渲染逻辑 */
(function () {
  "use strict";

  var GRADES = [G7A, G7B, G8A, G8B, G9A, G9B];
  var STORE_KEY = "hist-site-v2";
  var state = { view: "overview", examOpen: {} };
  var store = load();

  /* ---------- 基础工具 ---------- */
  function load() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch (e) { return {}; }
  }
  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch (e) {}
  }
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
  function key(gid, title) { return gid + "|" + title; }
  function isDone(gid, title) { return !!store[key(gid, title)]; }
  function gradeById(id) {
    for (var i = 0; i < GRADES.length; i++) if (GRADES[i].id === id) return GRADES[i];
    return null;
  }
  function allBlocks(g) {
    var out = [];
    g.units.forEach(function (u) {
      u.blocks.forEach(function (b) { out.push({ unit: u.name, block: b }); });
    });
    return out;
  }
  function doneCount(g) {
    var n = 0;
    allBlocks(g).forEach(function (x) { if (isDone(g.id, x.block.title)) n++; });
    return n;
  }
  function pct(g) {
    var total = allBlocks(g).length;
    return total ? Math.round(doneCount(g) / total * 100) : 0;
  }

  var EL = {
    nav: document.getElementById("gradeNav"),
    subNav: document.getElementById("subNav"),
    app: document.getElementById("app"),
    toTop: document.getElementById("toTop"),
    modal: document.getElementById("quizModal"),
    quizBadge: document.getElementById("quizBadge"),
    quizQ: document.getElementById("quizQ"),
    quizA: document.getElementById("quizA"),
    quizShow: document.getElementById("quizShow"),
    quizNext: document.getElementById("quizNext")
  };

  /* ---------- 顶栏导航 ---------- */
  function renderNav() {
    var html = '<button class="grade-pill' + (state.view === "overview" ? " active" : "") + '" data-view="overview">' +
      '<span class="gp-emoji">🧭</span>总览</button>';
    GRADES.forEach(function (g) {
      var dot = doneCount(g) ? '<span class="gp-dot"></span>' : "";
      html += '<button class="grade-pill' + (state.view === g.id ? " active" : "") + '" data-view="' + g.id + '">' +
        '<span class="gp-emoji">' + g.emoji + "</span>" + g.short + dot + "</button>";
    });
    EL.nav.innerHTML = html;
  }

  function renderSubNav(g) {
    if (!g) { EL.subNav.className = "sub-nav"; EL.subNav.innerHTML = ""; return; }
    EL.subNav.className = "sub-nav on";
    var items = [["dg", "🗺️ 时代图谱"], ["tl", "🕰️ 时间线"], ["unit", "📚 单元详解"], ["exam", "⭐ 考点速记"], ["trap", "⚠️ 易错提醒"]];
    var cur = state.module && state.module[g.id] ? state.module[g.id] : "dg";
    EL.subNav.innerHTML = items.map(function (it) {
      return '<button class="sub-link' + (cur === it[0] ? " on" : "") + '" data-mod="' + it[0] + '">' + it[1] + "</button>";
    }).join("");
  }

  /* ---------- 图谱渲染 ---------- */
  function diagramHTML(d) {
    var body = "";
    if (d.type === "chain") {
      body = '<div class="chain">' + d.items.map(function (it, i) {
        return (i ? '<span class="chain-arrow">→</span>' : "") +
          '<div class="chain-node"><span class="cn-name">' + esc(it.name) + "</span>" +
          '<span class="cn-years">' + esc(it.years) + "</span>" +
          (it.note ? '<span class="cn-note">' + esc(it.note) + "</span>" : "") + "</div>";
      }).join("") + "</div>";
    } else if (d.type === "bands") {
      body = '<div class="bands">' + d.items.map(function (it) {
        return '<div class="band' + (it.split ? " split" : "") + '">' +
          '<span class="b-label">' + esc(it.label || it.name) + "</span>" +
          '<span class="b-years">' + esc(it.years) + "</span>" +
          '<span class="b-kind">' + esc(it.kind || (it.split ? "分裂" : "统一")) + "</span></div>";
      }).join("") + "</div>";
    } else if (d.type === "stairs") {
      body = '<div class="stairs">' + d.items.map(function (it) {
        return '<div class="stair"><span class="s-step">' + esc(it.step) + "</span>" +
          '<span class="s-name">' + esc(it.name) + "</span>" +
          '<span class="s-year">' + esc(it.year) + "</span>" +
          '<span class="s-key">' + esc(it.key) + "</span>" +
          '<span class="s-effect">' + esc(it.effect || "") + "</span></div>";
      }).join("") + "</div>";
    } else if (d.type === "flow") {
      body = '<div class="flow">' + d.items.map(function (it, i) {
        return (i ? '<span class="flow-arrow">➜</span>' : "") +
          '<div class="flow-node"><span class="f-name">' + esc(it.text || it.name) + "</span>" +
          '<span class="f-year">' + esc(it.year || it.note || "") + "</span>" +
          (it.note && it.name ? '<span class="f-note">' + esc(it.note) + "</span>" : "") + "</div>";
      }).join("") + "</div>";
    } else if (d.type === "compare") {
      body = '<table class="cmp"><thead><tr>' + d.head.map(function (h) {
        return "<th>" + esc(h) + "</th>";
      }).join("") + "</tr></thead><tbody>" + d.rows.map(function (r) {
        return "<tr>" + r.map(function (c) { return "<td>" + esc(c) + "</td>"; }).join("") + "</tr>";
      }).join("") + "</tbody></table>";
    } else if (d.type === "parallel") {
      body = '<div class="par"><div class="par-head">' + d.head.map(function (h) {
        return "<span>" + esc(h) + "</span>";
      }).join("") + "</div>" + d.rows.map(function (r) {
        return '<div class="par-row"><span class="par-year">' + esc(r.year) + "</span><span>" +
          esc(r.cn) + "</span><span>" + esc(r.world) + "</span></div>";
      }).join("") + "</div>";
    }
    return '<section class="dg-card"><h3 class="dg-title">' + esc(d.title) + "</h3>" +
      '<p class="dg-hint">' + esc(d.hint || "") + "</p>" + body + "</section>";
  }

  function diagramsOf(id) {
    var list = (typeof DIAGRAMS !== "undefined" && DIAGRAMS[id]) || [];
    var cls = id === "overview" ? "dg-grid dg-single" : "dg-grid";
    return '<div class="' + cls + '">' + list.map(diagramHTML).join("") + "</div>";
  }

  /* ---------- 时间线 ---------- */
  function tlItemsHTML(items) {
    return '<div class="timeline">' + items.map(function (it) {
      return '<div class="tl-item"><div class="tl-time">' + esc(it.t) + "</div>" +
        '<div class="tl-text">' + esc(it.e) + "</div></div>";
    }).join("") + "</div>";
  }

  function timelineHTML(g) {
    var items = g.timeline;
    var all = state.tlAll && state.tlAll[g.id];
    var shown = all ? items.length : Math.min(12, items.length);
    var html;
    if (all) {
      var half = Math.ceil(items.length / 2);
      html = '<div class="tl-wrap two">' + tlItemsHTML(items.slice(0, half)) +
        tlItemsHTML(items.slice(half)) + "</div>";
    } else {
      html = tlItemsHTML(items.slice(0, shown));
    }
    if (items.length > 12) {
      html += '<div class="tl-more"><button class="btn btn-ghost" data-tl="' + g.id + '">' +
        (all ? "收起，只看关键节点" : "展开全部 " + items.length + " 个节点") + "</button></div>";
    }
    return html;
  }

  /* ---------- 单元与知识块 ---------- */
  function tagClass(tag) {
    if (tag === "易错") return "tag-trap";
    if (tag === "考法") return "tag-exam";
    return "tag-must";
  }

  function blockHTML(g, b, idx) {
    var open = !!state.examOpen[g.id + "|" + b.title] || !!state.printMode;
    var d = b.detail || {};
    var body = "";
    if (open) {
      body = '<div class="block-body">' +
        (d.background ? '<p class="b-bg"><span class="b-lab">背景</span>' + esc(d.background) + "</p>" : "") +
        (d.content && d.content.length ? '<ul class="b-list">' + d.content.map(function (c) {
          return "<li>" + esc(c) + "</li>";
        }).join("") + "</ul>" : "") +
        (d.impact ? '<p class="b-impact"><span class="b-lab">影响</span>' + esc(d.impact) + "</p>" : "") +
        (b.exam ? '<p class="b-exam"><span class="b-lab">考法</span>' + esc(b.exam) + "</p>" : "") +
        "</div>";
    }
    return '<div class="block' + (open ? " open" : "") + '" data-block="' + esc(g.id + "|" + b.title) + '">' +
      '<div class="block-head">' +
      '<div class="bh-line"><span class="bh-title">' + esc(b.title) + "</span>" +
      '<span class="bh-time">' + esc(b.time || "") + "</span>" +
      '<span class="tag ' + tagClass(b.tag) + '">' + esc(b.tag) + "</span></div>" +
      '<span class="bh-caret">▾</span>' +
      '<p class="bh-brief">' + esc(b.brief) + "</p></div>" + body + "</div>";
  }

  function unitsHTML(g) {
    return g.units.map(function (u) {
      return '<div class="unit"><div class="unit-head"><h3 class="unit-name">' + esc(u.name) + "</h3>" +
        '<span class="unit-span">' + esc(u.span || "") + "</span></div>" +
        '<div class="blocks">' + u.blocks.map(function (b) { return blockHTML(g, b); }).join("") + "</div></div>";
    }).join("");
  }

  /* ---------- 考点速记 ---------- */
  function examHTML(g) {
    var f = state.filter && state.filter[g.id] ? state.filter[g.id] : "全部";
    var items = allBlocks(g).filter(function (x) { return f === "全部" || x.block.tag === f; });
    var chips = ["全部", "必背", "易错", "考法"].map(function (c) {
      return '<button class="f-chip' + (f === c ? " on" : "") + '" data-filter="' + c + '">' + c +
        (c === "全部" ? " " + allBlocks(g).length : "") + "</button>";
    }).join("");
    var grid = '<div class="exam-grid">' + items.map(function (x) {
      var done = isDone(g.id, x.block.title);
      return '<div class="exam-item' + (done ? " done" : "") + '" data-exam="' + esc(g.id + "|" + x.block.title) + '">' +
        '<span class="ex-tick">✓</span><div class="ex-body"><p class="ex-title">' + esc(x.block.title) + "</p>" +
        '<p class="ex-text">' + esc(x.block.exam || x.block.brief) + "</p></div></div>";
    }).join("") + "</div>";
    return '<div class="filter-bar">' + chips + "</div>" + grid;
  }

  /* ---------- 总览 ---------- */
  function overviewHTML() {
    var totalBlocks = 0, totalTl = 0;
    GRADES.forEach(function (g) { totalBlocks += allBlocks(g).length; totalTl += g.timeline.length; });
    var overall = Math.round(GRADES.reduce(function (s, g) { return s + pct(g); }, 0) / GRADES.length);

    var cards = GRADES.map(function (g) {
      var p = pct(g);
      return '<div class="ov-card" data-view="' + g.id + '" style="--ov-accent:' + g.accent + '">' +
        illoHTML(g.id) +
        '<div class="ov-top"><span class="ov-emoji">' + g.emoji + '</span><span class="ov-go">进入 →</span></div>' +
        '<div class="ov-name">' + esc(g.name) + "</div>" +
        '<div class="ov-era">' + esc(g.era) + "</div>" +
        '<div class="ov-line">' + esc(g.mainline) + "</div>" +
        '<div class="ov-bar"><i style="width:' + p + '%"></i></div>' +
        '<div class="ov-meta"><span>' + allBlocks(g).length + " 个知识块</span><span>掌握 " + p + "%</span></div></div>";
    }).join("");

    return '<section class="hero"><div class="hero-grid"><div>' +
      '<span class="hero-eyebrow">🧭 人教版 · 部编教材 · 六册</span>' +
      "<h1>把历史，串成<em>一条线</em></h1>" +
      '<p class="mainline">先看长卷搭框架，再按图谱理因果，最后背考点、记易错。六册历史收进一屏一册。</p>' +
      '<div class="hero-stats"><span class="stat"><b>' + GRADES.length + "</b> 册</span>" +
      '<span class="stat"><b>' + totalBlocks + "</b> 知识块</span>" +
      '<span class="stat"><b>' + totalTl + "</b> 时间节点</span>" +
      '<span class="stat"><b>48</b> 条易错</span></div></div>' +
      '<div class="ring-wrap"><div class="ring" style="--p:' + overall + '"><span>' + overall + '%</span></div>' +
      '<span class="ring-label">总掌握度</span></div></div>' + illoHTML("overview") + "</section>" +

      '<section class="section"><div class="sec-head"><span class="sec-num">01</span>' +
      '<h2 class="sec-title">六册入口</h2><span class="sec-hint">点一册，只看这一册</span></div>' +
      '<div class="ov-grid">' + cards + "</div></section>" +

      '<section class="section" id="sec-dg"><div class="sec-head"><span class="sec-num">02</span>' +
      '<h2 class="sec-title">三张图看懂中国史</h2><span class="sec-hint">朝代长卷 · 分合节奏 · 中外对照</span></div>' +
      diagramsOf("overview") + "</section>";
  }

  /* ---------- 分册页 ---------- */
  function gradeHTML(g) {
    var p = pct(g), blocks = allBlocks(g);
    var mod = state.module && state.module[g.id] ? state.module[g.id] : "dg";
    var sections = {
      dg: { num: "01", title: "时代图谱", hint: "先看结构，再看细节", body: diagramsOf(g.id) },
      tl: { num: "02", title: "时间线", hint: "先记节点，事件自然连起来", body: timelineHTML(g) },
      unit: { num: "03", title: "单元详解", hint: "点开看背景、内容、影响", body: unitsHTML(g) },
      exam: { num: "04", title: "考点速记", hint: "点一下打勾，进度自动存", body: examHTML(g) },
      trap: { num: "05", title: "易错提醒", hint: "这些地方最容易丢分", body: '<div class="trap-grid">' + g.traps.map(function (t) {
        return '<div class="trap">' + esc(t) + "</div>";
      }).join("") + "</div>" }
    };
    var cur = sections[mod] || sections.dg;
    function sectionHTML(s) {
      return '<section class="section"><div class="sec-head"><span class="sec-num">' + s.num + "</span>" +
        '<h2 class="sec-title">' + s.title + '</h2><span class="sec-hint">' + s.hint + "</span></div>" +
        s.body + "</section>";
    }
    var bodyHTML = state.printMode
      ? ["dg", "tl", "unit", "exam", "trap"].map(function (k) { return sectionHTML(sections[k]); }).join("")
      : sectionHTML(cur);

    return '<section class="hero"><div class="hero-grid"><div>' +
      '<span class="hero-eyebrow">' + g.emoji + " " + esc(g.era) + "</span>" +
      "<h1>" + esc(g.name) + " · <em>通关地图</em></h1>" +
      '<p class="mainline">' + esc(g.mainline) + "</p>" +
      '<div class="hero-stats"><span class="stat"><b>' + blocks.length + "</b> 知识块</span>" +
      '<span class="stat"><b>' + g.timeline.length + "</b> 时间节点</span>" +
      '<span class="stat"><b>' + g.traps.length + "</b> 易错</span></div></div>" +
      '<div class="ring-wrap"><div class="ring" style="--p:' + p + '"><span>' + p + '%</span></div>' +
      '<span class="ring-label">已掌握 ' + doneCount(g) + "/" + blocks.length + "</span></div></div>" + illoHTML(g.id) + "</section>" +

      bodyHTML;
  }

  /* ---------- 主渲染 ---------- */
  function applyAccent(g) {
    var root = document.documentElement;
    if (!g) { root.style.setProperty("--accent", "#c2410c"); root.style.setProperty("--accent-2", "#f59e0b"); root.style.setProperty("--accent-soft", "#fdeee0"); return; }
    root.style.setProperty("--accent", g.accent);
    root.style.setProperty("--accent-2", g.accent2);
    root.style.setProperty("--accent-soft", soft(g.accent));
  }
  function soft(hex) {
    var h = hex.replace("#", "");
    var r = parseInt(h.slice(0, 2), 16), gg = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
    function mix(c) { return Math.round(c + (255 - c) * 0.9); }
    return "rgb(" + mix(r) + "," + mix(gg) + "," + mix(b) + ")";
  }

  function render() {
    var g = gradeById(state.view);
    applyAccent(g);
    renderNav();
    renderSubNav(g);
    EL.app.innerHTML = g ? gradeHTML(g) : overviewHTML();
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  function go(view) {
    state.view = view;
    if (location.hash.slice(1) !== view) {
      history.pushState(null, "", "#" + view);
    }
    render();
  }

  /* ---------- 事件 ---------- */
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-view],[data-block],[data-exam],[data-tl],[data-filter],[data-mod],[data-close]");
    if (!t) return;

    if (t.hasAttribute("data-close")) { closeQuiz(); return; }
    if (t.hasAttribute("data-mod")) {
      state.module = state.module || {};
      state.module[state.view] = t.getAttribute("data-mod");
      render();
      return;
    }
    if (t.hasAttribute("data-view")) { go(t.getAttribute("data-view")); return; }

    if (t.hasAttribute("data-block")) {
      var bk = t.getAttribute("data-block");
      if (e.target.closest(".block-head")) {
        state.examOpen[bk] = !state.examOpen[bk];
        renderKeepScroll();
      }
      return;
    }
    if (t.hasAttribute("data-exam")) {
      var kk = t.getAttribute("data-exam");
      store[kk] = !store[kk];
      save();
      renderKeepScroll();
      return;
    }
    if (t.hasAttribute("data-tl")) {
      var gid = t.getAttribute("data-tl");
      state.tlAll = state.tlAll || {};
      state.tlAll[gid] = !state.tlAll[gid];
      renderKeepScroll();
      return;
    }
    if (t.hasAttribute("data-filter")) {
      state.filter = state.filter || {};
      state.filter[state.view] = t.getAttribute("data-filter");
      renderKeepScroll();
      return;
    }
  });

  function renderKeepScroll() {
    var y = window.scrollY;
    var g = gradeById(state.view);
    applyAccent(g);
    renderNav();
    renderSubNav(g);
    EL.app.innerHTML = g ? gradeHTML(g) : overviewHTML();
    window.scrollTo({ top: y, behavior: "auto" });
  }

  /* ---------- 抽背 ---------- */
  var quizPool = [];
  var quizIdx = 0;

  function buildPool(scope) {
    var g = gradeById(scope);
    if (g) {
      quizPool = allBlocks(g).map(function (x) { return { g: g, b: x.block }; });
    } else {
      quizPool = [];
      GRADES.forEach(function (gg) {
        allBlocks(gg).forEach(function (x) { quizPool.push({ g: gg, b: x.block }); });
      });
    }
    quizPool = quizPool.filter(function (x) { return x.b && x.b.detail && x.b.detail.content && x.b.detail.content.length; });
  }

  function openQuiz() {
    buildPool(gradeById(state.view) ? state.view : null);
    if (!quizPool.length) return;
    quizIdx = Math.floor(Math.random() * quizPool.length);
    showQuiz();
    EL.modal.hidden = false;
    document.body.style.overflow = "hidden";
    var g = gradeById(state.view);
    if (g) applyAccent(g);
  }
  function showQuiz() {
    var item = quizPool[quizIdx];
    EL.quizBadge.textContent = item.g.emoji + " " + item.g.name + " · " + (item.b.tag || "");
    EL.quizQ.textContent = "说说「" + item.b.title + "」" + (item.b.time ? "（" + item.b.time + "）" : "") + "的关键点";
    var d = item.b.detail || {};
    var parts = [];
    if (d.content && d.content.length) parts.push(d.content.join("；"));
    if (d.impact) parts.push("影响：" + d.impact);
    if (item.b.exam) parts.push("考法：" + item.b.exam);
    EL.quizA.textContent = parts.join("　") || item.b.brief;
    EL.quizA.hidden = true;
    EL.quizShow.hidden = false;
  }
  function nextQuiz() { quizIdx = Math.floor(Math.random() * quizPool.length); showQuiz(); }
  function closeQuiz() { EL.modal.hidden = true; document.body.style.overflow = ""; }

  /* ---------- 绑定 ---------- */
  document.getElementById("brand").addEventListener("click", function (e) { e.preventDefault(); go("overview"); });
  function doPrint() {
    // 打印时展开全部知识块与全部模块，一次性输出完整一册
    state.printMode = true;
    render();
    window.setTimeout(function () {
      window.print();
      state.printMode = false;
      render();
    }, 120);
  }
  document.getElementById("btnPrint").addEventListener("click", doPrint);
  document.getElementById("btnRandom").addEventListener("click", openQuiz);
  EL.quizShow.addEventListener("click", function () { EL.quizA.hidden = false; EL.quizShow.hidden = true; });
  EL.quizNext.addEventListener("click", nextQuiz);
  document.addEventListener("keydown", function (e) {
    if (EL.modal.hidden) return;
    if (e.key === "Escape") closeQuiz();
    if (e.key === "n" || e.key === "N") nextQuiz();
    if (e.key === " ") { e.preventDefault(); EL.quizA.hidden = false; }
  });
  EL.toTop.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });
  window.addEventListener("scroll", function () {
    EL.toTop.classList.toggle("on", window.scrollY > 700);
  });
  window.addEventListener("popstate", function () {
    var v = location.hash.slice(1) || "overview";
    state.view = gradeById(v) ? v : "overview";
    render();
  });

  /* ---------- 启动 ---------- */
  var initial = location.hash.slice(1);
  state.view = gradeById(initial) ? initial : "overview";
  buildPool();
  render();
})();

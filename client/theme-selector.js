// RMT demo — Skin selector.
// One tap re-skins the whole platform for a different kind of business:
// the app's own accent attribute plus its Day/Night shell, re-asserted so
// the app's per-user settings don't stomp it mid-demo. Choice persists in
// localStorage. On standalone pages (no app shell) it sets the same-named
// CSS variables directly.
(function () {
  var SKINS = [
    { id: "easy",    name: "Easy Read", forWhat: "Big text, high contrast, simple", accent: "blue", mode: "day", hex: "#2563eb", tag: "XL text", easy: true },
    { id: "ember",   name: "Ember",   forWhat: "Gyms & studios",              accent: "red",    mode: "night", hex: "#e63329" },
    { id: "ocean",   name: "Ocean",   forWhat: "Clinics & calm services",     accent: "teal",   mode: "day",   hex: "#0f766e" },
    { id: "royal",   name: "Royal",   forWhat: "Salons & spas",               accent: "violet", mode: "night", hex: "#7c3aed" },
    { id: "rose",    name: "Rose",    forWhat: "Boutiques & beauty",          accent: "pink",   mode: "day",   hex: "#db2777" },
    { id: "forest",  name: "Forest",  forWhat: "Organic, grocery & outdoor",  accent: "green",  mode: "day",   hex: "#15803d" },
    { id: "skyline", name: "Skyline", forWhat: "Retail & offices",            accent: "blue",   mode: "night", hex: "#2563eb" }
  ];
  var KEY = "oc-skin";
  var current = null;
  try { current = localStorage.getItem(KEY) || null; } catch (e) {}

  function skinById(id) {
    for (var i = 0; i < SKINS.length; i++) if (SKINS[i].id === id) return SKINS[i];
    return null;
  }

  // The app paints its theme variables inline on its root element, so a
  // stylesheet alone cannot re-skin it — the palette has to be written onto
  // that same element with !important priority, and re-asserted on a tick
  // (React only rewrites the style when its own theme state changes).
  var PALETTES = {
    night: { "--bg": "#0b0b0c", "--surface": "#17181a", "--surface-2": "#1f2023", "--text": "#f4f4f2", "--dim": "#9a9aa0", "--border": "#28292d" },
    day:   { "--bg": "#f2f1ec", "--surface": "#ffffff", "--surface-2": "#e9e8e2", "--text": "#17181a", "--dim": "#5c5d63", "--border": "#e1e0d7" },
    easy:  { "--bg": "#ffffff", "--surface": "#ffffff", "--surface-2": "#f2f2f2", "--text": "#000000", "--dim": "#2f333a", "--border": "#8a8f98", "--card-pad": "26px" }
  };
  var appliedEl = null;
  var appliedProps = [];

  function themeRoot() {
    var els = document.querySelectorAll("body *");
    for (var i = 0; i < els.length; i++) {
      var st = els[i].style;
      if (st && (st.getPropertyValue("--bg") || st.getPropertyValue("--surface"))) return els[i];
    }
    return document.querySelector(".app-ambient, .app-day, .app-night");
  }

  function clearApplied() {
    if (appliedEl) {
      var el = appliedEl;
      appliedProps.forEach(function (prop) { el.style.removeProperty(prop); });
    }
    appliedEl = null;
    appliedProps = [];
  }

  function applySkin(skin) {
    var root = document.documentElement;
    if (!skin) {
      delete root.dataset.skinMode;
      delete root.dataset.skinEasy;
      clearApplied();
      root.style.removeProperty("--accent");
      root.style.removeProperty("--bg");
      root.style.removeProperty("--surface");
      root.style.removeProperty("--surface2");
      root.style.removeProperty("--text");
      root.style.removeProperty("--dim");
      root.style.removeProperty("--border");
      return;
    }
    if (skin.easy) root.dataset.skinEasy = "1";
    else delete root.dataset.skinEasy;
    var shell = document.querySelector(".app-day, .app-night");
    if (shell) {
      // In-app: the app's own accent attribute, plus a skin-mode attribute
      // whose variable rules (in addStyle) outrank the app's Day/Night shell
      // classes — the app re-renders its shell class from its own setting,
      // so swapping classes loses; overriding the variables does not.
      if (root.dataset.accent !== skin.accent) root.dataset.accent = skin.accent;
      if (root.dataset.skinMode !== skin.mode) root.dataset.skinMode = skin.mode;
      var t = themeRoot();
      if (t) {
        var pal = skin.easy ? PALETTES.easy : PALETTES[skin.mode];
        if (appliedEl && appliedEl !== t) clearApplied();
        appliedEl = t;
        appliedProps = Object.keys(pal);
        appliedProps.forEach(function (prop) { t.style.setProperty(prop, pal[prop], "important"); });
      }
    } else {
      // Standalone page: set the shared variables directly.
      root.style.setProperty("--accent", skin.hex);
      if (skin.easy) {
        root.style.setProperty("--bg", "#ffffff");
        root.style.setProperty("--surface", "#ffffff");
        root.style.setProperty("--surface2", "#f2f2f2");
        root.style.setProperty("--text", "#000000");
        root.style.setProperty("--dim", "#2f333a");
        root.style.setProperty("--border", "#8a8f98");
      }
      if (skin.mode === "day") {
        root.style.setProperty("--bg", "#f3f4f7");
        root.style.setProperty("--surface", "rgba(255,255,255,.75)");
        root.style.setProperty("--surface2", "#ffffff");
        root.style.setProperty("--text", "#17181c");
        root.style.setProperty("--dim", "#5c6068");
        root.style.setProperty("--border", "rgba(20,20,30,.10)");
      } else {
        root.style.setProperty("--bg", "#0e0f13");
        root.style.setProperty("--surface", "rgba(255,255,255,.06)");
        root.style.setProperty("--surface2", "rgba(255,255,255,.09)");
        root.style.setProperty("--text", "#f4f4f6");
        root.style.setProperty("--dim", "#a7abb6");
        root.style.setProperty("--border", "rgba(255,255,255,.12)");
      }
    }
    var dot = document.querySelector("#oc-skin-btn .oc-dot");
    if (dot) dot.style.background = skin.hex;
  }

  function addStyle() {
    var st = document.createElement("style");
    st.textContent =
      "html[data-skin-mode=\"night\"] .app-day,html[data-skin-mode=\"night\"] .app-night,html[data-skin-mode=\"night\"] .app-ambient,html[data-skin-mode=\"night\"].app-day,html[data-skin-mode=\"night\"].app-night" +
      "{--bg:#0b0b0c!important;--surface:#17181a!important;--surface-2:#1f2023!important;--text:#f4f4f2!important;--dim:#9a9aa0!important;--border:#28292d!important;color-scheme:dark}" +
      "html[data-skin-mode=\"day\"] .app-day,html[data-skin-mode=\"day\"] .app-night,html[data-skin-mode=\"day\"] .app-ambient,html[data-skin-mode=\"day\"].app-day,html[data-skin-mode=\"day\"].app-night" +
      "{--bg:#f2f1ec!important;--surface:#fff!important;--surface-2:#e9e8e2!important;--text:#17181a!important;--dim:#5c5d63!important;--border:#e1e0d7!important;color-scheme:light}" +
      "html[data-skin-easy=\"1\"]{font-size:20px}" +
      "html[data-skin-easy=\"1\"] .app-day,html[data-skin-easy=\"1\"] .app-night,html[data-skin-easy=\"1\"] .app-ambient,html[data-skin-easy=\"1\"].app-day,html[data-skin-easy=\"1\"].app-night" +
      "{--bg:#ffffff!important;--surface:#ffffff!important;--surface-2:#f2f2f2!important;--text:#000000!important;--dim:#2f333a!important;--border:#8a8f98!important;--card-pad:26px!important;color-scheme:light}" +
      "html[data-skin-easy=\"1\"] .app-day,html[data-skin-easy=\"1\"] .app-night,html[data-skin-easy=\"1\"] .app-ambient{background-image:none!important}" +
      "html[data-skin-easy=\"1\"] section[aria-label=\"Right now\"]{--surface:#ffffff!important;--surface-2:#f2f2f2!important;--text:#000000!important;--dim:#2f333a!important;--border:#8a8f98!important;background:#ffffff!important}" +
      "#oc-skin-btn{position:fixed;right:14px;bottom:14px;z-index:9998;display:flex;align-items:center;gap:8px;" +
      "font:600 13px -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;padding:9px 14px;border-radius:99px;" +
      "border:1px solid var(--border,rgba(128,128,128,.35));background:var(--surface,#222);color:var(--text,#fff);" +
      "box-shadow:0 6px 24px rgba(0,0,0,.25);cursor:pointer;min-height:40px}" +
      "#oc-skin-btn .oc-dot{width:14px;height:14px;border-radius:50%;background:var(--accent,#e63329);flex:none}" +
      "#oc-skin-panel{position:fixed;right:14px;bottom:110px;z-index:9998;width:272px;max-width:calc(100vw - 28px);" +
      "border-radius:16px;border:1px solid var(--border,rgba(128,128,128,.35));background:var(--surface,#222);" +
      "color:var(--text,#fff);box-shadow:0 14px 40px rgba(0,0,0,.32);padding:10px;" +
      "font:400 14px -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif}" +
      "#oc-skin-panel h4{margin:4px 6px 8px;font-size:11px;letter-spacing:1.4px;text-transform:uppercase;color:var(--dim,#999)}" +
      "#oc-skin-panel .oc-row{display:flex;align-items:center;gap:10px;width:100%;text-align:left;padding:9px 8px;" +
      "border-radius:12px;border:0;background:transparent;color:inherit;cursor:pointer;font:inherit}" +
      "#oc-skin-panel .oc-row:hover{background:var(--surface-2,var(--surface2,rgba(128,128,128,.14)))}" +
      "#oc-skin-panel .oc-row .oc-dot{width:18px;height:18px;border-radius:50%;flex:none}" +
      "#oc-skin-panel .oc-row b{font-size:14px}" +
      "#oc-skin-panel .oc-row span{color:var(--dim,#999);font-size:12px;display:block}" +
      "#oc-skin-panel .oc-row .oc-mode{margin-left:auto;font-size:11px;color:var(--dim,#999);text-transform:capitalize}" +
      "#oc-skin-panel .oc-row.oc-active{outline:2px solid var(--accent,#e63329);outline-offset:-2px}";
    document.head.appendChild(st);
  }

  function buildUI() {
    if (document.getElementById("oc-skin-btn")) return;
    addStyle();
    var btn = document.createElement("button");
    btn.id = "oc-skin-btn";
    btn.type = "button";
    btn.innerHTML = '<span class="oc-dot"></span>Skin';
    var panel = document.createElement("div");
    panel.id = "oc-skin-panel";
    panel.style.display = "none";
    var html = "<h4>Skin — mold it to the business</h4>";
    SKINS.forEach(function (s) {
      html += '<button type="button" class="oc-row" data-skin="' + s.id + '">' +
        '<span class="oc-dot" style="background:' + s.hex + '"></span>' +
        '<span style="flex:1"><b>' + s.name + '</b><span>' + s.forWhat + '</span></span>' +
        '<span class="oc-mode">' + (s.tag || (s.mode === "day" ? "Light" : "Dark")) + "</span></button>";
    });
    html += '<button type="button" class="oc-row" data-skin="">' +
      '<span class="oc-dot" style="background:transparent;border:2px solid var(--dim,#999)"></span>' +
      '<span style="flex:1"><b>App default</b><span>The platform\u2019s own settings</span></span></button>';
    panel.innerHTML = html;
    btn.addEventListener("click", function () {
      var lp = document.getElementById("oc-level-panel");
      if (lp) lp.style.display = "none";
      panel.style.display = panel.style.display === "none" ? "block" : "none";
    });
    panel.addEventListener("click", function (ev) {
      var row = ev.target.closest(".oc-row");
      if (!row) return;
      current = row.getAttribute("data-skin") || null;
      try { localStorage.setItem(KEY, current || ""); } catch (e) {}
      applySkin(skinById(current));
      markActive();
      panel.style.display = "none";
    });
    document.addEventListener("click", function (ev) {
      if (panel.style.display !== "none" && !panel.contains(ev.target) && ev.target !== btn && !btn.contains(ev.target)) {
        panel.style.display = "none";
      }
    });
    document.body.appendChild(panel);
    document.body.appendChild(btn);
    markActive();
    function markActive() {
      panel.querySelectorAll(".oc-row").forEach(function (r) {
        r.classList.toggle("oc-active", (r.getAttribute("data-skin") || null) === current);
      });
    }
  }

  function tick() {
    if (document.body) { buildUI(); buildLevelUI(); }
    var skin = skinById(current);
    if (skin) applySkin(skin);
    applyLevel();
  }
  // ---- Experience levels (video-game difficulty for the whole app) ----
  // Guided (Easy): Easy Read skin + a plain-words coach + a check-first
  // prompt on the big buttons. Training Wheels (Medium): the app as it
  // ships. Full Access (Hard): explainers tucked away and the app's own
  // "Are you sure?" dialogs confirm themselves.
  var LEVELS = [
    { id: "guided", name: "Guided", tag: "Easy", desc: "Walk-throughs and guardrails on", dot: "#15803d" },
    { id: "wheels", name: "Training Wheels", tag: "Medium", desc: "The app as standard — rails on the big stuff", dot: "#d97706" },
    { id: "full", name: "Full Access", tag: "Hard", desc: "No guardrails, no walk-throughs", dot: "#e63329" }
  ];
  var LEVEL_KEY = "oc-level";
  var level = "wheels";
  try { level = localStorage.getItem(LEVEL_KEY) || "wheels"; } catch (e) {}
  if (!LEVELS.some(function (l) { return l.id === level; })) level = "wheels";
  var coachHidden = false;

  function levelById(id) {
    for (var i = 0; i < LEVELS.length; i++) if (LEVELS[i].id === id) return LEVELS[i];
    return LEVELS[1];
  }

  var GUIDE_LINES = [
    [/right now|previous close/i, "This is the Command board. Start with Right now at the top — it only shows what needs you."],
    [/front desk/i, "This is your Front Desk. Your next shift and your tasks live here."],
    [/checklist|the walk|daily task/i, "Work top to bottom. Tap each item done or not done — when a section is finished, it folds itself away."],
    [/equipment|machine/i, "One machine at a time. Answer each check honestly — if something looks wrong, tap Issue and say what you saw."],
    [/inventory|restock/i, "Need something? Type the item name and tap Send request. That's all you have to do."],
    [/schedule|my week/i, "This is the week. Look for your name — those are your shifts."],
    [/playbook/i, "Guides and standards live here. Use the search bar at the top if you're looking for one thing."],
    [/offers|promotion/i, "These are the current deals. Not sure one applies? Ask the manager before quoting it."]
  ];
  var GUIDE_FALLBACK = "Take your time. Nothing here breaks — if a button can do something big, it will ask you first.";

  function guideText() {
    var heads = document.querySelectorAll("h1, h2, h3, [role='heading']");
    for (var i = 0; i < heads.length; i++) {
      var t = (heads[i].textContent || "").trim();
      if (!t || !heads[i].offsetParent) continue;
      for (var j = 0; j < GUIDE_LINES.length; j++) {
        if (GUIDE_LINES[j][0].test(t)) return GUIDE_LINES[j][1];
      }
    }
    return GUIDE_FALLBACK;
  }

  function buildLevelUI() {
    if (document.getElementById("oc-level-btn")) return;
    var st = document.createElement("style");
    st.textContent =
      "#oc-level-btn{position:fixed;right:14px;bottom:62px;z-index:9998;display:flex;align-items:center;gap:8px;" +
      "font:600 13px -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;padding:9px 14px;border-radius:99px;" +
      "border:1px solid var(--border,rgba(128,128,128,.35));background:var(--surface,#222);color:var(--text,#fff);" +
      "box-shadow:0 6px 24px rgba(0,0,0,.25);cursor:pointer;min-height:40px}" +
      "#oc-level-btn .oc-dot{width:14px;height:14px;border-radius:50%;flex:none}" +
      "#oc-level-panel{position:fixed;right:14px;bottom:110px;z-index:9998;width:288px;max-width:calc(100vw - 28px);" +
      "border-radius:16px;border:1px solid var(--border,rgba(128,128,128,.35));background:var(--surface,#222);" +
      "color:var(--text,#fff);box-shadow:0 14px 40px rgba(0,0,0,.32);padding:10px;" +
      "font:400 14px -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif}" +
      "#oc-level-panel h4{margin:4px 6px 8px;font-size:11px;letter-spacing:1.4px;text-transform:uppercase;color:var(--dim,#999)}" +
      "#oc-level-panel .oc-row{display:flex;align-items:center;gap:10px;width:100%;text-align:left;padding:9px 8px;" +
      "border-radius:12px;border:0;background:transparent;color:inherit;cursor:pointer;font:inherit}" +
      "#oc-level-panel .oc-row:hover{background:var(--surface-2,var(--surface2,rgba(128,128,128,.14)))}" +
      "#oc-level-panel .oc-row .oc-dot{width:18px;height:18px;border-radius:50%;flex:none}" +
      "#oc-level-panel .oc-row b{font-size:14px}" +
      "#oc-level-panel .oc-row span{color:var(--dim,#999);font-size:12px;display:block}" +
      "#oc-level-panel .oc-row .oc-mode{margin-left:auto;font-size:11px;color:var(--dim,#999)}" +
      "#oc-level-panel .oc-row.oc-active{outline:2px solid var(--accent,#e63329);outline-offset:-2px}" +
      "#oc-coach{position:fixed;left:14px;bottom:14px;z-index:9997;max-width:300px;border-radius:16px;" +
      "border:1px solid var(--border,rgba(128,128,128,.35));background:var(--surface,#fff);color:var(--text,#111);" +
      "box-shadow:0 10px 30px rgba(0,0,0,.22);padding:12px 14px;" +
      "font:400 15px/1.45 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif}" +
      "#oc-coach b{display:block;font-size:11px;letter-spacing:1.4px;text-transform:uppercase;color:var(--dim,#666);margin-bottom:4px}" +
      "#oc-coach button{margin-top:8px;font:600 13px inherit;padding:7px 12px;border-radius:99px;cursor:pointer;" +
      "border:1px solid var(--border,rgba(128,128,128,.35));background:transparent;color:inherit;min-height:36px}";
    document.head.appendChild(st);

    var btn = document.createElement("button");
    btn.id = "oc-level-btn";
    btn.type = "button";
    var panel = document.createElement("div");
    panel.id = "oc-level-panel";
    panel.style.display = "none";
    var html = "<h4>Level — how much help the app gives</h4>";
    LEVELS.forEach(function (l) {
      html += '<button type="button" class="oc-row" data-level="' + l.id + '">' +
        '<span class="oc-dot" style="background:' + l.dot + '"></span>' +
        '<span style="flex:1"><b>' + l.name + '</b><span>' + l.desc + '</span></span>' +
        '<span class="oc-mode">' + l.tag + "</span></button>";
    });
    panel.innerHTML = html;
    btn.addEventListener("click", function () {
      var sp = document.getElementById("oc-skin-panel");
      if (sp) sp.style.display = "none";
      panel.style.display = panel.style.display === "none" ? "block" : "none";
    });
    panel.addEventListener("click", function (ev) {
      var row = ev.target.closest(".oc-row");
      if (!row) return;
      setLevel(row.getAttribute("data-level"));
      panel.style.display = "none";
    });
    document.addEventListener("click", function (ev) {
      if (panel.style.display !== "none" && !panel.contains(ev.target) && ev.target !== btn && !btn.contains(ev.target)) {
        panel.style.display = "none";
      }
    });
    var coach = document.createElement("div");
    coach.id = "oc-coach";
    coach.style.display = "none";
    coach.innerHTML = "<b>Guide</b><span class='oc-coach-text'></span><br><button type='button'>Hide guide</button>";
    coach.querySelector("button").addEventListener("click", function () {
      coachHidden = true;
      coach.style.display = "none";
    });
    document.body.appendChild(panel);
    document.body.appendChild(btn);
    document.body.appendChild(coach);
    paintLevelBtn();
  }

  function paintLevelBtn() {
    var btn = document.getElementById("oc-level-btn");
    if (!btn) return;
    var l = levelById(level);
    btn.innerHTML = '<span class="oc-dot" style="background:' + l.dot + '"></span>Level · ' + l.name;
    var panel = document.getElementById("oc-level-panel");
    if (panel) {
      panel.querySelectorAll(".oc-row").forEach(function (r) {
        r.classList.toggle("oc-active", r.getAttribute("data-level") === level);
      });
    }
  }

  function paintSkinPanel() {
    var sp = document.getElementById("oc-skin-panel");
    if (sp) sp.querySelectorAll(".oc-row").forEach(function (r) {
      r.classList.toggle("oc-active", (r.getAttribute("data-skin") || null) === current);
    });
  }

  function setLevel(id) {
    var was = level;
    level = id;
    try { localStorage.setItem(LEVEL_KEY, level); } catch (e) {}
    coachHidden = false;
    if (level === "guided" && current !== "easy") {
      // Guided borrows the Easy Read skin; remember what to give back.
      try { localStorage.setItem("oc-prev-skin", current || ""); } catch (e) {}
      current = "easy";
      try { localStorage.setItem(KEY, "easy"); } catch (e) {}
      applySkin(skinById("easy"));
      paintSkinPanel();
    } else if (level !== "guided" && was === "guided" && current === "easy") {
      var prev = null;
      try { prev = localStorage.getItem("oc-prev-skin"); } catch (e) {}
      current = prev || null;
      try { localStorage.setItem(KEY, current || ""); } catch (e) {}
      applySkin(skinById(current));
      paintSkinPanel();
    }
    applyLevel();
    paintLevelBtn();
  }

  function applyLevel() {
    var coach = document.getElementById("oc-coach");
    var inApp = !!document.querySelector(".app-ambient");
    if (coach) {
      var show = level === "guided" && inApp && !coachHidden;
      coach.style.display = show ? "block" : "none";
      if (show) {
        var txt = guideText();
        var span = coach.querySelector(".oc-coach-text");
        if (span && span.textContent !== txt) span.textContent = txt;
      }
    }
    if (level === "full") {
      var rootEl = document.querySelector(".app-ambient");
      if (rootEl && !rootEl.classList.contains("display-compact")) rootEl.classList.add("display-compact");
    }
  }

  // Guided guardrail: a check-first prompt on the buttons that do big things.
  var GUARD_RE = /^(remove|delete|cancel|submit|post|send|approve|deny|discard|reset|mark as delivered|fixed|unpublish)/i;
  document.addEventListener("click", function (ev) {
    if (level !== "guided") return;
    var t = ev.target.closest ? ev.target.closest("button, [role='button']") : null;
    if (!t) return;
    if (t.closest("#oc-skin-btn, #oc-skin-panel, #oc-level-btn, #oc-level-panel, #oc-coach")) return;
    var label = (t.textContent || "").trim().replace(/\s+/g, " ");
    if (!label || label.length > 40 || !GUARD_RE.test(label)) return;
    if (!window.confirm("Check first — you tapped \"" + label + "\". Is that what you meant to do?")) {
      ev.preventDefault();
      ev.stopPropagation();
      ev.stopImmediatePropagation();
    }
  }, true);

  // Full Access: the app's own "Yes, ..." confirmations confirm themselves.
  var autoObs = new MutationObserver(function () {
    if (level !== "full") return;
    document.querySelectorAll("[role='dialog'], [aria-modal='true']").forEach(function (dlg) {
      if (dlg.dataset.ocAuto) return;
      var btns = dlg.querySelectorAll("button");
      for (var i = 0; i < btns.length; i++) {
        var tx = (btns[i].textContent || "").trim();
        if (/^yes\b/i.test(tx)) {
          dlg.dataset.ocAuto = "1";
          (function (b) { setTimeout(function () { b.click(); }, 250); })(btns[i]);
          break;
        }
      }
    });
  });
  autoObs.observe(document.documentElement, { childList: true, subtree: true });

  document.addEventListener("DOMContentLoaded", tick);
  tick();
  setInterval(tick, 1200);
})();

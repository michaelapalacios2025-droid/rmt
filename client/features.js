// RMT demo — feature shaping.
// 1) WhatsApp is OFF by default. Its share/chat buttons stay hidden until a
//    manager turns the feature on from the Admin menu (server-side flag, so
//    it applies to everyone, not just this device).
// 2) The accent-color picker in Settings is removed — the brand accent is
//    the accent; skins are how the look changes.
(function () {
  var whatsappOn = false;
  var waStyle = null;

  function ensureStyle() {
    if (waStyle) return;
    waStyle = document.createElement("style");
    waStyle.id = "oc-features-style";
    document.head.appendChild(waStyle);
  }

  function applyWhatsapp() {
    ensureStyle();
    waStyle.textContent = whatsappOn
      ? ""
      : 'a[href*="wa.me"],a[href*="api.whatsapp.com"],a[href*="whatsapp.com/send"]{display:none!important}';
    document.querySelectorAll("a, button").forEach(function (el) {
      if (el.closest("#oc-wa-row")) return;
      var href = el.getAttribute("href") || "";
      var tx = el.textContent || "";
      var isWa = href.indexOf("wa.me") !== -1 || href.indexOf("whatsapp") !== -1 || /whatsapp/i.test(tx);
      if (!isWa) return;
      if (!whatsappOn) {
        if (!el.dataset.ocWaHidden) {
          el.dataset.ocWaHidden = "1";
          el.dataset.ocWaDisplay = el.style.display || "";
        }
        el.style.setProperty("display", "none", "important");
      } else if (el.dataset.ocWaHidden) {
        el.style.display = el.dataset.ocWaDisplay || "";
        delete el.dataset.ocWaHidden;
      }
    });
    paintToggle();
  }

  function fetchState() {
    fetch("/api/features")
      .then(function (r) { return r.json(); })
      .then(function (j) {
        whatsappOn = !!j.whatsapp;
        applyWhatsapp();
      })
      .catch(function () {});
  }

  function setWhatsapp(on) {
    fetch("/api/features", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ whatsapp: on }),
    })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        whatsappOn = !!j.whatsapp;
        applyWhatsapp();
      })
      .catch(function () {});
  }

  // ---- Admin-menu toggle ----
  function findAdminPanel() {
    var p = document.querySelector('[aria-label="Admin steps"]');
    if (p) return p;
    // Fallback: a visible container whose first items are the Admin links.
    var links = document.querySelectorAll("button, a");
    for (var i = 0; i < links.length; i++) {
      if ((links[i].textContent || "").trim() === "Manage Schedule") {
        var n = links[i];
        for (var d = 0; d < 5 && n.parentElement; d++) n = n.parentElement;
        return n;
      }
    }
    return null;
  }

  function paintToggle() {
    var pill = document.querySelector("#oc-wa-row .oc-wa-pill");
    if (pill) {
      pill.textContent = whatsappOn ? "On" : "Off";
      pill.style.background = whatsappOn ? "var(--good, #22a355)" : "var(--surface-2, #444)";
      pill.style.color = whatsappOn ? "#fff" : "var(--dim, #999)";
    }
  }

  function injectToggle() {
    var panel = findAdminPanel();
    if (!panel || panel.querySelector("#oc-wa-row")) return;
    var row = document.createElement("button");
    row.id = "oc-wa-row";
    row.type = "button";
    row.style.cssText =
      "display:flex;align-items:center;gap:10px;width:100%;text-align:left;padding:10px 12px;" +
      "border:0;border-top:1px solid var(--border, rgba(128,128,128,.3));background:transparent;" +
      "color:var(--text, inherit);cursor:pointer;font:inherit";
    row.innerHTML =
      '<span style="flex:1"><span style="display:block;font-weight:600">WhatsApp buttons</span>' +
      '<span style="display:block;font-size:12px;color:var(--dim,#999)">Share and chat buttons across the app</span></span>' +
      '<span class="oc-wa-pill" style="font-size:12px;font-weight:700;padding:4px 12px;border-radius:99px"></span>';
    row.addEventListener("click", function () { setWhatsapp(!whatsappOn); });
    panel.appendChild(row);
    paintToggle();
  }

  // ---- Remove the accent-color picker ----
  function hideAccentPicker() {
    var sw = document.querySelector('button[aria-label^="Accent color:"]');
    if (!sw) return;
    var n = sw;
    for (var d = 0; d < 6 && n.parentElement; d++) {
      n = n.parentElement;
      var swCount = n.querySelectorAll('button[aria-label^="Accent color:"]').length;
      var hasLabel = false;
      n.querySelectorAll("*").forEach(function (el) {
        if (el.children.length === 0 && (el.textContent || "").trim() === "Accent color") hasLabel = true;
      });
      if (swCount >= 2 && hasLabel && (n.textContent || "").length < 500) {
        n.style.setProperty("display", "none", "important");
        n.dataset.ocAccentHidden = "1";
        return;
      }
    }
  }

  function tick() {
    if (!document.body) return;
    applyWhatsapp();
    injectToggle();
    hideAccentPicker();
  }
  document.addEventListener("DOMContentLoaded", function () { fetchState(); tick(); });
  fetchState();
  tick();
  setInterval(tick, 1200);
  setInterval(fetchState, 30000);
})();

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

  // ---- Demo seats: sit as any demo person from the sign-in screen ----
  function injectSeats() {
    if (document.getElementById("oc-seats")) return;
    var myId = null;
    try { myId = localStorage.getItem("elev8tion-my-employee-id"); } catch (e) {}
    if (myId) return;
    var door = null;
    document.querySelectorAll("button").forEach(function (b) {
      if (/sign in as admin/i.test(b.textContent || "")) door = b;
    });
    if (!door || !door.parentElement) return;
    var panel = document.createElement("div");
    panel.id = "oc-seats";
    panel.style.cssText =
      "margin:14px auto 0;max-width:340px;padding:14px;border:1px solid var(--border, rgba(128,128,128,.35));" +
      "border-radius:14px;background:var(--surface, #fff);color:var(--text, #111);text-align:left";
    panel.innerHTML =
      '<div style="font-weight:700;margin-bottom:2px">Demo seats</div>' +
      '<div style="font-size:12px;color:var(--dim, #777);margin-bottom:10px">Sit as any demo person — everything you do is stamped with their name. Sign out to switch seats.</div>' +
      '<div class="oc-seat-list" style="display:flex;flex-direction:column;gap:6px"></div>';
    door.parentElement.appendChild(panel);
    fetch("/api/demo-people")
      .then(function (r) { return r.json(); })
      .then(function (j) {
        var list = panel.querySelector(".oc-seat-list");
        (j.people || []).forEach(function (p) {
          var b = document.createElement("button");
          b.type = "button";
          b.style.cssText =
            "display:flex;justify-content:space-between;align-items:center;gap:8px;padding:9px 12px;" +
            "border:1px solid var(--border, rgba(128,128,128,.35));border-radius:10px;background:transparent;" +
            "color:inherit;cursor:pointer;font:inherit;text-align:left";
          var n = document.createElement("span");
          n.style.fontWeight = "600";
          n.textContent = p.name;
          var r = document.createElement("span");
          r.style.cssText = "font-size:12px;color:var(--dim, #777)";
          r.textContent = p.role || "Crew";
          b.appendChild(n);
          b.appendChild(r);
          b.addEventListener("click", function () {
            var done = function () {
              try {
                localStorage.setItem("elev8tion-my-employee-id", String(p.id));
                localStorage.removeItem("elev8tion-google-link-request");
              } catch (e) {}
              location.reload();
            };
            // Leave the app's sign-in stamp for this person first (the same
            // stamp the testing door leaves), then seat them locally.
            fetch("/actions", {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({
                action: "signInAsDemoPerson",
                args: { gymId: 1, employeeId: p.id },
              }),
            }).then(done).catch(done);
          });
          list.appendChild(b);
        });
      })
      .catch(function () {});
  }

  // ---- Header logo + Command Center rename ----
  function injectLogo() {
    if (document.getElementById("oc-logo")) return;
    var head = document.querySelector("header.masthead");
    if (!head) return;
    var row = head.querySelector(":scope > div");
    if (!row) return;
    var img = document.createElement("img");
    img.id = "oc-logo";
    img.src = "/trx-logo.webp";
    img.alt = "TRX";
    img.style.cssText =
      "height:30px;width:auto;flex:none;border-radius:6px;margin:0 2px 0 6px;align-self:center;";
    row.insertBefore(img, row.firstChild);
  }

  function renameCommand() {
    // The bundle's nav label is the source fix; this is a belt-and-braces
    // sweep for any stale copy (visible text or aria-label) still reading
    // plain "Command".
    var btns = document.querySelectorAll("button");
    for (var i = 0; i < btns.length; i++) {
      if (btns[i].getAttribute("aria-label") === "Command") {
        btns[i].setAttribute("aria-label", "Command Center");
      }
      var walker = document.createTreeWalker(btns[i], NodeFilter.SHOW_TEXT);
      var n;
      while ((n = walker.nextNode())) {
        if (n.nodeValue && n.nodeValue.trim() === "Command") {
          n.nodeValue = n.nodeValue.replace("Command", "Command Center");
        }
      }
    }
  }

  function tick() {
    if (!document.body) return;
    applyWhatsapp();
    injectToggle();
    hideAccentPicker();
    injectSeats();
    injectLogo();
    renameCommand();
  }
  document.addEventListener("DOMContentLoaded", function () { fetchState(); tick(); });
  fetchState();
  tick();
  setInterval(tick, 1200);
  setInterval(fetchState, 30000);
})();

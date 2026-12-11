// OpenClose demo — Playbook search bar.
// Injects a search bar at the top of the Playbook page. It asks the server
// (/api/playbook-search), which searches document titles and the full text
// inside the PDFs. Self-removes when the Playbook page is left.
(function () {
  var BAR_ID = "oc-playbook-search";
  var styleDone = false;

  function addStyle() {
    if (styleDone) return;
    styleDone = true;
    var st = document.createElement("style");
    st.textContent =
      "#" + BAR_ID + "{margin:0 0 14px;padding:14px;border-radius:16px;" +
      "background:var(--surface);border:1px solid var(--border);color:var(--text)}" +
      "#" + BAR_ID + " input{width:100%;font:inherit;font-size:16px;padding:11px 14px;" +
      "border-radius:12px;border:1px solid var(--border);background:var(--surface2,#fff);color:var(--text)}" +
      "#" + BAR_ID + " .oc-results{margin-top:10px;display:grid;gap:8px}" +
      "#" + BAR_ID + " .oc-hit{display:block;text-align:left;padding:10px 12px;border-radius:12px;" +
      "border:1px solid var(--border);background:var(--surface2,#fff);color:var(--text);text-decoration:none}" +
      "#" + BAR_ID + " .oc-hit b{font-size:14px}" +
      "#" + BAR_ID + " .oc-hit .oc-snip{display:block;color:var(--dim);font-size:13px;margin-top:3px;line-height:1.45}" +
      "#" + BAR_ID + " .oc-kind{display:inline-block;font-size:10px;font-weight:700;letter-spacing:.6px;" +
      "text-transform:uppercase;color:var(--accent);margin-right:8px}" +
      "#" + BAR_ID + " .oc-none{color:var(--dim);font-size:13px;padding:4px 2px}";
    document.head.appendChild(st);
  }

  function findPlaybookAnchor() {
    var titles = Array.prototype.slice.call(document.querySelectorAll("h1,h2,h3,h4,p,span,div"));
    var marks = {};
    ["SOPs", "Visual standards", "Onboarding"].forEach(function (t) {
      for (var i = 0; i < titles.length; i++) {
        if (titles[i].children.length === 0 && titles[i].textContent.trim() === t) { marks[t] = titles[i]; break; }
      }
    });
    if (!marks["SOPs"] || !marks["Visual standards"] || !marks["Onboarding"]) return null;
    // Smallest common ancestor of the three section titles.
    var anc = marks["SOPs"];
    while (anc && !(anc.contains(marks["Visual standards"]) && anc.contains(marks["Onboarding"]))) {
      anc = anc.parentElement;
    }
    return anc;
  }

  function buildBar() {
    var bar = document.createElement("div");
    bar.id = BAR_ID;
    bar.innerHTML =
      '<input type="search" placeholder="Search the Playbook — titles and inside the PDFs" aria-label="Search the Playbook">' +
      '<div class="oc-results"></div>';
    var input = bar.querySelector("input");
    var results = bar.querySelector(".oc-results");
    var timer = null;
    input.addEventListener("input", function () {
      clearTimeout(timer);
      timer = setTimeout(function () {
        var q = input.value.trim();
        if (!q) { results.innerHTML = ""; return; }
        fetch("/api/playbook-search?q=" + encodeURIComponent(q))
          .then(function (r) { return r.json(); })
          .then(function (data) {
            var hits = (data && data.results) || [];
            if (!hits.length) {
              results.innerHTML = '<div class="oc-none">Nothing in the Playbook matches that yet.</div>';
              return;
            }
            results.innerHTML = "";
            hits.forEach(function (h) {
              var a = document.createElement("a");
              a.className = "oc-hit";
              if (h.url) { a.href = h.url; a.target = "_blank"; a.rel = "noopener"; }
              var kind = document.createElement("span");
              kind.className = "oc-kind";
              kind.textContent = h.kind === "standard" ? "Visual standard" : h.kind;
              var b = document.createElement("b");
              b.textContent = h.title;
              var snip = document.createElement("span");
              snip.className = "oc-snip";
              snip.textContent = h.snippet || "";
              a.appendChild(kind); a.appendChild(b); a.appendChild(snip);
              results.appendChild(a);
            });
          })
          .catch(function () {
            results.innerHTML = '<div class="oc-none">Search could not run just now.</div>';
          });
      }, 250);
    });
    return bar;
  }

  var misses = 0;
  setInterval(function () {
    var existing = document.getElementById(BAR_ID);
    var anchor = findPlaybookAnchor();
    if (anchor) {
      misses = 0;
      if (!existing) {
        addStyle();
        var bar = buildBar();
        anchor.parentElement.insertBefore(bar, anchor);
      }
    } else if (existing) {
      misses++;
      if (misses >= 2) { existing.remove(); misses = 0; }
    }
  }, 900);
})();

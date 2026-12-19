/* Live demo scan (free). Adds a "Run a live demo scan" card to the top of the demo page.
   It asks the Worker to start a scan of SYNTHETIC books on GitHub Actions, then polls for the result.
   No uploads, no customer data. All text is added with textContent, never as HTML. */
(function () {
  "use strict";
  var main = document.getElementById("main");
  if (!main || document.getElementById("live-demo")) return;

  var PROFILES = [["tidy", "Tidy books"], ["typical", "Typical books"], ["messy", "Messy books"]];
  var money = new Intl.NumberFormat("en-AU", { style: "currency", currency: "AUD", maximumFractionDigits: 0 });
  var range = function (r) { return r.low === r.high ? money.format(r.low) : money.format(r.low) + " to " + money.format(r.high); };
  var profile = "typical", timer = null;

  function el(tag, attrs, text) {
    var e = document.createElement(tag);
    for (var k in attrs || {}) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    return e;
  }

  var style = el("style", {}, "#live-demo{margin:18px 0}#live-demo .opts{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}" +
    "#live-demo .opts button{font:inherit;min-height:44px;padding:0 16px;border-radius:10px;border:1px solid var(--line);background:var(--card);color:var(--ink);cursor:pointer}" +
    "#live-demo .opts button[aria-pressed=true]{background:var(--acc);color:var(--accink);border-color:var(--acc);font-weight:700}" +
    "#live-demo .go{font:inherit;font-weight:700;min-height:44px;padding:0 18px;border-radius:10px;border:0;background:var(--acc);color:var(--accink);cursor:pointer}" +
    "#live-demo .go[disabled]{opacity:.55;cursor:default}#live-demo ul{padding-left:20px;margin:8px 0}#live-demo li{margin:6px 0}" +
    "#live-demo .big{font-size:26px;font-weight:700;margin:6px 0}#live-demo .err{color:var(--bad)}");
  document.head.appendChild(style);

  var sec = el("section", { id: "live-demo", "aria-labelledby": "h-live" });
  sec.appendChild(el("h2", { id: "h-live" }, "Run a live demo scan"));
  var card = el("div", { "class": "card" });
  card.appendChild(el("p", { style: "margin-top:0;max-width:70ch" },
    "Pick a set of synthetic NDIS provider books and Keel will scan them now with the same engine it uses for real businesses. " +
    "Synthetic data only: nothing of yours is uploaded or stored."));
  var group = el("div", { "class": "opts", role: "group", "aria-label": "Which synthetic books to scan" });
  PROFILES.forEach(function (p) {
    var b = el("button", { type: "button", "aria-pressed": String(p[0] === profile) }, p[1]);
    b.addEventListener("click", function () {
      profile = p[0];
      if (!run.disabled) { status.textContent = ""; out.textContent = ""; }   // a new choice starts clean
      Array.prototype.forEach.call(group.children, function (c) { c.setAttribute("aria-pressed", String(c === b)); });
    });
    group.appendChild(b);
  });
  var run = el("button", { type: "button", "class": "go" }, "Run live scan");
  var status = el("p", { role: "status", "aria-live": "polite", "class": "muted small" });
  var out = el("div", { id: "live-result" });
  card.appendChild(group); card.appendChild(run); card.appendChild(status); card.appendChild(out);
  sec.appendChild(card);
  main.insertBefore(sec, main.firstChild);

  // links to the trust pages and the pilot form, at the end of the page
  var foot = el("p", { "class": "muted small", style: "margin:32px 0 8px" });
  [["Join the pilot", "/pilot.html"], ["Privacy", "/privacy.html"], ["Terms", "/terms.html"], ["Security", "/security.html"]].forEach(function (l, i) {
    if (i) foot.appendChild(document.createTextNode(" · "));
    foot.appendChild(el("a", { href: l[1] }, l[0]));
  });
  main.appendChild(foot);

  function say(text, isErr) { status.textContent = text; status.className = (isErr ? "err " : "muted ") + "small"; }
  function reset() { clearInterval(timer); run.disabled = false; }

  var MESSAGES = {
    demo_not_configured: "The live demo is not switched on yet. The simulated dashboard below still works.",
    daily_limit: "Today's free demo scans are used up. Please try again tomorrow.",
    visitor_limit: "You have run the demo a few times today. Please try again tomorrow.",
    could_not_start: "Could not start a scan just now. Please try again in a minute."
  };

  function show(r) {
    out.textContent = "";
    out.appendChild(el("div", { "class": "muted small" }, "Revenue at risk in " + r.label.toLowerCase() + " (synthetic provider, as of " + r.as_of + ")"));
    out.appendChild(el("div", { "class": "big" }, range(r.revenue_at_risk)));
    out.appendChild(el("p", { "class": "small" },
      "Cash delayed by late or missing invoices: " + range(r.cash_delay) + ". Value of fixing it over 12 months: " + range(r.value_of_fix_12m) + "."));
    out.appendChild(el("h3", {}, "Top findings"));
    var ul = el("ul");
    r.top_blockers.forEach(function (b) {
      var li = el("li", {}, b.text + " Revenue at risk " + range(b) + (b.confidence != null ? ", confidence " + Math.round(b.confidence * 100) + "%" : "") + ".");
      ul.appendChild(li);
    });
    out.appendChild(ul);
    if (r.first_fix) out.appendChild(el("p", {}, "Fix this first: " + r.first_fix));
    if (r.unlock) out.appendChild(el("p", {}, r.unlock));
    out.appendChild(el("p", { "class": "muted small" },
      "Synthetic data, no customer data used. The scan itself took " + r.scan_seconds + " s on a fresh GitHub machine; the rest of the wait was starting that machine. " +
      "Amounts are ranges because recovery depends on what the NDIA accepts."));
  }

  function poll(id, t0) {
    clearInterval(timer);
    timer = setInterval(function () {
      var secs = Math.round((Date.now() - t0) / 1000);
      if (secs > 240) { reset(); say("This is taking longer than expected. Please try again.", true); return; }
      fetch("/api/demo-scan/" + id, { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
        if (!d) { say("Scanning on GitHub… " + secs + " s"); return; }
        if (d.status === "done") { reset(); say("Done in " + secs + " s."); show(d.result); }
        else if (d.status === "failed") { reset(); say("The scan failed. Please try again.", true); }
        else say("Scanning on GitHub… " + secs + " s. A fresh machine starts for every scan, so this takes about a minute.");
      }).catch(function () { say("Scanning on GitHub… " + secs + " s"); });
    }, 4000);
  }

  run.addEventListener("click", function () {
    run.disabled = true; out.textContent = ""; say("Starting…");
    fetch("/api/demo-scan", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ profile: profile }) })
      .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
      .then(function (x) {
        if (!x.ok) {
          reset();
          var extra = x.d.missing ? " (missing: " + x.d.missing.join(", ") + ")" : x.d.github_status ? " (GitHub said " + x.d.github_status + ")" : "";
          say((MESSAGES[x.d.error] || "Could not start a scan. Please try again later.") + extra, true); return;
        }
        say("Scan queued. Waiting for a GitHub machine…"); poll(x.d.scan_id, Date.now());
      })
      .catch(function () { reset(); say("Could not reach the server. Please try again.", true); });
  });
})();

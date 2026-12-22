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
    "#live-demo .big{font-size:26px;font-weight:700;margin:6px 0}#live-demo .err{color:var(--bad)}" +
    "#live-demo details.fnd{border:1px solid var(--line);border-radius:10px;margin:8px 0;background:var(--card)}" +
    "#live-demo details.fnd>summary{cursor:pointer;padding:10px 12px;display:flex;flex-wrap:wrap;gap:6px 12px;align-items:baseline;min-height:44px}" +
    "#live-demo .ft{flex:1 1 320px}#live-demo .fv{font-weight:700}#live-demo .fb{padding:0 12px 12px}" +
    "#live-demo .cbadge{font-size:12px;font-weight:700;padding:2px 8px;border-radius:999px;border:1px solid currentColor}" +
    "#live-demo .c-high{color:var(--ok)}#live-demo .c-medium{color:var(--warn,#9a6700)}#live-demo .c-low{color:var(--bad)}" +
    "#live-demo .fixlist{padding-left:22px}#live-demo .fixlist li{margin:8px 0}#live-demo .fixlist input{width:20px;height:20px;margin-right:8px;vertical-align:middle}" +
    "#live-demo .fixlist .isdone{text-decoration:line-through;color:var(--muted)}" +
    "#live-demo :focus-visible{outline:3px solid var(--acc);outline-offset:2px}" +
    "@media (forced-colors:active){#live-demo .cbadge{border:2px solid CanvasText}#live-demo details.fnd{border:1px solid CanvasText}}" +
    "@media print{body.print-live>*:not(main){display:none!important}body.print-live main>*:not(#live-demo){display:none!important}body.print-live .noprint,body.print-live .opts,body.print-live .go,body.print-live #live-demo .card>p:first-child{display:none!important}}");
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

  try { fetch("/api/demo-scan/warm", { cache: "no-store" }).catch(function () {}); } catch (e) { /* optional */ }   // wakes the hosted engine

  function say(text, isErr) { status.textContent = text; status.className = (isErr ? "err " : "muted ") + "small"; }
  function reset() { clearInterval(timer); run.disabled = false; }

  var MESSAGES = {
    demo_not_configured: "The live demo is not switched on yet. The simulated dashboard below still works.",
    daily_limit: "Today's free demo scans are used up. Please try again tomorrow.",
    visitor_limit: "You have run the demo a few times today. Please try again tomorrow.",
    could_not_start: "Could not start a scan just now. Please try again in a minute."
  };

  // ---- saved choices (this browser only; nothing is sent anywhere) ----
  var KEY = "keel-demo-choices-v1";
  function loadChoices() { try { return JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { return {}; } }
  function saveChoices(c) { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) { /* storage blocked: choices last until reload */ } }
  var choices = loadChoices(), current = null;
  function cKey(f) { return current.profile + ":" + f.type; }
  function getC(f) { return choices[cKey(f)] || {}; }
  function setC(f, k, v) { var c = getC(f); if (v) c[k] = v; else delete c[k]; choices[cKey(f)] = c; saveChoices(choices); }

  function csvCell(v) {
    var t = v == null ? "" : String(v);
    if (/^[=+\-@\t\r]/.test(t)) t = "'" + t;                       // stop spreadsheets running a cell as a formula
    return '"' + t.replace(/"/g, '""') + '"';
  }
  function exportCsv() {
    var rows = [["profile", "finding", "records", "revenue_at_risk_low_aud", "revenue_at_risk_high_aud", "confidence", "method",
                 "standard", "your_review", "fix_status"]];
    current.findings.forEach(function (f) {
      var c = getC(f);
      rows.push([current.label, f.text, f.records, f.low, f.high, f.confidence_label, f.method, f.standard || "", c.review || "", c.done ? "done" : "to do"]);
    });
    var blob = new Blob([rows.map(function (r) { return r.map(csvCell).join(","); }).join("\r\n")], { type: "text/csv" });
    var a = el("a", { href: URL.createObjectURL(blob), download: "keel-demo-" + current.profile + ".csv" });
    document.body.appendChild(a); a.click(); a.remove();
  }
  function printReport() {
    document.body.classList.add("print-live");
    document.querySelectorAll("#live-demo details").forEach(function (d) { d.setAttribute("data-was", d.open ? "1" : "0"); d.open = true; });
    window.print();
    document.querySelectorAll("#live-demo details").forEach(function (d) { d.open = d.getAttribute("data-was") === "1"; });
    document.body.classList.remove("print-live");
  }

  function badge(f) {
    var t = f.confidence_label + " confidence" + (f.method === "model" && f.confidence != null ? " (" + Math.round(f.confidence * 100) + "%)" : f.method === "rule" ? " (rule check)" : "");
    return el("span", { "class": "cbadge c-" + f.confidence_label.toLowerCase() }, t);
  }
  function row(label, value) {
    var p = el("p", { "class": "small", style: "margin:4px 0" });
    p.appendChild(el("b", {}, label + ": ")); p.appendChild(document.createTextNode(value));
    return p;
  }

  function findingBox(f) {
    var d = el("details", { "class": "fnd" });
    var sum = el("summary", {});
    sum.appendChild(el("span", { "class": "ft" }, f.text));
    sum.appendChild(el("span", { "class": "fv" }, f.high ? range(f) : "no direct dollar impact"));
    sum.appendChild(badge(f));
    d.appendChild(sum);
    var body = el("div", { "class": "fb" });
    body.appendChild(el("h4", { style: "margin:8px 0 2px" }, "Evidence"));
    body.appendChild(row("Records affected", String(f.records)));
    if (f.samples && f.samples.length) body.appendChild(row("Example records (synthetic ids)", f.samples.join(", ")));
    body.appendChild(row("How it was found", f.method === "rule"
      ? "Rule check" + (f.check ? " (" + f.check + ")" : "") + (f.rule ? ": " + f.rule + "." : ".")
      : "Statistical model" + (f.check ? " on the " + f.check + " check" : "") + (f.confidence != null ? ", calibrated confidence " + f.confidence.toFixed(2) : "") + "."));
    if (f.standard) body.appendChild(row("Data-quality standard (ISO/IEC 25012)", f.standard));
    if (f.basis) body.appendChild(row("How the dollar range is worked out", f.basis));
    if (f.bas_agent) body.appendChild(row("Note", "Goes to your BAS agent or bookkeeper to review."));
    if (f.steps && f.steps.length) {
      body.appendChild(el("h4", { style: "margin:10px 0 2px" }, f.title || "How to fix it"));
      var ol = el("ol", { "class": "small", style: "margin:4px 0;padding-left:20px" });
      f.steps.forEach(function (x) { ol.appendChild(el("li", {}, x)); });
      body.appendChild(ol);
    }
    var fb = el("div", { "class": "opts", role: "group", "aria-label": "Your review of this finding" });
    [["correct", "This looks right"], ["not_an_issue", "Not an issue"]].forEach(function (o) {
      var b = el("button", { type: "button", "aria-pressed": String(getC(f).review === o[0]) }, o[1]);
      b.addEventListener("click", function () {
        var on = getC(f).review !== o[0];
        setC(f, "review", on ? o[0] : null);
        Array.prototype.forEach.call(fb.children, function (c, i) { c.setAttribute("aria-pressed", String(on && [ "correct", "not_an_issue" ][i] === o[0])); });
        renderActions();
      });
      fb.appendChild(b);
    });
    body.appendChild(fb);
    d.appendChild(body);
    return d;
  }

  var actions = el("div", { id: "live-actions" });
  function renderActions() {
    actions.textContent = "";
    if (!current || !current.findings) return;
    actions.appendChild(el("h3", {}, "Fix list"));
    var list = current.findings.filter(function (f) { return getC(f).review !== "not_an_issue"; });
    if (!list.length) { actions.appendChild(el("p", { "class": "muted small" }, "Every finding is marked as not an issue.")); return; }
    var ol = el("ol", { "class": "fixlist" });
    list.forEach(function (f) {
      var li = el("li", {});
      var id = "done-" + f.id, cb = el("input", { type: "checkbox", id: id });
      cb.checked = !!getC(f).done;
      cb.addEventListener("change", function () { setC(f, "done", cb.checked ? "1" : null); lab.className = cb.checked ? "isdone" : ""; });
      var bits = [];
      if (f.high) bits.push(range(f));
      if (f.urgency) bits.push(f.urgency.toLowerCase());
      if (f.effort_hours) bits.push("about " + f.effort_hours + " h");
      var lab = el("label", { "for": id, "class": cb.checked ? "isdone" : "" }, (f.title || f.text.replace(/\s*\(value[^)]*\)\.?$/, "")) + (bits.length ? " (" + bits.join(", ") + ")" : ""));
      li.appendChild(cb); li.appendChild(lab); ol.appendChild(li);
    });
    actions.appendChild(ol);
  }

  function show(r) {
    current = r;
    out.textContent = "";
    out.appendChild(el("div", { "class": "muted small" }, "Revenue at risk in " + r.label.toLowerCase() + " (synthetic provider, as of " + r.as_of + ")"));
    out.appendChild(el("div", { "class": "big" }, range(r.revenue_at_risk)));
    out.appendChild(el("p", { "class": "small" },
      "Cash delayed by late or missing invoices: " + range(r.cash_delay) + ". Value of fixing it over 12 months: " + range(r.value_of_fix_12m) + "."));
    if (r.first_fix) out.appendChild(el("p", {}, "Fix this first: " + r.first_fix));
    if (r.findings && r.findings.length) {
      out.appendChild(el("h3", {}, "Findings (open one for the evidence)"));
      r.findings.forEach(function (f) { out.appendChild(findingBox(f)); });
      out.appendChild(actions); renderActions();
      var tools = el("div", { "class": "opts noprint" });
      var csv = el("button", { type: "button" }, "Download CSV"), pr = el("button", { type: "button" }, "Print or save as PDF");
      csv.addEventListener("click", exportCsv); pr.addEventListener("click", printReport);
      tools.appendChild(csv); tools.appendChild(pr); out.appendChild(tools);
    } else {                                                   // an older result without the full list
      out.appendChild(el("h3", {}, "Top findings"));
      var ul = el("ul");
      r.top_blockers.forEach(function (b) {
        ul.appendChild(el("li", {}, b.text + " Revenue at risk " + range(b) + (b.confidence != null ? ", confidence " + Math.round(b.confidence * 100) + "%" : "") + "."));
      });
      out.appendChild(ul);
    }
    if (r.unlock) out.appendChild(el("p", {}, r.unlock));
    out.appendChild(el("p", { "class": "muted small" },
      "Synthetic data, no customer data used. The scan itself took " + r.scan_seconds + " s on a fresh GitHub machine; the rest of the wait was starting that machine. " +
      "Amounts are ranges because recovery depends on what the NDIA accepts."));

    var dc = el("details", { "class": "fnd noprint" });
    dc.appendChild(el("summary", {}, "Your data and controls"));
    var db = el("div", { "class": "fb" });
    db.appendChild(el("p", { "class": "small" }, "This demo reads no accounts and stores nothing about you on our servers. The scan uses made-up books. Your choices above (reviews and ticked fixes) are kept only in this browser."));
    db.appendChild(el("p", { "class": "small" }, "With a real account, Keel is read-only: it cannot change anything in Xero, and you can disconnect it at any time from Xero. When live accounts open, a disconnect-and-delete button will remove your scans and reports."));
    var clr = el("button", { type: "button", "class": "go", style: "background:var(--card);color:var(--ink);border:1px solid var(--line)" }, "Clear my saved choices");
    clr.addEventListener("click", function () {
      choices = {}; try { localStorage.removeItem(KEY); } catch (e) {}
      show(r); say("Your saved choices were cleared.");
    });
    db.appendChild(clr);
    db.appendChild(el("p", { "class": "small" }, "More: "));
    [["Privacy", "/privacy.html"], ["Security", "/security.html"], ["Terms", "/terms.html"]].forEach(function (l, i) {
      if (i) db.lastChild.appendChild(document.createTextNode(" · "));
      db.lastChild.appendChild(el("a", { href: l[1] }, l[0]));
    });
    dc.appendChild(db); out.appendChild(dc);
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

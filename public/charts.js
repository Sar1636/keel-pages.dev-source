/* Keel dashboard charts: graphs added to each section, drawn from the data the page already holds (D, S, snap).
   Loaded after the dashboard script. It hooks render(), so charts follow the selected business and week.
   Marks are thin, one hue for magnitude, status colours only for status, every chart has a text summary and a table. */
(function () {
  'use strict';
  if (typeof D === 'undefined' || typeof S === 'undefined' || typeof snap !== 'function') return;
  if (typeof PREVIEW !== 'undefined' && PREVIEW) return;

  var NS = 'http://www.w3.org/2000/svg';
  var e2 = function (v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]; }); };
  var km = function (v) { v = Math.round(v || 0); return v >= 1e6 ? '$' + (v / 1e6).toFixed(1) + 'M' : v >= 1e3 ? '$' + (v / 1e3).toFixed(v >= 1e4 ? 0 : 1).replace(/\.0$/, '') + 'k' : '$' + v; };
  var human2 = function (t) { return LABEL(String(t)); };   // the page's own plain names
  var short = function (t, n) { t = String(t); return t.length > n ? t.slice(0, n - 1) + '…' : t; };

  var css = '#hero>div{display:flex;flex-direction:column}#hero .ksp{display:block;width:100%;height:38px;margin-top:auto;flex:none}#hero .ksp,#hero .kprog{margin-top:auto!important}#hero>div>.hs{margin-bottom:8px}#hero .kprog{height:10px;border-radius:5px;background:var(--soft);overflow:hidden;flex:none;margin-bottom:14px}#hero .kprog i{display:block;height:100%;background:var(--acc);border-radius:5px}' +
    '.kchart{margin:14px 0}.kchart h3{margin:0 0 2px;font-size:16px}.kchart .ksub{margin:0 0 8px;color:var(--muted);font-size:13px}' +
    '.kchart svg{display:block;width:100%;height:auto;overflow:visible}.kchart svg text{fill:var(--muted);font:12px system-ui,sans-serif}' +
    '.kchart svg text.ink{fill:var(--ink)}.kchart svg text.b{font-weight:700}.kchart .grid{stroke:var(--line);stroke-width:1}' +
    '.kchart details{margin-top:8px;font-size:13px}.kchart details summary{cursor:pointer;color:var(--muted)}.kchart table{font-size:13px}' +
    '.kchart .keyrow{display:flex;gap:16px;flex-wrap:wrap;font-size:13px;color:var(--muted);margin-top:6px}.kchart .keyrow i{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:6px;vertical-align:-1px}' +
    '.kcmp{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:10px}' +
    '.kcmp button{font:inherit;color:inherit;text-align:left;background:var(--card);border:1px solid var(--line);border-radius:10px;padding:8px 10px;cursor:pointer;min-height:44px}' +
    '.kcmp button[aria-pressed=true]{border-color:var(--acc);box-shadow:0 0 0 1px var(--acc)}' +
    '.kcmp b{display:block;font-size:13px}.kcmp span{font-size:12px;color:var(--muted)}' +
    '#kc-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin:14px 0}#kc-grid .kchart{margin:0}#kc-grid .wide{grid-column:1/-1}@media(max-width:820px){#kc-grid{grid-template-columns:1fr}}' +
    '.kgauge{display:flex;gap:18px;flex-wrap:wrap;justify-content:space-around}.kgauge figure{margin:0;text-align:center;flex:1 1 150px}.kgauge figcaption{font-size:13px;color:var(--muted)}' +
    ':root{--kother:#7b879c}:root[data-theme=dark]{--kother:#8793ab}ol.kw{list-style:none;margin:14px 0 0;padding:0}ol.kw li{margin:0;padding:14px 0;border-top:1px solid var(--line)}.kwh{display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px;font-size:16px}.kwh strong{margin-left:auto;font-size:20px;font-variant-numeric:tabular-nums}.kwh small{font-size:14px;font-weight:400;color:var(--muted)}.kwb{height:16px;margin:8px 0 6px}.kwb i{display:block;height:16px;border-radius:0 4px 4px 0;min-width:4px}.kwf{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 20px;font-size:15px;line-height:1.5;color:var(--muted)}.kwf>span{flex:1 1 240px}.kwf em{font-style:normal;font-weight:600;color:var(--ink);margin-right:10px;white-space:nowrap}.kwf em i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:7px}.kwn{margin:12px 0 0;padding-top:12px;border-top:1px solid var(--line);font-size:14px;line-height:1.5;color:var(--muted)}@media(max-width:700px){.kwf .dbtn{width:100%;min-height:44px}}' +
    '#kc-acc .krh{margin:10px 0 4px;font-size:clamp(20px,2vw,26px);font-weight:700;line-height:1.25;color:var(--ink);text-wrap:balance}#kc-acc .krs{margin:0;max-width:78ch;font-size:15px;line-height:1.55;color:var(--muted)}' +
    '.krg{display:flex;justify-content:space-between;align-items:baseline;gap:12px;margin:22px 0 8px}.krg h4{margin:0;font-size:15px}.krg span{font-size:14px;color:var(--muted)}' +
    '.krt{display:grid;grid-template-columns:repeat(auto-fill,minmax(172px,1fr));grid-auto-flow:row dense;gap:8px}.krt button{display:flex;flex-direction:column;justify-content:space-between;gap:8px;min-height:80px;padding:11px 13px;border:1px solid transparent;border-radius:10px;font:inherit;text-align:left;color:var(--ink);cursor:pointer;--k:var(--ok);background:color-mix(in srgb,var(--k) 11%,var(--card))}' +
    '.krt .mi{--k:var(--warn)}.krt .fe{--k:var(--muted)}.krt .mi{background:color-mix(in srgb,var(--k) 20%,var(--card))}.krt button:hover,.krt button[aria-expanded=true]{border-color:var(--k)}.krt button:focus-visible{outline:3px solid var(--ink);outline-offset:1px}' +
    '.krt b{font-size:14.5px;font-weight:600;line-height:1.3}.krt button span{display:flex;align-items:center;gap:7px;font-size:14px}.krt i{flex:none;width:18px;height:18px;border-radius:50%;display:grid;place-items:center;background:var(--k);color:var(--card);font-style:normal;font-size:12px;font-weight:700;line-height:1}' +
    '.krd{grid-column:1/-1;margin:0;padding:12px 14px;border:1px solid var(--line);border-radius:10px;font-size:15px;line-height:1.5}@media(max-width:480px){.krt{grid-template-columns:repeat(2,minmax(0,1fr))}}' +
    '.ktake{font-weight:600;color:var(--ink);margin:0 0 8px;font-size:14px}' +
    '#kctip{position:fixed;z-index:200;pointer-events:none;background:var(--ink);color:var(--bg);padding:6px 9px;border-radius:7px;font-size:12px;max-width:280px;line-height:1.35;display:none}' +
    '.kchart .hit{cursor:pointer}.kchart .hit:focus{outline:2px solid var(--focus);outline-offset:1px}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var tip = document.createElement('div'); tip.id = 'kctip'; document.body.appendChild(tip);
  document.addEventListener('mousemove', function (ev) {
    var t = ev.target.closest && ev.target.closest('[data-tip]');
    if (!t) { tip.style.display = 'none'; return; }
    tip.textContent = t.getAttribute('data-tip'); tip.style.display = 'block';
    tip.style.left = Math.min(ev.clientX + 14, innerWidth - 290) + 'px'; tip.style.top = (ev.clientY + 16) + 'px';
  });
  document.addEventListener('focusin', function (ev) {
    var t = ev.target.closest && ev.target.closest('[data-tip]');
    if (!t) return; var r = t.getBoundingClientRect();
    tip.textContent = t.getAttribute('data-tip'); tip.style.display = 'block'; tip.style.left = Math.min(r.left, innerWidth - 290) + 'px'; tip.style.top = (r.bottom + 6) + 'px';
  });
  document.addEventListener('focusout', function () { tip.style.display = 'none'; });

  /* a chart card: created once next to an anchor, then refreshed. Empty html hides it. */
  function put(id, anchor, where, title, sub, svg, table, extra) {
    var el = document.getElementById(id), a = typeof anchor === 'string' ? document.getElementById(anchor) : anchor;
    if (!a) return;
    if (!svg) { if (el) el.hidden = true; return; }
    if (!el) { el = document.createElement('div'); el.id = id; el.className = 'card kchart'; a.insertAdjacentElement(where, el); }
    el.hidden = false;
    el.innerHTML = '<h3>' + e2(title) + '</h3><p class="ksub">' + sub + '</p>' + svg + (extra || '') +
      (table ? '<details><summary>Show this chart as a table</summary><div class="scroll">' + table + '</div></details>' : '');
  }
  var tbl = function (head, rows) {
    return '<table><thead><tr>' + head.map(function (h, i) { return '<th scope="col"' + (i ? ' class="n"' : '') + '>' + e2(h) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      rows.map(function (r) { return '<tr>' + r.map(function (c, i) { return '<td' + (i ? ' class="n"' : '') + '>' + e2(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>';
  };
  var svgOpen = function (w, h, label) { return '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + e2(label) + '" preserveAspectRatio="xMidYMid meet">'; };
  var niceTicks = function (mx, n) { var step = Math.pow(10, Math.floor(Math.log10(mx / n || 1))), m = mx / n / step, f = m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10; step *= f; var out = []; for (var v = 0; v <= mx + 1e-9; v += step) out.push(v); return out; };

  function grid() {
    var g = document.getElementById('kc-grid'); if (g) return g;
    var k = document.getElementById('changes') || document.getElementById('kpis'); if (!k) return null;
    g = document.createElement('div'); g.id = 'kc-grid'; k.insertAdjacentElement('afterend', g); return g;
  }

  /* 1. Overview: revenue at risk over time, with the low-high range */
  function riskTrend() {
    var n = D.weeks.length; if (n < 2) return put('kc-trend', grid(), 'beforeend');
    var rows = D.snaps[S.b].map(function (x) { return x.k.risk; });
    var W = 760, H = 230, P = {l: 58, r: 16, t: 14, b: 30}, mx = Math.max.apply(null, rows.map(function (r) { return r[1]; }).concat([1])) * 1.12;
    var X = function (i) { return P.l + i * (W - P.l - P.r) / (n - 1); }, Y = function (v) { return P.t + (H - P.t - P.b) * (1 - v / mx); };
    var s = svgOpen(W, H, 'Money that can still be recovered for ' + S.b + ' across ' + n + ' scans, now ' + range(rows[S.w]));
    niceTicks(mx, 4).forEach(function (v) { s += '<line class="grid" x1="' + P.l + '" x2="' + (W - P.r) + '" y1="' + Y(v) + '" y2="' + Y(v) + '"/><text x="' + (P.l - 8) + '" y="' + (Y(v) + 4) + '" text-anchor="end">' + km(v) + '</text>'; });
    var inc = D.incidents[S.b];
    if (inc) { var i0 = D.weeks.findIndex(function (w) { return w >= inc.week; }); if (i0 >= 0) s += '<rect x="' + X(i0) + '" y="' + P.t + '" width="' + Math.max(X(n - 1) - X(i0), 2) + '" height="' + (H - P.t - P.b) + '" fill="var(--band)"/><text x="' + (X(i0) + 6) + '" y="' + (P.t + 12) + '">Incident starts</text>'; }
    var top = rows.map(function (r, i) { return X(i) + ',' + Y(r[1]); }), bot = rows.map(function (r, i) { return X(i) + ',' + Y(r[0]); }).reverse();
    s += '<polygon points="' + top.concat(bot).join(' ') + '" fill="var(--acc)" fill-opacity=".16"/>';
    s += '<polyline points="' + top.join(' ') + '" fill="none" stroke="var(--acc)" stroke-width="2" stroke-linejoin="round"/>';
    s += '<line x1="' + X(S.w) + '" x2="' + X(S.w) + '" y1="' + P.t + '" y2="' + (H - P.b) + '" stroke="var(--ink)" stroke-dasharray="3 3" opacity=".5"/>' +
      '<circle cx="' + X(S.w) + '" cy="' + Y(rows[S.w][1]) + '" r="5" fill="var(--acc)" stroke="var(--card)" stroke-width="2"/>' +
      '<text class="ink b" x="' + (X(S.w) - 10) + '" y="' + (Y(rows[S.w][0]) + 22) + '" text-anchor="end">' + km(rows[S.w][1]) + ' now</text>';
    [0, Math.floor((n - 1) / 2), n - 1].forEach(function (i) { s += '<text x="' + X(i) + '" y="' + (H - 8) + '" text-anchor="' + (i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle') + '">' + human(D.weeks[i]) + '</text>'; });
    rows.forEach(function (r, i) { s += '<rect class="hit" x="' + (X(i) - (W - P.l - P.r) / (n - 1) / 2) + '" y="' + P.t + '" width="' + ((W - P.l - P.r) / (n - 1)) + '" height="' + (H - P.t - P.b) + '" fill="transparent" tabindex="0" role="button" aria-label="Open week ' + D.weeks[i] + '" data-w="' + i + '" data-tip="' + e2(human(D.weeks[i]) + ': ' + range(r) + ' at risk') + '"/>'; });
    s += '</svg>';
    var d0 = rows[n - 1][1] - rows[0][1], pk = Math.max.apply(null, rows.map(function (r) { return r[1]; }));
    var wasT = document.getElementById('kc-trend');
    put('kc-trend', grid(), 'beforeend', 'Is the unbilled money going up or down?', '<span class="ktake">' + (Math.abs(d0) < 1 ? 'Flat' : d0 > 0 ? 'Up ' + km(d0) : 'Down ' + km(-d0)) + ' since ' + human(D.weeks[0]) + ', peak ' + km(pk) + '.</span> The line is the high estimate; the band runs from low to high. Click a week to open it.', s,
      tbl(['Week', 'Low', 'High'], rows.map(function (r, i) { return [D.weeks[i], money(r[0]), money(r[1])]; })));
    var tEl = document.getElementById('kc-trend'); if (tEl) tEl.classList.add('wide');
  }

  /* 4. Findings: what is worth fixing first, as ranked bars. Uses the money ledger, so a repayment is never shown as money to gain. */
  function worth() {
    var x = snap(), l = x.l, anchor = 'h-findings'; if (!l || !x.f.length) return put('kc-scatter', anchor, 'afterend');
    var done = {resolved: 1, not_an_issue: 1}, by = {}, led = {}; x.f.forEach(function (r) { by[r[0]] = r; }); (l.rows || []).forEach(function (r) { led[r.key] = r; });
    var IN = ['Money to bring in', 'var(--acc)'], OWE = ['You may need to repay', 'var(--warn)'], BAS = ['Ask your BAS agent', 'var(--kother)'];
    var n1 = function (n, a) { return NUM.format(n) + ' ' + a + (n === 1 ? '' : 's'); }, rows = [], dl = l.deadline || {};
    var add = function (ets, name, unit, n, v, kind, more) {
      var et = ets.filter(function (e) { return by[e] && !(typeof stOf === 'function' && done[stOf(e).s]); })[0];
      if (et && n && Math.round(v) > 0) rows.push({et: et, name: name, n: n, v: v, kind: kind, urgent: by[et][8] === 'critical', text: n1(n, unit) + (n > 1 ? ', about ' + money(v / n) + ' each' : '') + (more || '')});
    };
    var u = led.unbilled || {}, lo = led.underbilled || {}, re = led.repayment || {}, g = by.gst_claimed_supplier_not_registered;
    add(['unbilled_shift'], 'Work you never billed', 'shift', u.records, u.high, IN, dl.count ? '. ' + (dl.count === 1 ? '1 runs' : NUM.format(dl.count) + ' run') + ' out within 14 days' : '');
    add(['rate_mismatch'], 'Billed too low', 'line', lo.records, lo.high, IN);
    add(['double_billed', 'rate_mismatch'], 'Billed twice, or at too high a rate', 'line', re.records, re.gross, OWE);
    if (g) add([g[0]], 'GST claimed on a supplier who may not be registered', 'bill line', g[1], g[5], BAS);
    rows.sort(function (a, b) { return b.v - a.v; });
    var none = x.f.filter(function (r) { return !r[5]; }).length, lost = led.lost && led.lost.gross, top = rows[0], mx = top ? top.v : 1;
    var note = (lost ? 'Another ' + money(lost) + ' is probably too late to claim, so it is not ranked here. ' : '') + (none ? (none === 1 ? '1 other problem has' : NUM.format(none) + ' other problems have') + ' no money attached. ' + (none === 1 ? 'It is' : 'They are') + ' in the list above.' : '');
    var h = top ? '<p class="ktake">Start with ' + e2(/^[A-Z][a-z]/.test(top.name) ? top.name.charAt(0).toLowerCase() + top.name.slice(1) : top.name) + '. It is the biggest amount' + (top.urgent && dl.count ? ', and some of it runs out soon' : '') + '.</p>' : '<p class="ktake">No money is waiting on this week\u2019s problems.</p>';
    h += '<ol class="kw">' + rows.map(function (r) {
      return '<li><div class="kwh"><b>' + e2(r.name) + '</b>' + (r.urgent ? '<span class="dp critical">\u25B2 Urgent</span>' : '') + '<strong><small>up to </small>' + money(r.v) + '</strong></div>' +
        '<div class="kwb" aria-hidden="true"><i style="width:' + Math.max(r.v / mx * 100, .6).toFixed(1) + '%;background:' + r.kind[1] + '"></i></div>' +
        '<div class="kwf"><span><em><i aria-hidden="true" style="background:' + r.kind[1] + '"></i>' + r.kind[0] + '</em>' + e2(r.text) + '</span><button type="button" class="dbtn" data-fix="' + e2(r.et) + '" aria-label="Show me how: ' + e2(r.name) + '">Show me how</button></div></li>';
    }).join('') + '</ol>' + (note ? '<p class="kwn">' + note + '</p>' : '');
    var el = document.getElementById('kc-scatter'); if (el && !el.hidden && el.dataset.sig === h) return;      // nothing changed: leave an open table alone
    put('kc-scatter', anchor, 'afterend', 'What is worth fixing first', 'The biggest amounts come first. The colours are different kinds of money, so Keel never adds them together.', h,
      top ? tbl(['Problem', 'Kind of money', 'Records', 'Up to', 'Each, about'], rows.map(function (r) { return [r.name, r.kind[0], NUM.format(r.n), money(r.v), money(r.v / r.n)]; })) : '');
    el = document.getElementById('kc-scatter'); if (el) el.dataset.sig = h;
  }
  document.addEventListener('keel-painted', function () { try { worth(); } catch (err) { if (window.console) console.warn('chart worth', err); } });

  /* 5. Fix plan: records per step */
  function fixBars() {
    var p = snap().p; if (!p.length) return put('kc-fix', 'h-fix', 'afterend');
    var mx = Math.max.apply(null, p.map(function (r) { return r[2]; }).concat([1])), W = 760, rowH = 38, P = {l: 270, r: 110, t: 6, b: 6}, H = P.t + rowH * p.length + P.b;
    var s = svgOpen(W, H, 'Records to fix for each step of the fix plan');
    p.forEach(function (r, i) {
      var y = P.t + i * rowH + rowH / 2, w = Math.max(r[2] / mx * (W - P.l - P.r), 3), urgent = /now/i.test(r[0]);
      s += '<text class="ink" x="' + (P.l - 10) + '" y="' + (y + 4) + '" text-anchor="end">' + e2(short(r[1], 40)) + '</text><g data-tip="' + e2(r[0] + ': ' + r[1] + ' (' + NUM.format(r[2]) + ' records)') + '">' +
        '<rect x="' + P.l + '" y="' + (y - 7) + '" width="' + w + '" height="14" rx="4" fill="' + (urgent ? 'var(--bad)' : 'var(--acc)') + '"/></g>' +
        '<text class="ink b" x="' + (P.l + w + 8) + '" y="' + (y + 4) + '">' + NUM.format(r[2]) + '</text><text x="' + (W - 2) + '" y="' + (y + 4) + '" text-anchor="end">' + e2(r[0]) + '</text>';
    });
    s += '</svg>';
    put('kc-fix', 'h-fix', 'afterend', 'Fix plan at a glance', 'Records to fix at each step. Red bars are the steps marked "Act now".', s,
      tbl(['Step', 'Urgency', 'Records'], p.map(function (r) { return [r[1], r[0], NUM.format(r[2])]; })));
  }

  /* 6. Portfolio: businesses by week, as a heat map of revenue at risk */
  function heat() {
    var bs = D.businesses, n = D.weeks.length; if (bs.length < 2) return put('kc-heat', document.querySelector('#portfolio .toolbar'), 'afterend');
    var order = bs.slice().sort(function (a, b) { return snap(b, S.w).k.risk[1] - snap(a, S.w).k.risk[1]; });
    var mx = 1; bs.forEach(function (b) { D.snaps[b].forEach(function (x) { mx = Math.max(mx, x.k.risk[1]); }); });
    var W = 760, rowH = 28, P = {l: 56, r: 12, t: 22, b: 22}, H = P.t + rowH * order.length + P.b, cw = (W - P.l - P.r) / n;
    var s = svgOpen(W, H, 'Heat map of revenue at risk: ' + order.length + ' businesses by ' + n + ' weeks. Darker means more at risk.');
    order.forEach(function (b, r) {
      var y = P.t + r * rowH;
      s += '<text class="' + (b === S.b ? 'ink b' : '') + '" x="' + (P.l - 8) + '" y="' + (y + rowH / 2 + 4) + '" text-anchor="end">' + e2(b) + '</text>';
      D.snaps[b].forEach(function (x, i) {
        var v = x.k.risk[1];
        s += '<rect class="hit" x="' + (P.l + i * cw + 1) + '" y="' + (y + 1) + '" width="' + Math.max(cw - 2, 1) + '" height="' + (rowH - 2) + '" rx="3" fill="var(--soft)" tabindex="0" role="button" aria-label="Open ' + e2(b) + ' week ' + D.weeks[i] + '" data-b="' + e2(b) + '" data-w="' + i + '" data-tip="' + e2(b + ', ' + human(D.weeks[i]) + ': ' + range(x.k.risk)) + '"/>' +
          (v > 0 ? '<rect x="' + (P.l + i * cw + 1) + '" y="' + (y + 1) + '" width="' + Math.max(cw - 2, 1) + '" height="' + (rowH - 2) + '" rx="3" fill="var(--acc)" fill-opacity="' + (0.12 + 0.88 * v / mx).toFixed(2) + '" pointer-events="none"/>' : '');
      });
    });
    s += '<rect x="' + (P.l + S.w * cw) + '" y="' + (P.t - 2) + '" width="' + cw + '" height="' + (rowH * order.length + 4) + '" fill="none" stroke="var(--ink)" stroke-width="1.5" rx="3" pointer-events="none"/>';
    [0, Math.floor((n - 1) / 2), n - 1].forEach(function (i) { s += '<text x="' + (P.l + i * cw + cw / 2) + '" y="' + (H - 6) + '" text-anchor="' + (i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle') + '">' + human(D.weeks[i]) + '</text>'; });
    s += '<text x="' + P.l + '" y="12">Less at risk</text><rect x="' + (P.l + 74) + '" y="4" width="90" height="9" rx="4" fill="var(--acc)" fill-opacity=".5"/><text x="' + (P.l + 172) + '" y="12">More at risk (highest: ' + km(mx) + ')</text></svg>';
    put('kc-heat', document.querySelector('#portfolio .toolbar'), 'afterend', 'All businesses, week by week', 'Each cell is one business in one week. Darker means more revenue at risk. The outlined column is the selected week. Click a cell to open it.', s,
      tbl(['Business'].concat(D.weeks.filter(function (w, i) { return i % Math.ceil(n / 6) === 0; })), order.map(function (b) { return [b].concat(D.snaps[b].filter(function (x, i) { return i % Math.ceil(n / 6) === 0; }).map(function (x) { return km(x.k.risk[1]); })); })));
  }

  /* 7. Compare: one small line per business on a shared scale */
  function multiples() {
    var bs = D.businesses, n = D.weeks.length; if (bs.length < 2 || n < 2) return put('kc-multi', document.querySelector('#compare .toolbar'), 'afterend');
    var mx = 1; bs.forEach(function (b) { D.snaps[b].forEach(function (x) { mx = Math.max(mx, x.k.risk[1]); }); });
    var cells = bs.map(function (b) {
      var W = 180, H = 56, X = function (i) { return 2 + i * (W - 4) / (n - 1); }, Y = function (v) { return 4 + (H - 8) * (1 - v / mx); }, rs = D.snaps[b].map(function (x) { return x.k.risk[1]; });
      var pts = rs.map(function (v, i) { return X(i) + ',' + Y(v); }).join(' ');
      return '<button type="button" data-b="' + e2(b) + '" aria-pressed="' + (b === S.b) + '" data-tip="' + e2(b + ': ' + range(snap(b, S.w).k.risk) + ' at risk this week') + '"><b>' + e2(b) + '</b>' +
        '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + e2(b + ' revenue at risk over time') + '"><polyline points="' + pts + '" fill="none" stroke="var(--acc)" stroke-width="1.8" stroke-linejoin="round"/>' +
        '<line x1="' + X(S.w) + '" x2="' + X(S.w) + '" y1="2" y2="' + (H - 2) + '" stroke="var(--ink)" stroke-dasharray="2 3" opacity=".5"/><circle cx="' + X(S.w) + '" cy="' + Y(rs[S.w]) + '" r="3.5" fill="var(--acc)"/></svg>' +
        '<span>' + km(rs[S.w]) + ' now</span></button>';
    }).join('');
    put('kc-multi', document.querySelector('#compare .toolbar'), 'afterend', 'Every business on the same scale', 'Small charts share one vertical scale, so a taller line really is more revenue at risk. Click one to open it.', '<div class="kcmp">' + cells + '</div>',
      tbl(['Business', 'At risk this week (high)'], bs.map(function (b) { return [b, money(snap(b, S.w).k.risk[1])]; })));
  }

  /* 8. Compliance: claim clock and money, when the data has them */
  function clock() {
    var C = D.compliance, c = C && C.by && C.by[S.b]; if (!c || !c.clock) return put('kc-clock', 'cmpnote', 'afterend');
    var ks = [['expired', 'Expired', 'var(--bad)'], ['red', 'Under 15 days', 'var(--bad)'], ['amber', '15 to 30 days', 'var(--warn)'], ['green', 'More than 30 days', 'var(--ok)']];
    var tot = ks.reduce(function (a, k) { return a + (c.clock.counts[k[0]] || 0); }, 0) || 1, W = 760, x = 0;
    var s = svgOpen(W, 96, 'Claims by days left to lodge: ' + ks.map(function (k) { return k[1] + ' ' + (c.clock.counts[k[0]] || 0); }).join('; '));
    ks.forEach(function (k, i) {
      var v = c.clock.counts[k[0]] || 0, w = v / tot * W; if (!v) return;
      s += '<g data-tip="' + e2(k[1] + ': ' + v + ' claims, ' + money(c.clock.amts[k[0]] || 0)) + '"><rect x="' + (x + 1) + '" y="8" width="' + Math.max(w - 2, 2) + '" height="30" rx="5" fill="' + k[2] + '" fill-opacity="' + (k[0] === 'red' ? .6 : .9) + '"/></g>' +
        (w > 46 ? '<text x="' + (x + w / 2) + '" y="28" text-anchor="middle" style="fill:#fff;font-weight:700">' + v + '</text>' : '');
      x += w;
    });
    x = 0; ks.forEach(function (k) {
      var v = c.clock.counts[k[0]] || 0; if (!v) return; var w = v / tot * W;
      s += '<text class="ink" x="' + x + '" y="60">' + e2(k[1]) + '</text><text x="' + x + '" y="76">' + v + ' claims · ' + km(c.clock.amts[k[0]] || 0) + '</text>'; x += Math.max(w, 120);
    });
    s += '</svg>';
    put('kc-clock', 'cmpnote', 'afterend', 'Claim clock', 'Claims delivered but not lodged, by days left to lodge them.', s,
      tbl(['Band', 'Claims', 'Dollars'], ks.map(function (k) { return [k[1], c.clock.counts[k[0]] || 0, money(c.clock.amts[k[0]] || 0)]; })));
  }

  /* 9. Model quality: a report card, one tile per check, in counts of mistakes instead of percentages */
  var AREAS = [
    ['Billing and claims', ['unbilled_shift', 'double_billed', 'claim_at_risk_61_90_days', 'claim_over_90_days', 'rate_mismatch', 'support_item_number_malformed', 'missing_tracking_category', 'line_item_code_not_in_items', 'invoice_to_archived_contact']],
    ['Tax and suppliers', ['inconsistent_tax_code_for_item', 'gst_claimed_supplier_not_registered', 'abn_invalid_checksum', 'abn_cancelled']],
    ['Customer records', ['duplicate_contact', 'client_not_in_accounts', 'missing_email', 'phone_international_format', 'phone_missing_leading_zero', 'postcode_lost_leading_zero', 'state_nonstandard', 'suburb_postcode_mismatch', 'no_recent_export']]];
  var MATCHED = ['unbilled_shift', 'duplicate_contact'];     // the two checks that use the trained matching model; the rest follow a fixed rule
  var FEW = 20, openCheck = '';
  function reportCard() {
    var all = (D.accuracy || []).filter(function (r) { return r.labelled > 0 && r.true_pos != null && r.predicted != null; });
    var group = all.filter(function (r) { return r.error_type === 'duplicate_cluster_member'; })[0];      // the duplicates check scored a second way, so not a check of its own
    var a = all.filter(function (r) { return r !== group; }).map(function (r) { return {t: r.error_type, n: r.labelled, hit: r.true_pos, said: r.predicted, miss: r.labelled - r.true_pos, wrong: r.predicted - r.true_pos}; });
    if (!a.length) return put('kc-acc', 'takeaways', 'afterend');
    var sum = function (L, k) { return L.reduce(function (x, r) { return x + r[k]; }, 0); }, num = function (v) { return Number(v).toLocaleString('en-AU'); }, s1 = function (n, w) { return num(n) + ' ' + w + (n === 1 ? '' : 's'); };
    var per100 = function (L) { var h = sum(L, 'hit'), q = sum(L, 'said'); return h === q ? 100 : Math.min(99, Math.round(h / q * 100)); };      // never 100 when there was a mistake
    var hard = a.filter(function (r) { return MATCHED.indexOf(r.t) >= 0; }), known = [].concat.apply([], AREAS.map(function (g) { return g[1]; }));
    var h = '<p class="krh">On our test data, about ' + per100(a) + ' of every 100 alerts are right.</p>' +
      '<p class="krs">Keel missed ' + num(sum(a, 'miss')) + ' of ' + num(sum(a, 'n')) + ' problems and raised ' + s1(sum(a, 'wrong'), 'false alarm') + '.' +
      (hard.length ? ' Most checks follow a fixed rule, so a perfect score is expected. The harder ones match names and shifts, and there about ' + per100(hard) + ' of every 100 alerts are right.' : '') + '</p>';
    AREAS.forEach(function (g, gi) {
      var L = a.filter(function (r) { return g[1].indexOf(r.t) >= 0 || (gi === AREAS.length - 1 && known.indexOf(r.t) < 0); }); if (!L.length) return;
      L.sort(function (x, y) { return (y.miss + y.wrong) - (x.miss + x.wrong) || y.n - x.n; });
      var bad = sum(L, 'miss') + sum(L, 'wrong');
      h += '<div class="krg"><h4>' + e2(g[0]) + '</h4><span>' + (bad ? s1(bad, 'mistake') : 'No mistakes') + '</span></div><div class="krt">' + L.map(function (r) {
        var e = r.miss + r.wrong, k = e ? 'mi' : r.n < FEW ? 'fe' : 'ok', on = openCheck === r.t;
        var d = 'Found ' + num(r.hit) + ' of ' + num(r.n) + '. ' + (r.miss ? 'Missed ' + num(r.miss) + '. ' : '') + (r.wrong ? 'Raised ' + s1(r.wrong, 'false alarm') + '. ' : 'No false alarms. ') +
          (r.t === 'duplicate_contact' && group && e && group.true_pos === group.labelled && group.predicted === group.labelled ? 'Every customer with a double was spotted. The mistakes are about which copy is the extra one. ' : '') +
          (r.n < FEW ? 'Tested on only ' + num(r.n) + ', which is too few to be sure. ' : '') + 'Precision ' + (r.hit / (r.said || 1) * 100).toFixed(1) + '%, recall ' + (r.hit / r.n * 100).toFixed(1) + '%.';
        return '<button type="button" class="' + k + '" data-check="' + e2(r.t) + '" aria-expanded="' + on + '"><b>' + e2(human2(r.t)) + '</b><span><i aria-hidden="true">' + (e ? '!' : k === 'fe' ? '?' : '✓') + '</i>' +
          (e ? s1(e, 'mistake') : k === 'fe' ? 'Only ' + num(r.n) + ' tests' : 'No mistakes') + '</span></button><p class="krd"' + (on ? '' : ' hidden') + '>' + d + '</p>';
      }).join('') + '</div>';
    });
    put('kc-acc', 'takeaways', 'afterend', 'How accurate is each check?', 'Tested on made-up businesses the model never saw. Expect lower accuracy on real records. Click a check for its numbers.', h,
      tbl(['Check', 'Problems', 'Found', 'Missed', 'False alarms', 'Precision', 'Recall'], all.map(function (r) { return [human2(r.error_type), r.labelled, r.true_pos, r.labelled - r.true_pos, r.predicted - r.true_pos, (r.precision * 100).toFixed(1) + '%', (r.recall * 100).toFixed(1) + '%']; })));
  }
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('#kc-acc [data-check]'); if (!b) return;
    openCheck = openCheck === b.getAttribute('data-check') ? '' : b.getAttribute('data-check');
    document.querySelectorAll('#kc-acc [data-check]').forEach(function (x) { var on = x.getAttribute('data-check') === openCheck; x.setAttribute('aria-expanded', on); x.nextElementSibling.hidden = !on; });
  });

  /* clicks on chart marks open that business or week */
  document.addEventListener('click', function (ev) {
    var t = ev.target.closest && ev.target.closest('.kchart [data-w], .kchart .kcmp button'); if (!t) return;
    var b = t.getAttribute('data-b'), w = t.getAttribute('data-w');
    if (b && D.businesses.indexOf(b) >= 0) { S.b = b; S.m = null; if (S.open && S.open.clear) S.open.clear(); }
    if (w != null && w !== '') S.w = +w;
    render(); var o = document.getElementById('overview'); if (o) o.scrollIntoView();
  });
  document.addEventListener('keydown', function (ev) { if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.matches && ev.target.matches('.kchart [data-w]')) { ev.preventDefault(); ev.target.dispatchEvent(new MouseEvent('click', {bubbles: true})); } });

  function all() {
    [riskTrend, worth, fixBars, heat, multiples, clock, reportCard].forEach(function (fn) { try { fn(); } catch (err) { if (window.console) console.warn('chart', fn.name, err); } });
  }
  /* install after the page's own overlays (they wrap render on DOMContentLoaded), so these graphs are drawn last */
  function install() {
    var base = window.render;
    window.render = function () { var r = base.apply(this, arguments); all(); return r; };
    all();
  }
  if (document.readyState === 'complete') install(); else window.addEventListener('load', install);
})();

/* Keel director pages: the executive overview and the Money, Funding, Property margin and Cash flow sections.
   Every number comes from the page's own data (built and tested in Python). Nothing is worked out from the demo's planted answers. */
(function () {
  'use strict';
  if (typeof D === 'undefined' || typeof S === 'undefined' || typeof snap !== 'function') return;
  if (typeof PREVIEW !== 'undefined' && PREVIEW) return;
  var q = function (s, r) { return (r || document).querySelector(s); };
  var LV = {critical: 'Critical', high: 'High', medium: 'Medium', low: 'Low'};
  var ICON = {critical: '▲', high: '◆', medium: '●', low: '○'};
  var ST = {critical: ['bad', '▲ Critical'], review: ['warn', '◆ Review'], ok: ['good', '✓ No issues found'], nodata: ['none', '○ Not assessed'],
    short: ['bad', '▲ Short'], tight: ['warn', '◆ Tight'], unknown: ['none', '○ Budget not known']};
  var day = function (d) { return d ? human(d) : ''; };
  var SIGNED = typeof SESSION !== 'undefined' && SESSION;

  var css = document.createElement('style');
  css.textContent =
    'main#main{grid-template-columns:minmax(0,1fr)!important}main#main>*{grid-column:1!important}#hero,#insights,#leak,.moremeas,.rail,#ticker,.fbar{display:none!important}' +
    '.dtiles{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;margin:0 0 14px}' +
    '.dt{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:18px 20px;min-width:0}' +
    '.dt .l{font-size:14px;font-weight:600;color:var(--muted)}.dt .v{font-size:28px;line-height:1.2;font-weight:700;margin:6px 0 4px;overflow-wrap:anywhere;font-variant-numeric:tabular-nums}' +
    '.dt .s{font-size:14px;color:var(--muted);line-height:1.4}.dt.sm{padding:14px 20px}.dt.sm .v{font-size:20px;margin:2px 0}' +
    '.dcard{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:22px 24px;margin:0 0 16px}' +
    '.dcard h3{margin:0 0 4px;font-size:18px}.dcard .sub{margin:0 0 14px;color:var(--muted);font-size:15px;max-width:75ch;line-height:1.5}' +
    '.dwrap{overflow-x:auto}table.dtab{width:100%;border-collapse:collapse;font-size:15px}' +
    'table.dtab th,table.dtab td{padding:12px 10px;border-top:1px solid var(--line);text-align:left;vertical-align:top}' +
    'table.dtab thead th{border-top:0;font-size:13px;color:var(--muted);font-weight:600;white-space:nowrap}' +
    'table.dtab .n{text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}table.dtab td b,table.dtab th b{font-weight:600}' +
    'table.dtab tbody th b{font-size:15px;color:var(--ink)}table.dtab .w{display:block;font-weight:400;color:var(--muted);font-size:14px;line-height:1.45;max-width:62ch}table.dtab tfoot td,table.dtab tfoot th{border-top:2px solid var(--ink);font-weight:700}' +
    '.dp{display:inline-block;padding:3px 10px;border-radius:999px;font-size:13px;font-weight:600;white-space:nowrap}' +
    '.dp.critical,.dp.bad{background:#fbe3e3;color:#8a1c1c}.dp.high,.dp.warn{background:#fdf0d5;color:#744700}.dp.medium,.dp.none,.dp.low{background:var(--soft);color:var(--ink)}.dp.good{background:#dcf1e6;color:#0d5636}' +
    '.dbtn{min-height:40px;padding:0 14px;border-radius:10px;border:1px solid var(--acc);background:var(--card);color:var(--acc);font:inherit;font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap}' +
    '.dbtn:hover{background:var(--soft)}.dbtn:focus-visible{outline:3px solid var(--ink);outline-offset:2px}' +
    '.dinc{margin:0 0 16px;padding:16px 20px;border:1px solid #e0a0a0;background:#fdf1f1;color:#5a1414;border-radius:14px;font-size:15px;line-height:1.55}.dinc b{color:#5a1414}' +
    '.dinc button{background:none;border:0;padding:0;color:#8a1c1c;font:inherit;text-decoration:underline;cursor:pointer;min-height:32px}' +
    '.dbar{display:grid;grid-template-columns:minmax(130px,200px) minmax(0,1fr) 150px;gap:8px 14px;align-items:center;font-size:15px}.dbar i{display:block;height:18px;border-radius:0 4px 4px 0;background:var(--acc)}.dbar .r{text-align:right;font-variant-numeric:tabular-nums}' +
    '.d2 .dbar{grid-template-columns:130px minmax(40px,1fr) 80px}details.ctlwrap{margin:14px 0 0!important}main#main h2:focus{outline:none}' +
    '.dnote{margin:14px 0 0;font-size:14px;line-height:1.55;color:var(--muted);max-width:80ch}.d2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}' +
    '.dcta{display:flex;flex-wrap:wrap;gap:12px 20px;align-items:center;justify-content:space-between}.dcta a{display:inline-flex;align-items:center;min-height:44px;padding:0 18px;border-radius:10px;background:var(--acc);color:#fff;font-weight:600;text-decoration:none}' +
    'svg.dcash{width:100%;height:auto;display:block}' +
    '@media(max-width:1000px){.dtiles{grid-template-columns:repeat(2,minmax(0,1fr))}.d2{grid-template-columns:1fr}}' +
    '@media(max-width:700px){.dt{padding:14px}.dt .v{font-size:21px}.dt.sm{padding:12px 14px}.dt.sm .v{font-size:18px}.dcard{padding:16px}.dbar{grid-template-columns:1fr auto;gap:4px 10px;margin-bottom:6px}.dbar .t{grid-column:1/-1;order:3;margin-bottom:8px}' +
    'table.dtab.stack thead{position:absolute;left:-9999px}table.dtab.stack tr{display:block;border-top:1px solid var(--line);padding:12px 0}table.dtab.stack td,table.dtab.stack tbody th{display:block;border:0;padding:3px 0;text-align:left!important;white-space:normal!important}table.dtab.stack td[data-l]:not(:empty)::before{content:attr(data-l) ": ";color:var(--muted);font-weight:400}table.dtab.stack td:empty{display:none}}' +
    '@media print{.dbtn,.dcta{display:none!important}.dcard,.dt{break-inside:avoid}}';
  document.head.appendChild(css);

  /* ---------- the new sections, created before the section bar is built ---------- */
  var main = q('#main');
  function section(id, title, after) {
    var s = document.createElement('section'); s.id = id; s.setAttribute('aria-labelledby', 'h-' + id);
    s.innerHTML = '<h2 id="h-' + id + '">' + title + '</h2><div class="body"></div>'; after.after(s); return s;
  }
  var ov = q('#overview'), exec = document.createElement('div'); exec.id = 'exec'; q('h2', ov).after(exec);
  var money_ = section('money', 'Money', ov), comp = q('#compliance'), fx = q('#fix'), fi = q('#findings');
  if (fi && fx) fi.after(fx);
  var fund = section('funding', 'Funding', fx || money_), marg = section('margin', 'Property margin', fund), cash = section('cash', 'Cash flow', marg);
  if (comp) cash.after(comp);
  if (comp && q('#pulse')) comp.after(q('#pulse'));

  var fin = function () { return D.finance && D.finance.by && D.finance.by[S.b]; };
  var last = function () { return S.w === D.weeks.length - 1; };
  var row = function (l, k) { return (l && l.rows || []).filter(function (r) { return r.key === k; })[0] || {gross: 0, records: 0, low: 0, high: 0}; };
  var pill = function (cls, t) { return '<span class="dp ' + cls + '">' + t + '</span>'; };
  var plural = function (n, a, b) { return NUM.format(n) + ' ' + (n === 1 ? a : b || a + 's'); };
  var isoAdd = function (n) { return D.weeks[Math.min(D.weeks.length - 1, Math.max(0, n))]; };
  var stIncident = function (o) { return stOf('incident:' + o.metric + ':' + D.weeks[o.opened]); };

  function decisions() {
    var s = snap();
    return (s.d || []).filter(function (x) { return !(x.et && {resolved: 1, not_an_issue: 1}[stOf(x.et).s]); });
  }
  function tile(l, v, s, sm) { return '<div class="dt' + (sm ? ' sm' : '') + '"><div class="l">' + l + '</div><div class="v">' + v + '</div><div class="s">' + s + '</div></div>'; }

  function incidentBox() {
    return (snap().i || []).map(function (o) {
      var st = stIncident(o), name = esc((D.labels && D.labels[o.metric]) || o.metric), key = 'incident:' + o.metric + ':' + D.weeks[o.opened];
      if (st.s === 'resolved' || st.s === 'not_an_issue') return '<p class="dnote" style="margin:0 0 14px"><b>' + name + '</b>: you closed this incident on ' + esc(st.at) + '. <button type="button" class="dbtn" data-inc="' + esc(key) + '" data-to="open">Reopen</button></p>';
      return '<div class="dinc" role="status"><b>Still open: ' + name + '.</b> Now ' + pct(o.now) + ', against ' + pct(o.base) + ' before it began. Opened ' + day(D.weeks[o.opened]) + ', ' + plural(o.scans, 'scan') + ' ago' +
        (o.alerting ? '' : '. No new alert this week, because the bad level has become usual. The problem has not gone away') + '. It closes when the level returns to normal for two scans, or when you ' +
        '<button type="button" data-inc="' + esc(key) + '" data-to="resolved">mark it resolved</button>.</div>';
    }).join('');
  }

  function overview() {
    var s = snap(), l = s.l, h = '';
    var head = q('#headline'), sub = q('#sub');
    if (!l) { exec.innerHTML = '<div class="dcard"><h3>Run a new scan to see this page</h3><p class="sub">This scan was made before Keel sorted money into types. Your findings are still under Findings.</p></div>'; return; }
    if (head) head.textContent = l.recoverable[1] ? S.b + ' can still recover up to ' + money(l.recoverable[1]) : S.b + ' has no unbilled money to recover';
    if (sub) sub.textContent = 'Week of ' + day(D.weeks[S.w]) + '. ' + (D.simulated ? 'Demo business with synthetic records.' : 'From your own records.');
    var dl = l.deadline, list = decisions(), crit = list.filter(function (x) { return x.level === 'critical'; }).length, F = last() && fin();
    h += '<div class="dtiles">' +
      tile('Can be recovered', range(l.recoverable), 'Delivered but not billed, or billed too low') +
      tile('Claim in the next 14 days', money(dl.value), dl.count ? plural(dl.count, 'unbilled shift') + '. First deadline: ' + day(dl.first) : 'Nothing is close to the claiming limit') +
      tile('Overdue payments', money(row(l, 'delayed').gross), 'Invoiced, not paid. Slow money, not a loss') +
      tile('May be owed back', money(row(l, 'repayment').gross), 'Possible double billing or over-charging') + '</div>';
    var ch = s.h && s.h.steps, gap = ch ? ch[0].hours - ch[1].hours : null, short = F ? F.funding.filter(function (x) { return x.status === 'short'; }).length : null, v = s.v;
    h += '<div class="dtiles">' + tile('Critical items', String(crit), crit ? 'Listed first below' : 'None this week', 1) +
      tile('Participants short of funding', short == null ? 'Not known' : String(short), short == null ? (last() ? 'Needs plan budgets' : 'Shown for the latest week only') : 'Of ' + F.funding.length + ' checked', 1) +
      tile('Hours done, not invoiced', gap == null ? 'Not known' : NUM.format(Math.round(gap)), gap == null ? 'Needs a roster' : 'Last 13 weeks, including recent shifts', 1) +
      tile('Billed after Keel flagged it', v ? money(v.billed) : 'Not known', v ? money(v.paid) + ' of it is now paid' : 'Needs two scans', 1) + '</div>';
    h += incidentBox();
    h += '<div class="dcard"><h3>Decisions for you</h3><p class="sub">Safety and legal duties come first, then money about to expire, then the size of the money.' + (last() || !D.compliance || !D.compliance.by[S.b] ? '' : ' Worker, incident and funding items are shown for the latest week only.') + '</p>' +
      (list.length ? '<div class="dwrap"><table class="dtab stack"><thead><tr><th scope="col">Priority</th><th scope="col">What</th><th scope="col" class="n">Amount</th><th scope="col">Who</th><th scope="col">By</th><th scope="col"><span class="sr">Action</span></th></tr></thead><tbody>' +
        list.map(function (x) {
          return '<tr><td>' + pill(x.level, ICON[x.level] + ' ' + LV[x.level]) + '</td><td><b>' + esc(x.title) + '</b><span class="w">' + esc(x.why) + '</span></td><td class="n" data-l="Amount">' + (x.value ? money(x.value) + '<span class="w">' + esc(x.kind) + '</span>' : '') +
            '</td><td data-l="Who">' + esc(x.owner) + '</td><td data-l="By">' + (x.due ? (x.due <= D.weeks[S.w] ? 'Today' : day(x.due)) : '') + '</td><td>' +
            (x.et ? '<button type="button" class="dbtn" data-fix="' + esc(x.et) + '" aria-label="Fix this: ' + esc(x.title) + '">Fix this</button>' : '<button type="button" class="dbtn" data-goto="' + esc(x.go) + '" aria-label="Open: ' + esc(x.title) + '">Open</button>') + '</td></tr>';
        }).join('') + '</tbody></table></div>' : '<p class="sub" style="margin:0">Nothing needs a decision this week.</p>') +
      '<p class="dnote">"Who" is a suggested role, not a named person.</p></div>';
    if (!SIGNED) h += '<div class="dcard dcta"><div><h3>See this for your own organisation</h3><p class="sub" style="margin:0">Everything here is a synthetic demo and open to explore. An account is only needed to check your own records.</p></div><a href="/auth/register">Check my organisation</a></div>';
    exec.innerHTML = h;
  }

  var HOW = {
    unbilled: 'Recoverable = value of each shift x how sure Keel is that it is unbilled x 60% to 95%, an assumption you can change.',
    underbilled: 'Hours x the gap between the rostered rate and the invoiced rate, x the same 60% to 95%.',
    lost: 'Full value of unpaid items past the last day to claim. Nothing is counted as recoverable.',
    delayed: 'Balance of approved invoices past their due date, less anything already counted in another row.',
    repayment: 'Full value of invoice lines that look billed twice, plus any amount charged above the rostered rate.'
  };
  function moneyPage() {
    var s = snap(), l = s.l, el = q('.body', money_); if (!l) { el.innerHTML = '<p>Run a new scan to see this page.</p>'; return; }
    var h = '<div class="dcard"><h3>Every dollar, counted once</h3><p class="sub">Each row is a different kind of money. If one invoice line has two problems, its dollars are counted in one row only.</p><div class="dwrap"><table class="dtab stack"><thead><tr><th scope="col">Kind of money</th><th scope="col" class="n">Records</th><th scope="col" class="n">Full amount</th><th scope="col" class="n">Can be recovered</th></tr></thead><tbody>' +
      l.rows.map(function (r) {
        return '<tr><th scope="row"><b>' + esc(r.name) + '</b><span class="w">' + esc(r.note) + '. ' + HOW[r.key] + '</span></th><td class="n" data-l="Records">' + NUM.format(r.records) + '</td><td class="n" data-l="Full amount">' + money(r.gross) + '</td><td class="n" data-l="Can be recovered">' +
          (r.high ? range([r.low, r.high]) : r.key === 'delayed' ? 'Expected late' : r.gross ? 'None' : '–') + '</td></tr>';
      }).join('') + '</tbody><tfoot><tr><th scope="row">Can be recovered</th><td></td><td></td><td class="n" data-l="Total">' + range(l.recoverable) + '</td></tr></tfoot></table></div>' +
      '<p class="dnote"><b>Not added up on purpose:</b> overdue payments and money you may owe back are not savings, so there is no single "at risk" total. ' +
      (l.not_due.count ? plural(l.not_due.count, 'more invoice') + ' worth ' + money(l.not_due.value) + (l.not_due.count === 1 ? ' is' : ' are') + ' unpaid but not due yet, which is normal. ' : '') +
      '<b>Not measured:</b> losses prevented, and losses you have confirmed. Keel will not guess these.</p></div>';
    var ch = s.h && s.h.steps;
    if (ch) {
      var mx = ch[0].hours || 1, nt = ['Hours in the roster', 'Keel found an invoice line for them', 'The invoice is approved, not a draft', 'The invoice is marked paid'];
      h += '<div class="dcard"><h3>Follow the hours</h3><p class="sub">Shifts from the last 13 weeks, from the roster to the bank. The latest shifts may simply not be billed yet.</p><div class="dbar">' + ch.map(function (x, i) {
        return '<span><b>' + esc(x.name) + '</b><span class="w" style="display:block;color:var(--muted);font-size:13px">' + nt[i] + '</span></span><span class="t" aria-hidden="true"><i style="width:' + (x.hours / mx * 100).toFixed(1) + '%"></i></span><span class="r">' + NUM.format(Math.round(x.hours)) + ' hours<br><span style="color:var(--muted);font-size:13px">' + money(x.value) + '</span></span>';
      }).join('') + '</div><p class="dnote">Not connected yet: payroll, the claim outcome from the NDIA, and the bank deposit.</p></div>';
    }
    var a = l.overdue_by_age, am = Math.max(a.d30, a.d60, a.d90, a.older, 1), as = D.weeks[S.w];
    h += '<div class="d2"><div class="dcard"><h3>Overdue payments by age</h3><p class="sub">Days past the due date.</p><div class="dbar">' + [['d30', 'Up to 30 days'], ['d60', '31 to 60 days'], ['d90', '61 to 90 days'], ['older', 'More than 90 days']].map(function (x) {
      return '<span>' + x[1] + '</span><span class="t" aria-hidden="true"><i style="width:' + (a[x[0]] / am * 100).toFixed(1) + '%"></i></span><span class="r">' + money(a[x[0]]) + '</span>';
    }).join('') + '</div></div><div class="dcard"><h3>Which claiming rule applies</h3><p class="sub">The limit depends on the day the claim is lodged, not the day of the support.</p><table class="dtab"><tbody>' +
      [['Lodged up to 30 Nov 2026', '2 years from the support. From 15 Oct 2026, claims older than 90 days get extra checks', as < '2026-12-01'], ['Lodged from 1 Dec 2026', '90 days from the support, unless exceptional circumstances apply', as >= '2026-12-01']].map(function (r) {
        return '<tr><td><b>' + r[0] + '</b><span class="w">' + r[1] + '</span></td><td>' + (r[2] ? pill('good', 'This week') : '') + '</td></tr>';
      }).join('') + '</tbody></table><p class="dnote">So a support older than 90 days could still be claimed on 30 November 2026, but not the next day. Source: <a href="https://www.ndis.gov.au/news/11764-new-90-day-claiming-timeframe-starts-1-december-2026" target="_blank" rel="noopener">NDIA</a>. Accounts do not record when a claim was lodged, so Keel uses the invoice date. Information, not legal advice.</p></div></div>';
    el.innerHTML = h;
  }

  function none(el, what, need) { el.innerHTML = '<div class="dcard"><h3>' + what + '</h3><p class="sub" style="margin:0">' + need + '</p></div>'; }
  var demoTag = function (F) { return '<p class="dnote" style="margin:0 0 14px"><b>Demo.</b> ' + esc(F.note.replace(/^Demo figures\. /, '')) + (last() ? '' : ' Shown for the latest week, ' + day(F.as_of) + '.') + '</p>'; };
  function fundingPage() {
    var F = fin(), el = q('.body', fund);
    if (!F) return none(el, 'Not available for your data yet', 'This page needs each participant\'s funding period and the amount you may draw on. Keel does not read those records today. The demo data shows how it will look.');
    if (!F.funding.length) return none(el, 'No recent roster', 'There are no recent shifts for this business to project from.');
    var sh = F.funding.filter(function (x) { return x.status === 'short'; });
    el.innerHTML = demoTag(F) + '<div class="dcard"><h3>' + (sh.length ? plural(sh.length, 'participant') + (sh.length === 1 ? ' is' : ' are') + ' booked for more than the funding covers' : 'Booked supports fit the funding we know about') + '</h3><p class="sub">Projected from the average of the last 8 weeks to the end of the current funding period. Talk to the participant before changing supports.</p><div class="dwrap"><table class="dtab stack"><thead><tr><th scope="col">Participant</th><th scope="col">Status</th><th scope="col" class="n">Budget</th><th scope="col" class="n">Used</th><th scope="col" class="n">Still booked</th><th scope="col" class="n">Balance at end</th><th scope="col">Period ends</th></tr></thead><tbody>' +
      F.funding.map(function (x) {
        var st = x.status === 'ok' ? ['good', '✓ Covered'] : ST[x.status];
        return '<tr><th scope="row"><b>' + esc(x.p) + '</b><span class="w">' + (x.source === 'portal' ? 'Balance checked in the portal' : x.source === 'told' ? 'Balance as told to you, not checked' : 'No balance supplied') + (x.shared ? '. Other providers also draw on it' : '') + '</span></th><td>' + pill(st[0], st[1]) +
          (x.runs_out ? '<span class="w">Runs out ' + day(x.runs_out) + ', ' + plural(x.days_early, 'day') + ' early</span>' : '') + '</td><td class="n" data-l="Budget">' + (x.budget == null ? 'Not known' : money(x.budget)) + '</td><td class="n" data-l="Used">' + money(x.used) + '</td><td class="n" data-l="Still booked">' + money(x.ahead) + '</td><td class="n" data-l="Balance at end">' + (x.projected == null ? 'Not known' : (x.projected < 0 ? '−' : '') + money(Math.abs(x.projected))) + '</td><td data-l="Period ends">' + day(x.end) + '</td></tr>';
      }).join('') + '</tbody></table></div><p class="dnote">Funding belongs to the participant\'s plan. Where other providers draw on the same budget, the real balance can be lower than shown.</p></div>';
  }
  function marginPage() {
    var F = fin(), el = q('.body', marg);
    if (!F) return none(el, 'Not available for your data yet', 'This page needs revenue, wages, overtime, agency and running costs for each property. Keel does not read payroll today. The demo data shows how it will look.');
    var P = F.properties, loss = P.filter(function (x) { return x.contribution < 0; });
    el.innerHTML = demoTag(F) + '<div class="dcard"><h3>' + (loss.length ? plural(loss.length, 'property', 'properties') + ' lost money this month' : 'Lowest margin: ' + esc(P[0].name) + ', ' + pct(P[0].margin)) + '</h3><p class="sub">What is left after direct costs, before head office costs. A low margin is a reason to look closer, not a reason to cut supports.</p><div class="dwrap"><table class="dtab stack"><thead><tr><th scope="col">Property</th><th scope="col" class="n">Revenue</th><th scope="col" class="n">Direct costs</th><th scope="col" class="n">Left over</th><th scope="col" class="n">Margin</th><th scope="col">Look at first</th></tr></thead><tbody>' +
      P.map(function (x) {
        return '<tr><th scope="row"><b>' + esc(x.name) + '</b></th><td class="n" data-l="Revenue">' + money(x.revenue) + '</td><td class="n" data-l="Direct costs">' + money(x.costs) + '</td><td class="n" data-l="Left over">' + (x.contribution < 0 ? '−' : '') + money(Math.abs(x.contribution)) + '</td><td class="n" data-l="Margin">' + pct(x.margin) + '</td><td data-l="Look at first">' +
          (x.driver ? esc(x.driver.name) + '<span class="w">About ' + money(x.driver.extra) + ' more than the middle property, for its revenue</span>' : 'Nothing stands out') + '</td></tr>';
      }).join('') + '</tbody></table></div></div>';
  }
  function cashPage() {
    var F = fin(), el = q('.body', cash);
    if (!F) return none(el, 'Not available for your data yet', 'This page needs your bank balance, wages and regular costs. Keel does not read those today. The demo data shows how it will look.');
    var c = F.cash; if (!c) return none(el, 'No recent billing', 'There is nothing to project for this business.');
    var W = 900, H = 260, P = {l: 70, r: 16, t: 16, b: 34}, v = [c.opening].concat(c.rows.map(function (r) { return r.balance; })), lo = Math.min(0, Math.min.apply(null, v)), hi = Math.max.apply(null, v.concat([1])), n = v.length;
    var X = function (i) { return P.l + i * (W - P.l - P.r) / (n - 1); }, Y = function (y) { return P.t + (1 - (y - lo) / (hi - lo)) * (H - P.t - P.b); };
    var low = c.low.week, g = [0, .5, 1].map(function (k) { var y = lo + k * (hi - lo); return '<line x1="' + P.l + '" x2="' + (W - P.r) + '" y1="' + Y(y) + '" y2="' + Y(y) + '" stroke="var(--line)"/><text x="' + (P.l - 8) + '" y="' + (Y(y) + 5) + '" text-anchor="end" font-size="14" fill="var(--muted)">' + (y < 0 ? '−' : '') + money(Math.abs(y)) + '</text>'; }).join('');
    var svg = '<svg class="dcash" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Projected cash balance for 13 weeks. Lowest in week ' + low + ': ' + money(c.low.balance) + '. A table follows.">' + g + '<line x1="' + P.l + '" x2="' + (W - P.r) + '" y1="' + Y(0) + '" y2="' + Y(0) + '" stroke="var(--ink)"/>' +
      '<polyline fill="none" stroke="var(--acc)" stroke-width="2.5" points="' + v.map(function (y, i) { return X(i).toFixed(1) + ',' + Y(y).toFixed(1); }).join(' ') + '"/><circle cx="' + X(low) + '" cy="' + Y(v[low]) + '" r="6" fill="' + (v[low] < 0 ? 'var(--bad)' : 'var(--acc)') + '" stroke="var(--card)" stroke-width="2"/>' +
      '<text x="' + X(low) + '" y="' + (Y(v[low]) - 14) + '" text-anchor="' + (low > 10 ? 'end' : 'middle') + '" font-size="15" font-weight="700" fill="var(--ink)">Lowest: ' + (v[low] < 0 ? '−' : '') + money(Math.abs(v[low])) + '</text>' +
      [0, 4, 8, 13].map(function (i) { return '<text x="' + X(i) + '" y="' + (H - 10) + '" text-anchor="' + (i === 13 ? 'end' : 'middle') + '" font-size="14" fill="var(--muted)">' + (i ? 'Week ' + i : 'Now') + '</text>'; }).join('') + '</svg>';
    var title = c.first_negative ? 'Cash is projected to run short in week ' + c.first_negative.week + ', around ' + day(c.first_negative.end) : 'Cash stays positive. The tightest week is week ' + low;
    el.innerHTML = demoTag(F) + '<div class="dcard"><h3>' + title + '</h3><p class="sub">Projected bank balance at the end of each week. Simple rules, no prediction model.</p>' + svg +
      '<details style="margin-top:12px"><summary>Show the weeks as a table</summary><div class="dwrap"><table class="dtab"><thead><tr><th scope="col">Week ending</th><th scope="col" class="n">In</th><th scope="col" class="n">Out</th><th scope="col" class="n">Balance</th></tr></thead><tbody>' + c.rows.map(function (r) { return '<tr><td>' + day(r.end) + '</td><td class="n">' + money(r.cash_in) + '</td><td class="n">' + money(r.cash_out) + '</td><td class="n">' + (r.balance < 0 ? '−' : '') + money(Math.abs(r.balance)) + '</td></tr>'; }).join('') + '</tbody></table></div></details>' +
      '<p class="dnote"><b>Assumes:</b> ' + c.assumptions.map(esc).join('. ') + '.</p></div>';
  }

  function paint() { [overview, moneyPage, fundingPage, marginPage, cashPage].forEach(function (f) { try { f(); } catch (e) { if (window.console) console.error('director', f.name, e); } }); }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('button[data-inc]');
    if (b) { setStatus(b.getAttribute('data-inc'), {s: b.getAttribute('data-to')}); if (b.getAttribute('data-to') === 'open') delete WS.status[stKey(b.getAttribute('data-inc'))]; paint(); if (typeof say === 'function') say('Incident updated.'); }
  });
  window.KeelDirector = {paint: paint};
  var base = window.render;
  window.render = function () { var r = base.apply(this, arguments); paint(); return r; };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', paint); else paint();
  window.addEventListener('load', paint);
})();

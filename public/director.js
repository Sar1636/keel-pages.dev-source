/* Keel director pages: the executive overview and the Money, Funding, Property margin and Cash flow sections.
   Every number comes from the page's own data (built and tested in Python). Nothing is worked out from the demo's planted answers. */
(function () {
  'use strict';
  if (typeof D === 'undefined' || typeof S === 'undefined' || typeof snap !== 'function') return;
  if (typeof PREVIEW !== 'undefined' && PREVIEW) return;
  var q = function (s, r) { return (r || document).querySelector(s); };
  var LV = {critical: 'Urgent', high: 'Soon', medium: 'Can wait', low: 'Small'};
  var WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
  var word = function (n) { return WORDS[n] || String(n); };
  function hello() {
    var h = new Date().getHours(), n = SIGNED && SESSION.name ? String(SESSION.name).trim().split(/\s+/)[0] : '';
    return (h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening') + (n ? ', ' + n : '');
  }
  var oneIn = function (v) { return v > 0 && v < .5 ? 'about 1 in ' + Math.round(1 / v) : pct(v); };
  var ICON = {critical: '▲', high: '◆', medium: '●', low: '○'};
  var ST = {critical: ['bad', '▲ Critical'], review: ['warn', '◆ Review'], ok: ['good', '✓ No issues found'], nodata: ['none', '○ Not assessed'],
    short: ['bad', '▲ Short'], tight: ['warn', '◆ Tight'], unknown: ['none', '○ Budget not known']};
  var day = function (d) { return d ? human(d) : ''; };
  var SIGNED = typeof SESSION !== 'undefined' && SESSION, TEAM = SIGNED && SESSION.team > 1;

  var css = document.createElement('style');
  css.textContent =
    'main#main{grid-template-columns:minmax(0,1fr)!important}main#main>*{grid-column:1!important}#hero,#insights,#leak,.moremeas,.rail,#ticker,.fbar{display:none!important}' +
    '.controls,.heroact{display:none!important}body:not([data-tab=overview]) :is(#pitch,#hello,#headline,#sub,#asof){display:none!important}main#main>section>h2,main#main .toolbar h2{font-size:26px!important;margin-bottom:10px!important}#h-overview{display:none}' +
    '#pick:empty{display:none!important}#pick{display:flex;flex-wrap:wrap;gap:10px 14px;align-items:flex-end;margin:10px 0 0}#pick label{display:grid;gap:4px;font-size:14px;font-weight:600;color:var(--muted)}#pick select,#pick button{min-height:44px;border:1px solid var(--line);border-radius:10px;background:var(--card);color:var(--ink);font:inherit;font-size:16px;padding:0 12px}#pick button{cursor:pointer;font-weight:600}#pick .wk{display:flex;gap:6px}#pick :focus-visible{outline:3px solid var(--acc);outline-offset:1px}' +
    'details.dmore{margin:0 0 16px}details.dmore>summary,details.dsec>summary{cursor:pointer;min-height:44px;display:flex;align-items:center;gap:10px;font-weight:600;font-size:16px;color:var(--acc);list-style:none}details.dmore>summary::-webkit-details-marker,details.dsec>summary::-webkit-details-marker{display:none}details.dmore>summary::before,details.dsec>summary::before{content:"+";width:24px;height:24px;border:1px solid currentColor;border-radius:50%;display:grid;place-items:center;line-height:1;flex:none}details.dmore[open]>summary::before,details.dsec[open]>summary::before{content:"\\2212"}' +
    'details.dsec{border-top:1px solid var(--line);padding:6px 0}details.dsec h3{margin:0!important;font-size:18px;color:var(--ink)}#smallbtn{margin:12px 0}#ftab:not(.showsm) tr.sm{display:none!important}#compliance:not(.tabhid){display:flex!important;flex-direction:column}#cmpnote{order:9;margin:20px 0 0!important}' +
    '.dlink{background:none;border:0;padding:0 2px;min-height:32px;color:var(--acc);font:inherit;font-weight:600;text-decoration:underline;cursor:pointer}tr.found>*{background:#fdf0d5!important;color:#3d2a00!important}tr.found:focus{outline:3px solid var(--warn);outline-offset:-3px}' +
    'ol.dsteps{list-style:none;margin:0;padding:0!important}ol.dsteps li{display:flex;gap:16px;align-items:center;justify-content:space-between;padding:16px 0;margin:0;border-top:1px solid var(--line)}ol.dsteps li:first-child{border-top:0}ol.dsteps b{display:block;font-size:17px;margin:8px 0 2px}ol.dsteps .w{color:var(--muted);font-size:15px;line-height:1.5}' +
    'main#main :is(.small,caption,.tag,.lbl,.ksub,.cp,.legend,small,th,th button.sort),#asof{font-size:14px!important}main#main :is(td,.toolbar input,.toolbar select,.stsel){font-size:15px}main#main td.small{font-size:15px!important}main#main button.sort{min-height:36px}main#main button.btn{min-height:44px}' +
    '#kc-clock{display:none!important}ol.dsteps .dbtn{flex:0 0 auto}#ftab th:first-child{width:104px!important}#ftab button.expand{min-width:92px!important;min-height:40px;padding:0 10px}#ftab button.expand::after{content:" Details"}#ftab button.expand[aria-expanded=true]::after{content:" Hide"}#ftab tr:not(.detail)>td:nth-child(2){cursor:pointer}' +
    '@media(max-width:700px){.dsec .scroll{overflow:visible!important}.dsec table,.dsec tbody,.dsec caption{display:block}.dsec thead{position:absolute;left:-9999px}.dsec tbody tr{display:block;border-top:1px solid var(--line);padding:10px 8px}.dsec tbody td{display:block;border:0!important;padding:2px 0!important;text-align:left!important}.dsec tbody td:first-child{font-weight:600}.dsec tbody td[data-l]:not(:empty)::before{content:attr(data-l) ": ";color:var(--muted);font-weight:400}.dsec tbody td:empty{display:none}#ftab th:nth-child(3),#ftab th:nth-child(4),#ftab tr:not(.detail)>td:nth-child(3),#ftab tr:not(.detail)>td:nth-child(4){display:none}#pl{display:none}#needs tr{padding:16px 0!important}#needs td{padding:4px 0!important}#needs td[data-l="Who can help"],#needs td[data-l="By"]{display:inline!important;font-size:14px;color:var(--muted)}#needs td[data-l="Who can help"]::before,#needs td[data-l="By"]::before{content:none!important}#needs td[data-l="By"]:not(:empty)::before{white-space:pre;content:" \\00b7\\00a0"!important}#needs td .dbtn{width:100%;margin-top:8px;min-height:44px}.duty thead{position:absolute;left:-9999px}.duty tr{display:block;border-top:1px solid var(--line);padding:10px 0}.duty td{display:block;border:0!important;padding:2px 0!important}#pick{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1.35fr);margin:0}#pick .wk button{display:none}#pick select{width:100%;padding:0 8px}ol.dsteps li{flex-direction:column;align-items:flex-start;gap:10px}#pick .wk select{flex:1;min-width:0}main#main>section>h2{font-size:23px!important}}' +
    '#ftab td>.tag:not(.pri):not(.rev):not(.bas){display:none}#hello{margin:0 0 2px;font-size:17px;font-weight:600;color:var(--acc)}#headline{font-size:clamp(24px,3.4vw,34px)!important;line-height:1.2!important;letter-spacing:-.01em}#sub{font-size:18px!important;line-height:1.55!important;color:var(--ink)!important;max-width:68ch!important;margin:6px 0 8px!important}' +
    '.dtiles{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;margin:0 0 14px}' +
    '.dt{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:18px 20px;min-width:0}' +
    '.dt .l{font-size:14px;font-weight:600;color:var(--muted)}.dt .v{font-size:28px;line-height:1.2;font-weight:700;margin:6px 0 4px;overflow-wrap:anywhere;font-variant-numeric:tabular-nums}' +
    '.dt svg{display:block;width:100%;height:auto;max-height:64px;margin:8px 0 6px;overflow:visible}.dt svg polyline{fill:none;stroke:var(--acc);stroke-width:2.5;stroke-linejoin:round}.dt svg circle{fill:var(--acc)}.dt .tr{font-size:15px;line-height:1.4;margin:0 0 2px}' +
    '.whyl{display:flex;align-items:center;min-height:36px;padding:0;border:0;background:none;color:var(--acc);font:inherit;font-size:14px;font-weight:600;text-decoration:underline;cursor:pointer}.whyl:focus-visible{outline:3px solid var(--ink);outline-offset:2px}tr.whyr>td{border-top:0!important;padding:0 0 14px!important}' +
    '.whyb{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:16px 40px;background:var(--soft);border-radius:12px;padding:18px 20px}.whyb h4{margin:0 0 8px;font-size:16px}.whyb ol{margin:0;padding-left:22px}.whyb li{margin:0 0 5px;line-height:1.5}.whyb p{margin:0;font-size:14px;line-height:1.5;color:var(--muted)}.whyb .sure{display:flex;justify-content:space-between;font-weight:600}.whyb .meter{height:10px;border-radius:5px;background:var(--line);margin:8px 0 10px}.whyb .meter i{display:block;height:10px;border-radius:5px;background:var(--acc)}' +
    '@media(max-width:700px){.whyb{grid-template-columns:minmax(0,1fr)}#needs tr.whyr{border-top:0!important;padding:0 0 12px!important}.whyl{min-height:44px}}' +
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
    '.dpitch{display:flex;flex-wrap:wrap;gap:10px 24px;align-items:center;justify-content:space-between;margin:0 0 16px;padding:12px 20px;border-radius:14px;background:var(--soft);font-size:16px;line-height:1.45}.dpitch p{margin:0;flex:1 1 300px}.dpitch button{flex:0 0 auto}' +
    '.dhero{display:grid;grid-template-columns:minmax(0,4fr) minmax(0,7fr);gap:8px 32px;align-items:center;padding-bottom:18px}.dhero .l{font-size:16px;font-weight:600}.dhero .big{font-size:clamp(30px,3.6vw,46px);line-height:1.1;font-weight:700;letter-spacing:-.02em;margin:6px 0 8px;font-variant-numeric:tabular-nums;white-space:nowrap}.dhero .s{color:var(--muted);font-size:15px;line-height:1.5;margin:0 0 12px}.dhero .chg{font-weight:600;color:var(--ink)}' +
    '.dhero svg{display:block;width:100%;height:auto;overflow:visible}.dhero svg text{font-size:13px;fill:var(--muted)}.dhero svg text.k{fill:var(--ink);font-weight:600}.dhero h4{margin:0 0 4px;font-size:14px;font-weight:600;color:var(--muted)}' +
    '.dflow .bar{display:flex;gap:2px;height:22px;margin:4px 0 14px}.dflow .bar i{display:block;min-width:4px;border-radius:4px}.dflow .bar .a,.dflow .kk .a::before{background:var(--acc)}.dflow .bar .b,.dflow .kk .b::before{background:color-mix(in srgb,var(--acc) 50%,var(--card))}.dflow .bar .c,.dflow .kk .c::before{background:var(--line)}' +
    '.dflow .kk{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}.dflow .kk>div::before{content:"";display:block;width:26px;height:6px;border-radius:3px;margin:0 0 8px}.dflow .kk b{display:block;font-size:24px;line-height:1.2;font-variant-numeric:tabular-nums}.dflow .kk span{font-size:15px;font-weight:600}.dflow .kk small{display:block;font-size:14px;color:var(--muted);line-height:1.4}' +
    '.dgot{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:12px 28px;align-items:center;margin:18px 0 0;padding:18px 0 0;border-top:1px solid var(--line)}.dgot b{display:block;font-size:17px}.dgot div span{color:var(--muted);font-size:15px;line-height:1.45}.dgot label{display:block;font-size:14px;font-weight:600;margin:0 0 4px}.dgot .r{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.dgot input{min-height:42px;width:180px;padding:0 12px;border:1px solid var(--line);border-radius:10px;background:var(--card);color:var(--ink);font:inherit;font-size:16px}.dgot small{color:var(--bad);font-size:14px}@media(max-width:820px){.dgot{grid-template-columns:minmax(0,1fr)}}' +
    '.dgap{grid-column:2/-1;color:var(--bad);font-size:14px;font-weight:600;margin:-6px 0 0}.d3{grid-template-columns:repeat(3,minmax(0,1fr))!important}.ev{align-items:start!important}' +
    ':root[data-theme=dark] .dinc{background:#3a1d20;border-color:#7c3a3f;color:#ffd9d9}:root[data-theme=dark] .dinc :is(b,button){color:#ffd9d9}@media(prefers-color-scheme:dark){:root:not([data-theme=light]) .dinc{background:#3a1d20;border-color:#7c3a3f;color:#ffd9d9}:root:not([data-theme=light]) .dinc :is(b,button){color:#ffd9d9}}' +
    '@media(min-width:1200px){body[data-tab=overview] :is(#sub,#asof){max-width:520px!important}body[data-tab=overview] #pick{justify-self:end;margin-top:-76px}}@media(max-width:1000px){.d3{grid-template-columns:repeat(2,minmax(0,1fr))!important}}@media(max-width:820px){.dhero{grid-template-columns:minmax(0,1fr)}.dhero .big{white-space:normal}}@media(max-width:700px){.dflow .kk{grid-template-columns:1fr}.dgap{grid-column:1/-1;margin:0 0 8px}.d3{grid-template-columns:minmax(0,1fr)!important}}' +
    '.dnote{margin:14px 0 0;font-size:14px;line-height:1.55;color:var(--muted);max-width:80ch}.d2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}' +
    '.dcta{display:flex;flex-wrap:wrap;gap:12px 20px;align-items:center;justify-content:space-between}.dcta a{display:inline-flex;align-items:center;min-height:44px;padding:0 18px;border-radius:10px;background:var(--acc);color:var(--card);font-weight:600;text-decoration:none}' +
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
  var fund = section('funding', 'Funding', fx || money_), marg = section('margin', 'Your properties', fund), cash = section('cash', 'Cash flow', marg);
  var hist = section('history', 'Who did what', fx || money_), prot = section('protect', 'How your data is protected', cash);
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
  /* a key number with its own history: a small line, and the change since the week before. More is not good news here, so no green. */
  function trend(pick) {
    var a = []; for (var i = 0; i <= S.w; i++) { var z = snap(S.b, i).l; a.push(z ? pick(z) || 0 : null); }
    a = a.slice(a.lastIndexOf(null) + 1);
    if (a.length < 2) return '';
    var n = a.length, now = a[n - 1], was = a[n - 2], d = Math.round(now) - Math.round(was), top = Math.max.apply(null, a), svg = '';
    if (n > 2) {
      var pt = a.map(function (v, i) { return [(4 + i * 192 / (n - 1)).toFixed(1), (40 - (top ? v / top : 0) * 34).toFixed(1)]; });
      svg = '<svg viewBox="0 0 200 46" role="img" aria-label="Over ' + n + ' weeks: from ' + money(a[0]) + ' to ' + money(now) + ', highest ' + money(top) + '"><polyline points="' + pt.map(function (p) { return p.join(','); }).join(' ') + '"/><circle cx="' + pt[n - 1][0] + '" cy="' + pt[n - 1][1] + '" r="4"/></svg>';
    }
    return svg + '<div class="tr">' + (d ? '<b><span aria-hidden="true">' + (d > 0 ? '\u25B2' : '\u25BC') + '</span> ' + money(Math.abs(d)) + (d > 0 ? ' more' : ' less') + '</b> than ' : 'Same as ') + (D.mine ? 'your last scan' : 'last week') + '</div>';
  }
  /* plain reasons for an item on the list, built only from what the scan holds */
  function why(x) {
    var f = snap().f.filter(function (r) { return r[0] === x.et; })[0]; if (!f || !f[4]) return null;
    var n = (/\d[\d,]*/.exec(x.title) || ['these'])[0], one = n === '1', r, ub = x.et === 'unbilled_shift';
    if (ub) r = [(one ? 'This shift is' : 'All ' + n + ' shifts are') + ' on your roster as worked.', 'Keel looked through your invoices and found no line that matches ' + (one ? 'it' : 'them') + '.',
      /before the deadline/.test(x.title) ? 'The last day to claim ' + (one ? 'it' : 'the first one') + ' is ' + day(x.due) + '.' : 'There are more than 14 days left to claim ' + (one ? 'it' : 'them') + '.'];
    else if (x.et === 'double_billed') r = ['Some lines look like something you already billed.', 'Others may charge more than the rate on your roster.', 'It could be a simple mix-up, so a person should check before anything changes.'];
    else return null;
    return {r: r, p: Math.min(99, Math.round(f[4] * 100)), n: f[1], rev: f[7] || 0, what: ub ? 'unbilled shift' : 'line that looks billed twice', whats: ub ? 'unbilled shifts' : 'lines that look billed twice'};
  }
  function whyRow(w) {
    return '<tr class="whyr" id="whybox"><td colspan="6"><div class="whyb"><div><h4>Why Keel thinks this</h4><ol>' + w.r.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ol></div>' +
      '<div><div class="sure"><span>How sure Keel is</span><span>' + w.p + '%</span></div><div class="meter" aria-hidden="true"><i style="width:' + w.p + '%"></i></div><p>' +
      (w.n === 1 ? 'For the one ' + w.what + ' we found.' : 'Average across all ' + NUM.format(w.n) + ' ' + w.whats + '.') + (w.rev ? ' Keel is unsure about ' + NUM.format(w.rev) + ' of them and asks you to check ' + (w.rev === 1 ? 'it' : 'those') + '.' : '') + '</p></div></div></td></tr>';
  }
  function tile(l, v, s, sm, t) { return '<div class="dt' + (sm ? ' sm' : '') + '"><div class="l">' + l + '</div><div class="v">' + v + '</div>' + (t || '') + '<div class="s">' + s + '</div></div>'; }

  function incidentBox() {
    return (snap().i || []).map(function (o) {
      var st = stIncident(o), name = esc((D.labels && D.labels[o.metric]) || o.metric), key = 'incident:' + o.metric + ':' + D.weeks[o.opened];
      if (st.s === 'resolved' || st.s === 'not_an_issue') return '<p class="dnote" style="margin:0 0 14px"><b>' + name + '</b>: you told us this was sorted on ' + esc(st.at) + '. <button type="button" class="dbtn" data-inc="' + esc(key) + '" data-to="open">Reopen</button></p>';
      return '<div class="dinc" role="status"><b>This is still going on.</b> ' + (o.metric === 'unbilled_over_21d_rate' ? 'Three weeks on, ' + oneIn(o.now) + ' shifts still hasn\u2019t been billed. It used to be ' + oneIn(o.base) : name + ': now ' + pct(o.now) + ', usually ' + pct(o.base)) + '. It started around ' + day(D.weeks[o.opened]) +
        (o.alerting ? '' : ', and it has not been fixed just because the alerts went quiet') + '. We will keep it here until things are back to normal, or you ' +
        '<button type="button" data-inc="' + esc(key) + '" data-to="resolved">tell us it is sorted</button>.</div>';
    }).join('');
  }

  var OPEN = {};
  /* where "Take a look" should land: the right fold, on the right record */
  function target(x) {
    var w = /worker (W\d+)/.exec(x.title), i = /incident (I\d+)/.exec(x.title);
    return w ? ' data-fold="Worker screening" data-rec="' + w[1] + '"' : i ? ' data-fold="Reportable incidents" data-rec="' + i[1] + '"' : '';
  }
  var FOLD = {'Worker screening': 'Worker screening', 'Worker orientation': 'Worker screening', 'Incident reporting': 'Reportable incidents', 'Claim evidence': 'Evidence packs', 'Claim details and price limits': 'Before you submit'};
  /* each step opens the same "Show me how" panel, and uses the same urgency as Today */
  function steps() {
    var ol = q('#plan'), s = snap(); if (!ol) return;
    var RANK = {critical: 0, high: 1, medium: 2, low: 3};
    var list = s.p.map(function (p) {
      var f = s.f.filter(function (x) { return D.playbooks[x[0]] && D.playbooks[x[0]].title === p[1]; }).sort(function (a, b) { return RANK[a[8]] - RANK[b[8]]; })[0];
      return {t: p[1], n: p[2], how: p[3], et: f && f[0], lv: f && f[8] || 'low'};
    }).sort(function (a, b) { return RANK[a.lv] - RANK[b.lv]; });
    ol.className = 'dsteps';
    ol.innerHTML = list.map(function (x) {
      return '<li><div>' + pill(x.lv, ICON[x.lv] + ' ' + LV[x.lv]) + '<b>' + esc(x.t) + '</b><span class="w">Start here: ' + esc(x.how) + '</span></div>' + (x.et ? '<button type="button" class="dbtn" data-fix="' + esc(x.et) + '" aria-label="Show me how: ' + esc(x.t) + '">Show me how</button>' : '') + '</li>';
    }).join('');
    var c = q('#kc-fix'); if (c) c.remove();
  }
  /* business and week, as two ordinary pick lists */
  function pick() {
    var el = q('#pick'), c = q('.controls'); if (!c) return;
    if (!el) {
      el = document.createElement('div'); el.id = 'pick'; el.setAttribute('role', 'group'); el.setAttribute('aria-label', 'Choose what to look at'); c.before(el);
      el.innerHTML = (D.businesses.length > 1 ? '<label>Business<select id="pb">' + D.businesses.map(function (b) { return '<option>' + esc(b) + '</option>'; }).join('') + '</select></label>' : '') +
        (D.weeks.length > 1 ? '<label>Week of<span class="wk"><button type="button" id="pp" aria-label="Earlier week">‹</button><select id="pw">' + D.weeks.map(function (w, i) { return '<option value="' + i + '">' + day(w) + (i === D.weeks.length - 1 ? ' (latest)' : '') + '</option>'; }).join('') + '</select><button type="button" id="pn" aria-label="Later week">›</button></span></label><button type="button" id="pl">Play the weeks</button>' : '');
      el.addEventListener('change', function (e) { if (e.target.id === 'pb') { S.b = e.target.value; S.m = null; S.open.clear(); } if (e.target.id === 'pw') S.w = +e.target.value; render(); });
      el.addEventListener('click', function (e) { var t = {pp: 'prev', pn: 'next', pl: 'play'}[e.target.id]; if (t) { q('#' + t).click(); setTimeout(pick, 0); } });
    }
    if (q('#pb')) q('#pb').value = S.b;
    if (q('#pw')) { q('#pw').value = S.w; q('#pp').disabled = S.w === 0; q('#pn').disabled = S.w === D.weeks.length - 1; q('#pl').textContent = q('#play').getAttribute('aria-pressed') === 'true' ? 'Pause' : 'Play the weeks'; }
  }
  /* trends sit in one fold at the end of Today */
  function trends() {
    var t = q('#trends');
    if (!t) { t = document.createElement('details'); t.id = 'trends'; t.className = 'dmore'; t.innerHTML = '<summary>See how things are changing</summary>'; ov.appendChild(t); }
    ['#changes', '#movers', '#kc-grid'].forEach(function (x) { var e = q(x); if (e && e.parentNode !== t) t.appendChild(e); });
  }
  /* the findings list: small tidy-ups wait behind a button, and the chart comes after the list */
  function tidyFindings() {
    var tb = q('#ftab'); if (!tb) return;
    var low = false, n = 0, filtered = S.q || S.flt !== 'all';
    [].forEach.call(tb.tBodies[0].rows, function (r) { if (!r.classList.contains('detail')) { low = !filtered && !!r.querySelector('.pri-low'); if (low) n++; } r.classList.toggle('sm', low); });
    tb.classList.toggle('showsm', !!OPEN.small);
    var b = q('#smallbtn'); if (!b) { b = document.createElement('button'); b.type = 'button'; b.id = 'smallbtn'; b.className = 'dbtn'; tb.closest('.card').after(b); b.onclick = function () { OPEN.small = !OPEN.small; tidyFindings(); }; }
    var cap = q('#fcap'), left = snap().f.length - n; if (cap && n) cap.textContent = plural(left, 'thing') + ' to look at for ' + S.b + ', week of ' + day(D.weeks[S.w]) + '. ' + plural(n, 'small tidy-up') + (OPEN.small ? ' shown at the end.' : ' tucked away below.');
    b.hidden = !n; b.setAttribute('aria-expanded', String(!!OPEN.small)); b.textContent = OPEN.small ? 'Hide the small tidy-ups' : 'Show ' + plural(n, 'small tidy-up') + ' with no money at stake';
    var c = q('#kc-scatter'); if (c) { var d = q('#fchart'); if (!d) { d = document.createElement('details'); d.id = 'fchart'; d.className = 'dmore'; d.innerHTML = '<summary>See these on a chart</summary>'; fi.appendChild(d); } if (c.parentNode !== d) d.appendChild(c); d.hidden = c.hidden; }
  }
  /* compliance: the duty table stays open, each detail table folds */
  function foldCompliance() {
    var box = q('#cmp .cmp'); if (!box || box.querySelector('.dsec')) return;
    [].slice.call(box.querySelectorAll(':scope > h3')).forEach(function (h) {
      var d = document.createElement('details'), sm = document.createElement('summary'), k = 'c:' + h.textContent.split(':')[0], n = h.nextSibling, x;
      d.className = 'dsec'; d.open = !!OPEN[k]; h.before(d); sm.appendChild(h); d.appendChild(sm);
      while (n && !(n.nodeName === 'H3')) { x = n.nextSibling; d.appendChild(n); n = x; }
      d.addEventListener('toggle', function () { OPEN[k] = d.open; });
    });
    var ck = q('#kc-clock'); if (ck) ck.remove();                      // the same numbers are in the Claim clock fold
    [].forEach.call(box.querySelectorAll('.duty tbody tr'), function (r) {
      var n = r.cells[0].textContent.trim(); if (!FOLD[n] || /Not in your role/.test(r.cells[1].textContent)) return;
      r.cells[2].insertAdjacentHTML('beforeend', ' <button type="button" class="dlink" data-goto="compliance" data-fold="' + FOLD[n] + '" aria-label="See the records: ' + esc(n) + '">See the records</button>');
    });
    [].forEach.call(box.querySelectorAll('.dsec table'), function (t) {     // on phones each row becomes a small card, so it needs its headings
      var hd = [].map.call(t.querySelectorAll('thead th'), function (h) { return h.textContent.trim(); });
      [].forEach.call(t.querySelectorAll('tbody tr'), function (r) { [].forEach.call(r.cells, function (c, i) { if (i) c.dataset.l = hd[i] || ''; }); });
    });
    var nt = q('#cmpnote'); if (nt && comp) comp.appendChild(nt);
  }

  /* one number and its trend. The markers are the weeks Keel raised an alarm about late billing (or, if none, nothing). */
  function hero(l) {
    var w = S.w, all = D.weeks.map(function (x, i) { return snap(S.b, i); }), v = all.map(function (x) { return x.l ? x.l.recoverable[1] : null; });
    var lostOf = function (x) { return x && x.l ? row(x.l, 'lost').gross : 0; }, gone = lostOf(all[w]), newly = w > 0 ? gone - lostOf(all[w - 1]) : 0;
    var prev = w > 0 ? v[w - 1] : null, d = prev == null ? null : v[w] - prev, chg = d == null ? '' : Math.abs(d) < 1 ? 'No change since last week. ' : (d < 0 ? 'Down ' : 'Up ') + money(Math.abs(d)) + ' on last week, at the high end. ' + (d < 0 && newly >= 1 ? 'Not all good news: ' + money(newly) + ' became too late to claim this week. ' : '');
    var h = '<div class="dcard dhero"' + (v.length > 2 && Math.max.apply(null, v) > 0 ? '' : ' style="grid-template-columns:minmax(0,1fr)"') + '><div><div class="l">' + (D.mine ? 'You could still bring in' : esc(S.b) + ' could still bring in') + '</div><div class="big">' + (l.recoverable[1] ? money(l.recoverable[0]) + '\u2013' + money(l.recoverable[1]) : '$0') + '</div>' +
      '<p class="s"><span class="chg">' + chg + '</span>' + (l.recoverable[1] ? 'Work already done, but never billed or billed too low. An estimate, not a promise.' : 'Every shift we checked has been billed.') + '</p><button type="button" class="dbtn" data-goto="money">See where the money is</button></div><div>';
    if (v.length > 2 && Math.max.apply(null, v) > 0) {
      var nr = matchMedia('(max-width:700px)').matches, W = nr ? 350 : 640, H = 190, P = {l: 46, r: 14, t: 26, b: 26}, top = Math.max.apply(null, v), st = top > 40000 ? 20000 : top > 20000 ? 10000 : top > 8000 ? 5000 : 2000, hi = Math.ceil(top / st) * st;
      var X = function (i) { return P.l + i * (W - P.l - P.r) / (v.length - 1); }, Y = function (y) { return P.t + (1 - y / hi) * (H - P.t - P.b); };
      var al = all.map(function (x, i) { return (x.a || []).some(function (a) { return a[0] === 'unbilled_over_21d_rate'; }) ? i : -1; }).filter(function (i) { return i >= 0; }), a0 = al.length ? al[0] : -1, g = '', pts = v.map(function (y, i) { return X(i).toFixed(1) + ',' + Y(y).toFixed(1); });
      for (var k = 0; k <= hi; k += st) g += '<line x1="' + P.l + '" x2="' + (W - P.r) + '" y1="' + Y(k) + '" y2="' + Y(k) + '" stroke="var(--line)"/><text x="' + (P.l - 8) + '" y="' + (Y(k) + 4) + '" text-anchor="end">$' + (k ? k / 1000 + 'k' : 0) + '</text>';
      h += '<h4>High estimate, week by week</h4><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="High estimate for ' + esc(S.b) + ' from ' + day(D.weeks[0]) + ', ' + money(v[0]) + ', to ' + day(D.weeks[v.length - 1]) + ', ' + money(v[v.length - 1]) + '. Peak ' + money(top) + '.' + (a0 >= 0 ? ' Keel first warned on ' + day(D.weeks[a0]) + '.' : '') + '">' + g +
        '<polygon points="' + X(0) + ',' + Y(0) + ' ' + pts.join(' ') + ' ' + X(v.length - 1) + ',' + Y(0) + '" fill="var(--acc)" opacity=".1"/><polyline fill="none" stroke="var(--acc)" stroke-width="2.5" stroke-linejoin="round" points="' + pts.join(' ') + '"/>' +
        (a0 >= 0 ? '<line x1="' + X(a0) + '" x2="' + X(a0) + '" y1="' + (P.t - 8) + '" y2="' + Y(0) + '" stroke="var(--bad)" stroke-dasharray="3 3"/><rect x="' + (X(a0) - 5) + '" y="' + (Y(v[a0]) - 5) + '" width="10" height="10" transform="rotate(45 ' + X(a0) + ' ' + Y(v[a0]) + ')" fill="var(--bad)" stroke="var(--card)" stroke-width="2"/><text class="k" x="' + (X(a0) - 8) + '" y="' + (P.t - 10) + '" text-anchor="' + (a0 < 6 ? 'start' : 'end') + '">Keel warned' + (nr ? ', ' : ': late billing, ') + day(D.weeks[a0]).replace(/ \d{4}$/, '') + '</text>' : '') +
        (function () {                                     // the claiming rule changed part-way through these weeks
          var k = D.weeks.findIndex(function (x) { return x >= '2026-12-01'; }); if (k < 1) return '';
          var x = (X(k - 1) + (X(k) - X(k - 1)) / 7);
          return '<line x1="' + x + '" x2="' + x + '" y1="' + (P.t - 4) + '" y2="' + Y(0) + '" stroke="var(--ink)" stroke-dasharray="3 3"/><text class="k" x="' + Math.min(x, W - P.r - 44) + '" y="' + (P.t - 10) + '" text-anchor="middle">' + (nr ? '90-day rule' : '90-day rule, 1 Dec') + '</text>';
        })() +
        '<circle cx="' + X(w) + '" cy="' + Y(v[w]) + '" r="5.5" fill="var(--acc)" stroke="var(--card)" stroke-width="2"/>' +
        [0, Math.round((v.length - 1) / 2), v.length - 1].map(function (i, n) { return '<text x="' + X(i) + '" y="' + (H - 6) + '" text-anchor="' + ['start', 'middle', 'end'][n] + '">' + day(D.weeks[i]).replace(/ \d{4}$/, '') + '</text>'; }).join('') +
        v.map(function (y, i) { return '<rect x="' + (X(i) - 11) + '" y="' + P.t + '" width="22" height="' + (H - P.t - P.b) + '" fill="transparent" data-tip="' + day(D.weeks[i]) + ': up to ' + money(y) + '"/>'; }).join('') + '</svg>';
    }
    return h + '</div></div>';
  }
  /* what happened after Keel flagged a shift: billed, paid, or still waiting. Says what followed, not what Keel caused. */
  var got = function () { return (WS.received || {})[S.b] || []; };
  function received() {
    var g = got(), t = g.reduce(function (a, r) { return a + r[1]; }, 0);
    if (!MAY.money) return t ? '<div class="dgot"><div><b>Your team recorded ' + money(t) + ' received</b><span>The Owner or Billing adds these.</span></div></div>' : '';
    return '<div class="dgot" id="got"><div><b>' + (t ? (TEAM ? 'Your team' : 'You') + ' confirmed ' + money(t) + ' came in' : 'Has any of this money come in?') + '</b><span>' + (t ? plural(g.length, 'payment') + ', last one on ' + day(g[g.length - 1][0]) + '. ' : '') + 'You tell us, so we don\u2019t have to guess. We don\u2019t check it against your bank.</span></div>' +
      '<form id="gotf"><label for="gotv">Amount received</label><span class="r"><input id="gotv" inputmode="decimal" autocomplete="off" placeholder="For example 1,250" aria-describedby="gote"><button type="submit" class="dbtn">Record it</button>' + (g.length ? '<button type="button" class="dlink" id="gotu">Undo last</button>' : '') + '</span><small id="gote" role="alert"></small></form></div>';
  }
  function follow(v) {
    if (!v || !(v.billed_n + v.waiting_n)) return '<div class="dcard dflow" id="follow"><h3>What came in</h3>' + received() + '</div>';
    var tot = v.billed + v.waiting, open = Math.max(0, v.billed - v.paid), on = v.billed_n - v.paid_n, pc = function (x) { return (x / tot * 100).toFixed(1) + '%'; };
    var c = function (k, n, t, s) { return '<div class="' + k + '"><span>' + t + '</span><b>' + money(n) + '</b><small>' + s + '</small></div>'; };
    return '<div class="dcard dflow" id="follow"><h3>What happened after Keel spoke up</h3><p class="sub">' + (D.mine ? 'Since your first scan' : 'Since ' + day(D.weeks[0])) + ', Keel has flagged ' + plural(v.billed_n + v.waiting_n, 'shift') + ' worth ' + money(tot) + ' that had gone more than three weeks without a bill.</p>' +
      '<div class="bar" aria-hidden="true">' + (v.paid ? '<i class="a" style="width:' + pc(v.paid) + '"></i>' : '') + (open ? '<i class="b" style="width:' + pc(open) + '"></i>' : '') + (v.waiting ? '<i class="c" style="width:' + pc(v.waiting) + '"></i>' : '') + '</div><div class="kk">' +
      c('a', v.paid, 'Billed and paid', plural(v.paid_n, 'shift')) + c('b', open, 'Billed, waiting to be paid', plural(on, 'shift')) + c('c', v.waiting, 'Still not billed', plural(v.waiting_n, 'shift') + ', including any draft invoices') + '</div>' +
      '<p class="dnote">This shows what was billed after Keel flagged it. It does not prove Keel was the reason. <button type="button" class="dlink" data-goto="history">See who did what</button></p>' + received() + '</div>';
  }

  function overview() {
    var s = snap(), l = s.l, h = '';
    var head = q('#headline'), sub = q('#sub');
    if (!l) { exec.innerHTML = '<div class="dcard"><h3>Run a new scan to see this page</h3><p class="sub">This scan was made before Keel sorted money into types. Your findings are still under Findings.</p></div>'; return; }
    var dl = l.deadline, list = decisions(), crit = list.filter(function (x) { return x.level === 'critical'; }).length;
    var at = D.mine ? '' : ' at ' + S.b, who = D.mine ? 'You' : S.b, big = list.filter(function (x) { return x.level === 'critical' && x.value; })[0];
    if (head) head.textContent = crit ? word(crit) + (crit === 1 ? ' thing' : ' things') + ' can\u2019t wait' + at : list.length ? 'Nothing urgent' + at + '. ' + word(list.length) + (list.length === 1 ? ' thing' : ' things') + ' to get to' : 'All clear' + at + ' this week';
    var hi = q('#hello'); if (!hi && head) { hi = document.createElement('p'); hi.id = 'hello'; head.before(hi); } if (hi) hi.textContent = hello();
    if (sub) sub.textContent = (big && dl.count ? 'The biggest is ' + plural(dl.count, 'shift') + ' worth ' + money(dl.value) + '. ' + (dl.count === 1 ? 'It' : 'The first') + ' must be claimed by ' + day(dl.first) + '.' : l.recoverable[1] ? who + ' can still bring in up to ' + money(l.recoverable[1]) + ' for work already done.' : 'There is no unbilled work to chase.');
    if (!SIGNED && !D.mine && hi && !q('#pitch')) {
      var pt = document.createElement('div'); pt.id = 'pitch'; pt.className = 'dpitch'; hi.before(pt);
      pt.innerHTML = '<p><b>Keel finds the work you did but never billed, before the claim deadline passes.</b> This is a made-up provider, so click anything.</p><button type="button" class="dbtn">Take the tour</button>';
      q('button', pt).onclick = function () { if (typeof startTour === 'function') startTour(); };
    }
    h += hero(l);
    h += '<div class="dcard" id="needs"><h3>What needs you</h3><p class="sub">People\'s safety comes first, then anything with a deadline, then the money.' + (last() || !D.compliance || !D.compliance.by[S.b] ? '' : ' Worker and incident items are shown for the latest week only.') + '</p>' +
      (list.length ? '<div class="dwrap"><table class="dtab stack"><thead><tr><th scope="col">When</th><th scope="col">What to do</th><th scope="col" class="n">Worth</th><th scope="col">Who can help</th><th scope="col">By</th><th scope="col"><span class="sr">Action</span></th></tr></thead><tbody>' +
        (OPEN.list ? list : list.slice(0, 3)).map(function (x) {
          var w = why(x), on = w && OPEN.why === x.title, wt = on ? 'Hide why' : 'Why Keel thinks this';
          return '<tr><td>' + pill(x.level, ICON[x.level] + ' ' + LV[x.level]) + '</td><td><b>' + esc(x.title) + '</b><span class="w">' + esc(x.why) + '</span>' + (w ? '<button type="button" class="whyl" data-why="' + esc(x.title) + '" aria-expanded="' + !!on + '"' + (on ? ' aria-controls="whybox"' : '') + ' aria-label="' + wt + ': ' + esc(x.title) + '">' + wt + '</button>' : '') + '</td><td class="n" data-l="Worth">' + (x.value ? money(x.value) + '<span class="w">' + esc(x.kind) + '</span>' : '') +
            '</td><td data-l="Who can help">' + esc(x.owner) + '</td><td data-l="By">' + (x.due ? (x.due <= D.weeks[S.w] ? 'Straight away' : day(x.due)) : '') + '</td><td>' +
            (x.et ? '<button type="button" class="dbtn" data-fix="' + esc(x.et) + '" aria-label="Show me how: ' + esc(x.title) + '">Show me how</button>' : '<button type="button" class="dbtn" data-goto="' + esc(x.go) + '"' + target(x) + ' aria-label="Take a look: ' + esc(x.title) + '">Take a look</button>') + '</td></tr>' + (on ? whyRow(w) : '');
        }).join('') + '</tbody></table></div>' + (list.length > 3 ? '<button type="button" class="dbtn" data-list="1" aria-expanded="' + !!OPEN.list + '" style="margin-top:12px">' + (OPEN.list ? 'Show just the first three' : 'Show the other ' + (list.length - 3)) + '</button>' : '') : '<p class="sub" style="margin:0">Nothing needs you this week. Enjoy it.</p>') +
      '<p class="dnote">"Who can help" is our best guess at the role. You know your team better.</p></div>';
    h += incidentBox();
    h += follow(s.v);
    h += '<div class="dtiles">' +
      tile('Claim within 14 days', money(dl.value), dl.count ? plural(dl.count, 'shift') + '. The first runs out ' + day(dl.first) : 'No deadlines close by', 0, trend(function (z) { return z.deadline && z.deadline.value; })) +
      tile('Probably too late', money(row(l, 'lost').gross), row(l, 'lost').records ? plural(row(l, 'lost').records, 'item') + ' past the claim deadline. Only exceptional circumstances reopen them' : 'Nothing has passed its deadline', 0, trend(function (z) { return row(z, 'lost').gross; })) +
      tile('People owe you', money(row(l, 'delayed').gross), 'Overdue invoices. Late, not lost', 0, trend(function (z) { return row(z, 'delayed').gross; })) +
      tile('You may need to repay', money(row(l, 'repayment').gross), 'It looks billed twice, or at too high a rate', 0, trend(function (z) { return row(z, 'repayment').gross; })) + '</div>';
    var ch = s.h && s.h.steps, gap = ch ? ch[0].hours - ch[1].hours : null;
    h += '<details class="dmore" id="morenum"' + (OPEN.morenum ? ' open' : '') + '><summary>More numbers</summary><div class="dtiles d3">' + tile('Urgent', String(crit), crit ? 'First on your list' : 'Nothing this week', 1) +
      tile('Hours worked, not billed', gap == null ? 'Not known' : NUM.format(Math.round(gap)), gap == null ? 'Needs a roster' : 'Last 13 weeks. Some may just be recent', 1) + '</div></details>';
    if (!SIGNED) h += '<div class="dcard dcta"><div><h3>Want to see this for your own team?</h3><p class="sub" style="margin:0">This is a made-up provider, so click anything you like. You only need an account to check your own records.</p></div><a href="/auth/register">Check my organisation</a></div>';
    exec.innerHTML = h;
  }

  var HOW = {
    unbilled: 'We take each shift, weigh it by how sure we are, and assume you get 60% to 95% of it. You can change that.',
    underbilled: 'The hours, times the gap between the two rates, with the same 60% to 95%.',
    lost: 'We count none of this as money you can still get.',
    delayed: 'Anything already counted in another row is left out.',
    repayment: 'We never count this as money you could bring in.'
  };
  function moneyPage() {
    var s = snap(), l = s.l, el = q('.body', money_); if (!l) { el.innerHTML = '<p>Run a new scan to see this page.</p>'; return; }
    var h = '<div class="dcard"><h3>Where the money is</h3><p class="sub">Every dollar appears once, even when an invoice has two problems.</p><div class="dwrap"><table class="dtab stack"><thead><tr><th scope="col">Kind of money</th><th scope="col" class="n">Records</th><th scope="col" class="n">Full amount</th><th scope="col" class="n">You could still get</th></tr></thead><tbody>' +
      l.rows.map(function (r) {
        return '<tr><th scope="row"><b>' + esc(r.name) + '</b><span class="w">' + esc(r.note) + '. ' + HOW[r.key] + '</span></th><td class="n" data-l="Records">' + NUM.format(r.records) + '</td><td class="n" data-l="Full amount">' + money(r.gross) + '</td><td class="n" data-l="You could still get">' +
          (r.high ? range([r.low, r.high]) : r.key === 'delayed' ? 'Expected late' : r.gross ? 'None' : '–') + '</td></tr>';
      }).join('') + '</tbody><tfoot><tr><th scope="row">You could still get</th><td></td><td></td><td class="n" data-l="Total">' + range(l.recoverable) + '</td></tr></tfoot></table></div>' +
      '<p class="dnote"><b>Not added up on purpose:</b> overdue payments and money you may owe back are not savings, so there is no single "at risk" total. ' +
      (l.not_due.count ? plural(l.not_due.count, 'more invoice') + ' worth ' + money(l.not_due.value) + (l.not_due.count === 1 ? ' is' : ' are') + ' unpaid but not due yet, which is normal. ' : '') +
      '<b>Not measured:</b> losses prevented, and losses you have confirmed. We would rather leave these blank than guess.</p></div>';
    var ch = s.h && s.h.steps;
    if (ch) {
      var mx = ch[0].value || 1, nt = ['On the roster and done', 'Keel found an invoice line for them', 'The invoice is approved, not a draft', 'The invoice is marked paid'], gp = ['', 'has no invoice we can find', 'is stuck in draft', 'is sent but not paid yet'];
      h = '<div class="dcard"><h3>From the shift to the bank</h3><p class="sub">The last 13 weeks of work, in dollars. Each red line is where some of it stopped. Very recent shifts may just not be billed yet.</p><div class="dbar">' + ch.map(function (x, i) {
        var g = i ? ch[i - 1].value - x.value : 0;
        return (g >= 1 ? '<span class="dgap">' + money(g) + ' ' + gp[i] + '</span>' : '') + '<span><b>' + esc(x.name) + '</b><span class="w" style="display:block;color:var(--muted);font-size:13px">' + nt[i] + '</span></span><span class="t" aria-hidden="true"><i style="width:' + (x.value / mx * 100).toFixed(1) + '%"></i></span><span class="r"><b>' + money(x.value) + '</b><br><span style="color:var(--muted);font-size:13px">' + NUM.format(Math.round(x.hours)) + ' hours</span></span>';
      }).join('') + '</div><p class="dnote">Not connected yet: payroll, the claim outcome from the NDIA, and the bank deposit.</p></div>' + h;
    }
    var a = l.overdue_by_age, am = Math.max(a.d30, a.d60, a.d90, a.older, 1), as = D.weeks[S.w];
    h += '<div class="d2"><div class="dcard"><h3>How long people have owed you</h3><p class="sub">Days past the due date.</p><div class="dbar">' + [['d30', 'Up to 30 days'], ['d60', '31 to 60 days'], ['d90', '61 to 90 days'], ['older', 'More than 90 days']].map(function (x) {
      return '<span>' + x[1] + '</span><span class="t" aria-hidden="true"><i style="width:' + (a[x[0]] / am * 100).toFixed(1) + '%"></i></span><span class="r">' + money(a[x[0]]) + '</span>';
    }).join('') + '</div></div><div class="dcard"><h3>How long you have to claim</h3><p class="sub">The limit depends on the day the claim is lodged, not the day of the support.</p><table class="dtab"><tbody>' +
      [['Lodged up to 30 Nov 2026', '2 years from the support. From 15 Oct 2026, claims older than 90 days get extra checks', as < '2026-12-01'], ['Lodged from 1 Dec 2026', '90 days from the support, unless exceptional circumstances apply', as >= '2026-12-01']].map(function (r) {
        return '<tr><td><b>' + r[0] + '</b><span class="w">' + r[1] + '</span></td><td>' + (r[2] ? pill('good', 'This week') : '') + '</td></tr>';
      }).join('') + '</tbody></table><p class="dnote">So a support older than 90 days could still be claimed on 30 November 2026, but not the next day. Source: <a href="https://www.ndis.gov.au/news/11764-new-90-day-claiming-timeframe-starts-1-december-2026" target="_blank" rel="noopener">NDIA</a>. Accounts do not record when a claim was lodged, so Keel uses the invoice date. Information, not legal advice.</p></div></div>';
    el.innerHTML = h;
  }

  function none(el, what, need) { el.innerHTML = '<div class="dcard"><h3>' + what + '</h3><p class="sub" style="margin:0">' + need + '</p></div>'; }
  var demoTag = function (F) { return '<p class="dinc" style="margin:0 0 14px;background:var(--soft);border-color:var(--line);color:var(--ink)"><b style="color:inherit">This page is a preview.</b> Keel cannot fill it from real records yet, so the numbers below are invented to show the idea. ' + esc(F.note.replace(/^Demo figures\. /, '')) + (last() ? '' : ' Shown for the latest week, ' + day(F.as_of) + '.') + '</p>'; };
  function fundingPage() {
    var F = fin(), el = q('.body', fund);
    if (!F) return none(el, 'Not available for your data yet', 'This page needs each participant\'s funding period and the amount you may draw on. Keel does not read those records today. The demo data shows how it will look.');
    if (!F.funding.length) return none(el, 'No recent roster', 'There are no recent shifts for this business to project from.');
    var sh = F.funding.filter(function (x) { return x.status === 'short'; });
    el.innerHTML = demoTag(F) + '<div class="dcard"><h3>' + (sh.length ? plural(sh.length, 'participant') + (sh.length === 1 ? ' may' : ' may') + ' run out of funding early' : 'Everyone we could check has enough funding') + '</h3><p class="sub">Projected from the average of the last 8 weeks to the end of the current funding period. Talk it through with the person before changing anything.</p><div class="dwrap"><table class="dtab stack"><thead><tr><th scope="col">Participant</th><th scope="col">Status</th><th scope="col" class="n">Budget</th><th scope="col" class="n">Used</th><th scope="col" class="n">Still booked</th><th scope="col" class="n">Balance at end</th><th scope="col">Period ends</th></tr></thead><tbody>' +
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
    el.innerHTML = demoTag(F) + '<div class="dcard"><h3>' + (loss.length ? plural(loss.length, 'property', 'properties') + ' lost money this month' : esc(P[0].name) + ' is the tightest, keeping ' + Math.round(P[0].margin * 100) + ' cents in every dollar after direct costs') + '</h3><p class="sub">What is left after direct costs, before head office costs. A low margin is a reason to look closer, not a reason to cut supports.</p><div class="dwrap"><table class="dtab stack"><thead><tr><th scope="col">Property</th><th scope="col" class="n">Revenue</th><th scope="col" class="n">Direct costs</th><th scope="col" class="n">Left over</th><th scope="col" class="n">Margin</th><th scope="col">Look at first</th></tr></thead><tbody>' +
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
      '<text x="' + X(low) + '" y="' + (Y(v[low]) - 14) + '" text-anchor="' + (low > 10 ? 'end' : 'middle') + '" font-size="15" font-weight="700" fill="var(--ink)" stroke="var(--card)" stroke-width="5" paint-order="stroke">Lowest: ' + (v[low] < 0 ? '−' : '') + money(Math.abs(v[low])) + '</text>' +
      [0, 4, 8, 13].map(function (i) { return '<text x="' + X(i) + '" y="' + (H - 10) + '" text-anchor="' + (i === 13 ? 'end' : 'middle') + '" font-size="14" fill="var(--muted)">' + (i ? 'Week ' + i : 'Now') + '</text>'; }).join('') + '</svg>';
    var title = c.first_negative ? 'Money could run short around ' + day(c.first_negative.end) : 'You should be fine. The tightest week ends ' + day(c.low.end);
    el.innerHTML = demoTag(F) + '<div class="dcard"><h3>' + title + '</h3><p class="sub">What could be in the bank at the end of each week, if things carry on as they are. It is simple sums, not a crystal ball.</p>' + svg +
      '<details style="margin-top:12px"><summary>Show the weeks as a table</summary><div class="dwrap"><table class="dtab"><thead><tr><th scope="col">Week ending</th><th scope="col" class="n">In</th><th scope="col" class="n">Out</th><th scope="col" class="n">Balance</th></tr></thead><tbody>' + c.rows.map(function (r) { return '<tr><td>' + day(r.end) + '</td><td class="n">' + money(r.cash_in) + '</td><td class="n">' + money(r.cash_out) + '</td><td class="n">' + (r.balance < 0 ? '−' : '') + money(Math.abs(r.balance)) + '</td></tr>'; }).join('') + '</tbody></table></div></details>' +
      '<p class="dnote"><b>Assumes:</b> ' + c.assumptions.map(esc).join('. ') + '.</p></div>';
  }

  /* ---------- who did what: signed in, the server keeps the list; signed out, this browser keeps a small one ---------- */
  var PROTECT = '<style>.pf{list-style:none;margin:0;padding:0!important;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:30px;counter-reset:pf}.pf li{position:relative;margin:0;padding:16px 18px;border:1px solid var(--line);border-radius:14px;background:var(--card);line-height:1.5;font-size:15px}.pf li:before{counter-increment:pf;content:counter(pf);display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:var(--acc);color:var(--card);font-weight:700;font-size:15px;margin:0 0 8px}.pf li:not(:last-child):after{content:"\\2192";position:absolute;right:-26px;top:50%;transform:translateY(-50%);font-size:22px;color:var(--acc)}.pf b{display:block;font-size:17px;margin:0 0 4px}.pf .in{border:2px solid var(--acc)}.pfn{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px 30px;margin:18px 0 0}.pfn p{margin:0;font-size:15px;line-height:1.5}@media(max-width:900px){.pf{grid-template-columns:minmax(0,1fr)}.pf li:not(:last-child):after{content:"\\2193";right:auto;left:50%;top:auto;bottom:-29px;transform:translateX(-50%)}.pfn{grid-template-columns:minmax(0,1fr)}}</style><ol class="pf"><li><b>Your records</b>Invoices, roster and client list. Keel reads them only after you agree, and never writes back.</li><li class="in"><b>Names are hidden</b>Names, emails, phone numbers and addresses are swapped for codes before the checks run.</li><li class="in"><b>Keel checks</b>It looks for missed bills, deadlines and duplicates. It works with the codes, not the names.</li><li><b>A person decides</b>When Keel is not sure, it asks you. You make every change yourself, in your own system.</li></ol><div class="pfn"><p><b>What is kept:</b> an encrypted report, for a limited time. The files you send are deleted after the scan. Your data never trains a model.</p><p><b>Not done yet:</b> Keel has no independent security test and no ISO 27001 certificate. Until the Australian-hosted service opens, please use made-up data only.</p></div>';
  var HIST = [], WHO = 'You', HKEY = 'keel-history', was = null, HMAX = 300;
  var copyWS = function () { return JSON.parse(JSON.stringify({status: WS.status || {}, received: WS.received || {}})); };
  var stName = function (s) { return STNAME[s] || 'To do'; };
  function what(x) {
    if (x.a === 'opened') return 'Opened it';
    if (x.a === 'status') return 'Changed it from <b>' + esc(stName(x.f)) + '</b> to <b>' + esc(stName(x.t)) + '</b>';
    if (x.a === 'note') return x.t === 'added' ? 'Added a note' : x.t === 'removed' ? 'Removed the note' : 'Changed the note';
    return (x.a === 'received' ? 'Recorded <b>' : 'Took back the record of <b>') + money(x.v) + '</b> received';
  }
  function problem(k) { var t = k.slice(k.indexOf(':') + 1); return t === 'money' ? 'Money received' : t.indexOf('incident:') === 0 ? 'Ongoing problem since ' + day(t.slice(-10)) : LABEL(t); }
  function when(t) { var d = new Date(t); return isNaN(d) ? '' : d.toLocaleString('en-AU', {day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit'}); }
  function keep(rows) {
    var t = new Date().toISOString(); rows.forEach(function (x) { x.at = t; HIST.unshift(x); }); HIST = HIST.slice(0, HMAX);
    try { localStorage.setItem(HKEY, JSON.stringify(HIST)); } catch (e) { /* private mode: keep going */ }
  }
  function diff(a, b) {                                          // the same rules as platform/history.py
    var out = [], keys = function (x, y) { return Object.keys(Object.assign({}, x, y)).sort(); };
    keys(a.status, b.status).forEach(function (k) {
      var p = a.status[k] || {}, n = b.status[k] || {}, s0 = p.s || 'open', s1 = n.s || 'open', n0 = p.note || '', n1 = n.note || '';
      if (s0 !== s1) out.push({k: k, a: 'status', f: s0, t: s1});
      if (n0 !== n1) out.push({k: k, a: 'note', t: !n0 ? 'added' : !n1 ? 'removed' : 'changed'});
    });
    keys(a.received, b.received).forEach(function (g) {
      var p = a.received[g] || [], n = b.received[g] || [], i = 0;
      while (i < Math.min(p.length, n.length) && String(p[i]) === String(n[i])) i++;
      p.slice(i).forEach(function (r) { out.push({k: g + ':money', a: 'undone', v: r[1]}); });
      n.slice(i).forEach(function (r) { out.push({k: g + ':money', a: 'received', v: r[1]}); });
    });
    return out;
  }
  function loadHistory() {
    if (wsMode === 'account') return fetch('/app/api/history', {credentials: 'same-origin', cache: 'no-store'}).then(function (r) { return r.ok ? r.json() : Promise.reject(r); })
      .then(function (d) { HIST = d.rows || []; WHO = d.who || 'You'; }).catch(function () { /* keep what is on screen */ }).then(historyPage);
    historyPage();
  }
  document.addEventListener('keel-saved', function () {
    if (wsMode !== 'account') { var n = copyWS(); keep(diff(was || {status: {}, received: {}}, n)); was = n; }
    loadHistory();
  });
  function opened(et) {
    var k = stKey(et), today = new Date().toDateString();
    if (wsMode === 'account') { fetch('/app/api/history/opened', {method: 'POST', credentials: 'same-origin', headers: {'Content-Type': 'application/json', 'X-Keel-CSRF': SESSION.csrf}, body: JSON.stringify({k: k})}).then(loadHistory, function () {}); return; }
    if (!HIST.some(function (x) { return x.a === 'opened' && x.k === k && new Date(x.at).toDateString() === today; })) keep([{k: k, a: 'opened'}]);
    historyPage();
  }
  var mine = function (x) { return D.businesses.indexOf(x.k.slice(0, x.k.indexOf(':'))) >= 0; };
  function rowsHtml(list) {
    return '<div class="dwrap"><table class="dtab stack"><thead><tr><th scope="col">When</th><th scope="col">Who</th><th scope="col">Problem</th><th scope="col">What happened</th></tr></thead><tbody>' + list.map(function (x) {
      return '<tr><td>' + esc(when(x.at)) + '</td><td data-l="Who">' + esc(x.w || WHO) + '</td><td data-l="Problem"><b>' + esc(problem(x.k)) + '</b><span class="w">' + esc(x.k.slice(0, x.k.indexOf(':'))) + '</span></td><td data-l="What happened">' + what(x) + '</td></tr>';
    }).join('') + '</tbody></table></div>';
  }
  function historyPage() {
    var el = q('.body', hist), list = HIST.filter(mine), acc = wsMode === 'account', open = el.contains(document.activeElement) && document.activeElement.id;
    el.innerHTML = '<div class="dcard"><div class="dcta" style="margin:0 0 14px"><div><h3>Every step, with who and when</h3><p class="sub" style="margin:0">Keel adds a line when someone opens a problem, changes how it is going, writes a note or records money. ' +
      (acc ? (TEAM ? 'Everyone in your team is listed. ' : '') + 'Lines cannot be edited. They go only if the Owner deletes the workspace.' : 'You are not signed in, so this list stays in this browser and is easy to clear. With an account, Keel keeps it for you and lines cannot be edited.') + '</p></div>' +
      (list.length ? '<button type="button" class="dbtn" id="histdl">Download the list</button>' : '') + '</div>' +
      (list.length ? rowsHtml(list.slice(0, 200)) + (list.length > 200 ? '<p class="dnote">Showing the latest 200. The download has more.</p>' : '') :
        '<p class="sub" style="margin:0 0 12px"><b>Nothing yet.</b> Go to Today and press Show me how. What you do will appear here.</p><button type="button" class="dbtn" data-goto="overview">Go to Today</button>') +
      '<p class="dnote">It shows what was done in Keel, not in Xero or your bank. The words in a note stay in the note.</p></div>';
    if (open && q('#' + open)) q('#' + open).focus({preventScroll: true});
    document.dispatchEvent(new Event('keel-history'));
  }
  document.addEventListener('click', function (e) {
    if (e.target.id === 'histdl') {
      if (wsMode === 'account') { location.href = '/app/history.csv'; return; }
      download('keel-history.csv', [['when_utc', 'who', 'business', 'problem', 'what_happened']].concat(HIST.filter(mine).map(function (x) { return [x.at, WHO, x.k.slice(0, x.k.indexOf(':')), problem(x.k), what(x).replace(/<[^>]+>/g, '')]; })));
    }
    var b = e.target.closest && e.target.closest('button.expand[data-et]'); if (b && S.open.has(b.getAttribute('data-et'))) opened(b.getAttribute('data-et'));
  });
  q('.body', prot).innerHTML = '<div class="dcard"><h3>From your records to your decision</h3><p class="sub">The two steps with a green border run inside Keel.</p>' + PROTECT + '</div>';
  if (wsMode !== 'account') {                                    // what was saved before this visit, so only new steps are added
    try { was = JSON.parse(localStorage.getItem('keel-ws') || 'null'); HIST = JSON.parse(localStorage.getItem(HKEY) || '[]'); } catch (e) { HIST = []; }
    was = {status: (was || {}).status || {}, received: (was || {}).received || {}}; if (!Array.isArray(HIST)) HIST = [];
  }
  loadHistory();

  function paint() { [overview, pick, moneyPage, fundingPage, marginPage, cashPage, trends, tidyFindings, foldCompliance, steps].forEach(function (f) { try { f(); } catch (e) { if (window.console) console.error('director', f.name, e); } }); document.dispatchEvent(new Event('keel-painted')); }
  /* how many urgent items each page holds, for the badges in the menu */
  function urgent() { var n = {}; if (!snap().l) return n; decisions().forEach(function (x) { if (x.level === 'critical') n[x.go] = (n[x.go] || 0) + 1; }); return n; }
  exec.addEventListener('toggle', function (e) { if (e.target.id === 'morenum') OPEN.morenum = e.target.open; }, true);
  document.addEventListener('click', function (e) {
    var yb = e.target.closest && e.target.closest('button[data-why]');
    if (yb) { var yt = yb.getAttribute('data-why'); OPEN.why = OPEN.why === yt ? null : yt; overview(); trends(); [].some.call(document.querySelectorAll('button[data-why]'), function (x) { if (x.getAttribute('data-why') === yt) { x.focus(); return true; } }); return; }
    if (e.target.closest && e.target.closest('button[data-list]')) { OPEN.list = !OPEN.list; overview(); var lb = q('button[data-list]'); if (lb) lb.focus(); return; }
    var b = e.target.closest && e.target.closest('button[data-inc]');
    if (b) { setStatus(b.getAttribute('data-inc'), {s: b.getAttribute('data-to')}); if (b.getAttribute('data-to') === 'open') delete WS.status[stKey(b.getAttribute('data-inc'))]; paint(); if (typeof say === 'function') say('Incident updated.'); }
  });
  if (q('#ftab')) q('#ftab').addEventListener('click', function (e) {          // the whole description opens the row, not only the small button
    var c = e.target.closest('tr:not(.detail)>td:nth-child(2)'); if (c && !String(getSelection())) c.parentNode.querySelector('button.expand').click();
  });
  document.addEventListener('submit', function (e) {
    if (e.target.id !== 'gotf') return; e.preventDefault();
    var i = q('#gotv'), n = Math.round(parseFloat(i.value.replace(/[$,\s]/g, '')) * 100) / 100;
    if (!(n > 0 && n <= 1e7)) { q('#gote').textContent = 'Please type an amount in dollars, like 1,250.'; i.focus(); return; }
    var r = WS.received || (WS.received = {}), t = new Date(), iso = new Date(t - t.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
    (r[S.b] = r[S.b] || []).push([iso, n]); saveWS(); overview(); if (typeof say === 'function') say(money(n) + ' recorded.'); q('#gotv').focus({preventScroll: true});
  });
  document.addEventListener('click', function (e) {
    if (e.target.id !== 'gotu') return; got().pop(); if (!got().length) delete WS.received[S.b]; saveWS(); overview(); q('#gotv').focus({preventScroll: true});
  });
  window.KeelDirector = {paint: paint, urgent: urgent, opened: opened, historyOf: function (et) { var k = stKey(et); return HIST.filter(function (x) { return x.k === k; }).slice(0, 5).map(function (x) { return '<li>' + esc(when(x.at)) + ' \u00b7 ' + esc(x.w || WHO) + ' \u00b7 ' + what(x) + '</li>'; }).join(''); }, askReceived: function () { setTimeout(function () { var g = q('#got'); if (!g) return; g.scrollIntoView({block: 'center'}); q('#gotv').focus({preventScroll: true}); }, 80); }};
  var baseF = window.findings; window.findings = function () { var r = baseF.apply(this, arguments); tidyFindings(); return r; };
  var base = window.render;
  window.render = function () { var r = base.apply(this, arguments); paint(); return r; };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', paint); else paint();
  window.addEventListener('load', function () { setTimeout(paint, 50); });
})();

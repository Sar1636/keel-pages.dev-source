/* Keel dashboard behaviour: the "Fix this" panel, one section at a time (with "Show all sections" and a "More" list), and a
   short first screen on phones. The numbers are drawn by director.js. Reads only the data the page already holds. */
(function () {
  'use strict';
  if (typeof D === 'undefined' || typeof S === 'undefined' || typeof snap !== 'function') return;
  if (typeof PREVIEW !== 'undefined' && PREVIEW) return;

  var DONE = {resolved: 1, not_an_issue: 1};
  var q = function (s, r) { return (r || document).querySelector(s); };
  var qa = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = function () { return window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches; };
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode: keep going */ } }
  };

  var ADVCSS = ['fix', 'history', 'protect', 'funding', 'cash', 'margin', 'pulse', 'live-demo', 'portfolio', 'compare', 'ai', 'evidence', 'quality', 'about'].map(function (i) { return '.secnav a[href="#' + i + '"]'; }).join(',') + '{display:none!important}';
  var css = document.createElement('style');
  css.textContent =
    '.tabhid{position:relative!important;display:block!important;height:0!important;overflow:hidden!important;visibility:hidden!important;margin-top:0!important;margin-bottom:0!important;padding-top:0!important;padding-bottom:0!important;border:0!important}' +
    ADVCSS + '.secnav .moresel{flex:0 0 auto;align-self:center;min-height:36px;margin-left:6px;padding:0 8px;border:1px solid var(--line);border-radius:10px;background:var(--card);color:var(--ink);font:inherit;font-size:14px;font-weight:600}' +
    '.secnav .moresel.on{border-color:var(--acc);color:var(--acc)}' +
    
    'body{padding-bottom:0!important}body:has(.askbar.open){padding-bottom:84px!important}.askbar{display:none!important}.askbar.open{display:block!important;bottom:0!important}' +
    '@media(min-width:701px){.secnav .moresel{display:none!important}}@media(max-width:700px){#morebtn,#morepanel{display:none!important}}#morebtn{flex:0 0 auto;align-self:center;min-height:36px;margin-top:-3px;margin-left:4px;padding:0 14px;border:1px solid transparent;border-radius:10px;background:none;color:var(--muted);font:inherit;font-size:14px;font-weight:600;cursor:pointer}#morebtn:hover,#morebtn[aria-expanded=true]{background:var(--soft);color:var(--ink)}#morebtn.on{color:var(--acc);border-color:var(--acc)}#morebtn:focus-visible,#morepanel button:focus-visible{outline:3px solid var(--ink);outline-offset:-3px}' +
    '#morepanel{position:absolute;top:100%;left:0;right:0;z-index:36;background:var(--card);border-bottom:1px solid var(--line);box-shadow:0 14px 30px rgba(10,25,40,.16)}#morepanel[hidden]{display:none}#morepanel .g{max-width:var(--page,1200px);margin:0 auto;padding:18px var(--gutter,16px) 20px;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:20px}#morepanel h3{margin:0 0 6px;padding:0 10px;font-size:14px;color:var(--muted);font-weight:600}#morepanel button{display:block;width:100%;text-align:left;padding:9px 10px;min-height:44px;border:0;border-radius:10px;background:none;color:var(--ink);font:inherit;cursor:pointer}#morepanel button:hover{background:var(--soft)}#morepanel button b{display:block;font-size:15px;font-weight:600}#morepanel button span{display:block;font-size:14px;color:var(--muted);line-height:1.35}#morepanel button[aria-current]{background:var(--soft)}@media(max-width:1000px){#morepanel .g{grid-template-columns:repeat(2,minmax(0,1fr))}}@media print{#morepanel,#morebtn{display:none!important}}' +
    '#askfab{flex:0 0 auto;margin-left:auto;align-self:center;min-height:36px;padding:0 16px;border-radius:999px;border:1px solid var(--acc);background:var(--acc);color:var(--card);font:inherit;font-size:15px;font-weight:600;cursor:pointer}#askfab:focus-visible,.moresel:focus-visible{outline:3px solid var(--ink);outline-offset:-3px}@media print{#askfab{display:none}}' +
    /* wide screens: every page in a menu on the left, in the same groups as the More list. Narrower screens keep the row, phones keep one list. */
    '#side{display:none}.ug{display:inline-block;padding:2px 9px;border-radius:999px;background:#fbe3e3;color:#8a1c1c;font-size:13px;font-weight:700;white-space:nowrap}:root[data-theme=dark] .ug,:root[data-theme=dark] .secnav a[data-ug]::after{background:#4a2224;color:#ffd0cc}' +
    '.secnav a[data-ug]::after{content:attr(data-ug);margin-left:7px;padding:1px 8px;border-radius:999px;background:#fbe3e3;color:#8a1c1c;font-size:13px;font-weight:700}' +
    '.me{display:inline-flex;align-items:center;gap:10px;flex:none;min-height:44px;padding:3px 16px 3px 4px;border-radius:999px;background:var(--soft);color:var(--ink);text-decoration:none;line-height:1.2}.me i{width:36px;height:36px;border-radius:50%;display:grid;place-items:center;flex:none;background:#99d5cf;color:#0c3331;font-style:normal;font-size:14px;font-weight:700}.me b{display:block;max-width:16ch;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:15px;font-weight:600}.me small{display:block;font-size:13px;color:var(--muted)}.me:hover{filter:brightness(1.12)}.me:focus-visible{outline:3px solid var(--focus,#c98a12);outline-offset:2px}@media(max-width:1180px){.me{padding:3px;background:none}.me span{display:none}}@media(max-width:480px){.me{display:none}}@media print{.me{display:none!important}}' +
    '@media screen and (min-width:1100px){body.hasside .secnav{display:none}body.hasside #side{display:flex;flex-direction:column;position:fixed;left:0;top:var(--side-top,64px);bottom:0;width:256px;box-sizing:border-box;padding:16px 14px 20px;overflow-y:auto;background:var(--card);border-right:1px solid var(--line);z-index:30}' +
    '#side h3{margin:16px 0 4px;padding:0 12px;font-size:14px;font-weight:600;color:var(--muted)}#side ul{list-style:none;margin:0;padding:0}#side a,#side .sb{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;box-sizing:border-box;min-height:40px;padding:4px 12px;border:0;border-radius:10px;background:none;color:var(--ink);font:inherit;font-size:15px;font-weight:500;line-height:1.3;text-align:left;text-decoration:none;cursor:pointer}#side a:hover,#side .sb:hover{background:var(--soft)}#side a[aria-current]{background:var(--acc);color:var(--card);font-weight:600}#side a:focus-visible,#side .sb:focus-visible{outline:3px solid var(--ink);outline-offset:-3px}#side #askfab{margin:18px 0 0;align-self:stretch;min-height:44px;flex:none}' +
    'body.hasside .kbar .in,body.hasside .demobar .in{max-width:none!important;padding-left:22px!important;padding-right:22px!important}body.hasside>:is([role=group],[role=status]):not(#ticker)>div{max-width:none!important;padding-left:22px!important;padding-right:22px!important}body.hasside>.wrap{margin-left:calc(256px + max(0px,(100vw - 256px - var(--page,1200px)) / 2))!important;padding-left:clamp(20px,2.6vw,40px)!important;padding-right:clamp(20px,2.6vw,40px)!important}body.hasside .askbar{left:256px}body.hasside>.kfoot{margin-left:256px!important}body.hasside>.kfoot .in{padding:0 clamp(20px,2.6vw,40px)}' +
    'body.hasside .dhero{grid-template-columns:minmax(0,5fr) minmax(0,7fr)}body.hasside #compare .grid2{grid-template-columns:repeat(auto-fit,minmax(min(100%,520px),1fr))}body.hasside .dhero .big{font-size:clamp(28px,2.6vw,42px)}}' +
    '@media screen and (min-width:1100px) and (max-width:1419px){body.hasside[data-tab=overview] #pick{justify-self:start;margin-top:10px}body.hasside[data-tab=overview] :is(#sub,#asof){max-width:none!important}}@media screen and (min-width:1420px) and (max-width:1499px){body.hasside[data-tab=overview] :is(#sub,#asof){max-width:490px!important}}' +
    'body.nofin .secnav a[href="#funding"],body.nocomp .secnav a[href="#compliance"]{display:none!important}' +
    /* phones: one pick list instead of a strip that runs off the screen, and a shorter header */
    '@media(max-width:700px){.secnav .in{overflow:visible;gap:10px;padding-top:6px;padding-bottom:6px}.secnav a{display:none!important}.secnav .moresel{flex:1 1 auto;min-width:0;min-height:44px;margin:0;font-size:16px}#askfab{min-height:44px;font-size:16px}.kbar .hdr .searchbtn,.kbar .hdrexport{display:none!important}.kbar .in .brandbox{flex:1 1 auto!important;width:auto!important}.kbar .in .hdr{flex:0 0 auto!important;width:auto!important}}' +
    '#fixdlg{width:min(640px,calc(100vw - 24px));max-height:calc(100vh - 24px);border:1px solid var(--line);border-radius:16px;padding:0;background:var(--card);color:var(--ink)}' +
    '#fixdlg::backdrop{background:rgba(10,20,40,.55)}#fixdlg .fx{padding:20px 22px;overflow:auto;max-height:calc(100vh - 28px)}' +
    '#fixdlg h2{margin:0 0 4px;font-size:20px}#fixdlg .fxv{font-size:22px;font-weight:700;margin:6px 0}' +
    '#fixdlg ul.steps{list-style:none;margin:8px 0;padding:0;display:flex;flex-direction:column;gap:8px}' +
    '#fixdlg ul.steps label{display:flex;gap:10px;align-items:flex-start;min-height:32px;cursor:pointer}' +
    '#fixdlg ul.steps input{margin-top:3px;width:20px;height:20px;flex:none}' +
    '#fixdlg ul.steps input:checked+span{text-decoration:line-through;color:var(--muted)}' +
    '#fixdlg .fxrow{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:14px}' +
    '#fixdlg .fxb{min-height:44px;padding:0 16px;border-radius:10px;border:1px solid var(--line);background:var(--card);color:var(--ink);font:inherit;font-weight:600;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center}' +
    '#fixdlg .fxb.p{background:var(--acc);border-color:var(--acc);color:var(--card)}' +
    '#fixdlg select,#fixdlg textarea{font:inherit;color:inherit;background:var(--card);border:1px solid var(--line);border-radius:8px;padding:8px;width:100%;box-sizing:border-box}' +
    '#fixdlg select{min-height:44px;width:auto}' +
    '@media print{.tabhid{all:revert}.ctlwrap>summary,#fixdlg{display:none!important}}';
  document.head.appendChild(css);

  var ADV = [['fix', 'How to fix it'], ['history', 'Who did what'], ['pulse', 'Early warnings'], ['portfolio', 'All your businesses'], ['compare', 'Compare two weeks'], ['live-demo', 'Run a live demo scan'], ['protect', 'How your data is protected'], ['ai', 'AI readiness'], ['evidence', 'Data quality'], ['quality', 'How accurate is Keel?'], ['about', 'About Keel'], ['funding', 'Funding (preview)'], ['cash', 'Cash flow (preview)'], ['margin', 'Your properties (preview)']];
  function say2(t) { if (typeof say === 'function') say(t); }

  /* the decisions list (director.js) opens the Fix this panel and jumps between sections */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('button[data-fix]');
    if (b) openFix(b.getAttribute('data-fix'), b);
    var t = e.target.closest && e.target.closest('button[data-goto]');
    if (t) { setTab(t.getAttribute('data-goto'), true); if (t.dataset.fold) showFold(t.dataset.fold, t.dataset.rec); }
  });
  function showFold(name, rec) {
    setTimeout(function () {
      var d = qa('#cmp details.dsec').filter(function (x) { return x.querySelector('summary').textContent.indexOf(name) === 0; })[0]; if (!d) return;
      d.open = true; qa('tr.found').forEach(function (r) { r.classList.remove('found'); });
      var r = rec && qa('tbody tr', d).filter(function (x) { return x.cells[0] && x.cells[0].textContent.trim().split('-').pop() === rec; })[0];
      if (r) r.classList.add('found');
      var to = r || d; to.setAttribute('tabindex', '-1'); to.scrollIntoView({block: r ? 'center' : 'start', behavior: reduce() ? 'auto' : 'smooth'}); to.focus({preventScroll: true});
    }, 60);
  }
  function paintBrief() { if (window.KeelDirector) window.KeelDirector.paint(); }

  /* ---------------- the Fix this panel ---------------- */
  var dlg, fixEt, lastBtn;
  function stepKey(et, i) { return S.b + '|' + et + '|' + i; }
  function openFix(et, btn) {
    fixEt = et; lastBtn = btn || document.activeElement;
    if (!dlg) {
      dlg = document.createElement('dialog'); dlg.id = 'fixdlg'; dlg.setAttribute('aria-labelledby', 'fixh');
      document.body.appendChild(dlg);
      dlg.addEventListener('close', function () { if (lastBtn && lastBtn.isConnected) lastBtn.focus(); });
      dlg.addEventListener('click', function (e) {
        if (e.target === dlg) { dlg.close(); return; }
        if (e.target.closest('[data-close]')) dlg.close();
        if (e.target.closest('[data-resolve]')) { setStatus(fixEt, {s: 'resolved'}); afterChange('nice work, marked as done'); var r0 = snap().f.filter(function (x) { return x[0] === fixEt; })[0]; if (r0 && r0[5] && window.KeelDirector && window.KeelDirector.askReceived) { dlg.close(); setTab('overview'); window.KeelDirector.askReceived(); } }
        if (e.target.closest('[data-open]')) { dlg.close(); openInFindings(fixEt); }
        var sv = e.target.closest('[data-savenote]');
        if (sv) { setStatus(fixEt, {note: q('#fixnote', dlg).value.trim().slice(0, 1000)}); afterChange('note saved'); }
      });
      dlg.addEventListener('change', function (e) {
        var cb = e.target.closest('input[data-step]');
        if (cb) { var m = store.get('keel-fixsteps', {}); if (cb.checked) m[cb.getAttribute('data-step')] = 1; else delete m[cb.getAttribute('data-step')]; store.set('keel-fixsteps', m); progress(); return; }
        var sel = e.target.closest('select#fixst');
        if (sel) { setStatus(fixEt, {s: sel.value}); afterChange('status updated'); }
      });
    }
    paintFix(); dlg.showModal(); if (window.KeelDirector) window.KeelDirector.opened(et);
    var h = q('#fixh', dlg); if (h) h.focus();
  }
  function afterChange(msg) {
    say2(LABEL(fixEt) + ': ' + msg + '.');
    if (typeof findings === 'function') findings();
    paintBrief(); paintFix(true);
  }
  function progress() {
    var boxes = qa('input[data-step]', dlg), done = boxes.filter(function (b) { return b.checked; }).length, p = q('#fixprog', dlg);
    if (p) p.textContent = boxes.length ? done + ' of ' + boxes.length + ' done' + (done === boxes.length ? '. Great, that is all of them.' : done ? '. Keep going.' : '') : '';
  }
  function paintFix(keepScroll) {
    var s = snap(), f = s.f.filter(function (x) { return x[0] === fixEt; })[0];
    if (!f) { dlg.close(); return; }
    var pb = D.playbooks && D.playbooks[fixEt], st = stOf(fixEt), done = store.get('keel-fixsteps', {});
    var steps = pb && pb.steps ? pb.steps : [];
    var h = '<div class="fx"><h2 id="fixh" tabindex="-1">' + esc(LABEL(fixEt)) + '</h2>' +
      '<p style="margin:0;color:var(--muted)">' + esc(S.b) + ' · week of ' + esc(human(D.weeks[S.w])) + '</p>' +
      '<div class="fxv">' + (f[5] ? 'Up to ' + esc(money(f[5])) + ' to sort out' : 'No money at stake') + ' · ' + esc(NUM.format(f[1])) + ' records</div>' +
      '<p style="margin:0 0 10px">' + esc(f[2]) + '</p>' +
      '<h3 style="margin:14px 0 4px;font-size:16px">' + (pb ? esc(pb.title) : 'Steps') + '</h3>';
    if (steps.length) {
      h += '<ul class="steps">' + steps.map(function (x, i) {
        var k = stepKey(fixEt, i);
        return '<li><label><input type="checkbox" data-step="' + esc(k) + '"' + (done[k] ? ' checked' : '') + '><span>' + esc(x) + '</span></label></li>';
      }).join('') + '</ul><p class="small" id="fixprog" style="margin:0;color:var(--muted)"></p>' +
        (pb.reviewed ? '<p class="small" style="margin:4px 0 0;color:var(--muted)">Playbook status: ' + esc(pb.reviewed) + '</p>' : '');
    } else h += '<p style="margin:0;color:var(--muted)">We don\'t have steps for this one yet. Open the detail to see what we spotted.</p>';
    h += '<div style="margin-top:16px"><label for="fixst" style="font-weight:600">How is it going?</label><br>' +
      '<select id="fixst"' + (MAY.edit ? '' : ' disabled') + '>' + STATUSES.map(function (x) { return '<option value="' + x[0] + '"' + (st.s === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select></div>' +
      (MAY.edit ? '' : '<p class="small" style="margin:6px 0 0;color:var(--muted)">Your role can look but not change this.</p>') + '<div style="margin-top:12px"' + (MAY.edit ? '' : ' hidden') + '><label for="fixnote" style="font-weight:600">Leave yourself a note <span style="font-weight:400;color:var(--muted)">(only you can see it)</span></label>' +
      '<textarea id="fixnote" rows="2" maxlength="1000">' + esc(st.note || '') + '</textarea>' +
      '<button type="button" class="fxb" data-savenote style="margin-top:6px">Save note</button></div><div id="fixhist"></div>' +
      '<div class="fxrow">' + (MAY.edit ? '<button type="button" class="fxb p" data-resolve>It\'s done</button>' : '') +
      '<button type="button" class="fxb" data-open>See more detail</button>' +
      '<a class="fxb" href="/app/scans/latest">See the records</a>' +
      '<button type="button" class="fxb" data-close>Close</button></div>' +
      '<p class="small" style="margin:12px 0 0;color:var(--muted)">Keel only looks, it never touches your records or sends claims. These steps are for you or your bookkeeper.</p></div>';
    var sc = dlg.firstElementChild ? dlg.firstElementChild.scrollTop : 0;
    dlg.innerHTML = h; progress(); paintHist();
    if (keepScroll && dlg.firstElementChild) dlg.firstElementChild.scrollTop = sc;
  }
  function paintHist() {
    var b = dlg && q('#fixhist', dlg); if (!b || !window.KeelDirector) return;
    var li = window.KeelDirector.historyOf(fixEt);
    b.innerHTML = li ? '<h3 style="margin:16px 0 4px;font-size:16px">What has happened so far</h3><ul style="margin:0;padding-left:20px;line-height:1.6;font-size:15px">' + li + '</ul>' : '';
  }
  document.addEventListener('keel-history', paintHist);
  function openInFindings(et) {
    setTab('findings', false);
    S.open.add(et); if (typeof findings === 'function') findings();
    setTimeout(function () { var r = q('button.expand[data-et="' + et + '"]'); if (r) { r.scrollIntoView({block: 'center'}); r.focus(); } }, 60);
  }

  /* ---------------- one section at a time ---------------- */
  var main = q('#main') || q('main'), tabs = [], active = 'overview', all = store.get('keel-dash-all', false), nav, showBtn;
  function sections() { return main ? qa(':scope > section[id]', main) : []; }
  function sectionOf(el) { return el && el.closest ? el.closest('main > section[id]') : null; }
  function setTab(id, scrollTop) {
    var secs = sections(), t = secs.filter(function (s) { return s.id === id; })[0];
    if (!t) return;
    active = id;
    if (all && scrollTop) { all = false; store.set('keel-dash-all', false); if (showBtn) fillMore(showBtn); }   // choosing a page always opens that page, never a place on the long one
    if (all) { t.scrollIntoView({behavior: reduce() ? 'auto' : 'smooth', block: 'start'}); return; }
    applyTabs();
    if (scrollTop) {                                     // start at the top at once: nothing slides, and the header and side menu stay where they are
      var over = 0, el = q('header.kbar'); while (el && (el = el.previousElementSibling)) if (!/fixed|absolute/.test(getComputedStyle(el).position)) over += el.offsetHeight;
      window.scrollTo({top: Math.min(scrollY, over), behavior: 'instant'}); placeSide();
      var h = q('h2', t); if (h) { h.setAttribute('tabindex', '-1'); h.focus({preventScroll: true}); }
    }
    say2((qa('.secnav a').filter(function (a) { return a.getAttribute('href') === '#' + id; })[0] || {textContent: id}).textContent + ' section.');
  }
  function applyTabs() {
    document.body.setAttribute('data-tab', all ? 'overview' : active);
    sections().forEach(function (s) {
      var hide = !all && s.id !== active;
      s.classList.toggle('tabhid', hide);
      if (hide) s.setAttribute('aria-hidden', 'true'); else s.removeAttribute('aria-hidden');
    });
    paintCurrent(); paintSide();
  }
  function paintCurrent() {
    var ms = q('.moresel'); if (ms && PHONE.matches) { ms.value = all ? '*' : active; ms.classList.add('on'); } else if (ms) { var a0 = ADV.filter(function (x) { return x[0] === active; })[0]; if (mb) { mb.textContent = (!all && a0 ? 'More: ' + a0[1] : 'More') + ' \u25BE'; mb.classList.toggle('on', !all && !!a0); } }
    if (all) return;
    qa('.secnav a').forEach(function (a) {
      var on = a.getAttribute('href') === '#' + active, is = a.hasAttribute('aria-current');
      if (on && !is) a.setAttribute('aria-current', 'true'); else if (!on && is) a.removeAttribute('aria-current');
    });
  }
  var PHONE = matchMedia('(max-width:700px)');
  var MAIN = [['overview', 'Today'], ['money', 'Money'], ['findings', 'What we found'], ['compliance', 'Compliance']];
  /* sections that would be empty for this person's data are left out */
  function has(id) {
    if ((id === 'funding' || id === 'cash' || id === 'margin') && !(D.finance && D.finance.by && D.finance.by[S.b])) return false;
    if (id === 'compliance' && !(D.compliance && D.compliance.by && D.compliance.by[S.b])) return false;
    return !!q('#' + id);
  }
  function fillMore(sel) {
    var o = function (x) { return has(x[0]) ? '<option value="' + x[0] + '">' + x[1] + '</option>' : ''; };
    document.body.classList.toggle('nofin', !has('funding')); document.body.classList.toggle('nocomp', !has('compliance'));
    sel.setAttribute('aria-label', PHONE.matches ? 'Choose a page' : 'More pages');
    sel.innerHTML = (PHONE.matches ? MAIN.map(o).join('') + '<optgroup label="More">' + ADV.map(o).join('') + '</optgroup>' : '<option value="">More</option>' + ADV.map(o).join('')) +
      '<option value="*">' + (all ? 'Show one page at a time' : 'Show everything on one page') + '</option>';
  }
  /* computers: the other pages open in one grouped panel, each with a line saying what it is for */
  var GROUPS = [
    ['See the trend', [['pulse', 'Early warnings', 'Changes that are not normal for you'], ['compare', 'Compare two weeks', 'What got better or worse'], ['portfolio', 'All your businesses', 'For groups with more than one']]],
    ['Get it done', [['fix', 'How to fix it', 'Every fix, most urgent first'], ['history', 'Who did what', 'Every step, with who and when'], ['live-demo', 'Run a live demo scan', 'Watch Keel check a set of books'], ['*', '', '']]],
    ['Can I trust it?', [['protect', 'How your data is protected', 'One picture, four steps'], ['quality', 'How accurate is Keel?', 'Every check, scored'], ['evidence', 'Data quality', 'How complete your records are'], ['ai', 'AI readiness', 'Which automations would be safe'], ['about', 'About Keel', 'The people, data and standards']]],
    ['Coming next', [['funding', 'Funding', 'Preview with invented numbers'], ['cash', 'Cash flow', 'Preview with invented numbers'], ['margin', 'Your properties', 'Preview with invented numbers']]]
  ];
  var mb, mp;
  function openMore(on, back) { if (!mb) return; if (on) paintMore(); mp.hidden = !on; mb.setAttribute('aria-expanded', String(on)); if (on) { var f = q('button', mp); if (f) f.focus(); } else if (back) mb.focus(); }
  function paintMore() {
    mp.innerHTML = '<div class="g">' + GROUPS.map(function (g) {
      var on = g[1].filter(function (x) { return x[0] === '*' || has(x[0]); }); return !on.length ? '' : '<div><h3>' + g[0] + '</h3>' + on.map(function (x) {
        return '<button type="button" data-more="' + x[0] + '"' + (!all && x[0] === active ? ' aria-current="page"' : '') + '><b>' + (x[0] === '*' ? (all ? 'Show one page at a time' : 'Show everything on one page') : x[1]) + '</b><span>' + (x[0] === '*' ? 'For printing, or if you prefer to scroll' : x[2]) + '</span></button>';
      }).join('') + '</div>';
    }).join('') + '</div>';
  }
  /* ---------------- the side menu, its urgent badges, and who is signed in ---------------- */
  var side, WIDE = matchMedia('(min-width:1100px)');
  function urgentBy() { return window.KeelDirector && window.KeelDirector.urgent ? window.KeelDirector.urgent() : {}; }
  function paintSide() {
    if (!side) return;
    var u = urgentBy(), link = function (x) { return '<li><a href="#' + x[0] + '"' + (!all && x[0] === active ? ' aria-current="page"' : '') + '><span>' + x[1] + '</span>' + (u[x[0]] ? '<span class="ug">' + u[x[0]] + ' urgent</span>' : '') + '</a></li>'; };
    var h = '<ul class="smain">' + MAIN.filter(function (x) { return has(x[0]); }).map(link).join('') + '</ul>' + GROUPS.map(function (g, i) {
      var on = g[1].filter(function (x) { return x[0] === '*' || has(x[0]); }); if (!on.length) return '';
      return '<h3 id="sg' + i + '">' + g[0] + '</h3><ul aria-labelledby="sg' + i + '">' + on.map(function (x) { return x[0] === '*' ? '<li><button type="button" class="sb" data-all="1">' + (all ? 'One page at a time' : 'Everything on one page') + '</button></li>' : link(x); }).join('') + '</ul>';
    }).join('');
    if (side.dataset.sig !== h) { var f = side.contains(document.activeElement) && document.activeElement.getAttribute('href'); side.dataset.sig = h; q('.sl', side).innerHTML = h; if (f) { var b = q('a[href="' + f + '"]', side); if (b) b.focus({preventScroll: true}); } }
    qa('.secnav a').forEach(function (a) { var n = u[a.getAttribute('href').slice(1)], t = n ? n + ' urgent' : null; if (a.getAttribute('data-ug') !== t) { if (t) a.setAttribute('data-ug', t); else a.removeAttribute('data-ug'); } });
    if (showBtn) qa('option', showBtn).forEach(function (o) { var m = MAIN.filter(function (x) { return x[0] === o.value; })[0]; if (m) o.textContent = m[1] + (u[m[0]] ? ' (' + u[m[0]] + ' urgent)' : ''); });
  }
  function placeSide() {
    var bar = q('header.kbar'), ask = q('#askfab'); if (!bar || !side) return;
    document.documentElement.style.setProperty('--side-top', Math.max(0, bar.getBoundingClientRect().bottom) + 'px');
    if (ask) { if (WIDE.matches && ask.parentNode !== side) side.appendChild(ask); else if (!WIDE.matches && nav && ask.parentNode !== nav) nav.appendChild(ask); }
  }
  function addSide(sel) {
    if (side) return;
    side = document.createElement('nav'); side.id = 'side'; side.setAttribute('aria-label', 'Dashboard pages'); side.innerHTML = '<div class="sl"></div>';
    nav.parentNode.after(side); document.body.classList.add('hasside');
    side.addEventListener('click', function (e) { if (e.target.closest('button[data-all]')) { sel.value = '*'; sel.dispatchEvent(new Event('change')); paintSide(); var b = q('button[data-all]', side); if (b) b.focus(); } });
    document.addEventListener('keel-painted', function () { fillMore(sel); paintCurrent(); paintSide(); });
    WIDE.addEventListener('change', function () { placeSide(); dispatchEvent(new Event('resize')); });
    addEventListener('scroll', function () { requestAnimationFrame(placeSide); }, {passive: true}); addEventListener('resize', placeSide);
    paintSide(); placeSide(); setTimeout(placeSide, 400); dispatchEvent(new Event('resize'));
  }
  function addMe() {
    var h = q('header.kbar #menu'); if (typeof SESSION === 'undefined' || !SESSION || !h || q('.me')) return;
    var n = (SESSION.name || SESSION.email || '').trim(), i = n.split(/[\s@.]+/).filter(Boolean).slice(0, 2).map(function (w) { return w.charAt(0).toUpperCase(); }).join('');
    var r = SESSION.seen_as ? 'Viewing as ' + SESSION.role : SESSION.role || '', a = document.createElement('a');
    a.className = 'me'; a.href = '/app/team'; a.setAttribute('aria-label', 'Signed in as ' + n + (r ? ', ' + r : '') + '. Open team and roles');
    a.innerHTML = '<i aria-hidden="true">' + esc(i) + '</i><span><b>' + esc(n) + '</b><small>' + esc(r) + '</small></span>'; h.before(a);
  }
  function addMore(sel) {
    mb = document.createElement('button'); mb.type = 'button'; mb.id = 'morebtn'; mb.textContent = 'More \u25BE'; mb.setAttribute('aria-expanded', 'false'); mb.setAttribute('aria-controls', 'morepanel');
    mp = document.createElement('div'); mp.id = 'morepanel'; mp.hidden = true; sel.before(mb); nav.parentNode.appendChild(mp);
    mb.addEventListener('click', function () { openMore(mp.hidden, true); });
    mp.addEventListener('click', function (e) { var b = e.target.closest('button[data-more]'); if (!b) return; openMore(false, true); sel.value = b.getAttribute('data-more'); sel.dispatchEvent(new Event('change')); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !mp.hidden) openMore(false, true); });
    document.addEventListener('click', function (e) { if (!mp.hidden && !mp.contains(e.target) && e.target !== mb) openMore(false); }, true);
    mp.addEventListener('focusout', function (e) { if (e.relatedTarget && !mp.contains(e.relatedTarget) && e.relatedTarget !== mb) openMore(false); });
  }
  function addShowAll() {
    nav = q('.secnav .in');
    if (!nav || q('.moresel', nav)) return !!nav;
    var more = document.createElement('select'); more.className = 'moresel'; more.setAttribute('aria-label', 'More sections');
    fillMore(more); PHONE.addEventListener('change', function () { fillMore(more); paintCurrent(); });
    more.addEventListener('change', function () {
      var v = more.value; if (!PHONE.matches) more.value = '';
      if (v === '*') {
        all = !all; store.set('keel-dash-all', all); applyTabs(); fillMore(more); paintCurrent();
        say2(all ? 'Showing all sections on one page.' : 'Showing one section at a time.');
      } else if (v) setTab(v, true);
    });
    new MutationObserver(paintCurrent).observe(nav, {subtree: true, attributes: true, attributeFilter: ['aria-current']});   // the page's own scroll marker must not override the open tab
    nav.appendChild(more); addMore(more);
    showBtn = more; addSide(more); addMe(); return true;
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || (all && !a.closest('#side,.secnav'))) return;
    var id = a.getAttribute('href').slice(1), t = id && document.getElementById(id);
    var s = sectionOf(t) || (t && t.matches && t.matches('main > section[id]') ? t : null);
    if (!s) return;
    e.preventDefault(); e.stopImmediatePropagation();
    var m = q('details.menu'); if (m && m.open) m.open = false;
    setTab(s.id, true);
    if (t !== s) setTimeout(function () { t.scrollIntoView({block: 'start'}); }, 40);
  }, true);
  var nativeSIV = Element.prototype.scrollIntoView;
  Element.prototype.scrollIntoView = function () {
    var s = sectionOf(this) || (this.matches && this.matches('main > section[id]') ? this : null), args = arguments, self = this;
    if (s && s.classList.contains('tabhid')) { active = s.id; applyTabs(); return setTimeout(function () { nativeSIV.apply(self, args); }, 30); }
    return nativeSIV.apply(this, args);
  };
  addEventListener('scroll', function () { if (!all) requestAnimationFrame(paintCurrent); }, {passive: true});

  /* ---------------- Ask Keel: a small button that opens the question box, so it never covers the page ---------------- */
  function askPad() {
    var a = q('.askbar'); if (!a || !nav || q('#askfab')) return;
    var b = document.createElement('button'); b.type = 'button'; b.id = 'askfab'; b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', 'askbar'); b.textContent = 'Ask Keel';
    nav.appendChild(b); placeSide();
    var set = function (on) { a.classList.toggle('open', on); b.setAttribute('aria-expanded', String(on)); b.textContent = on ? 'Close' : 'Ask Keel'; var i = q('input[type=text]', a); if (on && i) i.focus(); };
    b.addEventListener('click', function () { set(!a.classList.contains('open')); });
    a.addEventListener('keydown', function (e) { if (e.key === 'Escape') { set(false); b.focus(); } });
  }
  function fixLabels() {
    qa('button,a').forEach(function (b) {
      if ((b.textContent || '').trim() || b.getAttribute('aria-label') || b.getAttribute('aria-labelledby') || b.getAttribute('title')) return;
      var t = b.querySelector('svg title'); b.setAttribute('aria-label', t ? t.textContent : (b.id || b.className || 'Button').toString().replace(/[-_]/g, ' '));
    });
  }

  /* ---------------- start up, and follow render() ---------------- */
  function init() {
    askPad(); fixLabels();
    var tries = 0, t = setInterval(function () {   // structure.js builds the section bar a moment after load
      tries++; var ok = addShowAll();
      if (ok || tries > 40) { clearInterval(t); if (ok) { applyTabs(); askPad(); } }
    }, 100);
    setTimeout(function () { askPad(); fixLabels(); }, 1500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

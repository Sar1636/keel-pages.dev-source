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

  var ADVCSS = ['live-demo', 'portfolio', 'compare', 'ai', 'evidence', 'quality', 'about'].map(function (i) { return '.secnav a[href="#' + i + '"]'; }).join(',') + '{display:none!important}';
  var css = document.createElement('style');
  css.textContent =
    '.tabhid{position:relative!important;display:block!important;height:0!important;overflow:hidden!important;visibility:hidden!important;margin-top:0!important;margin-bottom:0!important;padding-top:0!important;padding-bottom:0!important;border:0!important}' +
    ADVCSS + '.secnav .moresel{flex:0 0 auto;align-self:center;min-height:36px;margin-left:6px;padding:0 8px;border:1px solid var(--line);border-radius:10px;background:var(--card);color:var(--ink);font:inherit;font-size:14px;font-weight:600}' +
    '.secnav .moresel.on{border-color:var(--acc);color:var(--acc)}' +
    
    '.ctlsum{display:none}details.ctlwrap{margin:0 0 10px}' +
    'details.ctlwrap>summary{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:48px;padding:0 14px;border:1px solid var(--line);border-radius:12px;background:var(--card);cursor:pointer;list-style:none;font-weight:600}' +
    'details.ctlwrap>summary::-webkit-details-marker{display:none}details.ctlwrap>summary .ctlsum{display:inline;color:var(--muted);font-weight:500;font-size:13px}details.ctlwrap[open]>summary{margin-bottom:10px}' +
    'body.hasask{padding-bottom:calc(var(--ask-h,0px) + 12px)}' +
    '#fixdlg{width:min(640px,calc(100vw - 24px));max-height:calc(100vh - 24px);border:1px solid var(--line);border-radius:16px;padding:0;background:var(--card);color:var(--ink)}' +
    '#fixdlg::backdrop{background:rgba(10,20,40,.55)}#fixdlg .fx{padding:20px 22px;overflow:auto;max-height:calc(100vh - 28px)}' +
    '#fixdlg h2{margin:0 0 4px;font-size:20px}#fixdlg .fxv{font-size:22px;font-weight:700;margin:6px 0}' +
    '#fixdlg ul.steps{list-style:none;margin:8px 0;padding:0;display:flex;flex-direction:column;gap:8px}' +
    '#fixdlg ul.steps label{display:flex;gap:10px;align-items:flex-start;min-height:32px;cursor:pointer}' +
    '#fixdlg ul.steps input{margin-top:3px;width:20px;height:20px;flex:none}' +
    '#fixdlg ul.steps input:checked+span{text-decoration:line-through;color:var(--muted)}' +
    '#fixdlg .fxrow{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:14px}' +
    '#fixdlg .fxb{min-height:44px;padding:0 16px;border-radius:10px;border:1px solid var(--line);background:var(--card);color:var(--ink);font:inherit;font-weight:600;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center}' +
    '#fixdlg .fxb.p{background:var(--acc);border-color:var(--acc);color:#fff}' +
    '#fixdlg select,#fixdlg textarea{font:inherit;color:inherit;background:var(--card);border:1px solid var(--line);border-radius:8px;padding:8px;width:100%;box-sizing:border-box}' +
    '#fixdlg select{min-height:44px;width:auto}' +
    '@media print{.tabhid{all:revert}.ctlwrap>summary,#fixdlg{display:none!important}}';
  document.head.appendChild(css);

  var ADV = [['live-demo', 'Run a live demo scan'], ['portfolio', 'All your businesses'], ['compare', 'Compare'], ['ai', 'AI readiness'], ['evidence', 'Data quality'], ['quality', 'Model quality'], ['about', 'About Keel']];
  function say2(t) { if (typeof say === 'function') say(t); }

  /* the decisions list (director.js) opens the Fix this panel and jumps between sections */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#exec button[data-fix]');
    if (b) openFix(b.getAttribute('data-fix'), b);
    var t = e.target.closest && e.target.closest('#exec button[data-goto]');
    if (t) setTab(t.getAttribute('data-goto'), true);
  });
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
        if (e.target.closest('[data-resolve]')) { setStatus(fixEt, {s: 'resolved'}); afterChange('nice work, marked as done'); }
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
    paintFix(); dlg.showModal();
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
      '<select id="fixst">' + STATUSES.map(function (x) { return '<option value="' + x[0] + '"' + (st.s === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select></div>' +
      '<div style="margin-top:12px"><label for="fixnote" style="font-weight:600">Leave yourself a note <span style="font-weight:400;color:var(--muted)">(only you can see it)</span></label>' +
      '<textarea id="fixnote" rows="2" maxlength="1000">' + esc(st.note || '') + '</textarea>' +
      '<button type="button" class="fxb" data-savenote style="margin-top:6px">Save note</button></div>' +
      '<div class="fxrow"><button type="button" class="fxb p" data-resolve>It\'s done</button>' +
      '<button type="button" class="fxb" data-open>See more detail</button>' +
      '<a class="fxb" href="/app/scans/latest">See the records</a>' +
      '<button type="button" class="fxb" data-close>Close</button></div>' +
      '<p class="small" style="margin:12px 0 0;color:var(--muted)">Keel only looks, it never touches your records or sends claims. These steps are for you or your bookkeeper.</p></div>';
    var sc = dlg.firstElementChild ? dlg.firstElementChild.scrollTop : 0;
    dlg.innerHTML = h; progress();
    if (keepScroll && dlg.firstElementChild) dlg.firstElementChild.scrollTop = sc;
  }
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
    if (all) { t.scrollIntoView({behavior: reduce() ? 'auto' : 'smooth', block: 'start'}); return; }
    applyTabs();
    if (scrollTop) {
      var top = (main.getBoundingClientRect().top + scrollY) - ((parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hdr-h')) || 110) + 12);
      window.scrollTo({top: Math.max(0, Math.min(top, scrollY > top ? top : scrollY)), behavior: reduce() ? 'auto' : 'smooth'});
      var h = q('h2', t); if (h) { h.setAttribute('tabindex', '-1'); h.focus({preventScroll: true}); }
    }
    say2((qa('.secnav a').filter(function (a) { return a.getAttribute('href') === '#' + id; })[0] || {textContent: id}).textContent + ' section.');
  }
  function applyTabs() {
    sections().forEach(function (s) {
      var hide = !all && s.id !== active;
      s.classList.toggle('tabhid', hide);
      if (hide) s.setAttribute('aria-hidden', 'true'); else s.removeAttribute('aria-hidden');
    });
    paintCurrent();
  }
  function paintCurrent() {
    var ms = q('.moresel'); if (ms) { var a0 = ADV.filter(function (x) { return x[0] === active; })[0]; ms.options[0].textContent = !all && a0 ? 'More: ' + a0[1] : 'More'; ms.classList.toggle('on', !all && !!a0); }
    if (all) return;
    qa('.secnav a').forEach(function (a) {
      var on = a.getAttribute('href') === '#' + active, is = a.hasAttribute('aria-current');
      if (on && !is) a.setAttribute('aria-current', 'true'); else if (!on && is) a.removeAttribute('aria-current');
    });
  }
  function addShowAll() {
    nav = q('.secnav .in');
    if (!nav || q('.moresel', nav)) return !!nav;
    var more = document.createElement('select'); more.className = 'moresel'; more.setAttribute('aria-label', 'More sections');
    more.innerHTML = '<option value="">More</option>' + ADV.map(function (x) { return q('#' + x[0]) ? '<option value="' + x[0] + '">' + x[1] + '</option>' : ''; }).join('') + '<option value="*">Show all sections on one page</option>';
    more.addEventListener('change', function () {
      var v = more.value; more.value = '';
      if (v === '*') {
        all = !all; store.set('keel-dash-all', all); applyTabs(); more.options[more.options.length - 1].textContent = all ? 'Show one section at a time' : 'Show all sections on one page';
        say2(all ? 'Showing all sections on one page.' : 'Showing one section at a time.');
      } else if (v) setTab(v, true);
    });
    if (all) more.options[more.options.length - 1].textContent = 'Show one section at a time';
    new MutationObserver(paintCurrent).observe(nav, {subtree: true, attributes: true, attributeFilter: ['aria-current']});   // the page's own scroll marker must not override the open tab
    nav.appendChild(more);
    showBtn = more; return true;
  }
  document.addEventListener('click', function (e) {
    if (all) return;
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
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

  /* ---------------- phone: keep the first screen short ---------------- */
  function wrapOne(el, title, sumId) {
    if (!el || el.closest('details.ctlwrap')) return;
    var d = document.createElement('details'); d.className = 'ctlwrap';
    var sm = document.createElement('summary'); sm.innerHTML = '<span>' + title + '</span><span class="ctlsum" id="' + sumId + '"></span>';
    el.before(d); d.appendChild(sm); d.appendChild(el);
  }
  function wrapControls() { wrapOne(q('.controls'), 'Look at another business or week', 'ctlsum'); }
  function paintCtl() { var e = q('#ctlsum'), e2 = q('#ctlsum2'); if (e) e.textContent = S.b + ' · week ' + (S.w + 1) + ' of ' + D.weeks.length; if (e2) e2.textContent = S.b; }
  function askPad() {
    var a = q('.askbar'); if (!a) return;
    document.body.classList.add('hasask');
    var set = function () { document.documentElement.style.setProperty('--ask-h', a.offsetHeight + 'px'); };
    set(); if (window.ResizeObserver) new ResizeObserver(set).observe(a); else addEventListener('resize', set);
  }
  function fixLabels() {
    qa('button,a').forEach(function (b) {
      if ((b.textContent || '').trim() || b.getAttribute('aria-label') || b.getAttribute('aria-labelledby') || b.getAttribute('title')) return;
      var t = b.querySelector('svg title'); b.setAttribute('aria-label', t ? t.textContent : (b.id || b.className || 'Button').toString().replace(/[-_]/g, ' '));
    });
  }

  /* ---------------- start up, and follow render() ---------------- */
  function all2() { paintCtl(); }
  var base = window.render;
  if (typeof base === 'function') window.render = function () { var r = base.apply(this, arguments); all2(); return r; };
  function init() {
    wrapControls(); all2(); askPad(); fixLabels();
    var tries = 0, t = setInterval(function () {   // structure.js builds the section bar a moment after load
      tries++; wrapControls(); paintCtl(); var ok = addShowAll();
      if (ok || tries > 40) { clearInterval(t); if (ok) applyTabs(); }
    }, 100);
    setTimeout(function () { askPad(); fixLabels(); }, 1500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

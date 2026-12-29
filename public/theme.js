/* Keel day/night theme. One toggle in every header; the choice is remembered in this browser when storage is allowed. */
(function () {
  var KEY = 'keel-theme', root = document.documentElement;
  function stored() { try { var v = localStorage.getItem(KEY); return v === 'light' || v === 'dark' ? v : null; } catch (e) { return null; } }
  function systemDark() { return !!(window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches); }
  function current() { return stored() || (systemDark() ? 'dark' : 'light'); }
  var SUN = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  var MOON = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
  var btn = null;
  function paint() {
    var m = current();
    root.setAttribute('data-theme', m);
    if (!btn) return;
    var night = m === 'dark';
    btn.innerHTML = night ? SUN : MOON;
    btn.setAttribute('aria-pressed', night ? 'true' : 'false');
    btn.setAttribute('aria-label', night ? 'Night theme is on. Switch to day theme' : 'Day theme is on. Switch to night theme');
    btn.title = night ? 'Switch to day theme' : 'Switch to night theme';
  }
  function toggle() {
    var next = current() === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(KEY, next); } catch (e) {}
    root.classList.add('theme-anim');
    paint();
    setTimeout(function () { root.classList.remove('theme-anim'); }, 350);
    try { window.dispatchEvent(new CustomEvent('keel-theme', { detail: next })); } catch (e) {}
  }
  paint();
  var css = document.createElement('style');
  css.textContent = '.themetoggle{flex:none;width:40px;height:40px;border-radius:50%;border:1px solid var(--line);background:var(--soft);color:var(--ink);display:inline-flex;align-items:center;justify-content:center;cursor:pointer;padding:0;margin:0 6px 0 auto}' +
    '.kbar .hdr{flex:0 0 auto!important;margin-left:0!important;gap:12px!important}' +
    '.themetoggle:hover{background:var(--line)}.themetoggle:focus-visible{outline:3px solid var(--focus,#c98a12);outline-offset:2px}' +
    '/* Colour tone B: navy header, soft blue-grey subheader and page, teal accent */' +
    'html:root[data-theme=light]{--bg:#f5f6fa;--soft:#e8ecf5;--line:#dde2ee}' +
    'html:root[data-theme=dark]{--bg:#0f1420;--card:#182033;--soft:#222c44;--line:#2a3550;--muted:#a9b4cc}' +
    'html[data-theme=light] .kbar,html[data-theme=light] body>header{--card:#1e2a44;--ink:#fff;--muted:#c9d1e6;--line:#34436a;--soft:#2c3b5e;--acc:#7fd6d0;--accink:#0b1a1c}' +
    'html[data-theme=dark] .kbar,html[data-theme=dark] body>header{--card:#121a2d;--ink:#f1f4fa;--muted:#b4bfd8;--line:#26324d;--soft:#1d2842;--acc:#7fd6d0;--accink:#0b1a1c}' +
    '@media(min-width:641px){.kbar .in .topnav{flex:1 1 0!important;min-width:0;overflow-x:auto;scrollbar-width:none}.kbar .topnav::-webkit-scrollbar{display:none}.kbar .topnav a{flex:0 0 auto!important;padding:0 9px!important;font-size:14.5px!important}.kbar .brandbox{gap:8px!important}.kbar .in{gap:10px!important}}' +
    '@media(max-width:1280px){.kbar .hdr .searchbtn{flex:0 0 130px!important;min-width:0!important;padding:0 10px!important}.kbar .hdr .searchbtn kbd{display:none}}' +
    '.kbar,body>header{border-bottom-color:transparent!important}' +
    '.kbar .menu>summary,body>header .menu>summary,.kbar .hdr .btn:not(.primary){color:var(--ink)!important}.kbar .menu>summary:hover,body>header .menu>summary:hover{background:var(--soft)}' +
    'html[data-theme=light] .secnav{background:#e8ecf5;--muted:#46547a;--soft:#d9e0ef}' +
    'html[data-theme=dark] .secnav{background:#182033}' +
    '.theme-anim,.theme-anim *{transition:background-color .25s,color .25s,border-color .25s!important}';
  (document.head || root).appendChild(css);
  function mount() {
    if (btn || !document.body) return;
    var target = document.querySelector('.hdr') || document.querySelector('.menu');
    btn = document.createElement('button');
    btn.type = 'button'; btn.id = 'daynight'; btn.className = 'themetoggle';
    btn.addEventListener('click', toggle);
    if (target && target.parentNode) target.parentNode.insertBefore(btn, target);
    else document.body.insertBefore(btn, document.body.firstChild);
    paint();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
  if (window.matchMedia) { try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function () { if (!stored()) paint(); }); } catch (e) {} }
})();

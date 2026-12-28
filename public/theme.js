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

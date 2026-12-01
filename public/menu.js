/* Keel menu: one disclosure navigation menu used on every page (landing, workspace, dashboard).
   Pattern: WAI-ARIA Authoring Practices "Disclosure Navigation Menu" (a <details>/<summary> button that
   exposes its expanded state natively; links and buttons stay links and buttons, not role="menu").
   Works without JavaScript; this script adds the keyboard and pointer behaviour people expect:
   Escape closes and returns focus to the Menu button, Arrow Up/Down/Home/End move between items,
   a click outside or focus leaving the menu closes it, choosing an item closes it, the current page
   is marked with aria-current="page", and "M" opens it when focus is not in a field. */
(function () {
  "use strict";
  function items(panel) {
    return Array.prototype.slice.call(panel.querySelectorAll("a.item, button.item"))
      .filter(function (el) { return el.offsetParent !== null || el === document.activeElement; });
  }
  function init(menu) {
    var summary = menu.querySelector("summary"), panel = menu.querySelector(".panel");
    if (!summary || !panel || menu.dataset.ready) return;
    menu.dataset.ready = "1";
    Array.prototype.forEach.call(panel.querySelectorAll("a.item"), function (a) {
      var u;
      try { u = new URL(a.getAttribute("href"), location.href); } catch (e) { return; }
      if (u.origin === location.origin && u.pathname === location.pathname && !u.hash && !a.hasAttribute("download")) {
        a.setAttribute("aria-current", "page");
      }
    });
    function close(focusButton) {
      if (!menu.open) return;
      menu.open = false;
      if (focusButton) summary.focus();
    }
    menu.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && menu.open) { ev.preventDefault(); close(true); return; }
      if (!menu.open) return;
      var list = items(panel), i = list.indexOf(document.activeElement), next = null;
      if (ev.key === "ArrowDown") next = list[i < 0 ? 0 : Math.min(list.length - 1, i + 1)];
      else if (ev.key === "ArrowUp") next = i <= 0 ? summary : list[i - 1];
      else if (ev.key === "Home" && i >= 0) next = list[0];
      else if (ev.key === "End" && i >= 0) next = list[list.length - 1];
      if (next) { ev.preventDefault(); next.focus(); }
    });
    panel.addEventListener("click", function (ev) {
      var it = ev.target.closest("a.item, button.item");
      if (it && !it.hasAttribute("data-keep-open")) setTimeout(function () { close(false); }, 0);
    });
    menu.addEventListener("focusout", function (ev) {
      if (menu.open && ev.relatedTarget && !menu.contains(ev.relatedTarget)) close(false);
    });
    document.addEventListener("click", function (ev) { if (menu.open && !menu.contains(ev.target)) close(false); });
    document.addEventListener("keydown", function (ev) {
      var tag = (ev.target.tagName || "").toLowerCase();
      if (ev.metaKey || ev.ctrlKey || ev.altKey || /^(input|select|textarea)$/.test(tag) || ev.target.isContentEditable) return;
      if ((ev.key === "m" || ev.key === "M") && !menu.open && !document.querySelector("dialog[open]")) {
        ev.preventDefault(); menu.open = true; summary.focus();
      }
    });
  }
  function start() { Array.prototype.forEach.call(document.querySelectorAll("details.menu"), init); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();

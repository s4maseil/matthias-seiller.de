"use strict";
/* Dunkle Ansicht, umschaltbar oben rechts. Steht im Kopf jeder Seite, damit beim Laden nichts aufblitzt.
   Gemerkt wird sie nur, solange sie eingeschaltet ist, und nur in diesem Browser. */
(() => {
  const seite = document.documentElement;
  let gemerkt = false;
  const lesen = () => { try { gemerkt = localStorage.getItem("ansicht") === "dunkel"; } catch { /* Speicher gesperrt */ } };
  const merken = () => {
    try { gemerkt ? localStorage.setItem("ansicht", "dunkel") : localStorage.removeItem("ansicht"); } catch { /* gilt dann nur für diese Seite */ }
  };

  const knopf = document.createElement("button");
  knopf.type = "button";
  knopf.className = "ansicht";
  knopf.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
    + '<path class="mond" d="M20.6 13.4A8.6 8.6 0 1 1 10.6 3.4a6.8 6.8 0 0 0 10 10z"/>'
    + '<path class="sonne" d="M12 7.6a4.4 4.4 0 1 0 0 8.8 4.4 4.4 0 0 0 0-8.8zM12 2.4v1.9M12 19.7v1.9M2.4 12h1.9M19.7 12h1.9M5.2 5.2l1.4 1.4M17.4 17.4l1.4 1.4M5.2 18.8l1.4-1.4M17.4 6.6l1.4-1.4"/></svg>';

  const zeigen = () => {
    seite.classList.toggle("dunkel", gemerkt);
    knopf.title = gemerkt ? "Helle Ansicht einschalten" : "Dunkle Ansicht einschalten";
    knopf.setAttribute("aria-label", knopf.title);
  };
  knopf.onclick = () => { gemerkt = !gemerkt; merken(); zeigen(); };

  lesen();
  zeigen();
  addEventListener("DOMContentLoaded", () => document.body.prepend(knopf));
  addEventListener("pageshow", e => { if (e.persisted) { lesen(); zeigen(); } });
})();

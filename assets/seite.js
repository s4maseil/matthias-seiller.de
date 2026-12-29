"use strict";
/* Alles hier ist Zugabe. Ohne JavaScript bleibt die Seite vollständig lesbar. */

// 1. Der Einstieg: Matthias Seiller wird zu Matze, darunter wechselt der Satz.
//    Läuft einmal durch und bleibt dann stehen. Ein Klick auf Name oder Satz schreibt ihn um.
(() => {
  const vorrat = document.getElementById("saetze");
  if (!vorrat) return;
  const ruhig = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pause = ms => new Promise(weiter => setTimeout(weiter, ms));

  // Macht aus einer Textstelle einen Knopf, dessen Text sich Zeichen für Zeichen umschreibt.
  // Der noch nicht getippte Rest steht unsichtbar schon da, so springt kein Wort in die nächste Zeile.
  // Vorleseprogramme bekommen immer den ursprünglichen Text.
  function schreibstelle(id, hinweis) {
    const stelle = document.getElementById(id), knopf = document.createElement("button");
    const [vorlesen, sicht, da, rest] = Array.from({ length: 4 }, () => document.createElement("span"));
    const start = stelle.textContent.trim();
    let text = start, n = text.length, lauf = 0;
    knopf.type = "button";
    knopf.title = hinweis;
    vorlesen.className = "nur-vorlesen";
    vorlesen.textContent = start;
    sicht.setAttribute("aria-hidden", "true");
    da.className = "da";
    rest.className = "rest";
    sicht.append(da, rest);
    knopf.append(vorlesen, sicht);
    stelle.replaceChildren(knopf);

    const zeigen = () => { da.textContent = text.slice(0, n); rest.textContent = text.slice(n); };
    zeigen();

    async function schreiben(neu) {
      const ich = ++lauf;                     // ein neuer Text bricht den laufenden ab
      if (ruhig) { text = neu; n = neu.length; return zeigen(); }
      let gleich = 0;
      while (gleich < neu.length && neu[gleich] === text[gleich]) gleich++;
      sicht.classList.add("schreibt");
      while (n > gleich) { n--; zeigen(); await pause(18); if (ich !== lauf) return; }
      text = neu;
      zeigen();
      await pause(220);
      while (ich === lauf && n < neu.length) { n++; zeigen(); await pause(24 + Math.random() * 36); }
      await pause(600);
      if (ich === lauf) sicht.classList.remove("schreibt");
    }

    // Platz für den längsten Text freihalten, damit darunter nichts wackelt
    function platz(texte) {
      const messen = () => {
        stelle.style.minHeight = "";
        da.textContent = "";
        stelle.style.minHeight = Math.max(...texte.map(t => (rest.textContent = t, stelle.offsetHeight))) + "px";
        zeigen();
      };
      messen();
      document.fonts.ready.then(messen);
      addEventListener("resize", messen);
    }
    return { knopf, start, schreiben, platz };
  }

  // Der Name
  const name = schreibstelle("name", "Matthias oder Matze?");
  let kurz = false, nameVonHand = false;
  const umbenennen = () => name.schreiben((kurz = !kurz) ? "Matze." : name.start);
  name.knopf.onclick = () => { nameVonHand = true; umbenennen(); };

  // Der Satz darunter
  const satz = schreibstelle("satz", "Nächster Satz");
  const [erster, ...andere] = [...vorrat.content.children].map(p => p.textContent.trim());
  for (let i = andere.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [andere[i], andere[j]] = [andere[j], andere[i]];
  }
  const reihe = [erster, ...andere, satz.start];
  let nr = 0, satzVonHand = false;
  satz.platz(reihe);
  const ansage = document.createElement("p");
  ansage.className = "nur-vorlesen";
  ansage.setAttribute("role", "status");
  document.getElementById("satz").after(ansage);
  satz.knopf.onclick = () => {
    satzVonHand = true;
    ansage.textContent = reihe[nr++ % reihe.length];
    satz.schreiben(ansage.textContent);
  };

  // Von selbst: erst der Name, dann einmal alle Sätze, und nur solange der Einstieg zu sehen ist
  const zuSehen = async () => {
    while (document.hidden || satz.knopf.getBoundingClientRect().bottom < 0) await pause(400);
  };
  (async () => {
    if (ruhig) return;
    await pause(1900);
    await zuSehen();
    if (!nameVonHand) await umbenennen();
    await pause(1500);
    while (nr < reihe.length) {
      await zuSehen();
      if (satzVonHand) return;
      const naechster = reihe[nr++];
      await satz.schreiben(naechster);
      await pause(1800 + naechster.length * 40);
      if (satzVonHand) return;
    }
  })();
})();

// 2. Die Figur am Seitenende
(() => {
  const figur = document.getElementById("laeufer");
  if (!figur) return;
  const feld = document.getElementById("spielfeld");
  const stand = document.getElementById("stand");
  const profil = document.querySelector(".profil");
  const los = () => {
    figur.hidden = true;
    profil.style.visibility = "hidden";
    feld.hidden = false;
    window.Laufspiel.starten({
      feld,
      stand,
      fertig() {
        feld.hidden = true;
        profil.style.visibility = "";
        figur.hidden = false;
        figur.focus({ preventScroll: true });
      }
    });
  };
  figur.hidden = false;
  figur.onclick = () => {
    if (window.Laufspiel) return los();
    const skript = document.createElement("script");
    skript.src = figur.dataset.skript;
    skript.onload = los;
    document.head.append(skript);
  };
})();

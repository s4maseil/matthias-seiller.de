"use strict";
/* Kleines Laufspiel am Seitenende. Diese Datei wird erst geladen, wenn jemand
   die Figur anklickt. Es wird nichts gespeichert und nichts übertragen. */
(() => {
  const ZIEL = 42.195;      // Kilometer
  const DAUER = 40;         // Sekunden bis ins Ziel
  const LUFT = .64;         // Sekunden pro Sprung
  const SPRUNG = 40;        // Sprunghöhe in Pixeln
  const TAU = Math.PI * 2;

  // Dieselbe Hügellinie wie auf der Startseite
  const hoehe = x => 9 * Math.sin(x / 260 + .5) + 6 * Math.sin(x / 95) + 4 * Math.sin(x / 41 + 1.3);

  // Strichfigur: Punkte für Beine, Rumpf und Arme zu einer Schrittphase
  function figur(phase) {
    const steig = -1.6 * Math.abs(Math.sin(phase));
    const huefte = [0, -11.7 + steig], schulter = [2.3, -19.6 + steig];
    const weiter = ([x, y], w, l) => [x + Math.sin(w) * l, y + Math.cos(w) * l];
    const linien = [[huefte, [2.9, -21.2 + steig]]];
    for (const p of [phase, phase + Math.PI]) {
      const a = .85 * Math.sin(p) + .15;
      const b = a - .2 - 1.35 * Math.max(0, Math.cos(p));
      const knie = weiter(huefte, a, 5.9), fuss = weiter(knie, b, 5.9);
      linien.push([huefte, knie, fuss, [fuss[0] + Math.cos(b) * 2.3, fuss[1] - Math.sin(b) * 2.3]]);
      const c = -.95 * Math.sin(p);
      const ellbogen = weiter(schulter, c, 4.5);
      linien.push([schulter, ellbogen, weiter(ellbogen, c + 1.5, 4.1)]);
    }
    return { linien, kopf: [4.4, -24.9 + steig] };
  }

  function starten({ feld, stand, fertig }) {
    const stift = feld.getContext("2d");
    const farbe = getComputedStyle(document.documentElement);
    const ton = name => farbe.getPropertyValue(name);   // folgt der hellen und der dunklen Ansicht
    let breite, hoch, bild, letzte, zeit, weg, hub, sprungAb, vorgemerkt, staemme, naechster, meter, gesagt, lage;

    function messen() {
      const d = Math.min(window.devicePixelRatio || 1, 3);
      breite = feld.clientWidth;
      hoch = feld.clientHeight;
      feld.width = Math.round(breite * d);
      feld.height = Math.round(hoch * d);
      stift.setTransform(d, 0, 0, d, 0, 0);
    }
    const boden = x => hoch - 17 - hoehe(x);
    const los = () => breite * .12;

    function linie(punkte) {
      stift.beginPath();
      punkte.forEach(([x, y], i) => i ? stift.lineTo(x, y) : stift.moveTo(x, y));
      stift.stroke();
    }

    function zeichnen() {
      const x0 = los();
      stift.clearRect(0, 0, breite, hoch);
      stift.lineCap = stift.lineJoin = "round";
      stift.strokeStyle = ton("--strecke");
      stift.lineWidth = 1.2;

      // Boden und ein paar Fichten
      stift.beginPath();
      for (let x = 0; x <= breite; x += 4) stift.lineTo(x, boden(weg + x));
      stift.stroke();
      for (let n = Math.floor((weg - 20) / 173); n * 173 < weg + breite + 20; n++) {
        const w = n * 173 + (n * n * 37 % 90), x = w - weg, g = 9 + (n * n * 13 % 9), y = boden(w);
        if (x > -20) for (const i of [0, 1, 2])
          linie([[x - g * (.42 - i * .09), y - g * (.3 + i * .38)], [x, y - g * (.85 + i * .4)], [x + g * (.42 - i * .09), y - g * (.3 + i * .38)]]);
      }

      // Baumstämme
      stift.strokeStyle = ton("--blau");
      stift.lineWidth = 1.5;
      for (const s of staemme) {
        const x = s.x - weg, y = boden(s.x) - s.h / 2;
        stift.fillStyle = ton("--papier");
        stift.beginPath(); stift.arc(x, y, s.h / 2, 0, TAU); stift.fill(); stift.stroke();
        stift.beginPath(); stift.arc(x, y, s.h / 5, 0, TAU); stift.stroke();
      }

      // Läufer
      const y0 = boden(weg + x0) - hub;
      const { linien, kopf } = figur(lage === "ziel" ? Math.PI : hub > 0 ? 1.25 : zeit * 15);
      stift.lineWidth = 1.7;
      for (const l of linien) linie(l.map(([x, y]) => [x0 + x, y0 + y]));
      stift.beginPath(); stift.arc(x0 + kopf[0], y0 + kopf[1], 3.1, 0, TAU); stift.stroke();
      if (lage === "ziel") breze(x0 + 38, y0 - 21);

      if (lage !== "lauf") return;
      stift.fillStyle = ton("--grau");
      stift.font = "15px Vollkorn, Georgia, serif";
      stift.textAlign = "right";
      stift.fillText(kilometer() + " km", breite - 2, 15);
    }

    function breze(x, y) {
      stift.save();
      stift.translate(x, y);
      stift.scale(1.15, 1.05);
      stift.lineWidth = 2.1;
      stift.beginPath();
      stift.moveTo(-6.5, 6.5);
      stift.bezierCurveTo(-2, 2, 7, -1, 8, -6);
      stift.bezierCurveTo(8.5, -10.5, 2, -10, 0, -4.5);
      stift.bezierCurveTo(-2, -10, -8.5, -10.5, -8, -6);
      stift.bezierCurveTo(-7, -1, 2, 2, 6.5, 6.5);
      stift.stroke();
      stift.beginPath();
      stift.moveTo(-7.6, -4);
      stift.bezierCurveTo(-13, 3, -8, 10, 0, 10);
      stift.bezierCurveTo(8, 10, 13, 3, 7.6, -4);
      stift.stroke();
      stift.restore();
    }

    const kilometer = () => (ZIEL * Math.min(1, zeit / DAUER)).toFixed(1).replace(".", ",");

    function sagen(text, knoepfe) {
      stand.textContent = text;
      if (!knoepfe) return;
      for (const [wort, tun] of [["Noch mal", beginnen], ["Aufhören", beenden]]) {
        const k = document.createElement("button");
        k.type = "button";
        k.textContent = wort;
        k.onclick = tun;
        stand.append(k);
      }
      // Kurz warten, damit die Leertaste nicht sofort neu startet
      setTimeout(() => { if (lage !== "lauf") stand.querySelector("button")?.focus({ preventScroll: true }); }, 700);
    }

    function schritt(jetzt) {
      if (lage !== "lauf") return;
      const dt = Math.min((jetzt - letzte) / 1000, .05);
      letzte = jetzt;
      const vorher = hoehe(weg + los());
      zeit += dt;
      weg += dt * Math.min(230 + 110 * zeit / DAUER, breite * .85);
      meter += Math.max(0, hoehe(weg + los()) - vorher);

      const u = (zeit - sprungAb) / LUFT;
      hub = u >= 0 && u < 1 ? 4 * SPRUNG * u * (1 - u) : 0;
      if (u >= 1 && zeit - vorgemerkt < .12) { sprungAb = zeit; vorgemerkt = -9; }

      if (zeit > naechster && zeit < DAUER - 2.2) {
        const h = 11 + Math.random() * 4, x = weg + breite + 20;
        staemme.push({ x, h });
        if (zeit > 14 && Math.random() < .3) staemme.push({ x: x + h, h: h * .85 });
        naechster = zeit + 1.15 + Math.random() * (1.25 - .5 * zeit / DAUER);
      }
      staemme = staemme.filter(s => s.x > weg - 30);

      const km = ZIEL * zeit / DAUER;
      for (const [ab, text] of [[5, ""], [21.1, "Halbzeit."], [25, ""], [35, "Kilometer 35. Jetzt kommt der Mann mit dem Hammer."]])
        if (km >= ab && gesagt < ab) { gesagt = ab; sagen(text); }

      const hier = weg + los();
      if (staemme.some(s => Math.abs(s.x - hier) < s.h / 2 + 3.5 && hub < s.h - 3)) {
        lage = "aus";
        sagen(`Bei Kilometer ${kilometer()} über einen Baumstamm gestolpert.`, true);
      } else if (zeit >= DAUER) {
        lage = "ziel";
        hub = 0;
        sagen(`42,195 Kilometer und ${Math.round(meter)} Höhenmeter. Zeit für eine Breze.`, true);
      }
      zeichnen();
      bild = requestAnimationFrame(schritt);
    }

    function springen() {
      if (lage !== "lauf") return;
      if (zeit - sprungAb >= LUFT) sprungAb = zeit;
      else vorgemerkt = zeit;
    }

    function beginnen() {
      messen();
      zeit = weg = hub = meter = gesagt = 0;
      sprungAb = vorgemerkt = -9;
      staemme = [];
      naechster = 1.2;
      lage = "lauf";
      sagen(matchMedia("(pointer: coarse)").matches ? "Zum Springen tippen." : "Springen mit der Leertaste, Schluss mit Escape.");
      feld.focus({ preventScroll: true });
      letzte = performance.now();
      cancelAnimationFrame(bild);
      bild = requestAnimationFrame(schritt);
    }

    function beenden() {
      lage = "zu";
      cancelAnimationFrame(bild);
      stand.textContent = "";
      feld.onpointerdown = feld.onkeydown = null;
      removeEventListener("resize", anpassen);
      document.removeEventListener("visibilitychange", weggeschaut);
      fertig();
    }
    const anpassen = () => { messen(); zeichnen(); };
    const weggeschaut = () => { if (document.hidden) beenden(); };

    feld.onpointerdown = e => { e.preventDefault(); springen(); };
    feld.onkeydown = e => {
      if ([" ", "ArrowUp"].includes(e.key)) { e.preventDefault(); if (!e.repeat) springen(); }
      if (e.key === "Escape") beenden();
    };
    addEventListener("resize", anpassen);
    document.addEventListener("visibilitychange", weggeschaut);
    beginnen();
  }

  window.Laufspiel = { starten, figur };
})();

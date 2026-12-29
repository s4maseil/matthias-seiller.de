# matthias-seiller.de

Persönliche Website von Matthias Seiller. Statisches HTML und CSS, wenig JavaScript, keine Cookies, keine fremden Server.

## Wo steht was

| Datei | Inhalt |
| --- | --- |
| `index.html` | Startseite |
| `impressum.html`, `datenschutz.html` | Pflichtseiten |
| `_posts/` | Notizen, eine Datei pro Notiz (Ordner entsteht mit der ersten Notiz) |
| `assets/` | Stil, Skripte, Schrift, Bilder |

## Text ändern

Datei auf GitHub öffnen, Stiftsymbol anklicken, Text ändern, „Commit changes“. Nach ein bis zwei Minuten ist die Änderung online.

Die wechselnden Sätze unter dem Namen stehen in `index.html` im Block `<template id="saetze">`, eine Zeile pro Satz.

Nach einem Stellenwechsel in `index.html` anpassen: Vita, `description` und die Personendaten im Kopf (`description`, `jobTitle`, `worksFor`).

## Notiz veröffentlichen

1. „Add file“, „Create new file“.
2. Dateiname: `_posts/2027-01-15-kurzer-titel.md` (Datum, dann Titel ohne Umlaute und Leerzeichen).
3. Inhalt:

   ```
   ---
   title: Der sichtbare Titel
   ---
   Hier beginnt der Text. Eine Leerzeile trennt Absätze.

   ## Zwischenüberschrift

   Ein [Link](https://example.org) sieht so aus.
   ```

4. „Commit changes“. Übersicht und Sitemap aktualisieren sich von selbst.

Bei der ersten Notiz zusätzlich in `index.html` die auskommentierte Zeile „Notizen“ ganz unten einschalten.

## Nicht hochladen

Alles in diesem Repository ist öffentlich, auch ältere Versionen. Entwürfe, Originalfotos und interne Unterlagen gehören nicht hierher.

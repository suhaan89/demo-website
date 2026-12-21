# Technische Muster

## Inhalt
1. Hülle und Demo-Modus
2. Zustand, Rollen, Freigaben
3. Seitenwechsel und Intro
4. Karte
5. Sprachen
6. Logos und Bilder
7. Mehrere Designrichtungen

## 1. Hülle und Demo-Modus

Die App läuft in Gerätrahmen (Browser 1440x900, iPhone 390x844), die per `transform: scale()` in die dunkle Bühne eingepasst werden. Folgen:
- Mauskoordinaten in skalierten Rahmen zurückrechnen: `faktor = el.getBoundingClientRect().width / el.clientWidth`.
- `position: fixed` in der App bezieht sich auf den transformierten Rahmen. Für Tab-Leisten `sticky` in einer Flex-Spalte nehmen (siehe Vorlage).
- Die App kennt das Gerät über eine Klasse (`is-mob`) bzw. Container-Queries (`container: screen/inline-size` auf dem Bildschirm), nicht über Media-Queries, denn das Fenster ist immer groß.

**Demo-Modus** `?demo=web` oder `?demo=mob`: Hülle und Rahmen aus, App füllt das Fenster. Nötig für saubere Screenshots, Videos und das Übergabe-Paket. Alles, was nur für die Präsentation da ist (Hinweise, Rollen-Erklärungen), im Demo-Modus ausblenden.

**Echtes Handy:** Bei Fenstern bis 760 px Breite schaltet die Hülle ohne Parameter selbst in den Vollbild-Modus (Klasse `narrow` am `html`), blendet die gezeichnete Status- und Home-Leiste aus und setzt `--sb-h` und `--hb-h` auf die echten Abstände des Telefons. Sonst sieht jemand, der den Link am Handy öffnet, nur eine winzige Bühne mit zwei Geräten. Die Kopfleiste ist dann weg: Hinweise, die stimmen müssen, stehen deshalb über `DEMO.hinweis` zusätzlich auf dem Einstieg der App.

## 2. Zustand, Rollen, Freigaben

- Ein Zustandsobjekt in `localStorage` (versionierter Schlüssel, z. B. `proto.v1`), Abonnenten werden bei jeder Änderung benachrichtigt. Kein Framework nötig.
- Einträge sind geteilt, die angemeldete Person gilt pro Gerät. So zeigt "Beide" zwei Personen gleichzeitig.
- Login als **Schnellwahl** aller Demo-Personen mit Foto und Rolle. Danach groß "Hallo Vorname!".
- Freigabe-Ablauf: Mitglied plant, Status `pending`, Toast "An Name gesendet", die Leitung sieht einen Zähler an "Freigaben", gibt frei, Status `live`, der neue Pin fällt mit kleiner Federanimation auf die Karte. Leitung selbst veröffentlicht direkt.
- Gibt es eine echte Anmeldeseite der Organisation, nur verlinken, wenn der Nutzer den Link liefert.
- Für Video-Aufnahmen mit zwei echten Geräten: Die App kann Nachrichten über eine Funktion schicken, die ein Playwright-Skript per `exposeFunction` bereitstellt und an die zweite Seite weiterreicht (siehe Skill `demo-vid`, capture.md).
- Mit Alt+0 (Vorlage) den Demo-Zustand zurücksetzen.

## 3. Seitenwechsel und Intro

- Seitenwechsel: alte Seite kurz mit Unschärfe raus (150 ms), neue gestaffelt rein (`data-rise` mit `--d` Verzögerung, 60 ms pro Element, maximal 360 ms). Oder: Kreis in Markenfarbe wächst vom Klickpunkt, Seite tauscht darunter, Kreis blendet aus, gesamt unter 0,5 s.
- Ein zweiter Weg zwischen Seiten macht Spaß: z. B. Wischen am Handy, Tasten am Desktop.
- Scroll-Reveal mit `IntersectionObserver`, `root` ist der Bildschirm im Rahmen, nicht das Fenster.
- Marken-Intro: Punkt, Zeichen, Schriftzug erscheinen, dann fliegt das ganze Logo in die Kopfzeile (rund 2,8 s). Mit `?demo=` ggf. kürzen.

## 4. Karte

Ohne Kartenbibliothek, als SVG mit eigener Projektion (`makeProjection(bbox)` in der Vorlage). Für echte Umrisse vereinfachte Geodaten (z. B. Natural Earth, auf wenige hundert Punkte reduziert) als Pfade in die Welt legen; Nachbarländer grau mit "bald".

Was sie flüssig macht (`js/smoothmap.js`):
- Die SVG-Welt ist 35 % größer als der Ausschnitt. Beim Ziehen und Zoomen wird nur das fertige Bild per `translate3d/scale` verschoben (GPU), scharf neu gezeichnet erst, wenn die Karte ruht (140 ms nach dem letzten Ereignis).
- Alle Eingaben einmal pro Frame (`requestAnimationFrame`).
- Während der Bewegung Klasse `is-mapmove` am App-Container: damit backdrop-filter über der Karte ausschalten.
- `fly()` interpoliert den Zoom logarithmisch, das wirkt auch bei großen Sprüngen ruhig.
- Ziehen erst ab 4 px, sonst wird jeder Tipp auf einen Marker zum Wackler; nach dem Ziehen keinen Klick auslösen.
- Pins und Namen als HTML über der Karte, gesetzt mit `style.translate` aus `api.pt(lon, lat)`.

Was Nutzer an Karten kritisiert haben:
- Ein einzelner Marker größer als eine Gruppe: **Marker immer gleich groß**, Gruppe = gleicher Kreis mit Zahl.
- Marker "buggen hin und her" beim Darüberfahren: Hover darf die Größe nicht so ändern, dass der Mauszeiger herausfällt.
- Zu voll: Marker gruppieren, bis sich keine zwei berühren (Abstand ca. 58 px), beim Hineinzoomen auflösen.
- Ortsnamen verrutschen beim Zoomen: Namen fest an ihren Punkt binden; liegt dort ein Marker, rechts daneben rücken; verdeckt ein fremder Marker, ausblenden.
- Karte "fest", man kann nicht weiter ziehen: Grenzen großzügig setzen, Overlays dürfen Gesten nicht abfangen (`pointer-events: none` auf der Overlay-Ebene, nur Marker klickbar).
- Langweilig: mehr echte Einträge verteilt, ein "Rampenlicht", das nacheinander die nächsten Aktionen zeigt und stoppt, sobald man selbst etwas tut.

## 5. Sprachen

Deutsch als Quelle im Code. Eine zweite Sprache live umschalten, ohne den App-Code anzufassen: eine Liste `Deutsch ¦ English` pro Zeile, ein MutationObserver übersetzt Textknoten und Attribute (placeholder, aria-label) beim Einfügen. Weitere Sprachen im Menü als "bald" zeigen, statt sie halb zu übersetzen.

## 6. Logos und Bilder

- Fotos per Hotlink von Unsplash (`?w=600&q=70`, für Marker `w=120`) oder Wikimedia Commons (`Special:FilePath/Datei.jpg?width=300`). Bei Ladefehler einen ruhigen Ersatz zeigen.
- Team- oder Ortslogos: feste Grundform je Typ (z. B. Kreis für Schulen, Schild für Hochschulen), darin ein echtes Foto des Wahrzeichens des Ortes, Rahmen in Teamfarbe, Ortsname kurz. Wirkt echt und lässt sich durchnummerieren.
- Logos echter Organisationen: nur die offizielle Datei, nicht nachzeichnen.

## 7. Mehrere Designrichtungen

Hülle mit Umschalter oben (Tasten 1 bis 5) und einer Fußzeile, die zur aktiven Richtung Name, Schrift, Logo-Intro und Farben zeigt. Jede Richtung ist eine Datei (`d1.js` mit `html()`, `mount()`, `introHTML()` und eigenem CSS mit Präfix), alle teilen Daten und Zustand. Ist eine Richtung gewählt, die anderen nicht weiter pflegen.

---
name: demo-website
description: Baut eine klickbare Demo-Website (Konzept-Prototyp, Mockup, Pitch-Demo) für eine App-Idee als statische Seite mit HTML, CSS und JavaScript, ohne Backend. Mit Präsentationshülle (Web, Handy oder beides nebeneinander), Rollen-Schnellwahl beim Login, echten Abläufen wie Planen, Senden, Freigeben, flüssiger Karte, Demodaten, Sprachumschaltung und Demo-Modus für Screenshots und Videos. Nutze diesen Skill immer, wenn jemand eine App-Idee zeigen, pitchen oder testen will, etwa "bau mir einen Prototyp", "Mockup für unsere App", "Demo-Seite für die Präsentation", "klickbare Version von meiner Idee", "Designrichtungen zum Vergleichen", "sieht aus wie Luma, nur für uns", oder /demo-website. Auch nutzen, wenn ein bestehender Prototyp ruckelt, nach KI aussieht oder überarbeitet werden soll.
---

# Demo-Website: klickbarer Prototyp

Ziel ist eine Seite, die sich wie eine echte App anfühlt, obwohl alles Demo ist: man meldet sich mit einem Klick als eine Person an, wird mit Namen begrüßt, und die wichtigsten Abläufe funktionieren wirklich (etwas anlegen, abschicken, freigeben, und es erscheint auf der Karte). Sie läuft lokal als statische Seite und eignet sich für Pitches, Nutzertests und als Vorlage für ein Demo-Video.

Was Nutzer an solchen Prototypen am stärksten kritisieren: "sieht aus wie KI", "zu viel Text", "ich verstehe nicht, worum es geht", "es laggt". Die Regeln unten zielen genau darauf.

## Dein Profil (optional)

Liegt neben dieser Datei eine `profile.md`, lies sie zuerst: Dort stehen Name für Abspann und Impressum, eigene Projekte mit Marke und Farben, Sprache, Stilvorlieben und feste Regeln. Sie gilt vor den Standards hier. Fehlt sie, frag nur nach dem, was für den Auftrag wirklich fehlt, und erfinde keine Namen echter Personen. Vorlage: `profile.example.md`. Die `profile.md` bleibt privat und gehört nicht in ein öffentliches Repo.

## Ablauf

### 1. Idee verstehen, bevor gebaut wird

Kläre kurz (oder entnimm dem Gespräch):
- **Wer benutzt die App, und mit welchen Rollen?** Fast jede Gruppen-App hat Rollen mit verschiedenen Rechten (z. B. Mitglied braucht Freigabe, Leitung gibt frei, Gast sieht nur). Rollen bestimmen die Abläufe. Frag nach, wenn unklar, statt Rechte zu erfinden.
- **Die 3 bis 5 Kernabläufe**, die man klicken können soll.
- **Inspiration** (Links, Screenshots). Inspiration heißt: Gefühl übernehmen, nicht nachbauen. Ein Nutzer sagte über eine zu nahe Kopie: "gefühlt 1:1 kopiert. Das wollen wir nicht."
- **Echte Organisation im Spiel?** Dann gelten die Ehrlichkeitsregeln unten besonders.

Bei offenen Designfragen lohnt es sich, **mehrere Designrichtungen** (3 bis 5, je mit eigener Schrift, Farbe, Logo-Intro) in einer Hülle mit Umschalter zu bauen und den Nutzer wählen zu lassen. Danach nur die gewählte Richtung weiterbauen.

### 2. Gerüst aus der Vorlage

Kopiere `assets/template/` in den Arbeitsordner und starte den mitgelieferten Server im Hintergrund: `node scripts/serve.mjs <arbeitsordner> 8765`. Nimm nicht `python -m http.server`: Unter Windows liefert er bei langen Ordnerpfaden (etwa tief in AppData) nur 404. Die Vorlage ist lauffähig und zeigt alle Muster an einem kleinen Beispiel:

| Datei | Inhalt |
|---|---|
| `index.html`, `css/shell.css`, `js/shell.js` | Dunkle Präsentationshülle, Browser- und iPhone-Rahmen, Umschalter Web/Mobile/Beide (Tasten W, M, B), Skalierung, Demo-Modus `?demo=web` bzw. `?demo=mob`. Auf einem echten Handy (Fenster bis 760 px) zeigt sie automatisch nur die App im Vollbild |
| `js/data.js` | Demodaten: Personen mit Rollen und Fotos, Orte, Einträge |
| `js/app.js` | Die App: geteilter Zustand in localStorage, jedes Gerät mit eigener angemeldeter Person, Login-Schnellwahl, "Hallo Name", Planen in drei Schritten, Freigaben mit Zähler, Pin fällt auf die Karte, Toast |
| `js/smoothmap.js` | Flüssige Karte ohne Bibliothek (Ziehen, Zoomen, Fliegen), siehe `references/patterns.md` |
| `css/app.css` | Stil mit Variablen für Marke, Tinte, Hintergrund, Signalfarbe |

Im Modus "Beide" läuft die App zweimal nebeneinander mit gemeinsamem Zustand: links als Leitung im Web, rechts als Mitglied am Handy. So sieht man Übergaben live, was in Pitches am meisten überzeugt.

Öffnet jemand die Seite auf seinem Telefon, wären Hülle und zwei skalierte Geräte winzig und unbedienbar. Darum schaltet `shell.js` bei schmalen Fenstern selbst in den Vollbild-Modus und blendet die gezeichnete Statusleiste aus (das Telefon hat eine echte). Behalte das bei, wenn du die Hülle umbaust, und nutze in der App `var(--sb-h)` und `var(--hb-h)` statt fester Abstände für Status- und Home-Leiste.

Weil die Kopfleiste am Handy verschwindet, gehört ein Hinweis, der stimmen muss (Beispieldaten, "noch nicht verfügbar"), nie nur dorthin. Trag ihn in `data.js` unter `hinweis` ein: Die Vorlage zeigt ihn dann in der Kopfleiste und auf dem Einstieg der App, also auch am Handy.

Ersetze dann Inhalte, Farben, Schrift und Abläufe durch die echten. Die Vorlage ist ein Startpunkt, kein Design.

### 3. Bauen

Lies vorher `references/design-rules.md` (was als KI-Slop wahrgenommen wird und was stattdessen) und für Technik `references/patterns.md` (Seitenwechsel, Intro, Karte, Sprachumschaltung, Logos aus echten Fotos).

Kernregeln, kurz:
- **Wenig Text.** Überschrift in 2 bis 4 Wörtern, Untertitel nur wenn nötig. Jede Zeile streichen, die nichts erklärt.
- **Jede Funktion auf ihrer eigenen Seite** mit eigenem Charakter, nicht alles untereinander auf einer Seite. Wer auf "Planen" ist, muss das sofort sehen.
- **Kanten im Gleichgewicht:** nicht alles rund und nicht alles in Pillen.
- **Animationen kurz** (Seitenwechsel unter 0,5 s), sinnvoll und überspringbar, außer ein kurzes Marken-Intro am Anfang.
- **Echte Fotos** statt Platzhalterfarben: Unsplash- oder Wikimedia-Commons-Links direkt einbinden. Nicht herunterladen ohne Erlaubnis.
- **Flüssig:** keine teuren Effekte (backdrop-filter, große Schatten) über bewegten Flächen, Eingaben pro Frame bündeln, nur transform und opacity animieren.

### 4. Prüfen, bevor der Nutzer es sieht

Öffne die Seite im Browser-Vorschaufenster und klick jeden Ablauf selbst durch, in beiden Rollen, am Handy und im Web. Dann:
```
node scripts/shots.mjs http://127.0.0.1:8765/index.html <testordner>/shots start,karte,planen
```
Das macht Screenshots im Demo-Modus (Web 1440x900, Handy 390x844 mit 3x), dazu `echt_handy.png` (Seite ohne Parameter bei 390 px, wie auf einem echten Telefon), und meldet Konsolenfehler sowie, ob die App am Handy im Vollbild steht. Playwright und einen passenden Chromium sucht `scripts/browser.mjs` selbst (Paket per import, ab dem aktuellen Ordner, in `PLAYWRIGHT_DIR`, global; passt die Browser-Version nicht, den neuesten vorhandenen Chromium). Nimm es auch für eigene Ablauf-Tests, statt Browser-Pfade fest einzutragen: `import { launchBrowser } from '<skill>/scripts/browser.mjs'; const browser = await launchBrowser();`

**Testdateien gehören nicht in die Abgabe.** Lege eigene Testskripte und Screenshots in einen eigenen Ordner pro Projekt (z. B. `<projekt>-test/`, neben dem Projekt, nicht darin) und nie in einen gemeinsamen Ordner, den andere Läufe oder Sitzungen auch benutzen: Dort überschreiben sie sich gegenseitig. Stoppe deinen Server am Ende wieder.

Schau die Bilder an und prüfe:
- Überlappungen (Text auf Text, Namen unter Pins, Umlaute an Zeilenkanten)
- Fixierte Leisten im skalierten Gerät: `position: fixed` bezieht sich im Rahmen mit `transform` auf den Rahmen, nicht auf den Bildschirm. Darum `sticky` verwenden.
- Leere Flächen, zu viel Text, gleich aussehende Seiten
- Ruckeln beim Ziehen der Karte und beim Scrollen
- Echtes Handy (`echt_handy.png`): App füllt den Bildschirm, keine Hülle, nichts abgeschnitten, Leiste unten erreichbar

Zeig dem Nutzer dann einen Screenshot und frag gezielt nach Rückmeldung.

### 5. Weiterentwickeln

Nutzer geben oft lange, gesprochene Rückmeldungen mit vielen Punkten. Zerlege sie in eine Liste, setze alle um und hake im Antworttext kurz ab, was erledigt ist. Wenn etwas unklar ist oder Kinder, Daten oder Sicherheit betrifft (wer darf was sehen, wer darf sich bewerben), entscheide das Sicherste und sag es.

Vor großen Umbauten eine Sicherung anlegen (`d1.v15.js`, `d1.v16.css` ...), damit man zurück kann, wenn dem Nutzer die neue Fassung nicht gefällt.

### 6. Übergabe

Wenn der Nutzer mit einer anderen KI weiterarbeiten will (z. B. für ein Video), baue ein **Demo-Paket**: Briefing als Markdown mit jeder Seite, jedem Knopf und jeder Funktion, Rollen, Demodaten, Look and Feel, Dos and Don'ts, dazu Screenshots und eine fertige Nachricht zum Einfügen, alles als ZIP. Vorlage für den Aufbau: `references/handoff.md`. Für ein Video danach eignet sich der Skill `demo-vid`.

## Ehrlichkeit und Rechte

Ein Prototyp sieht echt aus. Deshalb:
- **Nichts erfinden, was es nicht gibt:** keine echten Zahlen, Partner, Zitate oder Funktionen, die behauptet statt gezeigt werden. Demodaten sind als Demo erkennbar.
- **Imitiert die Seite eine echte Organisation** (Name, Logo, Farben), nie als offiziell darstellen und nicht als öffentliche Seite veröffentlichen. Lokal bauen und den Nutzer entscheiden lassen, wem er sie zeigt. Ob ein Hinweis "Konzept-Prototyp" in der App steht, entscheidet der Nutzer.
- **Logos echter Organisationen** nur in ihrer offiziellen Form verwenden, nicht verfälschen.
- **Echte Personen** (Namen, Fotos) nur, wenn der Nutzer sie liefert, und so geschrieben, wie sie es wollen (z. B. Vorname und Initial).
- **Social-Media-Konten** in Demodaten nie auf echte Konten verlinken.
- **Rechtliches** (Impressum, Datenschutz) als Muster mit Platzhaltern, klar als Platzhalter markiert.
- **Echte Logins** (z. B. eine Anmeldeseite der Organisation) nur verlinken, wenn der Nutzer den Link gibt, nie nachbauen.

## Weitere Dateien

- `profile.example.md`: Vorlage für dein eigenes `profile.md`

- `references/design-rules.md`: Was als KI-Slop wirkt und bessere Alternativen, aus echten Rückmeldungen
- `references/patterns.md`: Technik: Hülle, Demo-Modus, Zustand, Rollen, Seitenwechsel, Intro, Karte, Sprachen, Logos, Leistung
- `references/handoff.md`: Aufbau des Demo-Pakets für eine andere KI oder ein Video
- `assets/template/`: lauffähige Vorlage
- `scripts/serve.mjs`: Kleiner statischer Server ohne Abhängigkeiten, kommt mit langen Windows-Pfaden klar
- `scripts/shots.mjs`: Screenshots im Demo-Modus und wie auf einem echten Handy, plus Konsolenfehler und ob der Hinweis am Handy sichtbar ist
- `scripts/browser.mjs`: Startet Chromium über Playwright, auch bei unpassender Browser-Version; für eigene Tests

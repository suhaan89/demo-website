<div align="center">

# /demo-website

**Ein Claude-Skill, der einen klickbaren App-Prototyp baut, den du am Montag zeigen kannst. Ohne Backend, ohne Design-Tool, nur mit Demodaten.**

[English](README.md)

<img src="docs/preview.gif" alt="Klick durch einen Prototyp mit /demo-website: als Elternteil anmelden, drei Plätze anbieten, fertig" width="100%">

</div>

Du hast eine App-Idee und am Montag einen Termin. Folien erklären, ein Prototyp überzeugt. Mit diesem Skill baut Claude etwas, das man wirklich durchklicken kann.

> "Bau mir einen klickbaren Prototyp für die Fahrgemeinschafts-App unseres Jugendvereins"

Du bekommst eine statische Seite, die sich wie eine echte App anfühlt:

- **Anmelden mit einem Klick** als verschiedene Personen (Eltern, Trainer, Verwaltung), jede mit eigenem Start
- **Echte Abläufe**, die Daten ändern: anlegen, senden, freigeben, mit Hinweisen und Bestätigungen
- **Laptop und Handy nebeneinander**, beide live, dazu einzelne Ansichten
- **Demodaten**, die nach echtem Leben klingen, flüssige Karte, kein Backend
- **Geprüft** mit Screenshots und echter Handy-Größe, bevor du es siehst

<img src="docs/demo-website.jpg" alt="Der Beispiel-Prototyp: Laptop und Handy nebeneinander" width="100%">

## Warum es gut aussieht

- **Ein Ablauf, fertig.** Lieber ein ganzer Weg vom Start bis zum Erfolg als zehn halbe Bildschirme.
- **Wenig Text.** Beschriftungen wie in einer echten App, keine Werbesprache.
- **Zurückhaltung.** Keine Pillen überall, kein Leuchten, keine Emojis, keine erfundenen Zahlen.
- **Ehrlich.** Demodaten bleiben Demodaten. Nie als offizielles Produkt einer echten Organisation ausgegeben.

## Installieren

**Claude Code (Plugin)**

```
/plugin marketplace add suhaan89/demo-website
/plugin install demo-website@demo-website
```

**Claude Code (von Hand):** `skills/demo-website` nach `~/.claude/skills/` kopieren.

**Claude-Apps:** `demo-website.skill` unter [Releases](../../releases) laden und dort hochladen, wo du deine Skills verwaltest.

**Voraussetzungen:** Node.js 18+. Für die Screenshot-Prüfung: Playwright mit Chromium.

## Dein Profil

Der Skill liest eine optionale `profile.md` neben der `SKILL.md`: Name, Projekte, Farben, Wörter, die du nie sehen willst. `profile.example.md` nach `profile.md` kopieren und ausfüllen. `profile.md` steht in `.gitignore` und landet nie in einem öffentlichen Repo.

## Beispiel ausprobieren

[`examples/carpool-demo`](examples/carpool-demo) ist mit `/demo-website` gebaut, für einen ausgedachten Jugend-Fußballverein.

```
node skills/demo-website/scripts/serve.mjs examples/carpool-demo 8765
```

Dann http://127.0.0.1:8765 öffnen.

## Getestet

4 realistische Aufgaben, mit und ohne Skill, bewertet nach festen Prüfpunkten. Mit Skill: 100 %. Ohne: 81 %. Je ein Durchlauf, also eine Richtung, keine Statistik.

## Daraus ein Video machen

[**/demo-vid**](https://github.com/suhaan89/demo-vid) macht aus so einem Prototyp ein Launch-Video mit 60 fps, ohne Bildschirmaufnahme.

## Lizenz

[MIT](LICENSE). Die Beispielfotos kommen von Unsplash (Unsplash License).

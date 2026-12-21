# Demo-Paket für eine andere KI oder ein Video

Wenn der Nutzer mit einer anderen KI weiterarbeiten will (Video-Plan, Präsentation, Texte), braucht diese alles, ohne die Seite selbst öffnen zu können. Ein ZIP mit:

1. `Briefing.md` (Aufbau unten)
2. `Nachricht.txt`: ein fertiger Text zum Einfügen, der sagt, was die andere KI tun soll und dass sie das Briefing lesen soll
3. `screenshots/`: jede Seite im Demo-Modus, Web und Handy, sinnvoll benannt (`mob_03_planen_schritt2.png`), aufgenommen mit `scripts/shots.mjs` oder Playwright
4. Fotos der Personen, wenn der Nutzer welche geliefert hat

## Aufbau des Briefings

```
# Briefing: <Projekt> (<Designrichtung>)

## 0. Deine Aufgabe
Was die andere KI liefern soll, in welcher Form, was sie nicht tun soll.
Pflicht-Konzepte des Nutzers (z. B. "zwei Personen, zwei Rollen, Übergabe sichtbar").

## 1. Worum es geht
Problem, Zielgruppe, Lösung in zwei Sätzen.

## 2. Look and Feel
Farben mit Hex, Schriften, Bildsprache, Bewegung.

## 3. Die Vorführ-Hülle
Was die Hülle ist und dass sie im Video nicht vorkommt (Demo-Modus).

## 4. Intro
Was beim Laden passiert.

## 5. Rollen
Wer ist wer, wer darf was, wer gibt wem frei. Echte Namen nur, wie der Nutzer sie freigegeben hat.

## 6. Alle Seiten, Knöpfe und Funktionen
Pro Seite: was man sieht, jeder Knopf, was er tut, welche Zustände es gibt.
Am Ende: kleine Details, die im Video gut wirken.

## 7. Demodaten
Orte, Einträge, Personen, zur Orientierung.

## 8. Technische Möglichkeiten
Was sich aufnehmen oder abfotografieren lässt (Demo-Modus, Zustände, zwei Geräte).

## 9. Dos and Don'ts
Keine erfundenen Funktionen, Zahlen oder Partner. Nicht als offiziell darstellen. Keine Gedankenstriche, wenn der Nutzer das nicht will. Was der Nutzer ausdrücklich nicht mag.
```

Nichts ins Briefing schreiben, was die App nicht kann. Wenn etwas nur angedeutet ist (Platzhalter, "bald"), das so benennen.

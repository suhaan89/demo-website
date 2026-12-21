# Design-Regeln aus echten Rückmeldungen

Diese Punkte stammen aus vielen Runden mit einem Nutzer, der einen Prototyp für ehrenamtliche Teams einer großen Hilfsorganisation bauen ließ. Jede Zeile ist eine Kritik, die wirklich kam, und was danach funktioniert hat.

## Was sofort als KI-Slop wirkt

| Wirkt nach KI | Besser |
|---|---|
| Generische Schrift (Inter, Roboto, Standard-Grotesk überall) | Eine eigenständige Schrift mit Charakter (z. B. Schibsted Grotesk, Bricolage, Archivo), sauber gesetzt: enge Laufweite bei großen Überschriften |
| Alles komplett abgerundet, Pillen überall ("Pilzeffekt") | Gleichgewicht: kleine Radien (8 bis 14 px) für Karten und Knöpfe, harte Kanten wo es passt, Pillen nur für echte Chips |
| Wolken aus Pillen mit Schlagwörtern ("Wo? Wann? Wofür? Für wen?") mit farbigen Strichen davor | Ein klarer Satz oder gar nichts |
| Blinkende Punkte, "Anmeldung offen" mit pulsierendem Ding, Glow-Effekte | Ruhige Zustände, Farbe nur als Bedeutung |
| Ein Punkt einfach in der Mitte, sinnlose Kreise, Zahnräder als Deko | Keine Deko ohne Funktion |
| Zitate ohne Zusammenhang ("Gemeinsam wächst mehr") | Wenn ein Satz, dann mit Bild oder Animation, die ihn erklärt |
| Viele Zahlen und Daten oben ("128 Aktionen von Teams") ohne dass man versteht, worum es geht | Zuerst: was kann ich hier tun. Zahlen klein und später |
| Selbst gezeichnete Logos und Abzeichen, die künstlich aussehen | Logos aus echten Fotos (Wahrzeichen des Ortes aus Wikimedia Commons in einer festen Grundform), Abzeichen mit Material (Emaille, Metallrand) |
| Ein Feed, der Instagram 1:1 nachbaut | Eigene Form, die zum Thema passt (z. B. Postkarten mit Briefmarke und Poststempel) |
| Metaphern, die nicht passen ("Was pflanzt ihr diesmal?" bei einer Wachstums-Idee) | Normale Sprache: "Wer bringt was mit?" |

## Inhalt und Aufbau

- **Zu viel Text** war die häufigste Kritik. Jede Unterzeile prüfen, ob sie nötig ist. Überschriften kurz.
- **Jede Seite eigener Charakter.** "Erstellen" sah fast genauso aus wie die Startseite, darum fand man sich nicht zurecht.
- **Hauptsache nach vorne.** Was der Nutzer tun soll (z. B. eigene Aktion starten), muss im Vordergrund stehen, nicht versteckt zwischen Zahlen.
- **Formulare kurz.** "Zu viele Checks" beim Erstellen: nur abfragen, was wirklich gebraucht wird, in Schritten.
- **Gruppen nicht verengen.** Wenn es viele Arten von Teams gibt (Schulen, Hochschulen, Junioren, Arbeitskreise), nicht alles auf eine Art zuschneiden.
- **Rollen sauber trennen.** Wer gibt frei, wer veröffentlicht direkt, wer sieht nur. Nicht jeder mit vielen Rechten muss alles freigeben.
- **Sicherheit bei Minderjährigen.** Keine offenen Bewerbungen von Fremden, keine öffentlichen Kontaktdaten. Lieber Bewerbungen nur von Mitgliedern anderer Teams.
- **Potenzial zeigen.** Bei einer Karte die Nachbarländer grau mit "bald" zeigen, statt nur das eine Land.
- **Leere Flächen nutzen,** aber nicht zustopfen: ein Element mit Funktion (nächste Aktion, Mitglieder, Momente).
- **Logo-Spam vermeiden.** Ein Logo einmal gut statt dreimal klein. Zu wenige ist aber auch falsch: im Fuß gehört die Marke einmal klar hin.

## Bewegung

- Übergänge zwischen Seiten **kurz** (unter 0,5 s): z. B. Kreis wächst vom Klickpunkt, Seite tauscht darunter, Kreis blendet aus. Oder kurze Unschärfe raus und gestaffelt rein.
- Erklärende Animation statt Text (eine Pflanze wächst, wenn es ums Wachsen geht).
- Das Marken-Intro beim Laden kurz (unter 3 s), mit Name der Marke, und am Anfang nicht überspringbar, wenn der Nutzer das so will.
- Knöpfe mit Leben: z. B. ein Plus, das beim Darüberfahren zu "Aktion planen" aufklappt und die Nachbarn sanft verschiebt (nicht überdeckt). Ein Avatar-Stapel, der beim Darüberfahren auffächert.
- `prefers-reduced-motion` respektieren.

## Leistung

"Alles laggt" ist ein K.-o.-Kriterium. Ursachen in der Reihenfolge ihrer Häufigkeit:
1. `backdrop-filter` und große Schatten über Flächen, die sich bewegen (Karte, Scrollen). Während der Bewegung abschalten.
2. Neuzeichnen bei jedem Mausereignis. Eingaben mit `requestAnimationFrame` bündeln.
3. Layout-Eigenschaften animieren (top, left, width). Nur `transform` und `opacity`.
4. Viele Marker einzeln mit großen Bildern. Bilder klein anfordern (`?w=120`), Marker gruppieren, wenn sie sich berühren.
5. Karte als riesiges SVG, das bei jedem Schritt neu skaliert wird. Siehe `patterns.md`, Abschnitt Karte.

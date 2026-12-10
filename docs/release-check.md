# Release-Check vor Weihnachten (Dez. 2026)

Ziel: Das Spiel soll an Heiligabend für Lina einfach funktionieren – ab dem ersten Klick, das ganze Jahr.
Geprüft wurde der **Produktions-Build** (`npm run build` + `vite preview`, ohne Dev-Abkürzungen) wie eine neue Spielerin,
dazu ein Start an **Heiligabend** (`?datum=2026-12-24`) und das volle Dorf (alle eingezogen) auf dem Dev-Server.

Legende: 🔴 vor der Übergabe klären · 🟠 wichtig · 🟡 behoben/klein · 🟢 in Ordnung

## Ergebnis

| | Befund | Stand |
|---|---|---|
| 🔴 | **Spiel und Quellcode sind öffentlich.** Das Repository ist `public`, die GitHub-Pages-Seite damit für alle mit Link erreichbar. Im Code stehen Namen, Geburtstage und viele persönliche Details der Familie (keine Fotos). Mit der Desktop-App wird die Webseite nicht mehr gebraucht. | **Entscheidung von Oli** (siehe unten) |
| 🟠 | **Spielstand liegt nur im Browser.** Browser können Website-Daten löschen (z. B. „Verlauf löschen“; Safari nach 7 Tagen ohne Besuch). | ✅ gelöst: Das Spiel läuft jetzt als **Desktop-App** für Mac & Windows ([`desktop-app.md`](desktop-app.md)) – der Spielstand liegt dauerhaft im App-Ordner. Dazu sanfter Export-Hinweis höchstens alle 30 Tage (ab 14 Tagen Spielzeit), Intro erwähnt das Exportieren (auch zum Laptop-Wechseln) |
| 🟡 | **Dialog blitzt kurz falsch auf:** Folgt ein Dialog direkt auf den nächsten (z. B. Omas Begrüßung), war für einen Moment die Zeile des vorigen Dialogs zu sehen (bei Oma: „… Und zwar bald.“). | ✅ behoben (jeder Dialog bekommt ein frisches Fenster) |
| 🟡 | **Ankunft an Heiligabend ohne Weihnachten:** Schnee und Lichter waren da, aber Oma sagte kein Wort zu Weihnachten – dabei startet Lina sehr wahrscheinlich genau an diesem Tag. | ✅ ergänzt: am 24.–26.12. wünscht Oma bei der Begrüßung frohe Weihnachten |
| 🟢 | Erster Start: Olis Gruß → Titel → Lina gestalten → Einzug → Oma: läuft durch, **keine Fehler in der Konsole**. Intro kommt nur einmal. | ok |
| 🟢 | Tasche, Sammelbuch, Notizbuch, Menü öffnen; Speichern; **Export lädt eine Datei** (`rina-spielstand-JJJJ-MM-TT.json`); nach Neuladen „Weiterspielen“ → Spiel geht weiter. | ok |
| 🟢 | Dev-Abkürzungen (`?ausbau`, `?insel`, `window.__rina`) sind im Produktions-Build aus. `?zeit`, `?datum`, `?wetter` funktionieren auch dort – harmlos (Lina tippt keine Parameter), bewusst gelassen. | ok |
| 🟢 | Spielstand ist klein (≈ 14 KB am Anfang; Browser erlauben ≈ 5 MB). Vor jedem Speichern bleibt ein Backup. | ok |
| 🟢 | Deployment: Jeder Merge in `main` baut, testet und veröffentlicht automatisch (letzter Lauf erfolgreich). | ok |
| 🟠 | **Leistung:** JS-Bundle 1,85 MB (574 KB gezippt). Im verschneiten Dorf bis ≈ 1 800 Draw-Calls / 550 000 Dreiecke pro Bild. Auf einem normalen Laptop sollte das flüssig sein, ist aber die wahrscheinlichste Stelle für Ruckeln (ältere Onboard-Grafik). Im Test-Container (Software-Rendering) nicht messbar. | **auf Linas Laptop kurz testen** (siehe unten) |
| 🟢 | 673 Unit-Tests inkl. Durchlauf der ganzen Rahmenhandlung (`playthrough.test.ts`) grün. | ok |
| 🟢 | **Finalisierungs-Audit** (10. Dez.): Feinschliff, Laptop-Wechsel und Desktop-App gründlich geprüft – [`finalisierung-audit.md`](finalisierung-audit.md). | ok |

## Vor der Übergabe (Checkliste für Oli)

1. **Desktop-App bauen** (GitHub → Actions → „Desktop-App“ → „Run workflow“) und auf **beiden** Laptops installieren – Anleitung
   und erster Start (Warnung von macOS/Windows einmal bestätigen): [`desktop-app.md`](desktop-app.md).
2. **Öffentlichkeit entscheiden.** Da das Spiel nicht mehr gehostet werden muss:
   - Repository auf **privat** stellen (die Desktop-App lässt sich auch aus einem privaten Repository bauen; GitHub Pages fällt dann weg),
   - und/oder die GitHub-Pages-Seite abschalten (Settings → Pages) bzw. `deploy.yml` entfernen.
   Achtung: Solange das Repository öffentlich ist, kann jede angemeldete GitHub-Person auch die gebauten Apps unter „Artifacts“ laden.
3. **Testen, ohne Linas Spielstand zu verbrauchen:** Der Test-Spielstand landet im App-Ordner, Olis Gruß gilt danach als „gesehen“.
   Nach dem Test den Ordner `Rina no Chiisana Sekai` löschen (Mac: `~/Library/Application Support/`, Windows: `%APPDATA%`)
   – dann startet die App wie neu. Beim Test: kurz laufen, Haus betreten, Dorfplatz anschauen: ruckelt es?
4. Welcher Laptop ist der „Hauptlaptop“? Spielstände gleichen sich **nicht** automatisch ab – Wechsel nur über Export/Import.

## Nicht geprüft

- echte Grafikkarten (nur Software-Rendering im Container),
- Handy/Tablet (laut Ziel nicht nötig),
- Langzeit-Spielstände über Monate (durch Migrations- und Speichertests abgedeckt, aber nicht „live“).

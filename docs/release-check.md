# Release-Check vor Weihnachten (Dez. 2026)

Ziel: Das Spiel soll an Heiligabend für Lina einfach funktionieren – ab dem ersten Klick, das ganze Jahr.
Geprüft wurde der **Produktions-Build** (`npm run build` + `vite preview`, ohne Dev-Abkürzungen) wie eine neue Spielerin,
dazu ein Start an **Heiligabend** (`?datum=2026-12-24`) und das volle Dorf (alle eingezogen) auf dem Dev-Server.

Legende: 🔴 vor der Übergabe klären · 🟠 wichtig · 🟡 behoben/klein · 🟢 in Ordnung

## Ergebnis

| | Befund | Stand |
|---|---|---|
| 🔴 | **Spiel und Quellcode sind öffentlich.** Das Repository ist `public`, die GitHub-Pages-Seite damit für alle mit Link erreichbar. Im Code stehen Namen, Geburtstage und viele persönliche Details der Familie (keine Fotos). | **Entscheidung von Oli** (siehe unten) |
| 🟠 | **Spielstand liegt nur im Browser.** Browser können Website-Daten löschen (z. B. „Verlauf löschen“; Safari nach 7 Tagen ohne Besuch). | ✅ verbessert: Browser wird um dauerhaften Speicher gebeten (`navigator.storage.persist`), sanfter Export-Hinweis höchstens alle 30 Tage (ab 14 Tagen Spielzeit), Intro erwähnt das Exportieren |
| 🟡 | **Dialog blitzt kurz falsch auf:** Folgt ein Dialog direkt auf den nächsten (z. B. Omas Begrüßung), war für einen Moment die Zeile des vorigen Dialogs zu sehen (bei Oma: „… Und zwar bald.“). | ✅ behoben (jeder Dialog bekommt ein frisches Fenster) |
| 🟡 | **Ankunft an Heiligabend ohne Weihnachten:** Schnee und Lichter waren da, aber Oma sagte kein Wort zu Weihnachten – dabei startet Lina sehr wahrscheinlich genau an diesem Tag. | ✅ ergänzt: am 24.–26.12. wünscht Oma bei der Begrüßung frohe Weihnachten |
| 🟢 | Erster Start: Olis Gruß → Titel → Lina gestalten → Einzug → Oma: läuft durch, **keine Fehler in der Konsole**. Intro kommt nur einmal. | ok |
| 🟢 | Tasche, Sammelbuch, Notizbuch, Menü öffnen; Speichern; **Export lädt eine Datei** (`rina-spielstand-JJJJ-MM-TT.json`); nach Neuladen „Weiterspielen“ → Spiel geht weiter. | ok |
| 🟢 | Dev-Abkürzungen (`?ausbau`, `?insel`, `window.__rina`) sind im Produktions-Build aus. `?zeit`, `?datum`, `?wetter` funktionieren auch dort – harmlos (Lina tippt keine Parameter), bewusst gelassen. | ok |
| 🟢 | Spielstand ist klein (≈ 14 KB am Anfang; Browser erlauben ≈ 5 MB). Vor jedem Speichern bleibt ein Backup. | ok |
| 🟢 | Deployment: Jeder Merge in `main` baut, testet und veröffentlicht automatisch (letzter Lauf erfolgreich). | ok |
| 🟠 | **Leistung:** JS-Bundle 1,85 MB (574 KB gezippt). Im verschneiten Dorf bis ≈ 1 800 Draw-Calls / 550 000 Dreiecke pro Bild. Auf einem normalen Laptop sollte das flüssig sein, ist aber die wahrscheinlichste Stelle für Ruckeln (ältere Onboard-Grafik). Im Test-Container (Software-Rendering) nicht messbar. | **auf Linas Laptop kurz testen** (siehe unten) |
| 🟢 | 664 Unit-Tests inkl. Durchlauf der ganzen Rahmenhandlung (`playthrough.test.ts`) grün. | ok |

## Vor der Übergabe (Checkliste für Oli)

1. **Öffentlichkeit entscheiden.** Möglichkeiten:
   - so lassen (der Link ist schwer zu erraten, aber nicht geheim),
   - Repository auf privat stellen – GitHub Pages für private Repositories braucht ein bezahltes Konto (GitHub Pro),
   - oder anderswo mit Passwort hosten.
2. **Auf Linas Laptop testen – aber im privaten Fenster** (Inkognito). Sonst landet dein Test-Spielstand in ihrem Browser und Olis Gruß
   gilt dort schon als „gesehen“. Kurz laufen, Haus betreten, Dorfplatz anschauen: ruckelt es?
3. **Browser:** am besten Chrome, Edge oder Firefox (Safari löscht Website-Daten nach 7 Tagen ohne Besuch).
4. Link als Lesezeichen anlegen (oder auf den Desktop ziehen), damit Lina ihn wiederfindet.

## Nicht geprüft

- echte Grafikkarten (nur Software-Rendering im Container),
- Handy/Tablet (laut Ziel nicht nötig),
- Langzeit-Spielstände über Monate (durch Migrations- und Speichertests abgedeckt, aber nicht „live“).

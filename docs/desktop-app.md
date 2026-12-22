# Desktop-App (Mac & Windows)

Das Spiel läuft als **eigenes Programm auf dem Laptop** – ohne Internet, ohne Webseite, ohne Browser.
Technisch ist das [Electron](https://www.electronjs.org/): ein kleines Programm, das das fertig gebaute Spiel (`dist/`)
in einem eigenen Fenster zeigt. Am Spiel selbst ändert sich nichts.

## Die App bauen (Oli)

Am einfachsten über GitHub – dort stehen ein Mac und ein Windows-Rechner zum Bauen bereit:

1. GitHub → **Actions** → links **„Desktop-App“** → **„Run workflow“** (Branch `main`).
2. Nach ca. 5–10 Minuten unten im Lauf unter **Artifacts** herunterladen:
   - `Rina-no-Chiisana-Sekai-mac` → darin `Rina-no-Chiisana-Sekai-Mac.dmg` (läuft auf Intel- und Apple-Silicon-Macs ab **macOS 12 Monterey**)
   - `Rina-no-Chiisana-Sekai-win` → darin
     - `Rina-no-Chiisana-Sekai-Windows-Setup.exe` (installiert, mit Verknüpfung auf dem Desktop) **oder**
     - `Rina-no-Chiisana-Sekai-Windows-ohne-Installation.exe` (einfach doppelklicken, nichts wird installiert)
3. Alternativ einen Tag pushen (`git tag v1.0.0 && git push origin v1.0.0`) – dann baut es automatisch.

Lokal geht es auch (auf dem jeweiligen Betriebssystem):

```bash
npm run build            # Spiel bauen (Hauptordner)
cd desktop
npm install
npm start                # App zum Ausprobieren starten
npm run dist:mac         # bzw. npm run dist:win → Ergebnis in desktop/release/
```

## Erster Start: Warnung des Betriebssystems

Die App ist **nicht von Apple bzw. Microsoft signiert** (das kostet ~100 € im Jahr). Deshalb fragt das System beim
**ersten** Start einmal nach – danach nie wieder.

- **Mac:** `.dmg` öffnen, die App in „Programme“ ziehen, öffnen. Es kommt „… kann nicht überprüft werden“ →
  **Fertig** klicken → **Systemeinstellungen → Datenschutz & Sicherheit** → ganz unten **„Dennoch öffnen“** →
  bestätigen. (Bei älteren macOS-Versionen reicht: Rechtsklick auf die App → „Öffnen“.)
- **Windows:** „Der Computer wurde durch Windows geschützt“ → **Weitere Informationen** → **Trotzdem ausführen**.

Am besten richtet Oli das vor der Übergabe ein, dann sieht Lina die Warnung nie.

## Wo liegt der Spielstand?

Im App-Ordner des Benutzers – dauerhaft, kein Browser räumt ihn auf, auch ein App-Update lässt ihn in Ruhe:

| | Ordner |
|---|---|
| Mac | `~/Library/Application Support/Rina no Chiisana Sekai/` |
| Windows | `%APPDATA%\Rina no Chiisana Sekai\` |

Setup-Version und „ohne Installation“-Version teilen sich unter Windows denselben Spielstand.

**Jeder Laptop hat seinen eigenen Spielstand** – es gibt bewusst keinen automatischen Abgleich.
Laptop wechseln geht so:

1. Auf dem alten Laptop: Menü → **📤 Spielstand exportieren** → Datei speichern (z. B. auf einen USB-Stick, in die Cloud
   oder per Mail an sich selbst).
2. Auf dem anderen Laptop: Menü → **📥 Spielstand laden** → die Datei auswählen.

Danach auf dem anderen Laptop weiterspielen (nicht abwechselnd auf beiden, sonst gehen Fortschritte auf einem verloren).
Vor dem Laden zeigt das Spiel beide Stände nebeneinander (Dorf, Spielzeit, zuletzt gespielt) und **warnt, wenn die
Datei älter ist** als das Spiel auf diesem Laptop.
Das Spiel erinnert höchstens alle 30 Tage ganz sanft ans Exportieren (`src/ui/backupReminder.ts`).

## Technik

| Datei | Zweck |
|---|---|
| `desktop/main.cjs` | Fenster, Menü, F11, eigenes Protokoll `app://rina/…`, nur eine Instanz gleichzeitig |
| `desktop/prepare-app.cjs` | kopiert `dist/` nach `desktop/app/` |
| `desktop/package.json` | Electron + electron-builder, Bau-Einstellungen (dmg, nsis, portable) – Electron bewusst auf **43.x** festgehalten (`~43.10.1`): ab Electron 44 läuft die App erst ab macOS 13 |
| `desktop/build/icon.png` | App-Symbol (1024 × 1024): Lina als 3D-Chibi aus dem Spiel, frontal gerendert, mit „キラキラ“ auf rosa Strahlenkranz – im Mac-Format (abgerundetes Quadrat mit Rand) |
| `.github/workflows/desktop.yml` | baut Mac- und Windows-Version auf GitHub |

- **Warum `app://` und nicht einfach die Datei öffnen?** Über `file://` blockiert Chromium die Skripte des Spiels
  (Herkunft `null`). Das eigene, sichere Protokoll gibt dem Spiel eine feste Herkunft – damit bleibt auch der
  `localStorage` (Spielstand) über Neustarts erhalten.
- **Export/Import** funktionieren unverändert: Der Download-Link öffnet in der App einen „Speichern unter“-Dialog,
  das Datei-Feld beim Laden einen normalen Öffnen-Dialog.
- **Nur eine Instanz:** Ein zweiter Start holt das offene Fenster nach vorn, damit nie zwei Spiele denselben
  Spielstand überschreiben.
- **Fenster:** höchstens 1366 × 820, nie größer als der Bildschirm; ist der Bildschirm kleiner (z. B. 1366 × 768),
  startet es maximiert. **F11** schaltet Vollbild um (das Spielmenü hat dafür auch „⛶ Vollbild“).
- **Menü:** Unter Windows keine Menüleiste (das Spiel hat sein eigenes Menü; so erscheint mit Alt keine englische
  Leiste und Strg+R lädt nicht aus Versehen neu). Auf dem Mac ein kurzes deutsches Menü (Über, Ausblenden, Beenden,
  Bearbeiten für das Namensfeld, Fenster/Vollbild).
- **Sonst:** Rechtschreibprüfung aus (sie unterkringelte den Dorfnamen), das Fenster zeigt nur das Spiel (keine
  Navigation zu fremden Adressen; Links öffnen im normalen Browser).
- Der Ordner `desktop/` hat eigene Abhängigkeiten; das Hauptprojekt, die Tests und die CI bleiben davon unberührt.

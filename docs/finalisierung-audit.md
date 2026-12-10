# Finalisierungs-Audit (10. Dez. 2026)

Letzter gründlicher Durchgang vor der Übergabe an Heiligabend: Ist das Spiel **fertig und rund**? Es geht um
Feinschliff, nicht um neue Inhalte. Ergänzt den [Release-Check](release-check.md) (Übergabe, Öffentlichkeit, Leistung).

**Geprüft wurde:**

- der **Produktions-Build** wie eine neue Spielerin (erster Start, Editor, Einzug, alle Fenster),
- ein Start an **Heiligabend um 17:30** (wahrscheinlichster echter Start) mit allen Dialogen,
- das **volle Dorf** (`?insel=1`) im Schnee bei Nacht, Rundgang an 11 Orten,
- alle **18 Fenster** bei 1366 × 768 (kleinster üblicher Laptop-Bildschirm),
- ein **Dauerlauf** (Rundgänge, Haus betreten, Fenster öffnen/schließen) auf wachsenden Speicher und Geometrien,
- die **Desktop-App** (Electron) unter einem virtuellen Bildschirm mit 1366 × 768,
- per Skript: **alle Gegenstands-Bezüge** in Daten und Code, **alle Symbole**, **alle 5 040 Spieltexte**,
- im Code: Tageswechsel, Zins-Nachholung, liegende Gegenstände, Import/Export, Spielstand-Zeitstempel.

Legende: 🔴 hätte Lina gestört/geschadet · 🟠 sichtbar unschön · 🟡 klein · 🟢 in Ordnung ·
✅ in diesem PR behoben · ❓ Entscheidung offen.
Belastbarkeit: [N] Nachweis (Screenshot, Test, Skript) · [V] begründete Vermutung · [P] nur im echten Spiel prüfbar.

## Ergebnis auf einen Blick

Das Spiel ist **stabil und vollständig**: keine Fehler in der Konsole, keine kaputten Bezüge, kein Speicherleck,
alle Fenster passen auf einen kleinen Laptop. Gefunden wurden vor allem **Feinschliff-Stellen**, die genau beim
wahrscheinlichsten Start auffallen (Heiligabend, Schnee, Abend) – und eine echte Falle beim **Laptop-Wechsel**.

## Befunde

### Hoch

| | Befund | Beleg | Stand |
|---|---|---|---|
| 🔴 | **Laptop-Wechsel: Laden vom Titelbildschirm überschreibt ohne Rückfrage.** Gibt es schon ein Dorf, ersetzte „Spielstand aus Datei laden“ es sofort. Beide Rückfragen (Titel & Menü) zeigten nicht, **welcher Stand weiter ist** – wer versehentlich eine alte Datei wählt, verliert Fortschritt. | [N] Code `TitleScreen.load` | ✅ Rückfrage auch am Titel, mit Vergleich: Dorfname, Spielzeit, zuletzt gespielt – für Datei **und** Gerät. Ist die Datei älter (weniger Spielzeit), warnt sie deutlich und der Knopf heißt „Trotzdem laden“. Maßstab ist die Spielzeit, nicht die Uhr (Laptop-Uhren können abweichen). `core/saveCompare.ts` + Tests |
| 🔴 | **Exportierte Datei trug einen alten Zeitstempel.** „Zuletzt gespielt“ wurde nur in den Speicher geschrieben, nicht ins laufende Spiel – ein Export enthielt die Zeit des letzten **Ladens**. Für den Vergleich oben wichtig. | [N] Code `SaveManager.save`, Test | ✅ Zeitstempel wird beim Speichern auch im Spiel gesetzt |
| 🟠 | **Schneeflocken/Regentropfen direkt vor der Kamera** wurden zu großen weißen Klecksen (bis ⅙ der Bildhöhe), besonders beim Heranzoomen. | [N] Screenshot Rundgang | ✅ Partikel näher als 2,6 Einheiten an der Kamera werden ausgeblendet; Niederschlag ohne Nebel-Tönung (wirkte in der Ferne grau) |
| 🟠 | **Olis Mixtape und Foto (Herz-Geschenke 3 und 5) ohne Symbol** – in der Tasche ein rosa „?“. Ausgerechnet die persönlichsten Geschenke. | [N] Symbol-Skript | ✅ eigene Symbole: Kassette mit Herz, gerahmtes Foto (Lina, Oli, Winston) |
| 🟠 | **Start an Heiligabend: Oma sagt „Gießen nicht vergessen!“** – das Beet schläft aber bis März. | [N] Dialog-Mitschnitt | ✅ im Winter: „Jetzt im Winter schläft es – einpflanzen darfst du trotzdem“ + Hinweis aufs **Frühbeet** im Katalog (mit Ludwig-Anekdote) |
| 🟠 | **Häuser verdecken Lina.** Hohe Dächer, die 4–5 Kacheln weiter vorn stehen (z. B. Thalias Haus vor Omas Bank), deckten die halbe Szene ab, wurden aber nicht durchsichtig (Prüfung nur bis 3,2 Kacheln Abstand). | [N] Screenshot Omas Bank | ✅ geprüft wird jetzt **im Bild**: Was Lina auf dem Bildschirm verdeckt, wird halbtransparent (Umriss einmal je Modell gemessen) |
| 🟠 | **Doppelte Schlüssel in der Oberfläche** (Dialog und Meldung bekamen beide Schlüssel „1“) – Preact warnte; doppelte Schlüssel können beim Wechsel Inhalte falsch zuordnen [V]. | [N] Konsole Dev-Server | ✅ eigene Präfixe `dialog-…`/`toast-…` |
| 🟢 | **Tageslicht ist das ganze Jahr gleich:** Am 24.12. um 17:30 ist im Spiel heller Tag, draußen längst dunkel. Rein optisch, ändert keine Regel. | [N] `core/time.ts` | entschieden: bleibt so |

### Mittel

| | Befund | Beleg | Stand |
|---|---|---|---|
| 🟡 | Texte sprachen vom **Tippen** („Laufen: … oder Tippen“, „Tippe einen Gegenstand an“) – das Spiel läuft auf dem Laptop. | [N] Text-Skript | ✅ „Klicken“/„Anklicken“ (Olis Gruß in `data/intro.ts` bewusst unverändert) |
| 🟡 | **Tastenhilfe unvollständig:** B, F, M, 1–4/Q, G mit R/V/C/T/Strg+Z und das Mausrad fehlten. | [N] `Menu.tsx` | ✅ vollständig |
| 🟡 | Einführung: „Ein verschlafenes Dorf: **Blumenwiesen** …“ – im Schnee. | [N] Dialog-Mitschnitt | ✅ „weite Wiesen“ |
| 🟡 | Weihnachts-Meldung „**Die Bewohner** haben Geschenke für dich“, wenn nur Oma da ist. | [N] Dialog-Mitschnitt | ✅ solange niemand sonst eingezogen ist: „Oma Gisela hat ein Geschenk für dich“ (Test) |
| 🟡 | Ein Gespräch, das **von selbst beginnt** (jemand kommt zu Lina), legte sich über offene Tasche/Karte/Notizbuch/Sammelbuch. | [N] Code `dialog:open` | ✅ reine Ansichtsfenster schließen dann; Fenster mit Eingaben (Verkaufen, Katalog …) bleiben |
| 🟡 | **Atemwölkchen** entstanden auf Stirnhöhe und sahen von vorn wie weiße Flecken im Gesicht aus. | [N] Screenshot-Ausschnitt | ✅ auf Mundhöhe (aus der Figurengröße berechnet), bei Blick zur Kamera neben der Wange |
| 🟡 | Editor (und andere scrollende Fenster): 6 px Inhalt schauten unter der Knopfleiste hervor. | [N] Screenshot | ✅ Abdeckung so hoch wie der Innenabstand |
| 🟡 | Leere Tasche: „pflück ein paar Blumen“ – im Winter blüht nichts. | [N] | ✅ jahreszeitneutral |
| 🟡 | **Desktop-App:** Fenster 1366 × 820 war größer als ein 1366 × 768-Bildschirm; unter Windows erschien mit Alt eine **englische** Menüleiste (Strg+R lädt neu); kein F11; Rechtschreibprüfung unterkringelte den Dorfnamen. | [N] `desktop/main.cjs`, App unter Xvfb | ✅ Fenster passt sich dem Bildschirm an (zu klein → maximiert), Windows ohne Menüleiste, Mac mit kurzem **deutschen** Menü, **F11** = Vollbild, Rechtschreibprüfung aus, Fenster zeigt nur das Spiel |

### Klein / bewusst so gelassen

| | Befund | Stand |
|---|---|---|
| 🟢 | Werkbank und Küche scrollen bei 768 px Höhe ein wenig (Knopfleiste bleibt sichtbar). | gelassen |
| 🟢 | Oma gibt beim Weiterplaudern jedes 3. Mal einen Fortschritts-Hinweis statt einer Plauderzeile. | bewusst (hilft beim Weiterkommen, kein Druck) |
| 🟢 | Olis Mixtape: „Seite A: Punk“ – passt zu seiner Figur („Hardcore-Punk“). | gelassen |

### In Ordnung [N]

- **Daten:** Alle Gegenstands-Bezüge in Daten und Code gültig (Rezepte, Geschenke, Läden, Briefe, Funde, Feste).
- **Texte:** 5 040 Spieltexte per Skript: keine „...“, keine Tabuwörter bei Jens' Sächsisch, keine Lücken. Das
  Dialog-Audit vom November ist umgesetzt.
- **Fenster:** alle 18 passen auf 1366 × 768.
- **Konsole:** keine Fehler im Produktions-Build, an Heiligabend und im vollen Dorf.
- **Dauerlauf:** vier Runden (8 Orte, Haus, 5 Fenster je Runde): Speicher 77 MB, Geometrien 232, Texturen 30 –
  nach der ersten Runde **konstant**, kein Leck.
- **Randfälle im Code:** Tageswechsel über Mitternacht, nachgeholte Zinsen (gedeckelt), liegende Gegenstände,
  beschädigter Spielstand (Backup), zu neue Spielstand-Version (freundliche Meldung).
- **Desktop-App:** Export schreibt die Datei (6 KB), F11 schaltet Vollbild, keine Menüleiste unter Windows/Linux.
- **Winter-Start:** Geschichte läuft weiter (6 Fische, 4–5 Insekten, Obst am Baum, Frühbeet/Gewächshaus im Katalog).

## Offene Fragen

1. ✅ **Jahreszeitliches Tageslicht?** – entschieden: bleibt, wie es ist. (Vorschlag war: Im Winter früher dunkel (z. B. Dämmerung ab ~16:30, Nacht ab ~18:00), im
   Sommer länger hell (bis ~21:30). Wirkt an Heiligabend stimmiger (Lichterketten, leuchtende Fenster am frühen
   Abend), ändert keine Spielregel. Nachteil: Wer im Winter nur abends spielt, sieht das Dorf seltener im Hellen.)
2. ✅ **Warmes „Schön, dass du da bist“ nach längerer Pause** – entschieden: ja. Nach 7+ Tagen Pause begrüßt Oma Lina beim
   nächsten Gespräch besonders herzlich – **ohne** Vorwurf, ohne Belohnung, ohne Zähler (D52, `game/willkommen.ts`).
3. ❓ **Omas Geburtstag** fehlt noch (Datum weiterhin offen).

## Nicht geprüft

- echte Grafikkarten (nur Software-Rendering) – siehe Release-Check, kurz auf Linas Laptop testen [P],
- die signierte/installierte App auf echtem Mac/Windows (nur unter Linux mit virtuellem Bildschirm) [P].

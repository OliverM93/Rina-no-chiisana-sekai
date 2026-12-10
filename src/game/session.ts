/**
 * Die laufende Spielsitzung: Spielstand, Uhr, Karte und der Event-Bus
 * zwischen Spielwelt (Phaser) und Oberfläche (Preact).
 */
import type { Syllable } from '../core/babble';
import { buildYardLayout, yardBlockedTiles, YARD_INSEL_ID } from '../core/yard';
import { setExtraBlocked } from '../core/worldmap';
import type { PlacedItem, Room, RoomLayout } from '../core/room';
import { INSEL_YARD_AREA, YARD_AREA, YARD_AREAS, type YardId } from '../data/yard';
import { RECIPE_BY_ID, START_RECIPES } from '../data/recipes';
import type { Appearance } from '../core/appearance';
import type { Episode, MangaCue, MangaPanel, Mood } from '../data/manga';
import type { RoundResult } from './unternehmungen';
import { Emitter } from '../core/events';
import { createNpcState } from '../core/friendship';
import { hashString } from '../core/rng';
import { createTipsy, type Tipsy } from '../core/tipsy';
import {
  createNewSave,
  exportFileName,
  type ParseResult,
  parseSave,
  type SaveData,
  SaveManager,
  serializeSave,
  type StorageLike,
} from '../core/save';
import { notePause } from './willkommen';
import type { SaveSummary } from '../core/saveCompare';
import { type Clock, formatIsoDay, getDayPhase, getSeason, type Season } from '../core/time';
import { parseWeatherOverride, type WeatherKind } from '../core/weather';
import { buildWorldMap, tileCenter, type WorldMap } from '../core/worldmap';
import { isKnownItem, type ToolId } from '../data/items';
import { furnitureInfo } from '../data/furniture';
import { annexOffsets, emptyRoom, HOUSE_RULES, MAX_STAGE, roomLayouts, STARTER_HOUSE } from '../data/house';
import { VILLAGE_LAYOUT, VILLAGE_OBJECTS, VILLAGE_SPAWN } from '../data/maps/village';
import { NPCS } from '../data/npcs';
import type { InteractionContext } from '../data/interactions';
import { syncAlbum } from './album';
import { INSEL_BOOT_TOAST } from '../data/insel';
import { syncInsel } from './insel';
import { learnFromLines } from './manga';

/** Arten von Partikel-Effekten */
export type FxKind = 'staub' | 'platsch' | 'funkeln' | 'herzen' | 'erde' | 'konfetti' | 'atem';

export interface DialogChoice {
  label: string;
  onSelect: () => void;
}

export interface DialogRequest {
  title?: string;
  /** Wer spricht (Bewohner-ID oder 'lina') – für das kleine Porträt; ohne Angabe wird es aus dem Titel erkannt */
  speaker?: string;
  /** Gesichtsausdruck im Porträt */
  mood?: Mood;
  /** Herzen neben dem Namen (Freundschaft) */
  hearts?: number;
  lines: string[];
  /** Auswahl nach der letzten Zeile (z. B. Plaudern / Geschenk / Tschüss) */
  choices?: DialogChoice[];
  onClose?: () => void;
}

export type UiPanel =
  | { kind: 'inventory' }
  | { kind: 'sell' }
  | { kind: 'mail' }
  | { kind: 'book' }
  | { kind: 'catalog' }
  | { kind: 'werkbank' }
  | { kind: 'kochstudio' }
  | { kind: 'apotheke' }
  | { kind: 'karte' }
  | { kind: 'galerie' }
  | { kind: 'tv'; withOli: boolean }
  | { kind: 'minispiel' }
  | { kind: 'zusammen'; id: string; round: string; onDone: (r: RoundResult) => void; onCancel: () => void }
  | { kind: 'ukulele' }
  | { kind: 'notizbuch' }
  | { kind: 'herd' }
  | { kind: 'airfryer' }
  | { kind: 'samenstand' }
  | { kind: 'truhe' }
  | { kind: 'foto'; image: string }
  | { kind: 'bank'; onClose?: () => void }
  | { kind: 'gift'; npcId: string; onPick: (itemId: string) => void; onCancel: () => void }
  | { kind: 'seeds'; onPick: (itemId: string) => void; onCancel: () => void };

export interface DecorState {
  active: boolean;
  /** Gegenstand, der gerade platziert/verschoben wird */
  holding: string | null;
  /** passt er an die Stelle unter dem Mauszeiger? */
  valid: boolean;
  /** Warum es nicht passt (nur wenn `valid` falsch ist) */
  reason?: string;
  /** Tapete/Boden in der Hand: Name des Raums unter dem Mauszeiger */
  surfaceRoom?: string;
  /** Farben des gehaltenen Möbels (leer = keine) */
  variants: Array<{ itemId: string; label: string; color: string }>;
  /** Gibt es etwas, das sich rückgängig machen lässt? */
  canUndo: boolean;
}

export type DecorCommand =
  | { kind: 'start' }
  | { kind: 'stop' }
  /** Möbel aus Tasche/Truhe nehmen */
  | { kind: 'take'; itemId: string }
  /** Tapete/Boden aus Tasche/Truhe anbringen (rückgängig machbar) */
  | { kind: 'surface'; itemId: string }
  /** „Noch eins“: gleiches Möbel nehmen (aus dem Vorrat, sonst im Katalog kaufen) */
  | { kind: 'pipette' }
  /** Farbe des gehaltenen Möbels wechseln (kostenlos): Nummer 0… oder weiter */
  | { kind: 'variant'; index?: number }
  | { kind: 'undo' }
  | { kind: 'rotate' }
  /** gehaltenes Möbel zurück in die Tasche */
  | { kind: 'store' }
  | { kind: 'cancel' };

export interface Toast {
  text: string;
  icon?: string;
  /** Nebensache (z. B. neues Wort im Notizbuch): wartet, bis der gerade gezeigte Hinweis weg ist, und verdrängt ihn nicht */
  soft?: boolean;
}

export type GameEvents = {
  /** Texturen fertig, Welt sichtbar (Titelbildschirm) */
  'world:ready': undefined;
  /** Spielstand geladen/erstellt – Lina erscheint */
  'game:started': undefined;
  'dialog:open': DialogRequest;
  'dialog:closed': undefined;
  'appearance:changed': Appearance;
  toast: Toast;
  /** Tasche, Sternchen, Post oder Freundschaft haben sich geändert */
  'state:changed': undefined;
  /** Die Welt bittet die Oberfläche, ein Fenster zu öffnen */
  'ui:open': UiPanel;
  /** Training mit Thalia: Tiefe der Kniebeuge 0..1 (null = Ende) */
  'zusammen:takt': number | null;
  /** Training mit Thalia: wie der Druck war */
  'zusammen:takt-treffer': 'perfekt' | 'gut' | 'daneben';
  /** Werkzeug in der Hand (null = keins) */
  'tool:changed': ToolId | null;
  /** Lina ist zu Hause (true) bzw. draußen */
  'home:inside': boolean;
  /** Lina betritt/verlässt ihren Garten (draußen) */
  'home:yard': boolean;
  /** Sternenhimmel mit Sternschnuppen einblenden (Sterne gucken mit Oli) */
  'overlay:stars': boolean;
  /** Kamera zoomen (Knöpfe in der Oberfläche): hinein oder hinaus */
  'camera:zoom': 'in' | 'out';
  /** Fotomodus: Schnappschuss der Welt aufnehmen (öffnet danach das Foto-Fenster) */
  'foto:aufnehmen': undefined;
  /** Lautstärke geändert */
  'settings:changed': { musicVolume: number; sfxVolume: number };
  /** Ein Geräusch abspielen (siehe audio/Audio.ts) */
  sfx: 'kuss' | 'schritt' | 'schritt-holz' | 'aufheben' | 'tuer' | 'platsch' | 'biss' | 'fang' | 'kescher' | 'dialog' | 'klick' | 'muenzen' | 'bauen' | 'bellen' | 'gackern' | 'graben' | 'herz' | 'post' | 'folge' | 'foto' | 'uke-c' | 'uke-am' | 'uke-f' | 'uke-g';
  /**
   * Partikel-Effekt (siehe world3d/Particles3D.ts). Ort in Welteinheiten, `npc` = über diesem Bewohner,
   * ohne Ort = bei Lina.
   */
  fx: { kind: FxKind; x?: number; y?: number; npc?: string };
  /** Brabbelsprache: eine Silbe für diesen Buchstaben, gesprochen von `speaker` (Name im Dialogtitel) */
  voice: { speaker: string; syl: Syllable };
  /** Weiches Abblenden (Tür-Animation): true = dunkel */
  'overlay:fade': boolean;
  /** Text mitten auf der Abblende (z. B. „Zwei Wochen Hawaii …“); null = weg */
  'overlay:caption': string | null;
  /** Manga-Reaktion einer Figur: Gesichtsausdruck, Zeichen, Lautmalerei (siehe `game/manga.ts`) */
  manga: MangaCue;
  /** Manga-Panel (Herz-Aufstieg): kurzes Bild mit Porträt, Rasterton und großem Schriftzug */
  'manga:panel': MangaPanel;
  /** Folgen-Titelkarte wie im Anime (Einzug) */
  'manga:folge': Episode;
  /** Einrichtungsmodus: an/aus, was gerade gehalten wird */
  'decor:state': DecorState;
  /** Oberfläche → Welt: Einrichten steuern */
  'decor:command': DecorCommand;
};

export class Session {
  readonly bus = new Emitter<GameEvents>();
  readonly map: WorldMap;
  /** Form von Linas Garten (aus der Karte berechnet) */
  readonly yardLayout: RoomLayout;
  /** Form des Inselgartens vor der Strandhütte */
  readonly yardLayoutInsel: RoomLayout;
  /** Kleines Porträt (Bild-URL) einer Figur mit Gesichtsausdruck für das Dialogfenster – setzt die 3D-Welt */
  portrait: (who: string, mood?: Mood) => string | null = () => null;
  /** Wo sind Lina & die Bewohner gerade (Welteinheiten)? Setzt die 3D-Welt – für Thalias Karte */
  livePositions: () => Record<string, { x: number; y: number }> = () => ({});
  /** Steht Lina gerade in ihrem Garten? */
  inYard = false;
  readonly saves: SaveManager;
  data: SaveData | null = null;
  private blocking = true;
  private unblockedAt = 0;
  /** Wird true, sobald die Welt gezeichnet ist (bleibt gesetzt – kein Wettlauf mit der UI). */
  worldReady = false;
  /** Jahreszeit beim Start (Texturen werden dafür erzeugt). */
  readonly season: Season;
  private playStart = 0;
  /** Ist Lina gerade zu Hause? (wird nicht gespeichert – geladen wird immer draußen) */
  inside = false;
  /** In welchem Raum (wenn drinnen) */
  roomId = 'haupt';
  /** Zu Besuch im Haus eines Bewohners (ID des Hauses, z. B. 'haus-gisela'), sonst leer – wird nicht gespeichert */
  visiting = '';
  /** Einrichtungsmodus aktiv */
  decorActive = false;
  /** Bis wann (Spielzeit in Sekunden, `playTime()`) Lina vom Kaffee-Kick flotter läuft – wird nicht gespeichert */
  coffeeUntil = 0;
  /** Wie schummrig Lina gerade ist (Bier & Wein, siehe `core/tipsy.ts`) – wird nicht gespeichert */
  readonly tipsy: Tipsy = createTipsy();
  /** Wann ein Bewohner Lina zuletzt auf ihren Schwips angesprochen hat (Spielzeit in Sekunden, nicht gespeichert) */
  readonly tipsySpoken = new Map<string, number>();
  /** Was Lina zuletzt getrunken hat (Bier, Wein, Highball) – Oli erkennt ihr Lieblingsgetränk; nicht gespeichert */
  lastAlcohol: 'bier' | 'wein' | 'highball' | '' = '';
  /** Steht Lina gerade auf der Insel? (setzt die 3D-Welt; dort scheint immer die Sonne) */
  onIsland = false;
  /** Ist heute Abend Luau am Inselstrand und Lina auf der Insel? (Musik) – setzt die 3D-Welt */
  luau = false;
  /** Werkzeug in Linas Hand (wird nicht gespeichert) */
  tool: ToolId | null = null;
  /** Erzwungenes Wetter (`?wetter=regen`, zum Testen) */
  readonly weatherOverride: WeatherKind | 'regenbogen' | null = typeof location !== 'undefined' ? parseWeatherOverride(location.search) : null;

  constructor(
    storage: StorageLike,
    readonly clock: Clock,
  ) {
    this.map = buildWorldMap(VILLAGE_LAYOUT, VILLAGE_OBJECTS, VILLAGE_SPAWN);
    this.yardLayout = buildYardLayout(this.map, YARD_AREA);
    this.yardLayoutInsel = buildYardLayout(this.map, INSEL_YARD_AREA, YARD_INSEL_ID, 'Inselgarten');
    this.saves = new SaveManager(storage, this.spawnPoint(), clock, { ...this.saveOptions, yardLayout: this.yardLayout, yardInselLayout: this.yardLayoutInsel });
    this.season = getSeason(clock());
    // Japanisch-Notizbuch: Wörter, die in Gesprächen fallen, schreibt Lina sich von selbst auf
    this.bus.on('dialog:open', (req) => learnFromLines(this, req.lines));
  }

  readonly saveOptions = { isKnownItem, npcIds: NPCS.map((n) => n.id), defaultHouse: STARTER_HOUSE, houseRules: HOUSE_RULES, furnitureInfo, isKnownRecipe: (id: string) => id in RECIPE_BY_ID, startRecipes: START_RECIPES };

  /** Heutiger Tag als JJJJ-MM-TT */
  today(): string {
    return formatIsoDay(this.clock());
  }

  /** Meldet der Oberfläche, dass sich Spielzustand geändert hat. */
  changed() {
    syncAlbum(this);
    if (syncInsel(this)) this.bus.emit('toast', { text: INSEL_BOOT_TOAST });
    this.bus.emit('state:changed', undefined);
  }

  /** Wenn true, ignoriert die Spielwelt Steuerungseingaben (Menü/Dialog offen). */
  get uiBlocking(): boolean {
    return this.blocking;
  }

  set uiBlocking(value: boolean) {
    if (this.blocking && !value) this.unblockedAt = performance.now();
    this.blocking = value;
  }

  /**
   * Darf die Welt gerade Klicks/Taps annehmen? Kurz nach dem Schließen eines
   * Fensters nicht – sonst würde derselbe Tipp Lina gleich loslaufen lassen.
   */
  acceptsPointer(): boolean {
    return !this.blocking && performance.now() - this.unblockedAt > 350;
  }

  spawnPoint(): { x: number; y: number } {
    const c = tileCenter(this.map.spawn);
    return { x: c.x, y: c.y + 8 };
  }

  get playing(): boolean {
    return this.data !== null;
  }

  hasSave(): boolean {
    return this.saves.hasSave();
  }

  /** Lädt den vorhandenen Spielstand. */
  continueGame(): boolean {
    const data = this.saves.load();
    if (!data) return false;
    this.begin(data);
    return true;
  }

  /** Nur Entwicklungsmodus: Ausbaustufe für neue Spiele (`?ausbau=5`) */
  devHouseStage = 0;
  /** Nur Entwicklungsmodus: neues Spiel mit allen Bewohnern eingezogen, alle Herzen voll, Boot am Dorfstrand (`?insel=1`) */
  devInsel = false;

  startNewGame(appearance: Appearance, villageName: string) {
    const data = createNewSave({ appearance, villageName, spawn: this.spawnPoint(), now: this.clock(), house: STARTER_HOUSE, recipes: START_RECIPES });
    for (const npc of NPCS) data.npcs[npc.id] = createNpcState();
    data.flags.winstonNochNicht = true; // Winston wird erst kurz nach Spielbeginn gefunden
    // Nur zum Testen (Entwicklungsmodus, `?ausbau=5`): Haus gleich ausgebaut, dazu etwas Geld
    if (this.devHouseStage > 0) {
      data.house.stage = Math.min(this.devHouseStage, MAX_STAGE);
      for (const l of roomLayouts(data.house.stage)) if (!data.house.rooms.some((r) => r.id === l.id)) data.house.rooms.push(emptyRoom(l.id));
      data.money = Math.max(data.money, 50000);
    }
    if (this.devInsel) {
      for (const npc of NPCS) {
        data.npcs[npc.id] = { ...createNpcState(), points: 500, rewards: [1, 2, 3, 4, 5] };
        if (npc.movesIn) {
          data.flags[npc.movesIn] = true;
          data.flags[npc.movesIn.replace('Eingezogen', 'Begruesst')] = true;
        }
      }
      data.flags.winstonGefunden = true;
    }
    this.begin(data);
    if (this.devInsel) syncInsel(this); // Boot erscheint sofort
    this.save();
  }

  markWorldReady() {
    this.worldReady = true;
    this.bus.emit('world:ready', undefined);
  }

  private begin(data: SaveData) {
    this.data = data;
    notePause(this, data.lastPlayedAt);
    this.tool = null;
    this.playStart = performance.now();
    this.syncYardCollision();
    this.bus.emit('game:started', undefined);
  }

  /** Kacheln (Index in der Karte), die die Anbauten an Linas Haus belegen */
  houseAnnexTiles(stage = this.data?.house.stage ?? 0): number[] {
    const house = this.map.objects.find((o) => o.id === 'haus-lina');
    if (!house) return [];
    return annexOffsets(stage).map(([dx, dy]) => (house.y + dy) * this.map.width + house.x + dx);
  }

  /** Gartenmöbel und Hausanbauten als Hindernisse in die Karte übernehmen */
  syncYardCollision() {
    const yard = this.data?.yard;
    const insel = this.data?.yardInsel;
    const garden = yard ? yardBlockedTiles(this.map, YARD_AREA, yard, this.yardLayout, furnitureInfo) : [];
    const gardenInsel = insel ? yardBlockedTiles(this.map, INSEL_YARD_AREA, insel, this.yardLayoutInsel, furnitureInfo) : [];
    setExtraBlocked(this.map, [...garden, ...gardenInsel, ...this.houseAnnexTiles()]);
  }

  /** In welchem Garten steht Lina gerade (Dorf oder Insel)? */
  yardId(): YardId {
    return this.onIsland ? 'insel' : 'dorf';
  }

  yardArea(id: YardId = this.yardId()) {
    return YARD_AREAS[id];
  }

  yardLayoutOf(id: YardId = this.yardId()): RoomLayout {
    return id === 'insel' ? this.yardLayoutInsel : this.yardLayout;
  }

  /** Der Garten-Raum (Möbel) des Dorfs oder der Insel */
  yardRoom(id: YardId = this.yardId()): Room | undefined {
    return id === 'insel' ? this.data?.yardInsel : this.data?.yard;
  }

  /** Alle Gartenmöbel (Dorf und Insel) */
  allYardItems(): PlacedItem[] {
    return [...(this.data?.yard.items ?? []), ...(this.data?.yardInsel.items ?? [])];
  }

  /** Gartenmöbel (Dorf oder Insel) mit Garten-ID suchen */
  findYardItem(uid: string): { item: PlacedItem; id: YardId } | undefined {
    for (const id of ['dorf', 'insel'] as const) {
      const item = this.yardRoom(id)?.items.find((i) => i.uid === uid);
      if (item) return { item, id };
    }
    return undefined;
  }

  /** Liegt die Kachel im Garten (Dorf oder Insel)? */
  inAnyYard(x: number, y: number): boolean {
    return Object.values(YARD_AREAS).some((a) => x >= a.x && x < a.x + a.w && y >= a.y && y < a.y + a.h);
  }

  /** Bisherige Spielzeit in Sekunden (inkl. der laufenden Sitzung) */
  playTime(): number {
    if (!this.data) return 0;
    return this.data.playTimeSec + Math.max(0, (performance.now() - this.playStart) / 1000);
  }

  /** Speichert (inkl. Spielzeit). Gibt false zurück, wenn der Browser-Speicher nicht verfügbar ist. */
  save(): boolean {
    if (!this.data) return false;
    const now = performance.now();
    this.data.playTimeSec += Math.max(0, (now - this.playStart) / 1000);
    this.playStart = now;
    return this.saves.save(this.data);
  }

  exportSave(): { fileName: string; json: string } | null {
    if (!this.data) return null;
    this.save();
    return { fileName: exportFileName(this.clock()), json: serializeSave(this.data) };
  }

  /** Kurzinfo zum Spiel hier (laufend oder gespeichert) – zum Vergleich, bevor eine Datei es ersetzt */
  currentSummary(): SaveSummary | null {
    if (this.data) return { villageName: this.data.villageName, lastPlayedAt: this.clock().toISOString(), playTimeSec: this.playTime() };
    const saved = this.saves.load();
    return saved ? { villageName: saved.villageName, lastPlayedAt: saved.lastPlayedAt, playTimeSec: saved.playTimeSec } : null;
  }

  /** Prüft eine Datei, ohne sie schon zu übernehmen. */
  checkImport(json: string): ParseResult {
    return parseSave(json, this.spawnPoint(), this.clock(), this.saveOptions);
  }

  importSave(data: SaveData) {
    this.saves.save(data);
    this.begin(data);
  }

  deleteSave() {
    this.saves.clear();
  }

  setAppearance(appearance: Appearance) {
    if (!this.data) return;
    this.data.player.appearance = appearance;
    this.save();
    this.bus.emit('appearance:changed', appearance);
  }

  setFlag(flag: string, value = true) {
    if (!this.data) return;
    this.data.flags[flag] = value;
  }

  interactionContext(): InteractionContext {
    const now = this.clock();
    const day = formatIsoDay(now);
    return {
      now,
      season: getSeason(now),
      phase: getDayPhase(now),
      villageName: this.data?.villageName ?? '',
      birthday: this.data?.player.birthday ?? { day: 16, month: 6 },
      dayRandom: (hashString(day) % 1000) / 1000,
    };
  }
}

/** localStorage, falls verfügbar – sonst ein flüchtiger Speicher. */
export function browserStorage(): StorageLike {
  try {
    const probe = '__rina_probe__';
    window.localStorage.setItem(probe, '1');
    window.localStorage.removeItem(probe);
    return window.localStorage;
  } catch {
    const mem = new Map<string, string>();
    return {
      getItem: (k) => mem.get(k) ?? null,
      setItem: (k, v) => void mem.set(k, v),
      removeItem: (k) => void mem.delete(k),
    };
  }
}

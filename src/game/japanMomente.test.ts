import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_LINA } from '../core/appearance';
import { tsukimiDay } from '../core/festivals';
import type { StorageLike } from '../core/save';
import { FEST_GIFTS, FEST_LINES, FESTIVAL_INFO } from '../data/festivals';
import { FURNITURE_ITEMS } from '../data/furniture';
import { itemDef } from '../data/items';
import { WOERTER } from '../data/japanisch';
import { NPCS } from '../data/npcs';
import { CONSTELLATION_BY_SEASON, SOMMERDREIECK, skyOn } from '../data/sternbilder';
import { festTalk } from './festivals';
import { countItem } from '../core/inventory';
import { chatWithNpc, talkToNpc } from './gameplay';
import { knowsWord, wordsInText } from './manga';
import { haveDate } from './romance';
import { episodeToday, watchTv } from './tv';
import { TV_BY_ID } from '../data/tv';
import { Session } from './session';

vi.mock('../gfx/items', () => ({ itemIconUrl: () => '' }));

function session(at: string | (() => Date)) {
  const m = new Map<string, string>();
  const storage: StorageLike = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v), removeItem: (k) => void m.delete(k) };
  const s = new Session(storage, typeof at === 'string' ? () => new Date(at) : at);
  s.startNewGame(DEFAULT_LINA, 'Testdorf');
  return s;
}

const JAPAN_FESTS = ['hanami', 'tanabata', 'tsukimi'] as const;

describe('Japanische Jahreszeiten-Momente', () => {
  it('jedes Fest hat Begrüßung, Sprüche von Bewohnern – und die Sprüche bringen das Wort ins Notizbuch', () => {
    for (const f of JAPAN_FESTS) {
      expect(FESTIVAL_INFO[f].toast.length, f).toBeGreaterThan(10);
      const lines = Object.values(FEST_LINES[f] ?? {}).flat();
      for (const [npc] of Object.entries(FEST_LINES[f] ?? {})) expect(NPCS.some((n) => n.id === npc), `${f}: ${npc}`).toBe(true);
      expect(lines.length, f).toBeGreaterThan(5);
      expect(lines.some((l) => wordsInText(l).includes(f)), f).toBe(true);
    }
    // zu Tanabata erzählt jeder, was auf seinem Wunschzettel steht
    expect(Object.keys(FEST_LINES.tanabata ?? {}).sort()).toEqual(['christin', 'gisela', 'jens', 'lars', 'oli', 'olaf', 'thalia'].sort());
  });

  it('Geschenke zu Hanami und Tsukimi: Dango (ein echtes Essen mit Wort im Notizbuch)', () => {
    for (const f of ['hanami', 'tsukimi'] as const) {
      for (const g of Object.values(FEST_GIFTS[f] ?? {})) {
        expect(itemDef(g.itemId)?.category, f).toBe('essen');
        expect(g.lines.length).toBeGreaterThan(1);
      }
    }
    expect(WOERTER.dango).toBeDefined();
  });

  it('Hanami: Jens schenkt beim ersten Gespräch Dango – einmal im Jahr', () => {
    const s = session('2027-04-10T11:00:00');
    const first = festTalk(s, 'jens');
    expect(first.join(' ')).toContain('Dango');
    expect(countItem(s.data!.inventory, 'dango')).toBe(2);
    festTalk(s, 'jens');
    expect(countItem(s.data!.inventory, 'dango')).toBe(2);
  });

  it('Sterne gucken: zu Tanabata das Sommerdreieck, zu Tsukimi der Vollmond, sonst das Sternbild der Jahreszeit', () => {
    expect(skyOn(new Date(2027, 6, 7, 22)).sign).toBe(SOMMERDREIECK);
    const t = tsukimiDay(2027);
    const tsukimi = skyOn(new Date(t.getFullYear(), t.getMonth(), t.getDate(), 21));
    expect(tsukimi.moon).toBe(true);
    expect(tsukimi.lines.join(' ')).toContain('Tsukimi');
    expect(skyOn(new Date(2027, 6, 8, 22))).toEqual({ sign: CONSTELLATION_BY_SEASON.sommer, moon: false, lines: CONSTELLATION_BY_SEASON.sommer.lines_ });
    // das Sommerdreieck ist gültig gezeichnet
    for (const [a, b] of SOMMERDREIECK.lines) expect(Math.max(a, b)).toBeLessThan(SOMMERDREIECK.stars.length);
  });

  it('Sterne gucken an Tanabata: Oli erzählt von Orihime und Hikoboshi', () => {
    const s = session('2027-07-07T22:00:00');
    expect(haveDate(s, 'sterne').join(' ')).toContain('Orihime');
  });

  it('Picknick in der Hanami-Woche ist eins unter Blüten', () => {
    const s = session('2027-04-12T12:00:00');
    expect(haveDate(s, 'picknick').join(' ')).toContain('Hanafubuki');
  });

  it('Kotatsu-Abend: im Winter abends zu Hause mit Kotatsu plaudert Oli von „poka poka“ und Mikan', () => {
    const s = session('2026-12-20T20:30:00');
    const kotatsu = FURNITURE_ITEMS.find((f) => f.def.id === 'kotatsu')!;
    s.data!.house.rooms[0].items.push({ uid: 'k1', itemId: kotatsu.itemId, x: 1, y: 1, rot: 0 });
    s.inside = true;
    // bevorzugte Zeile: kommt gleich beim ersten Plaudern nach der Begrüßung
    talkToNpc(s, 'oli');
    const lines = chatWithNpc(s, 'oli').lines;
    expect(lines.join(' ')).toContain('poka poka');
    s.bus.emit('dialog:open', { title: 'Oli', lines });
    for (const w of ['kotatsu', 'mikan', 'pokapoka']) expect(knowsWord(s, w), w).toBe(true);
  });

  it('ohne Kotatsu (oder draußen) kommt der Kotatsu-Abend nicht', () => {
    const s = session('2026-12-20T20:30:00');
    s.inside = true;
    for (let i = 0; i < 40; i++) expect(chatWithNpc(s, 'oli').lines.join(' ')).not.toContain('poka poka');
  });
});

describe('Anime-Kanal', () => {
  it('ausgedachte Serien; Wörter aus der Folge landen im Notizbuch, die Okonomiyaki-Folge bringt das Rezept', () => {
    let day = new Date('2027-03-01T20:00:00');
    const s = session(() => day);
    const ch = TV_BY_ID.anime;
    expect(ch.episodes.length).toBeGreaterThanOrEqual(4);
    const seen = new Set<string>();
    for (let i = 0; i < 120 && seen.size < ch.episodes.length; i++) {
      const ep = episodeToday(s, ch);
      if (!seen.has(ep.title)) {
        seen.add(ep.title);
        const r = watchTv(s, 'anime', true)!;
        for (const id of new Set(r.lines.flatMap(wordsInText))) expect(knowsWord(s, id), `${ep.title}: ${id}`).toBe(true);
      }
      day = new Date(day.getTime() + 86_400_000);
    }
    expect(seen.size).toBe(ch.episodes.length);
    expect(s.data!.recipes).toContain('okonomiyaki');
    for (const w of ['itadakimasu', 'ganbatte', 'tamagoyaki', 'natsukashii']) expect(knowsWord(s, w), w).toBe(true);
  });
});

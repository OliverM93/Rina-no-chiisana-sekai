import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_LINA } from '../core/appearance';
import type { StorageLike } from '../core/save';
import { JAPANISCH, JAPANISCH_IDS, LAUTE, WOERTER } from '../data/japanisch';
import { activityCues, EPISODES, GIFT_CUES, heartUpCue, type MangaCue, MOODS, panelCaption } from '../data/manga';
import { NPCS } from '../data/npcs';
import { isShout } from '../ui/DialogBox';
import { addFriendship, giftToNpc, giveItem, talkToNpc } from './gameplay';
import { dialogSpeaker, knowsWord, learnedWords, learnWord, mangaCue } from './manga';
import { Session } from './session';

vi.mock('../gfx/items', () => ({ itemIconUrl: () => '' }));

function session() {
  const m = new Map<string, string>();
  const storage: StorageLike = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v), removeItem: (k) => void m.delete(k) };
  const s = new Session(storage, () => new Date('2026-06-10T14:00:00'));
  s.startNewGame(DEFAULT_LINA, 'Testdorf');
  return s;
}

describe('Japanisch: Wörter & Lautmalerei', () => {
  it('jedes Wort hat Kana, Umschrift und eine deutsche Bedeutung', () => {
    for (const [id, w] of Object.entries(JAPANISCH)) {
      expect(w.kana.trim(), id).not.toBe('');
      expect(w.romaji.trim(), id).not.toBe('');
      expect(w.meaning.length, id).toBeGreaterThan(4);
      // Kana/Kanji, keine lateinischen Buchstaben
      expect(w.kana, id).not.toMatch(/[A-Za-z]/);
    }
  });

  it('Lautmalerei hat eine Farbe für den Schriftzug, Wörter sind als Wort markiert', () => {
    for (const [id, w] of Object.entries(LAUTE)) {
      expect(w.kind, id).toBe('laut');
      expect(w.color, id).toMatch(/^#[0-9a-f]{6}$/i);
    }
    for (const [id, w] of Object.entries(WOERTER)) expect(w.kind, id).toBe('wort');
  });

  it('keine ID doppelt – das Notizbuch kennt jedes Wort genau einmal', () => {
    expect(new Set(JAPANISCH_IDS).size).toBe(JAPANISCH_IDS.length);
    expect(JAPANISCH_IDS.length).toBe(Object.keys(LAUTE).length + Object.keys(WOERTER).length);
  });
});

describe('Manga-Reaktionen', () => {
  it('Geschenk-Reaktionen und Herz-Aufstieg nutzen nur bekannte Ausdrücke und Laute', () => {
    const cues: Array<Omit<MangaCue, 'who'>> = [...Object.values(GIFT_CUES), ...NPCS.map((n) => heartUpCue(n.id))];
    for (const c of cues) {
      if (c.mood) expect(MOODS).toContain(c.mood);
      if (c.laut) expect(LAUTE[c.laut]).toBeDefined();
    }
    // Oli bekommt Herzklopfen, Oma wird gerührt
    expect(heartUpCue('oli').laut).toBe('dokidoki');
    expect(heartUpCue('gisela').laut).toBe('jiin');
  });

  it('Kissen-Sumo: verloren = ガーン bei Lina, gewonnen = ドスン bei Lars', () => {
    expect(activityCues('sumo-lars', 'lars', 'gemuetlich').find((c) => c.who === 'lina')?.laut).toBe('gaan');
    expect(activityCues('sumo-lars', 'lars', 'super').find((c) => c.who === 'lars')?.laut).toBe('dosun');
    // andere Spiele: nur bei einer richtig guten Runde, sonst nichts (sparsam)
    expect(activityCues('memory-oma', 'gisela', 'gut')).toEqual([]);
    expect(activityCues('memory-oma', 'gisela', 'super')).toHaveLength(1);
  });

  it('Lautmalerei landet beim ersten Mal im Japanisch-Notizbuch (mit Tag)', () => {
    const s = session();
    const seen: MangaCue[] = [];
    s.bus.on('manga', (c) => seen.push(c));
    expect(knowsWord(s, 'nyaa')).toBe(false);
    mangaCue(s, { who: 'kater', laut: 'nyaa' });
    expect(seen).toHaveLength(1);
    expect(knowsWord(s, 'nyaa')).toBe(true);
    expect(s.data?.world.dates['jp:nyaa']).toBe('2026-06-10');
    expect(learnWord(s, 'nyaa')).toBe(false);
    expect(learnWord(s, 'gibts-nicht')).toBe(false);
    expect(learnedWords(s)).toEqual(['nyaa']);
  });

  it('Herz-Aufstieg zeigt ein Manga-Panel, Geschenke einen Ausdruck', () => {
    const s = session();
    const panels: string[] = [];
    const cues: MangaCue[] = [];
    s.bus.on('manga:panel', (p) => panels.push(`${p.who}:${p.laut}`));
    s.bus.on('manga', (c) => cues.push(c));
    addFriendship(s, 'gisela', 1000);
    expect(panels[0]).toBe('gisela:jiin');
    expect(knowsWord(s, 'jiin')).toBe(true);
    giveItem(s, 'keks', 1);
    cues.length = 0;
    giftToNpc(s, 'gisela', 'keks');
    expect(cues.length).toBeGreaterThan(0);
    expect(cues[cues.length - 1].who).toBe('gisela');
  });

  it('erste Begegnung am Tag: „!“ über dem Kopf', () => {
    const s = session();
    const cues: MangaCue[] = [];
    s.bus.on('manga', (c) => cues.push(c));
    talkToNpc(s, 'gisela');
    expect(cues.some((c) => c.who === 'gisela' && c.mark === 'ausruf')).toBe(true);
    cues.length = 0;
    talkToNpc(s, 'gisela');
    expect(cues.some((c) => c.mark === 'ausruf')).toBe(false);
  });

  it('Panel-Zeile und Folgen sind stimmig nummeriert', () => {
    expect(panelCaption('Oli', 7)).toBe('Oli · 7. Herz');
    const nrs = Object.values(EPISODES).map((e) => e.nr).sort((a, b) => a - b);
    expect(nrs).toEqual(nrs.map((_, i) => i + 1));
  });
});

describe('Dialog: Porträt & Ausrufe', () => {
  it('erkennt die sprechende Figur am Titel (oder ausdrücklich)', () => {
    expect(dialogSpeaker({ title: 'Lina', lines: [] })).toBe('lina');
    expect(dialogSpeaker({ title: NPCS[0].name, lines: [] })).toBe(NPCS[0].id);
    expect(dialogSpeaker({ title: 'Kühlschrank', lines: [] })).toBeNull();
    expect(dialogSpeaker({ title: 'Treffen am Brunnen', speaker: 'oli', lines: [] })).toBe('oli');
  });

  it('Manga-Ausruf nur bei echtem Rufen', () => {
    expect(isShout('LINA! Das war perfekt!')).toBe(true);
    expect(isShout('Lina!!! Heute ist mein Geburtstag!')).toBe(true);
    expect(isShout('Oli: „LINI?! Das waren über 200 Kilo!“')).toBe(true);
    expect(isShout('Emailleschild „TOILETTE“')).toBe(false);
    expect(isShout('Schön, dass du da bist!')).toBe(false);
    expect(isShout('Es MUSS schief!')).toBe(false);
  });
});

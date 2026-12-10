import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_LINA } from '../core/appearance';
import type { StorageLike } from '../core/save';
import { JAPAN_QUESTION_LATER, JAPAN_QUESTIONS, JAPANISCH, JAPANISCH_IDS, LAUTE, WOERTER } from '../data/japanisch';
import { activityCues, EPISODES, GIFT_CUES, heartUpCue, type MangaCue, MOODS, panelCaption } from '../data/manga';
import { NPCS } from '../data/npcs';
import { isShout } from '../ui/DialogBox';
import { addFriendship, giftToNpc, giveItem, markLetterRead, talkToNpc } from './gameplay';
import { answerJapanQuestion, dialogSpeaker, japanQuestion, knowsWord, learnedWords, learnWord, mangaCue, postponeJapanQuestion, wordsInText } from './manga';
import { Session } from './session';

vi.mock('../gfx/items', () => ({ itemIconUrl: () => '' }));

function session(clock: () => Date = () => new Date('2026-06-10T14:00:00')) {
  const m = new Map<string, string>();
  const storage: StorageLike = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v), removeItem: (k) => void m.delete(k) };
  const s = new Session(storage, clock);
  s.startNewGame(DEFAULT_LINA, 'Testdorf');
  return s;
}

/** Spiel mit verstellbarem Datum (für Tageswechsel) */
function sessionWithDays() {
  let day = new Date('2026-06-10T14:00:00');
  const s = session(() => day);
  return { s, nextDay: () => void (day = new Date(day.getTime() + 86_400_000)) };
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

describe('Japanisch-Notizbuch: Wörter aus Gesprächen', () => {
  it('erkennt Wörter in Umschrift und anderen Schreibweisen – auch in Bindestrich-Wörtern', () => {
    expect(wordsInText('Du sagst vor dem Essen immer so ein Wort. „Itadakimasu“, nicht?')).toEqual(['itadakimasu']);
    expect(wordsInText('Ich versteh ja nur „Arigato“ und „Sushi“.')).toEqual(['arigatou']);
    expect(wordsInText('Was heißt „Oma“ auf Japanisch? … „Obaachan“?')).toEqual(['obaachan']);
    expect(wordsInText('Jedes Fach der Bento-Box genau passend.')).toEqual(['bento']);
    expect(wordsInText('In Kyoto hab ich gelernt: „Ichi-go ichi-e“.')).toEqual(['ichigoichie']);
  });

  it('erkennt keine Wörter mitten in anderen Wörtern', () => {
    expect(wordsInText('Ein Fandango mit Hanamichi und Mikanern')).toEqual([]);
    expect(wordsInText('Hai, hai! Ein Hai im See.')).toEqual([]);
  });

  it('jedes Wort aus dem Notizbuch wird an seiner Umschrift erkannt', () => {
    for (const [id, w] of Object.entries(WOERTER)) expect(wordsInText(`„${w.romaji}“!`), id).toContain(id);
  });

  it('ein Gespräch mit japanischem Wort schreibt es ins Notizbuch – mit sanftem Hinweis, nur beim ersten Mal', () => {
    const s = session();
    const toasts: Array<{ text: string; soft?: boolean }> = [];
    s.bus.on('toast', (t) => toasts.push(t));
    s.bus.emit('dialog:open', { title: 'Oma Gisela', lines: ['Du sagst vor dem Essen immer so ein Wort. „Itadakimasu“, nicht?'] });
    expect(knowsWord(s, 'itadakimasu')).toBe(true);
    expect(toasts).toEqual([{ text: '📓 Neu im Japanisch-Notizbuch: いただきます (itadakimasu)', soft: true }]);
    s.bus.emit('dialog:open', { title: 'Oma Gisela', lines: ['Itadakimasu!'] });
    expect(toasts).toHaveLength(1);
  });

  it('auch Briefe bringen Wörter mit (Jens schreibt „Oishii!“)', () => {
    const s = session();
    s.data!.mail.letters.push({ id: 'b1', from: 'jens', subject: 'Bento', body: 'Genau wie du. Oishii!\n\nOnkel Jens', day: s.today(), read: false, giftTaken: false });
    markLetterRead(s, 'b1');
    expect(knowsWord(s, 'oishii')).toBe(true);
  });
});

describe('„Was heißt …?“ – Bewohner fragen nach Wörtern', () => {
  it('Fragen sind vollständig: bekannte Person, echte Wörter, „Ein andermal“-Zeile in ihrer Stimme', () => {
    const ids = new Set<string>();
    for (const q of JAPAN_QUESTIONS) {
      expect(ids.has(q.id), q.id).toBe(false);
      ids.add(q.id);
      expect(NPCS.some((n) => n.id === q.npc), q.id).toBe(true);
      expect(JAPAN_QUESTION_LATER[q.npc], q.id).toBeTruthy();
      expect(q.words.length, q.id).toBeGreaterThan(0);
      for (const w of q.words) expect(WOERTER[w as keyof typeof WOERTER], `${q.id}: ${w}`).toBeDefined();
      expect(q.ask.length * q.reply.length, q.id).toBeGreaterThan(0);
      if (q.mood) expect(MOODS, q.id).toContain(q.mood);
    }
    // jede Person mit Fragen fragt mindestens einmal
    expect(new Set(JAPAN_QUESTIONS.map((q) => q.npc)).size).toBeGreaterThanOrEqual(7);
  });

  it('höchstens eine Frage am Tag, jede nur einmal – und irgendwann hat jeder gefragt', () => {
    const { s, nextDay } = sessionWithDays();
    const asked: string[] = [];
    for (let d = 0; d < 400 && asked.length < JAPAN_QUESTIONS.length; d++) {
      let today = 0;
      for (const n of NPCS) {
        const q = japanQuestion(s, n.id);
        if (!q) continue;
        today++;
        expect(asked, q.id).not.toContain(q.id);
        asked.push(q.id);
        answerJapanQuestion(s, q);
        for (const w of q.words) expect(knowsWord(s, w), w).toBe(true);
      }
      expect(today).toBeLessThanOrEqual(1);
      nextDay();
    }
    expect(asked).toHaveLength(JAPAN_QUESTIONS.length);
    for (const n of NPCS) expect(japanQuestion(s, n.id)).toBeNull();
  });

  it('„Ein andermal“: heute keine Frage mehr, an einem anderen Tag kommt dieselbe wieder', () => {
    const { s, nextDay } = sessionWithDays();
    let q = null;
    for (let d = 0; d < 60 && !q; d++) {
      q = japanQuestion(s, 'oli');
      if (!q) nextDay();
    }
    expect(q).not.toBeNull();
    postponeJapanQuestion(s);
    expect(japanQuestion(s, 'oli')).toBeNull();
    let again = null;
    for (let d = 0; d < 60 && !again; d++) {
      nextDay();
      again = japanQuestion(s, 'oli');
    }
    expect(again?.id).toBe(q!.id);
  });
});

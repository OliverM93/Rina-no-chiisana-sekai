import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_LINA } from '../core/appearance';
import { MemoryStorage } from '../core/save';
import { GISELA_WELCOME_BACK } from '../data/npcs/gisela';
import { talkToNpc } from './gameplay';
import { Session } from './session';
import { WELCOME_BACK_KEY } from './willkommen';

vi.mock('../gfx/items', () => ({ itemIconUrl: () => '' }));

const BACK_LINES = new Set(GISELA_WELCOME_BACK.flat());

/** Spielt am `start`-Tag, speichert, und lädt am `back`-Tag wieder (wie ein neuer Programmstart) */
function returnAfter(start: string, back: string) {
  const storage = new MemoryStorage();
  let now = new Date(start);
  const first = new Session(storage, () => now);
  first.startNewGame(DEFAULT_LINA, 'Testdorf');
  first.setFlag('giselaWelcomed');
  first.save();
  now = new Date(back);
  const s = new Session(storage, () => now);
  expect(s.continueGame()).toBe(true);
  return { s, setNow: (d: string) => (now = new Date(d)) };
}

const omaSays = (s: Session) => talkToNpc(s, 'gisela').lines;

describe('„Schön, dass du da bist“ nach einer Pause', () => {
  it('nach einer Woche Pause begrüßt Oma Lina besonders herzlich – genau einmal', () => {
    const { s, setNow } = returnAfter('2027-01-10T18:00:00', '2027-01-18T19:00:00');
    expect(s.data!.world.dates[WELCOME_BACK_KEY]).toBe('2027-01-18');
    expect(omaSays(s).some((l) => BACK_LINES.has(l))).toBe(true);
    expect(s.data!.world.dates[WELCOME_BACK_KEY]).toBeUndefined();
    // am nächsten Tag wieder die normale Begrüßung
    setNow('2027-01-19T10:00:00');
    expect(omaSays(s).some((l) => BACK_LINES.has(l))).toBe(false);
  });

  it('kurze Pausen bleiben ganz normal', () => {
    const { s } = returnAfter('2027-01-10T18:00:00', '2027-01-15T19:00:00');
    expect(s.data!.world.dates[WELCOME_BACK_KEY]).toBeUndefined();
    expect(omaSays(s).some((l) => BACK_LINES.has(l))).toBe(false);
  });

  it('ohne Vorwurf, ohne Belohnung: keine Zeile tadelt, nichts kommt in die Tasche', () => {
    for (const l of BACK_LINES) expect(l).not.toMatch(/endlich|lange nicht|vermisst|wo warst|warum/i);
    // gleiche Freundschaftspunkte wie bei einer ganz normalen Begrüßung – kein Extra
    const gain = (back: string) => {
      const { s } = returnAfter('2027-01-10T18:00:00', back);
      const before = s.data!.npcs.gisela.points;
      const lines = omaSays(s);
      return { gain: s.data!.npcs.gisela.points - before, warm: lines.some((l) => BACK_LINES.has(l)) };
    };
    const long = gain('2027-02-20T12:00:00');
    const short = gain('2027-01-12T12:00:00');
    expect(long.warm).toBe(true);
    expect(short.warm).toBe(false);
    expect(long.gain).toBe(short.gain);
  });

  it('trifft Lina Oma erst Tage später, passt der Satz nicht mehr und entfällt', () => {
    const { s, setNow } = returnAfter('2027-01-10T18:00:00', '2027-01-20T19:00:00');
    setNow('2027-01-25T10:00:00');
    expect(omaSays(s).some((l) => BACK_LINES.has(l))).toBe(false);
    expect(s.data!.world.dates[WELCOME_BACK_KEY]).toBeUndefined();
  });
});

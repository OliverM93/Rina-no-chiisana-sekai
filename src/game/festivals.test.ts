import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_LINA } from '../core/appearance';
import type { StorageLike } from '../core/save';
import { giselaToolLines, GISELA_TOOLS } from '../data/npcs/gisela';
import { festivalToast } from './festivals';
import { Session } from './session';

vi.mock('../gfx/items', () => ({ itemIconUrl: () => '' }));

function memoryStorage(): StorageLike {
  const m = new Map<string, string>();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v), removeItem: (k) => void m.delete(k) };
}

describe('Spielstart an Heiligabend (Lina bekommt das Spiel zu Weihnachten)', () => {
  it('die Weihnachts-Meldung spricht nur von Oma, solange sonst noch niemand eingezogen ist', () => {
    const s = new Session(memoryStorage(), () => new Date('2026-12-24T17:30:00'));
    s.startNewGame(DEFAULT_LINA, 'Testdorf');
    expect(festivalToast(s, 'weihnachten')).toContain('Oma Gisela');
    s.setFlag('olafEingezogen');
    s.setFlag('olafBegruesst');
    expect(festivalToast(s, 'weihnachten')).toContain('Die Bewohner');
    // Feste ohne eigene Solo-Meldung bleiben wie sie sind
    expect(festivalToast(s, 'silvester')).toContain('Silvester');
  });

  it('Oma erwähnt im Winter das ruhende Beet und das Frühbeet statt „Gießen nicht vergessen!“', () => {
    const winter = giselaToolLines(true).join(' ');
    expect(winter).not.toContain('Gießen nicht vergessen');
    expect(winter).toContain('Frühbeet');
    expect(winter).toContain('Rote Tulpen');
    // Werkzeuge und Tastenhinweis bleiben drin
    expect(winter).toContain('Gießkanne');
    expect(winter).toContain('Mit den Tasten 1, 2 und 3');
    expect(giselaToolLines(false)).toEqual([...GISELA_TOOLS]);
  });
});

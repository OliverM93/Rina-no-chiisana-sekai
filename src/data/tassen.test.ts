import { ALL_WISHES } from './wishes';
import { describe, expect, it } from 'vitest';
import { FURNITURE_BY_ITEM } from './furniture';
import { NPCS } from './npcs';
import { MATTEO_LETTERS } from './matteo';
import { TRAVELS, travelMugLetter, travelPostcard } from './npcs/jens';
import { TASSEN } from './tassen';

describe('Sammeltassen', () => {
  it('sind kleine Möbel: Klassik & Saison kaufbar, Städte-Tassen nur als Geschenk', () => {
    expect(TASSEN.filter((t) => t.kind === 'klassik').length).toBeGreaterThanOrEqual(3);
    expect(TASSEN.filter((t) => t.kind === 'stadt').length).toBeGreaterThanOrEqual(10);
    for (const t of TASSEN) {
      const f = FURNITURE_BY_ITEM[t.id];
      expect(f, t.id).toBeTruthy();
      expect(f.def.small, t.id).toBe(true);
      expect(!!f.def.gift, t.id).toBe(t.kind === 'stadt');
      expect(f.def.inSeason, t.id).toBe(t.season);
    }
    // jede Jahreszeit hat ihre Saison-Tasse
    expect(new Set(TASSEN.filter((t) => t.kind === 'saison').map((t) => t.season)).size).toBe(4);
  });

  it('jede Städte-Tasse hat eine Quelle: Jens’ Reisen, Briefe oder Herzenswünsche', () => {
    const fromTravels = new Set(TRAVELS.flatMap((t) => [t.souvenir, t.mug ?? '']));
    const fromLetters = new Set([...NPCS.flatMap((n) => [...n.letters, ...Object.values(n.heartLetters)]), ...MATTEO_LETTERS].map((l) => l.gift?.itemId ?? ''));
    const fromWishes = new Set(ALL_WISHES.flatMap((w) => [...(w.rewardItems ?? []), ...(w.options?.flatMap((o) => o.rewardItems) ?? [])]).map((r) => r.itemId));
    for (const t of TASSEN.filter((x) => x.kind === 'stadt')) expect(fromTravels.has(t.id) || fromLetters.has(t.id) || fromWishes.has(t.id), t.id).toBe(true);
  });

  it('Jens schickt zu den ersten Reisen eine zweite Karte mit Tasse, bei den neuen ist die Tasse das Andenken', () => {
    TRAVELS.forEach((t, i) => {
      const mug = travelMugLetter('2026-07-10', i);
      if (t.mug) expect(mug?.gift?.itemId).toBe(t.mug);
      else {
        expect(mug).toBeNull();
        expect(travelPostcard('2026-07-10', i).gift?.itemId).toBe(t.souvenir);
        expect(t.souvenir.startsWith('tasse-')).toBe(true);
      }
    });
  });

  it('das Tassenbord hängt an der Wand, ist schmal und fasst viele Tassen', () => {
    const bord = FURNITURE_BY_ITEM['tassenbord'];
    expect(bord.def.wall).toBe(true);
    expect(bord.def.surface).toBe(true);
    expect(bord.def.w).toBeLessThanOrEqual(2);
    expect((bord.def.slots ?? 1) * bord.def.w).toBeGreaterThanOrEqual(8);
    // das alte lange Standregal bleibt für alle, die es schon haben, ist aber nicht mehr im Katalog
    expect(FURNITURE_BY_ITEM['tassenregal'].def.retired).toBe(true);
    for (const t of TASSEN) expect(FURNITURE_BY_ITEM[t.id].def.tiny, t.id).toBe(true);
  });
});

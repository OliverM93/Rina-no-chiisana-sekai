import { describe, expect, it } from 'vitest';
import { compareSaves, formatPlayTime, formatPlayedAt, importNotice, SAME_PLAYTIME_SEC, type SaveSummary } from './saveCompare';

const save = (playTimeSec: number, lastPlayedAt = '2026-12-08T20:14:00.000Z', villageName = 'Sonnental'): SaveSummary => ({ villageName, lastPlayedAt, playTimeSec });

describe('Spielstand-Vergleich beim Laden (Laptop-Wechsel)', () => {
  it('vergleicht nach Spielzeit, nicht nach der Uhr des Laptops', () => {
    // Datei hat mehr Spielzeit, aber eine „frühere“ Uhrzeit (andere Laptop-Uhr) → trotzdem neuer
    expect(compareSaves(save(7200, '2026-01-01T10:00:00Z'), save(3600, '2026-12-08T10:00:00Z'))).toBe('neuer');
    expect(compareSaves(save(3600), save(7200))).toBe('aelter');
    expect(compareSaves(save(3600 + SAME_PLAYTIME_SEC), save(3600))).toBe('gleich');
    expect(compareSaves(save(3600 + SAME_PLAYTIME_SEC + 1), save(3600))).toBe('neuer');
  });

  it('warnt nur, wenn die Datei älter ist', () => {
    expect(importNotice(save(100), save(9000)).danger).toBe(true);
    expect(importNotice(save(100), save(9000)).message).toContain('älter');
    expect(importNotice(save(9000), save(100)).danger).toBe(false);
    expect(importNotice(save(9000), save(9000)).danger).toBe(false);
  });

  it('zeigt beide Stände nebeneinander – ohne Spiel hier nur die Datei', () => {
    const n = importNotice(save(5400, undefined, 'Kirschhausen'), save(60, undefined, 'Sonnental'));
    expect(n.details).toHaveLength(2);
    expect(n.details[0]).toContain('Kirschhausen');
    expect(n.details[0]).toContain('1 Std. 30 Min.');
    expect(n.details[1]).toContain('Sonnental');
    expect(importNotice(save(60), null).details).toHaveLength(1);
    expect(importNotice(save(60), null).danger).toBe(false);
  });

  it('formatiert Spielzeit und Datum lesbar', () => {
    expect(formatPlayTime(0)).toBe('1 Min.');
    expect(formatPlayTime(3 * 3600 + 5 * 60)).toBe('3 Std. 5 Min.');
    const local = new Date(2026, 11, 8, 21, 4);
    expect(formatPlayedAt(local.toISOString())).toBe('08.12.2026, 21:04');
    expect(formatPlayedAt('kaputt')).toBe('unbekannt');
  });
});

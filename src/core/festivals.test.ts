import { describe, expect, it } from 'vitest';
import { daysUntilBirthday, easterSunday, festivalsOn, isFireworkTime, moonAge, tsukimiDay } from './festivals';

describe('Feste', () => {
  it('berechnet Ostersonntag', () => {
    expect(easterSunday(2026).toDateString()).toBe(new Date(2026, 3, 5).toDateString());
    expect(easterSunday(2027).toDateString()).toBe(new Date(2027, 2, 28).toDateString());
    expect(easterSunday(2025).toDateString()).toBe(new Date(2025, 3, 20).toDateString());
  });

  it('erkennt die Feste', () => {
    expect(festivalsOn(new Date(2026, 11, 24))).toEqual(['weihnachten']);
    expect(festivalsOn(new Date(2026, 11, 3))).toEqual(['advent']);
    expect(festivalsOn(new Date(2026, 11, 31))).toEqual(['silvester']);
    expect(festivalsOn(new Date(2027, 0, 1))).toEqual(['neujahr']);
    expect(festivalsOn(new Date(2026, 9, 31))).toEqual(['halloween']);
    expect(festivalsOn(new Date(2026, 3, 6))).toEqual(['ostern']);
    expect(festivalsOn(new Date(2026, 5, 16), { day: 16, month: 6 })).toEqual(['geburtstag']);
    expect(festivalsOn(new Date(2026, 6, 10), { day: 16, month: 6 })).toEqual([]);
  });

  it('japanische Jahreszeiten-Momente: Hanami Mitte April, Tanabata am 7.7., Tsukimi am Herbstvollmond', () => {
    expect(festivalsOn(new Date(2026, 3, 8))).toEqual(['hanami']);
    expect(festivalsOn(new Date(2026, 3, 14))).toEqual(['hanami']);
    expect(festivalsOn(new Date(2026, 3, 15))).toEqual([]);
    expect(festivalsOn(new Date(2026, 6, 7))).toEqual(['tanabata']);
    expect(festivalsOn(tsukimiDay(2026))).toEqual(['tsukimi']);
    // Ostern kann in die Hanami-Woche fallen (2039: Ostersonntag am 10. April) – dann wird beides gefeiert
    expect(festivalsOn(new Date(2039, 3, 10))).toEqual(['ostern', 'hanami']);
  });

  it('Tsukimi liegt am (echten) Herbstvollmond – höchstens einen Tag daneben', () => {
    // echte Vollmonde: 7.10.2025, 26.9.2026, 15.9.2027 (UTC), 3.10.2028
    const real: Array<[number, Date]> = [
      [2025, new Date(2025, 9, 7)],
      [2026, new Date(2026, 8, 26)],
      [2027, new Date(2027, 8, 15)],
      [2028, new Date(2028, 9, 3)],
    ];
    for (const [year, full] of real) {
      const t = tsukimiDay(year);
      expect(Math.abs(t.getTime() - full.getTime()) / 86_400_000, String(year)).toBeLessThanOrEqual(1);
    }
    // jedes Jahr genau ein Tsukimi
    for (let y = 2024; y < 2060; y++) {
      const t = tsukimiDay(y);
      expect(t.getMonth() === 8 || t.getMonth() === 9, String(y)).toBe(true);
      expect(Math.abs(moonAge(t) - 14.77), String(y)).toBeLessThan(1);
    }
  });

  it('zählt die Tage bis zum Geburtstag', () => {
    const oli = { day: 29, month: 7 };
    expect(daysUntilBirthday(new Date(2026, 6, 29, 15), oli)).toBe(0);
    expect(daysUntilBirthday(new Date(2026, 6, 22), oli)).toBe(7);
    expect(daysUntilBirthday(new Date(2026, 6, 30), oli)).toBe(364);
  });

  it('Feuerwerk an Silvester ab 20 Uhr', () => {
    expect(isFireworkTime(new Date(2026, 11, 31, 19, 59))).toBe(false);
    expect(isFireworkTime(new Date(2026, 11, 31, 23, 0))).toBe(true);
    expect(isFireworkTime(new Date(2027, 0, 1, 0, 30))).toBe(true);
    expect(isFireworkTime(new Date(2027, 0, 1, 1, 0))).toBe(false);
  });
});

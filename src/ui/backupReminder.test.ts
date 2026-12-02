import { describe, expect, it } from 'vitest';
import { shouldHintBackup } from './backupReminder';

const DAY = 24 * 60 * 60 * 1000;
const start = Date.parse('2026-12-24T18:00:00');

describe('sanfter Hinweis zum Spielstand-Export', () => {
  it('kommt nicht in den ersten zwei Wochen', () => {
    expect(shouldHintBackup(start, 0, 0, start + 10 * DAY)).toBe(false);
    expect(shouldHintBackup(start, 0, 0, start + 15 * DAY)).toBe(true);
  });
  it('kommt höchstens alle 30 Tage und nicht kurz nach einem Export', () => {
    const now = start + 60 * DAY;
    expect(shouldHintBackup(start, now - 5 * DAY, 0, now)).toBe(false);
    expect(shouldHintBackup(start, 0, now - 10 * DAY, now)).toBe(false);
    expect(shouldHintBackup(start, now - 40 * DAY, now - 31 * DAY, now)).toBe(true);
  });
});

/**
 * Feste im Jahreslauf: Advent, Weihnachten, Silvester, Neujahr, Ostern,
 * Halloween – und Linas Geburtstag. Dazu drei japanische Jahreszeiten-Momente, die Lina ins Dorf bringt:
 * Hanami (Kirschblüte), Tanabata (Sternenfest) und Tsukimi (Mondschauen).
 * Reine Logik (nur Datum rein, Fest raus).
 */
import { type DayMonth, isSameDayMonth } from './time';

export type FestivalId = 'advent' | 'weihnachten' | 'silvester' | 'neujahr' | 'ostern' | 'halloween' | 'geburtstag' | 'hanami' | 'tanabata' | 'tsukimi';

/** mittlere Länge eines Mondmonats (Neumond bis Neumond) in Tagen */
export const SYNODIC_MONTH = 29.530588853;
/** ein bekannter Neumond (6. Januar 2000, 18:14 UTC) als Bezugspunkt */
const NEW_MOON_REF = Date.UTC(2000, 0, 6, 18, 14);

/** Mondalter an diesem Tag (mittags) in Tagen: 0 = Neumond, ~14,8 = Vollmond. Näherung über den mittleren Mondmonat. */
export function moonAge(date: Date): number {
  const noon = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), 12);
  const days = (noon - NEW_MOON_REF) / 86_400_000;
  return ((days % SYNODIC_MONTH) + SYNODIC_MONTH) % SYNODIC_MONTH;
}

/**
 * Tsukimi (Mondschauen, „Jūgoya“): der Vollmond im Frühherbst – der Tag zwischen dem 8. September und dem
 * 7. Oktober, an dem der Mond am vollsten ist (in dieses Fenster fällt jedes Jahr genau ein Vollmond).
 */
export function tsukimiDay(year: number): Date {
  let best = new Date(year, 8, 8);
  let bestDiff = Infinity;
  for (let d = new Date(year, 8, 8); d <= new Date(year, 9, 7); d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) {
    const diff = Math.abs(moonAge(d) - SYNODIC_MONTH / 2);
    if (diff < bestDiff) {
      bestDiff = diff;
      best = d;
    }
  }
  return best;
}

/** Hanami: eine Woche Mitte April, wenn bei uns die Kirschen blühen */
export function isHanami(date: Date): boolean {
  return date.getMonth() === 3 && date.getDate() >= 8 && date.getDate() <= 14;
}

/** Ostersonntag (Gaußsche Osterformel, gregorianisch) */
export function easterSunday(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

function sameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

/** Welche Feste sind an diesem Tag? (Geburtstag zuerst, dann das größte Fest) */
export function festivalsOn(date: Date, birthday?: DayMonth): FestivalId[] {
  const out: FestivalId[] = [];
  if (birthday && isSameDayMonth(date, birthday)) out.push('geburtstag');
  const m = date.getMonth() + 1;
  const d = date.getDate();
  if (m === 12 && d >= 24 && d <= 26) out.push('weihnachten');
  else if (m === 12 && d < 24) out.push('advent');
  if (m === 12 && d === 31) out.push('silvester');
  if (m === 1 && d === 1) out.push('neujahr');
  if (m === 10 && d === 31) out.push('halloween');
  const easter = easterSunday(date.getFullYear());
  const monday = new Date(easter.getFullYear(), easter.getMonth(), easter.getDate() + 1);
  if (sameDay(date, easter) || sameDay(date, monday)) out.push('ostern');
  if (isHanami(date)) out.push('hanami');
  if (m === 7 && d === 7) out.push('tanabata');
  if (sameDay(date, tsukimiDay(date.getFullYear()))) out.push('tsukimi');
  return out;
}

/** Tage bis zum nächsten Geburtstag (0 = heute) */
export function daysUntilBirthday(date: Date, b: DayMonth): number {
  const today = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  let next = new Date(date.getFullYear(), b.month - 1, b.day);
  if (next < today) next = new Date(date.getFullYear() + 1, b.month - 1, b.day);
  return Math.round((next.getTime() - today.getTime()) / 86400000);
}

/** Feuerwerk? (Silvester ab 20 Uhr bis Neujahr 1 Uhr) */
export function isFireworkTime(date: Date): boolean {
  const m = date.getMonth() + 1;
  const d = date.getDate();
  const h = date.getHours();
  return (m === 12 && d === 31 && h >= 20) || (m === 1 && d === 1 && h < 1);
}

/** Schlüssel für „schon bekommen“: Fest + Jahr (+ Bewohner) */
export function festKey(f: FestivalId, date: Date, who = ''): string {
  return `fest:${f}:${date.getFullYear()}${who ? `:${who}` : ''}`;
}

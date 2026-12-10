/**
 * Laptop-Wechsel: Beim Laden einer Spielstand-Datei zeigt das Spiel, wie weit die Datei und das Spiel hier sind,
 * und warnt, wenn die Datei älter ist (sonst überschreibt man aus Versehen neueren Fortschritt).
 * Maßstab ist die **Spielzeit**: Sie wächst mit jedem Spielen und reist mit der Datei mit –
 * die Uhren zweier Laptops können dagegen abweichen.
 */

export interface SaveSummary {
  villageName: string;
  /** ISO-Zeitpunkt des letzten Speicherns */
  lastPlayedAt: string;
  playTimeSec: number;
}

export type SaveRelation = 'neuer' | 'gleich' | 'aelter';

/** Bis zu zwei Minuten Unterschied gelten als „gleich weit“ */
export const SAME_PLAYTIME_SEC = 120;

/** Ist die Datei (`incoming`) weiter als das Spiel hier (`current`)? */
export function compareSaves(incoming: SaveSummary, current: SaveSummary): SaveRelation {
  const d = incoming.playTimeSec - current.playTimeSec;
  if (Math.abs(d) <= SAME_PLAYTIME_SEC) return 'gleich';
  return d > 0 ? 'neuer' : 'aelter';
}

/** „3 Std. 5 Min.“ bzw. „12 Min.“ */
export function formatPlayTime(sec: number): string {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  if (h > 0) return `${h} Std. ${m} Min.`;
  return `${Math.max(1, m)} Min.`;
}

/** „08.12.2026, 21:14“ (Ortszeit); unlesbare Angaben → „unbekannt“ */
export function formatPlayedAt(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'unbekannt';
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()}, ${p(d.getHours())}:${p(d.getMinutes())}`;
}

function describe(s: SaveSummary): string {
  return `„${s.villageName}“ · ${formatPlayTime(s.playTimeSec)} gespielt · zuletzt am ${formatPlayedAt(s.lastPlayedAt)}`;
}

export interface ImportNotice {
  message: string;
  /** Zeilen zum Vergleich (Datei / hier) */
  details: string[];
  /** Datei ist älter → Knopf als Warnung zeigen */
  danger: boolean;
}

/** Text für die Rückfrage vor dem Laden. Ohne Spiel hier (`current = null`) gibt es nichts zu vergleichen. */
export function importNotice(incoming: SaveSummary, current: SaveSummary | null): ImportNotice {
  const details = [`📥 Datei: ${describe(incoming)}`];
  if (!current) return { message: 'Möchtest du diesen Spielstand laden?', details, danger: false };
  details.push(`💻 Hier: ${describe(current)}`);
  switch (compareSaves(incoming, current)) {
    case 'neuer':
      return { message: 'Die Datei ist weiter als dein Spiel hier. Laden übernimmt sie und ersetzt den Stand auf diesem Gerät.', details, danger: false };
    case 'gleich':
      return { message: 'Beide sind ungefähr gleich weit. Laden ersetzt den Stand auf diesem Gerät durch die Datei.', details, danger: false };
    case 'aelter':
      return {
        message: '⚠️ Die Datei ist älter als dein Spiel hier! Beim Laden geht der neuere Fortschritt verloren – exportiere ihn vorher, wenn du ihn behalten möchtest.',
        details,
        danger: true,
      };
  }
}

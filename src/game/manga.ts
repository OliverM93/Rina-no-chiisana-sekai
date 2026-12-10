/**
 * Manga-Bildsprache & Japanisch (Japan-Faktor): Reaktionen der Figuren als Manga-Ausdruck,
 * Zeichen und Lautmalerei – und Linas Japanisch-Notizbuch, das sich dabei von selbst füllt.
 *
 * Gelernte Wörter stehen im Spielstand unter `world.dates['jp:<id>']` (Tag des ersten Mals) –
 * so braucht es kein neues Spielstand-Format.
 */
import { JAPANISCH, JAPANISCH_IDS } from '../data/japanisch';
import type { MangaCue } from '../data/manga';
import { NPCS } from '../data/npcs';
import type { DialogRequest, Session } from './session';

const key = (id: string) => `jp:${id}`;

/** Ein Wort ins Japanisch-Notizbuch schreiben. Gibt true zurück, wenn es neu ist. */
export function learnWord(session: Session, id: string): boolean {
  const data = session.data;
  if (!data || !JAPANISCH[id] || data.world.dates[key(id)]) return false;
  data.world.dates[key(id)] = session.today();
  session.changed();
  return true;
}

/** Kennt Lina das Wort schon (aus dem Spiel)? */
export function knowsWord(session: Session, id: string): boolean {
  return !!session.data?.world.dates[key(id)];
}

/** Alle schon gesammelten Wörter (in Notizbuch-Reihenfolge) */
export function learnedWords(session: Session): string[] {
  return JAPANISCH_IDS.filter((id) => knowsWord(session, id));
}

/**
 * Eine Manga-Reaktion zeigen (Gesichtsausdruck, Zeichen, Lautmalerei über dem Kopf).
 * Die Lautmalerei landet mit Bedeutung im Notizbuch.
 */
export function mangaCue(session: Session, cue: MangaCue): void {
  session.bus.emit('manga', cue);
  if (cue.laut) learnWord(session, cue.laut);
}

/** Wer spricht im Dialog? (für das Porträt) – ausdrücklich angegeben oder am Titel erkannt */
export function dialogSpeaker(req: DialogRequest): string | null {
  if (req.speaker) return req.speaker;
  if (!req.title) return null;
  if (req.title === 'Lina') return 'lina';
  return NPCS.find((n) => n.name === req.title)?.id ?? null;
}

/**
 * Manga-Bildsprache & Japanisch (Japan-Faktor): Reaktionen der Figuren als Manga-Ausdruck,
 * Zeichen und Lautmalerei – und Linas Japanisch-Notizbuch, das sich dabei von selbst füllt.
 *
 * Gelernte Wörter stehen im Spielstand unter `world.dates['jp:<id>']` (Tag des ersten Mals) –
 * so braucht es kein neues Spielstand-Format.
 */
import { JAPAN_QUESTIONS, JAPANISCH, JAPANISCH_IDS, type JapanQuestion } from '../data/japanisch';
import { hashString } from '../core/rng';
import type { MangaCue } from '../data/manga';
import { NPCS } from '../data/npcs';
import type { DialogRequest, Session } from './session';

const key = (id: string) => `jp:${id}`;

/** Ein Wort ins Japanisch-Notizbuch schreiben (mit kleinem Hinweis oben). Gibt true zurück, wenn es neu ist. */
export function learnWord(session: Session, id: string): boolean {
  const data = session.data;
  const word = JAPANISCH[id];
  if (!data || !word || data.world.dates[key(id)]) return false;
  data.world.dates[key(id)] = session.today();
  session.bus.emit('toast', { text: `📓 Neu im Japanisch-Notizbuch: ${word.kana} (${word.romaji})`, soft: true });
  session.changed();
  return true;
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Erkennungsmuster: alle Alltagswörter und die Laute aus mehreren Silben („poka poka“) – an Umschrift und weiteren
 * Schreibweisen, nicht mitten in anderen Wörtern. Leerzeichen und Bindestrich dürfen fehlen oder wechseln.
 * Kurze Einzellaute („wan“, „chu“) bleiben außen vor, die stecken zu leicht in deutschen Wörtern.
 */
const WORD_PATTERNS: ReadonlyArray<readonly [string, RegExp]> = Object.entries(JAPANISCH)
  .filter(([, w]) => w.kind === 'wort' || w.romaji.includes(' '))
  .map(([id, w]) => {
    const forms = [w.romaji, ...(w.also ?? [])].map((f) => escape(f).replace(/[ -]/g, '[ -]?')).join('|');
    return [id, new RegExp(`(?<![\\p{L}])(?:${forms})(?![\\p{L}])`, 'iu')] as const;
  });

/** Welche japanischen Wörter (und mehrsilbigen Laute) kommen in diesem Text vor? */
export function wordsInText(text: string): string[] {
  return WORD_PATTERNS.filter(([, re]) => re.test(text)).map(([id]) => id);
}

/** Japanische Wörter aus Gesprächen ins Notizbuch übernehmen */
export function learnFromLines(session: Session, lines: readonly string[]): void {
  if (!session.data) return;
  for (const id of new Set(lines.flatMap(wordsInText))) learnWord(session, id);
}

/**
 * „Was heißt …?“ – fragt diese Person heute nach einem Wort? Höchstens eine Frage am Tag (im ganzen Dorf),
 * jede Frage nur einmal, und nur manchmal (reproduzierbar je Tag).
 */
export function japanQuestion(session: Session, npcId: string): JapanQuestion | null {
  const data = session.data;
  if (!data || data.world.dates['jp-frage'] === session.today()) return null;
  const open = JAPAN_QUESTIONS.filter((q) => q.npc === npcId && !data.world.dates[`jp-frage:${q.id}`]);
  if (open.length === 0) return null;
  if (hashString(`jp-frage:${session.today()}:${npcId}`) % 100 >= QUESTION_CHANCE) return null;
  return open[0];
}

/** Chance (in %), dass beim Plaudern eine Frage kommt (wenn heute noch keine kam) */
export const QUESTION_CHANCE = 35;

/** Lina hat die Frage beantwortet: Wörter ins Notizbuch, Frage erledigt */
export function answerJapanQuestion(session: Session, q: JapanQuestion): readonly string[] {
  const data = session.data;
  if (!data) return q.reply;
  data.world.dates[`jp-frage:${q.id}`] = session.today();
  data.world.dates['jp-frage'] = session.today();
  for (const w of q.words) learnWord(session, w);
  session.changed();
  return q.reply;
}

/** Lina hat gerade keine Zeit: heute keine Frage mehr (die Frage kommt an einem anderen Tag wieder) */
export function postponeJapanQuestion(session: Session): void {
  if (session.data) session.data.world.dates['jp-frage'] = session.today();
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

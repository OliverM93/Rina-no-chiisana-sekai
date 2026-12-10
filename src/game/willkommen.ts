/**
 * „Schön, dass du da bist“: War Lina eine Weile nicht im Dorf (ab `WELCOME_BACK_DAYS` Tagen seit dem letzten Spielen),
 * begrüßt Oma sie beim nächsten Gespräch besonders herzlich. Bewusst **ohne** Vorwurf, Belohnung oder Zähler –
 * Pausen sind willkommen (Designsäulen: keine Strafe fürs Pausieren, D52).
 */
import { daysBetween } from '../core/daily';
import { hashString } from '../core/rng';
import { GISELA_WELCOME_BACK, WELCOME_BACK_DAYS } from '../data/npcs/gisela';
import type { Session } from './session';

/** Merker in `world.dates`: Tag, an dem Lina nach der Pause zurückkam */
export const WELCOME_BACK_KEY = 'willkommen-zurueck';
/** So lange nach der Rückkehr passt der Satz noch (wer Oma erst später trifft, bekommt die normale Begrüßung) */
const STILL_FITS_DAYS = 3;

/** Beim Laden: Wie lange war Lina weg? `lastPlayedAt` = Zeitpunkt des letzten Speicherns vor diesem Start. */
export function notePause(session: Session, lastPlayedAt: string): void {
  const data = session.data;
  const last = new Date(lastPlayedAt).getTime();
  if (!data || !Number.isFinite(last)) return;
  if (session.clock().getTime() - last >= WELCOME_BACK_DAYS * 86_400_000) data.world.dates[WELCOME_BACK_KEY] = session.today();
}

/** Omas herzliche Begrüßung nach der Pause (einmal; danach ist der Merker weg). Leer, wenn nichts ansteht. */
export function welcomeBackLines(session: Session, npcId: string): string[] {
  const dates = session.data?.world.dates;
  const since = dates?.[WELCOME_BACK_KEY];
  if (npcId !== 'gisela' || !dates || !since) return [];
  delete dates[WELCOME_BACK_KEY];
  if (daysBetween(since, session.today()) > STILL_FITS_DAYS) return [];
  return [...GISELA_WELCOME_BACK[hashString(`${session.today()}:willkommen`) % GISELA_WELCOME_BACK.length]];
}

/**
 * Spielstand-Schutz: Der Spielstand liegt im Speicher der Desktop-App (bzw. des Browsers). Damit er ein ganzes Jahr hält,
 * 1) bitten wir den Browser, ihn nicht von selbst zu löschen (`navigator.storage.persist`; in der App ohnehin dauerhaft), und
 * 2) erinnern wir ganz sanft ans Exportieren – höchstens alle 30 Tage, nie mit Druck.
 */

const LAST_EXPORT_KEY = 'rina-letzter-export';
const LAST_HINT_KEY = 'rina-export-hinweis';
const DAY = 24 * 60 * 60 * 1000;

/** Ab wann (Tage seit Spielbeginn) und wie oft (Tage) der Hinweis kommt */
export const BACKUP_HINT_AFTER_DAYS = 14;
export const BACKUP_HINT_EVERY_DAYS = 30;

function read(key: string): number {
  try {
    return Number(localStorage.getItem(key) ?? 0) || 0;
  } catch {
    return 0;
  }
}

function write(key: string, value: number) {
  try {
    localStorage.setItem(key, String(value));
  } catch {
    /* ohne Speicher eben kein Merker */
  }
}

/** Nach einem Export merken (dann kommt der Hinweis die nächsten 30 Tage nicht) */
export function noteExport(now = Date.now()) {
  write(LAST_EXPORT_KEY, now);
}

/**
 * Soll jetzt ein Hinweis kommen? Erst, wenn das Dorf mindestens 14 Tage alt ist; danach höchstens alle 30 Tage,
 * und nur, wenn seit dem letzten Export 30 Tage vergangen sind. Reine Funktion (testbar).
 */
export function shouldHintBackup(createdAt: number, lastExport: number, lastHint: number, now: number): boolean {
  if (now - createdAt < BACKUP_HINT_AFTER_DAYS * DAY) return false;
  if (lastExport && now - lastExport < BACKUP_HINT_EVERY_DAYS * DAY) return false;
  if (lastHint && now - lastHint < BACKUP_HINT_EVERY_DAYS * DAY) return false;
  return true;
}

/** Beim Spielstart prüfen; gibt den Hinweistext zurück (und merkt sich, dass er kam) oder null */
export function backupHint(createdAtIso: string | undefined, now = Date.now()): string | null {
  const created = createdAtIso ? Date.parse(createdAtIso) : NaN;
  if (!Number.isFinite(created)) return null;
  if (!shouldHintBackup(created, read(LAST_EXPORT_KEY), read(LAST_HINT_KEY), now)) return null;
  write(LAST_HINT_KEY, now);
  return '💾 Kleiner Tipp: Sichere deinen Spielstand ab und zu – Menü → „Spielstand exportieren“. Dann geht nie etwas verloren.';
}

/** Den Browser bitten, den Spielstand nicht von selbst zu löschen (wo es das gibt; sonst still nichts tun) */
export function requestPersistentStorage() {
  try {
    void navigator.storage?.persist?.().catch(() => undefined);
  } catch {
    /* ältere Browser */
  }
}

/**
 * Kleiner Zustandsspeicher für die Oberfläche (welcher Bildschirm, offene
 * Fenster, Dialog, Hinweise) plus Preact-Hook.
 */
import { useEffect, useState } from 'preact/hooks';
import type { DialogRequest, Session, UiPanel } from '../game/session';

export type Screen = 'loading' | 'title' | 'editor' | 'playing';

export interface ConfirmRequest {
  title: string;
  message: string;
  /** Kleine Zusatzzeilen unter dem Text (z. B. Spielstände im Vergleich) */
  details?: string[];
  confirmLabel: string;
  cancelLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
}

export interface UIState {
  screen: Screen;
  editorMode: 'new' | 'edit';
  menuOpen: boolean;
  dialog: DialogRequest | null;
  confirm: ConfirmRequest | null;
  /** Tasche, Verkaufskiste, Briefkasten, Geschenk-Auswahl */
  panel: UiPanel | null;
  toast: { id: number; text: string; icon?: string; soft?: boolean } | null;
  /** Olis Gruß (Intro) aus dem Spielmenü geöffnet */
  intro: boolean;
}

type Listener = (s: UIState) => void;

class UIStore {
  private listeners = new Set<Listener>();
  state: UIState = {
    screen: 'loading',
    editorMode: 'new',
    menuOpen: false,
    dialog: null,
    confirm: null,
    panel: null,
    toast: null,
    intro: false,
  };

  set(patch: Partial<UIState>) {
    this.state = { ...this.state, ...patch };
    for (const l of this.listeners) l(this.state);
  }

  subscribe(fn: Listener): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }
}

export const ui = new UIStore();

export function useUI(): UIState {
  const [state, setState] = useState(ui.state);
  useEffect(() => ui.subscribe(setState), []);
  return state;
}

let toastId = 0;
/** Nebensächliche Hinweise, die warten, bis der gerade gezeigte weg ist (höchstens ein paar) */
const softToasts: Array<{ text: string; icon?: string }> = [];

/**
 * Hinweis oben in der Mitte zeigen. Ein `soft`-Hinweis (z. B. neues Wort im Notizbuch) verdrängt keinen anderen,
 * sondern wartet; ein normaler Hinweis schiebt einen gerade gezeigten `soft`-Hinweis zurück in die Warteschlange.
 */
export function showToast(text: string, icon?: string, soft = false) {
  const now = ui.state.toast;
  if (soft && now) {
    if (softToasts.length < 4) softToasts.push({ text, icon });
    return;
  }
  if (now?.soft) softToasts.unshift({ text: now.text, icon: now.icon });
  ui.set({ toast: { id: ++toastId, text, icon, soft } });
}

/** Gezeigten Hinweis ausblenden – wartet noch ein nebensächlicher, kommt er jetzt dran. */
export function hideToast() {
  const next = softToasts.shift();
  ui.set({ toast: next ? { id: ++toastId, ...next, soft: true } : null });
}

/** Zählt bei jeder Änderung am Spielzustand hoch – zum Neuzeichnen von Anzeigen. */
export function useSessionVersion(session: Session): number {
  const [v, setV] = useState(0);
  useEffect(() => session.bus.on('state:changed', () => setV((x) => x + 1)), [session]);
  return v;
}

/** Hält `session.uiBlocking` passend zum Oberflächenzustand. */
export function connectBlocking(session: Session) {
  const sync = (s: UIState) => {
    session.uiBlocking = s.screen !== 'playing' || s.menuOpen || s.dialog !== null || s.confirm !== null || s.panel !== null || s.intro;
  };
  sync(ui.state);
  ui.subscribe(sync);
}

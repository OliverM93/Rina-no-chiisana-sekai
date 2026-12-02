/**
 * Poster (Wand-Deko) und Coffee-Table-Books (kleine Bildbände für Tische) zu Linas Lieblingsthemen: Kaffee, Dr. No, Kawaii.
 * (Horror- und Zauberschul-Poster gab es kurz, Lina mochte sie nicht – siehe Git-Verlauf.)
 *
 * Titel und Motive sind ausgedacht (siehe CLAUDE.md) – Ausnahme: das Kinoplakat „Verlorene Autobahn“, dessen Titel Lina sich für Olis Kino-Wunsch gewünscht hat. Gemalt wird in
 * `gfx/posters.ts`, die 3D-Modelle in `models/furniture.ts`. Neue Poster: Eintrag in `POSTERS` + Motiv in `MOTIFS`.
 */

export type PosterMotif = 'kaffee' | 'dr-no' | 'kawaii' | 'sandsterne' | 'kultfilm' | 'sumo';

export interface PosterDef {
  id: string;
  name: string;
  /** Poster hängen an der Wand, Bildbände liegen auf Tischen */
  kind: 'poster' | 'buch';
  /** Haupttitel (Zeilenumbruch mit \n) */
  title: string;
  /** Zusatzzeile (Untertitel, Autor, Regisseur …) */
  sub?: string;
  /** Hintergrundverlauf oben → unten */
  colors: readonly [string, string];
  /** Schriftfarbe */
  ink: string;
  motif: PosterMotif;
  price: number;
  description: string;
  /** Nur als Geschenk (nicht im Katalog) */
  gift?: boolean;
}

export const POSTERS: readonly PosterDef[] = [
  // ---------------------------------------------------------------- Poster (Wand)
  { id: 'poster-kaffee', name: 'Retro-Poster „Café Fabuleux“', kind: 'poster', title: 'CAFÉ\nFABULEUX', sub: 'Das Leben ist zu kurz für schlechten Kaffee.', colors: ['#f3dcb8', '#d9a86a'], ink: '#4a2a1c', motif: 'kaffee', price: 200, description: 'Ein Kaffee-Poster im Stil alter Café-Werbung. Mit Dampfherzchen. Jens will es auch haben.' },
  { id: 'poster-verlorene-autobahn', name: 'Kinoplakat „Verlorene Autobahn“', kind: 'poster', title: 'VERLORENE\nAUTOBAHN', sub: 'Mitternachtsvorstellung', colors: ['#3a3a40', '#16161a'], ink: '#e9e7e3', motif: 'kultfilm', price: 420, gift: true, description: 'Das Plakat vom Mitternachtskino mit Oli: ein düsterer Kultfilm, den keiner versteht. Oli rätselt nachts im Vorbeigehen weiter.' },
  { id: 'poster-sumo', name: 'Sumo-Poster „Großes Turnier“', kind: 'poster', title: 'GROSSES\nTURNIER', sub: 'Sumo-Abend bei Lars & Ronny', colors: ['#f7e3b8', '#e0a85a'], ink: '#5a2a1c', motif: 'sumo', price: 380, gift: true, description: 'Das Poster vom Sumo-Abend mit Lars und Ronny: zwei Ringer im Dohyō, ganz in Gelb und Rot. Ronny hat „Yokozuna Lina“ daruntergeschrieben. Mit Kuli.' },
  // ---------------------------------------------------------------- Bildbände (Tisch)
  { id: 'buch-kaffee', name: 'Bildband „Kaffee – eine Liebeserklärung“', kind: 'buch', title: 'KAFFEE', sub: 'Eine Liebeserklärung', colors: ['#f3dcb8', '#d9a86a'], ink: '#4a2a1c', motif: 'kaffee', price: 360, description: 'Ein Bildband über Bohnen, Röstungen und Siebträger. Er riecht seltsamerweise nach Kaffee. Beim Blättern hat man Durst.' },
  { id: 'buch-dr-no', name: 'Buch „Ein Schritt. Dann noch einer.“', kind: 'buch', title: 'EIN SCHRITT.\nDANN NOCH\nEINER.', sub: 'Dr. No', colors: ['#3f5a66', '#6a8a96'], ink: '#fdf6e8', motif: 'dr-no', price: 400, description: 'Die Erinnerungen von Dr. No aus „Schwerer Weg“. Streng im Ton, warm im Herzen. Das Lieblingsbuch auf Linas Couchtisch.' },
  { id: 'buch-sandsterne', name: 'Roman „Die Sandsterne“', kind: 'buch', title: 'DIE\nSANDSTERNE', sub: 'Ein Science-Fiction-Roman', colors: ['#c98a4a', '#6a3a2a'], ink: '#fff0cf', motif: 'sandsterne', price: 380, gift: true, description: 'Lars\' Lieblingsbuch – Oli hat es ihm so lange empfohlen, bis er es gelesen hat: ein sehr dicker Science-Fiction-Roman über einen Planeten aus Sand, Politik und sehr langen Namen. Ärztlich: nicht auf den Fuß fallen lassen.' },
  { id: 'buch-kawaii', name: 'Bildband „Kawaii – die Kunst der Niedlichkeit“', kind: 'buch', title: 'KAWAII', sub: 'Die Kunst der Niedlichkeit', colors: ['#ffd6e6', '#f7a8c8'], ink: '#7a2a4a', motif: 'kawaii', price: 340, description: 'Ein Bildband voller runder, weicher, niedlicher Dinge. Auf dem Vorsatzblatt steht „Für meine Japanisch-Hausaufgaben“ – und ein Smiley.' },
];

export const POSTER_BY_ID: Readonly<Record<string, PosterDef>> = Object.fromEntries(POSTERS.map((p) => [p.id, p]));

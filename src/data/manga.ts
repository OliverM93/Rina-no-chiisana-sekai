/**
 * Manga-Bildsprache (Japan-Faktor, Paket A): Gesichtsausdrücke, Manga-Zeichen, Lautmalerei, Folgen-Titel.
 * Lina liebt Anime – darum erzählt ihre kleine Welt Gefühle wie ein gemütlicher Slice-of-Life-Anime.
 *
 * Sparsam einsetzen: nur bei Höhepunkten (Geschenk, Herz, Küsschen, Spiel-Ende), nie bei jedem Klick.
 */
import type { LautId } from './japanisch';

/** Gesichtsausdruck – für ein paar Sekunden statt des normalen Gesichts */
export type Mood =
  /** ^^ – glücklich, Augen zu */
  | 'freude'
  /** Glitzeraugen – „das ist ja wunderschön!“ */
  | 'glitzer'
  /** rote Wangen-Striche, schüchternes Lächeln (verliebt, geschmeichelt) */
  | 'rot'
  /** >< – verlegen lachen */
  | 'verlegen'
  /** gequältes Lächeln (mit Schweißtropfen daneben) */
  | 'schweiss'
  /** gespielt beleidigt: Augenbrauen runter, Schmollmund */
  | 'schmoll'
  /** große Augen, kleiner runder Mund */
  | 'staunen'
  /** leicht beschwipst: entspannte Augen, rote Wangen */
  | 'beschwipst'
  /** Kringelaugen – „mir ist ganz schwindelig“ */
  | 'kringel';

export const MOODS: readonly Mood[] = ['freude', 'glitzer', 'rot', 'verlegen', 'schweiss', 'schmoll', 'staunen', 'beschwipst', 'kringel'];

/** Manga-Zeichen, das kurz neben dem Kopf aufpoppt */
export type MangaMark =
  /** Ärgerader (gespielter Ärger) */
  | 'ader'
  /** Schweißtropfen (peinlich, gequält) */
  | 'tropfen'
  /** Ausrufezeichen (überrascht, bemerkt) */
  | 'ausruf'
  /** Fragezeichen */
  | 'frage'
  /** Herz */
  | 'herz'
  /** Funkelsterne */
  | 'funkeln'
  /** Gedankenwolke „…“ */
  | 'gedanken'
  /** Shōjo-Blüten: ein paar Blütenblätter schweben um die Figur (Romantik) */
  | 'blueten';

/** Eine Manga-Reaktion: wer, welcher Ausdruck, welches Zeichen, welche Lautmalerei */
export interface MangaCue {
  /** 'lina', eine Bewohner-ID, 'kater' oder 'winston' */
  who: string;
  mood?: Mood;
  mark?: MangaMark;
  laut?: LautId;
  /** Sekunden für den Ausdruck (Standard 2,6) */
  seconds?: number;
}

/** Standard-Dauer eines Gesichtsausdrucks */
export const MOOD_SECONDS = 2.6;

/** Wie ein Bewohner auf ein Geschenk reagiert */
export const GIFT_CUES: Readonly<Record<'liebt' | 'mag' | 'neutral' | 'mag-nicht', Omit<MangaCue, 'who'>>> = {
  liebt: { mood: 'glitzer', laut: 'kirakira' },
  mag: { mood: 'freude' },
  neutral: { mood: 'staunen' },
  'mag-nicht': { mood: 'schweiss', mark: 'tropfen' },
};

/**
 * Nach einer gemeinsamen Unternehmung: Beim Kissen-Sumo wird es dramatisch (ガーン / ドスン),
 * sonst freut sich die Person nur bei einer richtig guten Runde.
 */
export function activityCues(activityId: string, npcId: string, rank: 'super' | 'gut' | 'gemuetlich'): MangaCue[] {
  if (activityId === 'sumo-lars') {
    return rank === 'gemuetlich'
      ? [
          { who: 'lina', mood: 'kringel', laut: 'gaan' },
          { who: npcId, mood: 'freude' },
        ]
      : [
          { who: npcId, mood: 'schweiss', mark: 'tropfen', laut: 'dosun' },
          { who: 'lina', mood: 'freude' },
        ];
  }
  return rank === 'super' ? [{ who: npcId, mood: 'glitzer', mark: 'funkeln' }] : [];
}

/** Herz-Aufstieg: Oli bekommt Herzklopfen, alle anderen ein warmes Gefühl */
export function heartUpCue(npcId: string): Omit<MangaCue, 'who'> {
  return npcId === 'oli' ? { mood: 'rot', laut: 'dokidoki', mark: 'blueten' } : { mood: 'freude', laut: npcId === 'gisela' ? 'jiin' : 'hokkori', mark: 'herz' };
}

/** Manga-Panel beim Herz-Aufstieg (kurzes Bild mit Rasterton und großem Schriftzug) */
export interface MangaPanel {
  /** Bewohner-ID (Porträt) */
  who: string;
  mood: Mood;
  laut: LautId;
  /** kleine Zeile unter dem Schriftzug */
  caption: string;
}

/** Zeile im Manga-Panel beim Herz-Aufstieg */
export function panelCaption(name: string, hearts: number): string {
  return `${name} · ${hearts}. Herz`;
}

/** Folgen-Titelkarte wie im Anime (beim Einzug) */
export interface Episode {
  nr: number;
  title: string;
}

/** Folgen der Rahmenhandlung: jeder Einzug ist eine neue Folge von „Rina no Chiisana Sekai“ */
export const EPISODES: Readonly<Record<string, Episode>> = {
  gisela: { nr: 1, title: 'Ein neues Zuhause' },
  olaf: { nr: 2, title: 'Papa und Christin sind da' },
  oli: { nr: 3, title: 'Oli zieht ein' },
  jens: { nr: 4, title: 'Bonjour, Onkel Jens!' },
  lars: { nr: 5, title: 'Der große Bruder kommt' },
  thalia: { nr: 6, title: 'Die beste Freundin' },
  insel: { nr: 7, title: 'Eine Insel hinterm Horizont' },
};

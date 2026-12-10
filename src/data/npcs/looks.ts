/**
 * Aussehen von Linas Liebsten – nach Fotos nachempfunden (Chibi-Stil).
 * Die Fotos selbst sind NICHT Teil des Projekts.
 */
import type { Appearance, WardrobeItem, WinterLook } from '../../core/appearance';
import { palette } from '../../style/palette';
import { RARE_BAND } from '../wardrobe';

const base: Appearance = {
  hairStyle: 'kurz',
  hairColor: palette.hair.dunkelbraun,
  skinTone: palette.skin[1],
  outfit: 'hemd',
  outfitColor: '#ffffff',
  accentColor: '#5b6f99',
  height: 1,
  build: 1,
  beard: 'keiner',
  beardColor: '',
  glasses: false,
  glassesShape: 'rund',
  blush: true,
  eyeColor: palette.eyeColors.blau,
  freckles: false,
  smile: 'laecheln',
  scarf: '',
  earrings: false,
  shoes: 'standard',
  faceShape: 'rund',
};

export const LOOKS: Readonly<Record<string, Appearance>> = {
  /** Oma Gisela: klein & zierlich, silbergraue, offene Haare, königsblauer Mantel mit rotem Tuch (keine Brille) */
  gisela: {
    ...base,
    hairStyle: 'schulterlang',
    hairColor: palette.hair.silber,
    skinTone: palette.skin[0],
    outfit: 'mantel',
    outfitColor: '#3f5fc8',
    accentColor: '#b8324a',
    height: 0.86,
    build: 0.9,
    glasses: false,
    eyeColor: palette.eyeColors.graublau,
    smile: 'grinsen',
    scarf: '#b8324a',
  },
  /** Olaf (Papa): kurze dunkle, angegraute Haare, grauer Bart, eckige Brille, weißes Hemd mit dunkler Weste */
  olaf: {
    ...base,
    hairStyle: 'kurz',
    hairColor: palette.hair.angegraut,
    beard: 'kurz',
    beardColor: '#b9b2ae',
    outfit: 'weste',
    outfitColor: '#2f3e5c',
    accentColor: '#f7f4ee',
    height: 0.95,
    build: 1.02,
    glasses: true,
    glassesShape: 'eckig',
    blush: false,
    eyeColor: palette.eyeColors.graublau,
  },
  /** Christin (Olafs Freundin): dunkelbrauner Bob mit Seitenscheitel, schlank, korallrotes Oberteil */
  christin: {
    ...base,
    faceShape: 'oval',
    hairStyle: 'bob',
    hairColor: '#4a3329',
    skinTone: palette.skin[1],
    outfit: 'pulli',
    outfitColor: '#ec6b52',
    accentColor: '#3a3a48',
    height: 0.98,
    build: 0.9,
    eyeColor: palette.eyeColors.braun,
    smile: 'grinsen',
  },
  /** Lars (großer Bruder): groß & kräftig, kurz geschorene rotblonde Haare, rotblonder Vollbart, Streifenhemd */
  lars: {
    ...base,
    hairStyle: 'kurzgeschoren',
    hairColor: palette.hair.rotblond,
    beard: 'voll',
    beardColor: '#b0703f',
    outfit: 'streifenhemd',
    outfitColor: '#22283d',
    accentColor: '#d9dbe6',
    height: 1.2,
    build: 1.12,
    blush: false,
    eyeColor: palette.eyeColors.blau,
    smile: 'grinsen',
  },
  /** Jens (Onkel): dunkle, zerzauste Haare mit Strähnen (Ohren frei), kein Bart, rundes Gesicht, untersetzt, schwarzer Hoodie, Zahnlücken-Grinsen */
  jens: {
    ...base,
    hairStyle: 'zerzaust',
    hairColor: '#40342f',
    skinTone: '#f6cfb4',
    outfit: 'hoodie',
    outfitColor: '#2d2d35',
    accentColor: '#3a3a44',
    height: 0.98,
    build: 1.2,
    eyeColor: palette.eyeColors.blau,
    smile: 'zahnluecke',
    blush: false,
  },
  /** Thalia (beste Freundin): glatte, dunkelbraune Haare mit Mittelscheitel (etwa kinn- bis nackenlang), Creolen, grünes Halstuch, schwarze Jacke, weite Jeans */
  thalia: {
    ...base,
    faceShape: 'oval',
    hairStyle: 'glatt',
    hairColor: '#4b3328',
    skinTone: palette.skin[1],
    outfit: 'hoodie',
    outfitColor: '#26252b',
    accentColor: '#5b6f99',
    height: 0.97,
    build: 0.92,
    eyeColor: palette.eyeColors.braun,
    smile: 'laecheln',
    scarf: '#3f7a62',
    earrings: true,
  },
  /** Oli (Linas Freund): dunkelblonder Fade (Seiten & Nacken kurz, oben längeres Deckhaar), Schnurrbart, schwarzer Troyer-Pulli, strahlendes Lächeln */
  oli: {
    ...base,
    hairStyle: 'fade',
    hairColor: '#8c6a48',
    beard: 'schnurrbart',
    beardColor: '#7a5a3c',
    skinTone: palette.skin[1],
    outfit: 'troyer',
    outfitColor: '#23232a',
    accentColor: '#202026',
    shoes: 'chunky',
    height: 1.08,
    build: 1.0,
    blush: false,
    eyeColor: palette.eyeColors.graublau,
    smile: 'grinsen',
  },
  /** Mo (Olis bester Freund, nur zu Besuch; BJJ-Trainer): kurze dunkelbraune Haare, braune Augen, Dreitagebart, Goldkette, schwarze Steppweste über weißem T-Shirt */
  mo: {
    ...base,
    hairStyle: 'kurzhaar',
    hairColor: palette.hair.dunkelbraun,
    outfit: 'steppweste',
    outfitColor: '#26252b',
    accentColor: '#f7f5f0',
    height: 1.03,
    build: 1.08,
    beard: 'stoppel',
    eyeColor: palette.eyeColors.braun,
    smile: 'grinsen',
    shoes: 'sneaker',
    faceShape: 'oval',
    chain: true,
  },
};

/**
 * Olis Kleiderschrank – er wechselt ab und zu einfach die Klamotten. Oben immer Schwarz:
 * Troyer, Bandshirts (ausgedachte Metal-/Hardcore-Bands), Polo und Überjacke mit Ärmel-Abzeichen
 * (eigenes Design, keine echte Marke). Unten schwarze Hose, beige Hose oder Jeans,
 * dazu weiße oder schwarze Chunky-Sneaker.
 */
const OLI_PANTS = { schwarz: '#202026', beige: '#cbb894', jeans: '#4f6690' } as const;
const OLI_BLACK = '#1d1d22';
export const OLI_WARDROBE: readonly WardrobeItem[] = [
  { outfit: 'troyer', outfitColor: '#23232a', accentColor: OLI_PANTS.schwarz, shoes: 'chunky-schwarz' },
  { outfit: 'troyer', outfitColor: '#23232a', accentColor: OLI_PANTS.jeans, shoes: 'chunky' },
  { outfit: 'bandshirt', outfitColor: OLI_BLACK, accentColor: OLI_PANTS.schwarz, shoes: 'chunky-schwarz' },
  { outfit: 'bandshirt', outfitColor: OLI_BLACK, accentColor: OLI_PANTS.beige, shoes: 'chunky' },
  { outfit: 'polo', outfitColor: OLI_BLACK, accentColor: OLI_PANTS.beige, shoes: 'chunky' },
  { outfit: 'polo', outfitColor: OLI_BLACK, accentColor: OLI_PANTS.jeans, shoes: 'chunky-schwarz' },
  { outfit: 'jacke', outfitColor: '#222228', accentColor: OLI_PANTS.schwarz, shoes: 'chunky' },
  { outfit: 'jacke', outfitColor: '#222228', accentColor: OLI_PANTS.jeans, shoes: 'chunky-schwarz' },
];

/** Dazu, sobald Lina Olis Wunsch erfüllt hat: das seltene Tourshirt „Letzte Ruhestätte“ (siehe `data/wishes.ts`) */
export const OLI_RARE_WARDROBE: readonly WardrobeItem[] = [
  { outfit: 'bandshirt', outfitColor: OLI_BLACK, accentColor: OLI_PANTS.schwarz, shoes: 'chunky-schwarz', band: RARE_BAND },
  { outfit: 'bandshirt', outfitColor: OLI_BLACK, accentColor: OLI_PANTS.jeans, shoes: 'chunky', band: RARE_BAND },
];

/**
 * Winterkleidung der Bewohner – nur draußen im Winter (drinnen und auf der sonnigen Insel tragen sie ihre
 * normalen Sachen). Passend zum Stil jeder Figur; was fehlt, bleibt vom Tagesoutfit
 * (Olis Hose & Schuhe aus dem Kleiderschrank, Thalias Jeans, Giselas Mantel …).
 */
export const WINTER_LOOKS: Readonly<Record<string, WinterLook>> = {
  /** Oma Gisela: ihr königsblauer Mantel mit rotem Tuch – dazu eine rote Bommelmütze mit cremeweißem Bommel */
  gisela: { hat: 'bommel', hatColor: '#b8324a', hatAccent: '#f4ecdf' },
  /** Olaf: dunkelblauer Wollmantel, grauer Schal und eine Schiebermütze (ganz der Herr vom Finanzamt) */
  olaf: { outfit: 'mantel', outfitColor: '#2f3e5c', scarf: '#8e8f99', hat: 'schiebermuetze', hatColor: '#6f665e', hatAccent: '#5a524b' },
  /** Christin: ordentliche korallrote Daunenjacke, dunkle Hose, flauschige Ohrenschützer (der Bob bleibt sichtbar) */
  christin: { outfit: 'daune', outfitColor: '#e0654e', accentColor: '#3a3a48', hat: 'ohrenschuetzer', hatColor: '#e0654e', hatAccent: '#f6efe4' },
  /** Lars: dicke dunkelblaue Daunenjacke (groß & knuddelig), Jeans, graue Strickmütze mit Bommel */
  lars: { outfit: 'daune', outfitColor: '#2b3550', accentColor: '#4f6690', hat: 'bommel', hatColor: '#8d9099', hatAccent: '#e9e6e0' },
  /** Jens: der Dandy – auberginefarbener Wollmantel, senfgelber Schal und eine schwarze Baskenmütze (très chic) */
  jens: { outfit: 'mantel', outfitColor: '#5b3a5e', scarf: '#d4a23c', hat: 'baske', hatColor: '#1f1e24' },
  /** Thalia: kurze schwarze Daunenjacke, ihr grünes Halstuch als Schal, weite Jeans, cremeweiße Strickmütze */
  thalia: { outfit: 'daune', outfitColor: '#26252b', hat: 'muetze', hatColor: '#efe6d6', hatAccent: '#e2d7c4' },
  /** Oli: schwarze Daunenjacke und schwarze Mütze – oben immer Schwarz; Hose & Schuhe bleiben aus seinem Kleiderschrank */
  oli: { outfit: 'daune', outfitColor: '#1f1f25', hat: 'muetze', hatColor: '#1d1d22', hatAccent: '#2a2a30' },
  /** Mo (zu Besuch): schwarzer Parka mit Fellkapuze, dunkle Hose, anthrazitfarbene Strickmütze */
  mo: { outfit: 'parka', outfitColor: '#26252b', accentColor: '#2c2c34', hat: 'muetze', hatColor: '#4a4a52', hatAccent: '#3e3e46' },
};

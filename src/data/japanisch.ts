/**
 * Japanisch in Linas Welt (Japan-Faktor): Lina hat in der Uni Japanisch gelernt und liebt Anime & Manga.
 * Hier stehen alle japanischen Wörter des Spiels – die Lautmalerei (wie im Manga) und ein paar Alltagswörter.
 * Was im Spiel vorkommt, landet mit Bedeutung in Linas Japanisch-Notizbuch.
 *
 * Leitplanken: korrektes Japanisch, sparsam, jedes Wort mit deutscher Bedeutung. Keine Klischees.
 * Die Bewohner bleiben in ihrer Stimme – Japanisch kommt immer über Lina in ihre Welt.
 */

export interface JapanWord {
  /** in Kana (bzw. Kanji, wo üblich) */
  kana: string;
  /** Umschrift (Hepburn) */
  romaji: string;
  /** Bedeutung auf Deutsch */
  meaning: string;
  /** Lautmalerei (wie im Manga) oder Alltagswort */
  kind: 'laut' | 'wort';
  /** Farbe des Schriftzugs über den Figuren (nur Lautmalerei) */
  color?: string;
}

/** Lautmalerei, die über den Figuren aufpoppt (wie im Manga) */
export const LAUTE = {
  doki: { kana: 'ドキッ', romaji: 'doki', meaning: 'Das Herz macht einen Satz.', kind: 'laut', color: '#f0607e' },
  dokidoki: { kana: 'ドキドキ', romaji: 'doki doki', meaning: 'Herzklopfen – aufgeregt und ein bisschen verliebt.', kind: 'laut', color: '#f0607e' },
  kyun: { kana: 'キュン', romaji: 'kyun', meaning: 'Das Herz zieht sich zusammen, weil etwas so süß ist.', kind: 'laut', color: '#ee7aa8' },
  chu: { kana: 'チュッ', romaji: 'chu', meaning: 'Küsschen!', kind: 'laut', color: '#f0607e' },
  kirakira: { kana: 'キラキラ', romaji: 'kira kira', meaning: 'Es glitzert und funkelt.', kind: 'laut', color: '#e8a92a' },
  wakuwaku: { kana: 'ワクワク', romaji: 'waku waku', meaning: 'Vorfreude – ganz kribbelig vor Spannung.', kind: 'laut', color: '#f08a3c' },
  hokkori: { kana: 'ほっこり', romaji: 'hokkori', meaning: 'Warm ums Herz, ganz gemütlich.', kind: 'laut', color: '#e8875a' },
  jiin: { kana: 'じーん', romaji: 'jīn', meaning: 'Gerührt, tief drinnen.', kind: 'laut', color: '#9a7ad0' },
  niko: { kana: 'ニコッ', romaji: 'niko', meaning: 'Ein Lächeln huscht übers Gesicht.', kind: 'laut', color: '#f08a3c' },
  gaan: { kana: 'ガーン', romaji: 'gān', meaning: 'Schock! Damit hat keiner gerechnet.', kind: 'laut', color: '#5a6fb8' },
  shiin: { kana: 'シーン', romaji: 'shīn', meaning: 'Stille. Keiner sagt was.', kind: 'laut', color: '#8a8fa8' },
  punpun: { kana: 'ぷんぷん', romaji: 'pun pun', meaning: 'Gespielt beleidigt – schmollen.', kind: 'laut', color: '#e0505a' },
  gogogo: { kana: 'ゴゴゴ', romaji: 'go go go', meaning: 'Bedrohliches Grollen – gleich passiert was!', kind: 'laut', color: '#7a4fa0' },
  dosun: { kana: 'ドスン', romaji: 'dosun', meaning: 'Rums! Etwas Schweres fällt um.', kind: 'laut', color: '#b0703a' },
  hikku: { kana: 'ヒック', romaji: 'hikku', meaning: 'Hicks!', kind: 'laut', color: '#d08a4a' },
  nyaa: { kana: 'ニャー', romaji: 'nyā', meaning: 'Miau.', kind: 'laut', color: '#6a5a8a' },
  wan: { kana: 'ワン', romaji: 'wan', meaning: 'Wau! – so bellen Hunde auf Japanisch.', kind: 'laut', color: '#c0703a' },
  fuwafuwa: { kana: 'ふわふわ', romaji: 'fuwa fuwa', meaning: 'Flauschig weich.', kind: 'laut', color: '#d88aa8' },
  mogumogu: { kana: 'もぐもぐ', romaji: 'mogu mogu', meaning: 'Mampf, mampf – genüsslich kauen.', kind: 'laut', color: '#c87a3a' },
  pokapoka: { kana: 'ぽかぽか', romaji: 'poka poka', meaning: 'Mollig warm (Sonne, Kotatsu, heißer Tee).', kind: 'laut', color: '#e8875a' },
} as const satisfies Record<string, JapanWord>;

export type LautId = keyof typeof LAUTE;

/** Alltagswörter, die Lina in passenden Momenten benutzt (oder nach denen die Bewohner fragen) */
export const WOERTER = {
  itadakimasu: { kana: 'いただきます', romaji: 'itadakimasu', meaning: 'Sagt man vor dem Essen – Dank für das Essen.', kind: 'wort' },
  gochisousama: { kana: 'ごちそうさま', romaji: 'gochisōsama', meaning: 'Sagt man nach dem Essen – „Das war köstlich, danke!“', kind: 'wort' },
  otsukaresama: { kana: 'おつかれさま', romaji: 'otsukaresama', meaning: 'Nach getaner Arbeit: „Gut gemacht, du hast es dir verdient.“', kind: 'wort' },
  kanpai: { kana: 'かんぱい', romaji: 'kanpai', meaning: 'Prost!', kind: 'wort' },
  obaachan: { kana: 'おばあちゃん', romaji: 'obāchan', meaning: 'Oma (liebevoll).', kind: 'wort' },
  kawaii: { kana: 'かわいい', romaji: 'kawaii', meaning: 'Niedlich, süß.', kind: 'wort' },
  ichigoichie: { kana: '一期一会', romaji: 'ichi-go ichi-e', meaning: 'Ein Moment, eine Begegnung – nie wieder genau so. Darum: genießen.', kind: 'wort' },
  arigatou: { kana: 'ありがとう', romaji: 'arigatō', meaning: 'Danke!', kind: 'wort' },
  daisuki: { kana: 'だいすき', romaji: 'daisuki', meaning: 'Hab dich ganz doll lieb.', kind: 'wort' },
  ganbatte: { kana: 'がんばって', romaji: 'ganbatte', meaning: 'Du schaffst das! Gib alles!', kind: 'wort' },
  tadaima: { kana: 'ただいま', romaji: 'tadaima', meaning: 'Bin wieder da! (Wenn man nach Hause kommt.)', kind: 'wort' },
  okaeri: { kana: 'おかえり', romaji: 'okaeri', meaning: 'Willkommen zu Hause! (Die Antwort auf „Tadaima“.)', kind: 'wort' },
  natsukashii: { kana: 'なつかしい', romaji: 'natsukashii', meaning: 'Wehmütig-schön: Das erinnert an früher.', kind: 'wort' },
  hanami: { kana: '花見', romaji: 'hanami', meaning: 'Blüten schauen – Picknick unter blühenden Bäumen im Frühling.', kind: 'wort' },
  tanabata: { kana: '七夕', romaji: 'tanabata', meaning: 'Sternenfest am 7. Juli: Wünsche auf Papierstreifen an den Bambus hängen.', kind: 'wort' },
  tsukimi: { kana: '月見', romaji: 'tsukimi', meaning: 'Mond schauen – im Herbst den Vollmond bewundern, mit Dango.', kind: 'wort' },
  kotatsu: { kana: 'こたつ', romaji: 'kotatsu', meaning: 'Niedriger Tisch mit Heizung und Decke – im Winter kriecht man darunter.', kind: 'wort' },
  mikan: { kana: 'みかん', romaji: 'mikan', meaning: 'Mandarine – gehört zum Kotatsu wie der Tee.', kind: 'wort' },
  dango: { kana: '団子', romaji: 'dango', meaning: 'Kleine Reisklößchen am Spieß.', kind: 'wort' },
  tanzaku: { kana: '短冊', romaji: 'tanzaku', meaning: 'Bunter Papierstreifen, auf den man zu Tanabata einen Wunsch schreibt.', kind: 'wort' },
  okonomiyaki: { kana: 'お好み焼き', romaji: 'okonomiyaki', meaning: '„Gebraten, wie man es mag“ – herzhafter Pfannkuchen mit viel Kohl.', kind: 'wort' },
  karaage: { kana: '唐揚げ', romaji: 'karaage', meaning: 'Knusprig gebratenes Hähnchen, japanische Art.', kind: 'wort' },
  onigiri: { kana: 'おにぎり', romaji: 'onigiri', meaning: 'Reisbällchen, oft mit Füllung und Algenblatt.', kind: 'wort' },
  purikura: { kana: 'プリクラ', romaji: 'purikura', meaning: 'Fotoautomat mit Glitzer, Stickern und Stempeln.', kind: 'wort' },
  zuttoissho: { kana: 'ずっといっしょ', romaji: 'zutto issho', meaning: 'Für immer zusammen.', kind: 'wort' },
} as const satisfies Record<string, JapanWord>;

export type WortId = keyof typeof WOERTER;

/** Alle japanischen Wörter (Notizbuch) */
export const JAPANISCH: Readonly<Record<string, JapanWord>> = { ...LAUTE, ...WOERTER };

/** Reihenfolge im Notizbuch: erst die Wörter, dann die Lautmalerei */
export const JAPANISCH_IDS: readonly string[] = [...Object.keys(WOERTER), ...Object.keys(LAUTE)];

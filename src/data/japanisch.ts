/**
 * Japanisch in Linas Welt (Japan-Faktor): Lina lernt Japanisch (Japanisch-Kurs) und liebt Anime & Manga.
 * Hier stehen alle japanischen Wörter des Spiels – die Lautmalerei (wie im Manga) und ein paar Alltagswörter.
 * Was im Spiel vorkommt, landet mit Bedeutung in Linas Japanisch-Notizbuch.
 *
 * Leitplanken: korrektes Japanisch, sparsam, jedes Wort mit deutscher Bedeutung. Keine Klischees.
 * Die Bewohner bleiben in ihrer Stimme – Japanisch kommt immer über Lina in ihre Welt.
 */
import type { Mood } from './manga';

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
  /** weitere Schreibweisen, an denen das Wort in Gesprächen erkannt wird (z. B. „Arigato“) */
  also?: readonly string[];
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
  gochisousama: { kana: 'ごちそうさま', romaji: 'gochisōsama', meaning: 'Sagt man nach dem Essen – „Das war köstlich, danke!“', kind: 'wort', also: ['gochisousama', 'gochisosama'] },
  otsukaresama: { kana: 'おつかれさま', romaji: 'otsukaresama', meaning: 'Nach getaner Arbeit: „Gut gemacht, du hast es dir verdient.“', kind: 'wort' },
  kanpai: { kana: 'かんぱい', romaji: 'kanpai', meaning: 'Prost!', kind: 'wort' },
  obaachan: { kana: 'おばあちゃん', romaji: 'obāchan', meaning: 'Oma (liebevoll).', kind: 'wort', also: ['obaachan'] },
  kawaii: { kana: 'かわいい', romaji: 'kawaii', meaning: 'Niedlich, süß.', kind: 'wort' },
  ichigoichie: { kana: '一期一会', romaji: 'ichi-go ichi-e', meaning: 'Ein Moment, eine Begegnung – nie wieder genau so. Darum: genießen.', kind: 'wort', also: ['ichigo ichie'] },
  arigatou: { kana: 'ありがとう', romaji: 'arigatō', meaning: 'Danke!', kind: 'wort', also: ['arigato', 'arigatou'] },
  daisuki: { kana: 'だいすき', romaji: 'daisuki', meaning: 'Hab dich ganz doll lieb.', kind: 'wort' },
  ganbatte: { kana: 'がんばって', romaji: 'ganbatte', meaning: 'Du schaffst das! Gib alles!', kind: 'wort' },
  tadaima: { kana: 'ただいま', romaji: 'tadaima', meaning: 'Bin wieder da! (Wenn man nach Hause kommt.)', kind: 'wort' },
  okaeri: { kana: 'おかえり', romaji: 'okaeri', meaning: 'Willkommen zu Hause! (Die Antwort auf „Tadaima“.)', kind: 'wort' },
  natsukashii: { kana: 'なつかしい', romaji: 'natsukashii', meaning: 'Wehmütig-schön: Das erinnert an früher.', kind: 'wort' },
  hanami: { kana: '花見', romaji: 'hanami', meaning: 'Blüten schauen – Picknick unter blühenden Bäumen im Frühling.', kind: 'wort' },
  hanafubuki: { kana: '花吹雪', romaji: 'hanafubuki', meaning: 'Blütenschnee – wenn der Wind die Kirschblüten wie Schneeflocken wirbeln lässt.', kind: 'wort' },
  tanabata: { kana: '七夕', romaji: 'tanabata', meaning: 'Sternenfest am 7. Juli: Wünsche auf Papierstreifen an den Bambus hängen.', kind: 'wort' },
  tsukimi: { kana: '月見', romaji: 'tsukimi', meaning: 'Mond schauen – im Herbst den Vollmond bewundern, mit Dango.', kind: 'wort' },
  kotatsu: { kana: 'こたつ', romaji: 'kotatsu', meaning: 'Niedriger Tisch mit Heizung und Decke – im Winter kriecht man darunter.', kind: 'wort' },
  mikan: { kana: 'みかん', romaji: 'mikan', meaning: 'Mandarine – gehört zum Kotatsu wie der Tee.', kind: 'wort' },
  dango: { kana: '団子', romaji: 'dango', meaning: 'Kleine Reisklößchen am Spieß.', kind: 'wort' },
  tanzaku: { kana: '短冊', romaji: 'tanzaku', meaning: 'Bunter Papierstreifen, auf den man zu Tanabata einen Wunsch schreibt.', kind: 'wort' },
  okonomiyaki: { kana: 'お好み焼き', romaji: 'okonomiyaki', meaning: '„Gebraten, wie man es mag“ – herzhafter Pfannkuchen mit viel Kohl.', kind: 'wort' },
  karaage: { kana: '唐揚げ', romaji: 'karaage', meaning: 'Knusprig gebratenes Hähnchen, japanische Art.', kind: 'wort' },
  tamagoyaki: { kana: '卵焼き', romaji: 'tamagoyaki', meaning: 'Süßlich gerolltes Omelett – gehört in jede Bento-Box.', kind: 'wort' },
  bento: { kana: '弁当', romaji: 'bentō', meaning: 'Mittagessen in einer Box mit vielen kleinen Fächern.', kind: 'wort', also: ['bento'] },
  purikura: { kana: 'プリクラ', romaji: 'purikura', meaning: 'Fotoautomat mit Glitzer, Stickern und Stempeln.', kind: 'wort' },
  zuttoissho: { kana: 'ずっといっしょ', romaji: 'zutto issho', meaning: 'Für immer zusammen.', kind: 'wort' },
  konnichiwa: { kana: 'こんにちは', romaji: 'konnichiwa', meaning: 'Hallo! Guten Tag!', kind: 'wort' },
  oishii: { kana: 'おいしい', romaji: 'oishii', meaning: 'Lecker!', kind: 'wort' },
  mottainai: { kana: 'もったいない', romaji: 'mottainai', meaning: 'Zu schade zum Wegwerfen!', kind: 'wort' },
} as const satisfies Record<string, JapanWord>;

export type WortId = keyof typeof WOERTER;

/** Alle japanischen Wörter (Notizbuch) */
export const JAPANISCH: Readonly<Record<string, JapanWord>> = { ...LAUTE, ...WOERTER };

/** Reihenfolge im Notizbuch: erst die Wörter, dann die Lautmalerei */
export const JAPANISCH_IDS: readonly string[] = [...Object.keys(WOERTER), ...Object.keys(LAUTE)];

/**
 * Bewohner fragen Lina ab und zu, was ein Wort heißt (höchstens eine Frage am Tag, jede nur einmal).
 * Kein Quiz: Lina erklärt, die Person reagiert in ihrer eigenen Stimme.
 */
export interface JapanQuestion {
  id: string;
  npc: string;
  /** das Wort (bzw. die Wörter), das Lina dabei erklärt */
  words: readonly string[];
  ask: readonly string[];
  reply: readonly string[];
  /** Gesichtsausdruck bei der Antwort (sonst Freude) */
  mood?: Mood;
}

/** Wenn Lina gerade keine Zeit hat: Die Frage kommt an einem anderen Tag wieder. */
export const JAPAN_QUESTION_LATER: Readonly<Record<string, string>> = {
  gisela: 'Na gut. Aber ich frag wieder, Kindchen. So was vergess ich nicht.',
  lars: 'Kein Stress. Dann google ich das. … Nee, ich frag dich lieber nochmal.',
  jens: 'Nu freilich, ein andermal. Ich halt die Frage warm.',
  oli: 'Okay, Lini. Später. Aber ich bin neugierig!',
  thalia: 'Okay – aber davon kommst du nicht los!',
  olaf: 'In Ordnung. Ich notier mir das.',
  christin: 'Natürlich, ein andermal. Ich hab Zeit.',
};

export const JAPAN_QUESTIONS: readonly JapanQuestion[] = [
  {
    id: 'gisela-mottainai',
    npc: 'gisela',
    words: ['mottainai'],
    ask: ['Kindchen, gestern wollte ich den Rest Kuchen wegwerfen, und du hast „Mottainai!“ gerufen. Was heißt das?'],
    reply: ['„Zu schade zum Wegwerfen“? Na endlich sagt das mal einer!', 'Hab ich ja immer gesagt. Jetzt sag ich\'s eben auf Japanisch. Mottainai! … Klingt gut. Das behalt ich.'],
    mood: 'glitzer',
  },
  {
    id: 'gisela-kawaii',
    npc: 'gisela',
    words: ['kawaii'],
    ask: ['Jens nennt sich neuerdings „Kawaii-Botschafter“. Was soll das denn sein?'],
    reply: ['„Niedlich“? Jens? Pfui. … Na gut. Ein bisschen. Wenn er mit seiner Zahnlücke grinst.', 'Aber das bleibt unter uns, Kindchen. Sonst bildet er sich was drauf ein.'],
    mood: 'schmoll',
  },
  {
    id: 'lars-otsukaresama',
    npc: 'lars',
    words: ['otsukaresama'],
    ask: ['Was hast du gestern zu mir gesagt, nach der Sprechstunde? „Otsukare-irgendwas“?'],
    reply: ['„Gut gemacht, du hast es dir verdient“? Das sag ich mir ab jetzt jeden Abend. Im Spiegel.', 'Mit O, nicht mit U. Sonst ist es was anderes. Glaub ich. Ich bin Arzt, kein Japanologe.'],
    mood: 'freude',
  },
  {
    id: 'jens-natsukashii',
    npc: 'jens',
    words: ['natsukashii'],
    ask: ['Nu sag mal, meine Kleene: Wie heißt das, wenn einem was so schön wehmütig vorkommt? Ihr habt da doch ein Wort für.'],
    reply: ['„Natsukashii“. Hach. Das ist Leipzig im Herbst. Das ist mein erster Flug in der Business Class.', 'Das bin eigentlich ich, die ganze Zeit. Merci, ma chérie.'],
    mood: 'glitzer',
  },
  {
    id: 'oli-daisuki',
    npc: 'oli',
    words: ['daisuki'],
    ask: ['Lini, was heißt „Daisuki“? Das steht auf dem Zettel an meinem Monitor. In deiner Schrift.'],
    reply: ['… Oh. OH. Okay.', 'Der Zettel bleibt da hängen. Für immer. Auch wenn ich einen neuen Monitor kriege.'],
    mood: 'rot',
  },
  {
    id: 'oli-tadaima',
    npc: 'oli',
    words: ['tadaima', 'okaeri'],
    ask: ['Du sagst immer „Tadaima“, wenn du heimkommst. Was soll ich da eigentlich antworten?'],
    reply: ['„Okaeri“. Okay. Okaeri, Lini.', 'Klingt bei mir noch ein bisschen wie ein Boss-Name aus Dark Souls. Aber ich übe.'],
    mood: 'verlegen',
  },
  {
    id: 'thalia-kanpai',
    npc: 'thalia',
    words: ['kanpai'],
    ask: ['Wie sagt man in Japan eigentlich „Prost“? Ich brauch das für Samstag!'],
    reply: ['„Kanpai“! Perfekt. Das ruf ich auf der Party. Laut. Mehrmals.', 'Und wenn jemand fragt, sag ich: Das hab ich von meiner besten Freundin. Der Weltbürgerin.'],
    mood: 'glitzer',
  },
  {
    id: 'thalia-ganbatte',
    npc: 'thalia',
    words: ['ganbatte'],
    ask: ['Was rufst du mir im Studio immer zu, wenn ich bei der letzten Wiederholung bin? „Ganbatte“?'],
    reply: ['„Gib alles“?! Lina! Das ist ab jetzt unser Schlachtruf.', 'Noch zwei Sätze. GANBATTE!'],
    mood: 'freude',
  },
  {
    id: 'olaf-gochisousama',
    npc: 'olaf',
    words: ['gochisousama'],
    ask: ['Christin hat erzählt, du sagst nach dem Essen immer was auf Japanisch. Was heißt das denn?'],
    reply: ['„Das war köstlich, danke.“ Hm. Eine ordentliche Sitte.', 'Das sag ich am Sonntag bei Jens. Mal sehen, ob mein Frère es versteht.'],
    mood: 'freude',
  },
  {
    id: 'christin-arigatou',
    npc: 'christin',
    words: ['arigatou'],
    ask: ['Wie sagt man eigentlich „Danke“ auf Japanisch? Ich möchte mich bedanken, dass du bei uns immer die Schuhe ausziehst.'],
    reply: ['„Arigatō“. Und in Japan zieht man die Schuhe im Haus immer aus? Ein Land nach meinem Herzen.'],
    mood: 'glitzer',
  },
];

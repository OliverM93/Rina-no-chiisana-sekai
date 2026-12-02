/**
 * Herzenswünsche der Bewohner – das Spätspiel nach dem letzten Einzug (Game Design W1, siehe
 * `docs/game-design/IMPROVEMENTS.md`).
 *
 * Sind alle eingezogen, hat jeder Bewohner einen kleinen Wunsch für das Dorf. Lina erfüllt ihn mit dem,
 * was sie ohnehin sammelt, fängt und anbaut – ohne Frist, ohne Reihenfolge, ohne Liste, die drängt. Ist
 * ein Wunsch erfüllt, verändert sich das Dorf sichtbar: Ein neuer Ort erscheint auf der Karte
 * (`VILLAGE_OBJECTS` mit `requires: wishFlag(id)`).
 *
 * Neue Wünsche: hier eintragen (mehrere je Bewohner gehen nacheinander, `order`), Ort in
 * `data/maps/village.ts` ergänzen, Modell in `world3d/models/landmarks.ts`, Text zum Ansehen in
 * `data/interactions.ts`.
 */

/** Was für einen Wunsch gebraucht wird. Genau eins von `item`, `species`, `category`. */
export interface WishNeed {
  /** genau dieser Gegenstand */
  item?: string;
  /** jede Farbe dieser Blumenart (z. B. 'rose' → auch rosa, gelbe, schwarze Rosen) */
  species?: string;
  /** jeder Gegenstand dieser Kategorie (z. B. 'fisch') */
  category?: string;
  count: number;
  /** Anzeige, z. B. „Rosen (jede Farbe)“ */
  label: string;
}

export interface WishDef {
  id: string;
  npc: 'gisela' | 'olaf' | 'christin' | 'oli' | 'jens' | 'lars' | 'thalia';
  /** Reihenfolge, falls ein Bewohner mehrere Wünsche hat */
  order: number;
  title: string;
  /** Der Bewohner erzählt vom Wunsch (beim ersten Nachfragen) */
  intro: readonly string[];
  /** Beim erneuten Nachfragen, solange noch etwas fehlt */
  reminder: readonly string[];
  needs: readonly WishNeed[];
  /** Sternchen, die Lina dazugibt (Dorf-Projekt) */
  stars?: number;
  /** Danke-Szene beim Erfüllen */
  done: readonly string[];
  /** Kartenobjekt, das danach erscheint (Phase 1); die zweiten Wünsche haben stattdessen `rewardItems` oder `options` */
  place?: string;
  /** Geschenk des Bewohners zum Dank */
  rewardItems?: ReadonlyArray<{ itemId: string; count: number }>;
  /** Rezept, das Lina lernt, sobald der Bewohner von seinem Wunsch erzählt */
  recipe?: string;
  /** Wunsch mit Wahl (z. B. Hawaii oder Japan): Danke-Szene und Geschenk hängen von der Wahl ab */
  options?: ReadonlyArray<WishOption>;
  /** Reise-Wunsch: Abblenden, kurzer Text während der Reise, Aufblenden – erst dann die Danke-Szene */
  trip?: boolean;
  /** Text während der Abblende (Wünsche ohne Wahl; bei Wahl steht er an der Option) */
  tripText?: string;
}

export interface WishOption {
  id: string;
  label: string;
  done: readonly string[];
  rewardItems: ReadonlyArray<{ itemId: string; count: number }>;
  /** Text, während das Bild abgeblendet ist (Reise) */
  tripText?: string;
  /** Lina kommt mit einer Hawaii-Blumenkette zurück (trägt sie gleich; abnehmen unter „Aussehen ändern“) */
  lei?: boolean;
}

/** Flag einer gewählten Option */
export const wishOptionFlag = (id: string, option: string) => `wunsch-${id}-${option}`;

/** Story-Flag eines erfüllten Wunsches (steuert auch das Kartenobjekt) */
export const wishFlag = (id: string) => `wunsch-${id}`;
/** Flag: Der Bewohner hat Lina von diesem Wunsch erzählt */
export const wishToldFlag = (id: string) => `wunsch-erzaehlt-${id}`;
/** Ab hier gibt es Herzenswünsche (alle sind eingezogen) */
export const WISHES_UNLOCK_FLAG = 'thaliaBegruesst';
/** Freundschaft für einen erfüllten Wunsch */
export const WISH_FRIENDSHIP = 30;

export const WISHES: readonly WishDef[] = [
  {
    id: 'oma-beet',
    npc: 'gisela',
    order: 1,
    title: 'Ein Blumenbeet vor Omas Haus',
    intro: [
      'Weißt du, Kind … Ludwig hat mir früher jeden Sonntag Vergissmeinnicht mitgebracht. Und zum Hochzeitstag Rosen.',
      'Ich hätte so gern ein kleines Blumenbeet vor meinem Haus. Mit Rosen und Vergissmeinnicht. Dann sitz ich auf meiner Bank und denk an ihn.',
      'Fünf Rosen, fünf Vergissmeinnicht und ein paar Wildblumen für die Lücken. Aber nur, wenn du Zeit hast! Ich lauf ja nicht weg.',
    ],
    reminder: ['Mein Blumenbeet? Ach, lass dir Zeit, Kindchen. Gut Ding will Weile haben.'],
    needs: [
      { species: 'rose', count: 5, label: 'Rosen (jede Farbe)' },
      { species: 'vergissmeinnicht', count: 5, label: 'Vergissmeinnicht (jede Farbe)' },
      { item: 'wildblumen', count: 3, label: 'Wildblumensträuße' },
    ],
    done: [
      'Oh … Lina. Das ist ja wunderschön.',
      'Rosen und Vergissmeinnicht. Ludwig hätte gesagt: „Gisela, das hast du schön gemacht.“ Und ich hätte gesagt: „Das war die Kleine.“',
      'Danke, mein Schatz. Jetzt hab ich auf meiner Bank die beste Aussicht im ganzen Dorf. Keine Widerrede!',
    ],
    place: 'beet-gisela',
  },
  {
    id: 'olaf-steg',
    npc: 'olaf',
    order: 1,
    title: 'Ein Angelsteg am Fluss',
    intro: [
      'Lina, ich hab ein Projekt durchgerechnet. Ein Angelsteg am Fluss! Christin und ich könnten von da aus angeln – und du natürlich auch.',
      'Material: 20 Äste, 10 Kieselsteine für das Fundament. Und 3.000 Sternchen für Nägel, Bretter und Lack.',
      'Den Rest – Holz, Pfähle, Arbeitszeit – übernimmt die Dorfkasse. Steuerlich ist das quasi eine Investition in die Infrastruktur!',
    ],
    reminder: ['Der Steg läuft nicht weg, mein Schatz. Der Fluss auch nicht. Ich hab nachgeschaut.'],
    needs: [
      { item: 'ast', count: 20, label: 'Äste' },
      { item: 'stein', count: 10, label: 'Kieselsteine' },
    ],
    stars: 3000,
    done: [
      'Fertig! Ein echter Angelsteg. Ich hab ihn persönlich abgenommen. Mit Wasserwaage.',
      'Von der Spitze aus kannst du jetzt mitten im Fluss angeln. Christin sagt, ich soll nicht reinfallen. Ich sage: Das ist eingeplant.',
      'Danke, Lina. Du bist die beste Investition, die ich je gemacht hab. Und ich hab viele gemacht. Bausparvertrag, zum Beispiel.',
    ],
    place: 'angelsteg',
  },
  {
    id: 'christin-kraeuter',
    npc: 'christin',
    order: 1,
    title: 'Eine Kräuterspirale vor Olafs Haus',
    intro: [
      'Lina, ich hab eine Idee. Eine Kräuterspirale vor unserem Haus! Aus Steinen gelegt, und jede Kräutersorte bekommt ihren eigenen Platz.',
      'Ordentlich, schön anzusehen – und man hat immer frische Kräuter beim Kochen.',
      'Ich bräuchte je drei Basilikum, Thymian, Schnittlauch und Petersilie aus deinem Beet. Und zehn Kieselsteine. Die Samen gibt es an meinem Stand.',
    ],
    reminder: ['Die Kräuterspirale? Kein Stress, Lina. Hauptsache, nachher steht alles schön in Reih und Glied.'],
    needs: [
      { item: 'basilikum', count: 3, label: 'Basilikum' },
      { item: 'thymian', count: 3, label: 'Thymian' },
      { item: 'schnittlauch', count: 3, label: 'Schnittlauch' },
      { item: 'petersilie', count: 3, label: 'Petersilie' },
      { item: 'stein', count: 10, label: 'Kieselsteine' },
    ],
    done: [
      'Da ist sie. Jede Sorte an ihrem Platz. Basilikum unten, Thymian oben, wo’s trocken ist.',
      'Ich weiß, ich weiß – ich hab sie dreimal nachgemessen. Aber schau doch, wie schön gleichmäßig!',
      'Danke, Lina. Und du darfst dir jederzeit etwas pflücken. Nur bitte ordentlich.',
    ],
    place: 'kraeuterspirale',
  },
  {
    id: 'oli-bank',
    npc: 'oli',
    order: 1,
    title: 'Eine Bank am Strand – nur für uns',
    intro: [
      'Lini … ich hab mir was überlegt. Eine Bank am Strand. Nur für uns zwei. Mit einem Herz in der Lehne.',
      'Da könnten wir sitzen und aufs Meer gucken. Oder Sonnenuntergang. Oder einfach gar nichts machen, zusammen.',
      'Ich bräuchte zehn Äste, drei Herzmuscheln für die Lehne – und eine Rose. Die ist nicht für die Bank. Die ist für dich. Also, eigentlich von dir. Ach, du weißt schon.',
    ],
    reminder: ['Unsere Bank? Ich hab schon den perfekten Platz ausgesucht. Wir haben alle Zeit der Welt, Lini.'],
    needs: [
      { item: 'ast', count: 10, label: 'Äste' },
      { item: 'herzmuschel', count: 3, label: 'Herzmuscheln' },
      { species: 'rose', count: 1, label: 'Rose (jede Farbe)' },
    ],
    done: [
      'Fertig! Unsere Bank. Schau, das Herz aus Muscheln in der Lehne.',
      'Ich hab unten was eingeritzt. „L + O“. Ganz klein. Damit es nur wir wissen.',
      'Komm, wir setzen uns gleich mal drauf. Ich liebe dich, Lini. 💕',
    ],
    place: 'herzbank',
  },
  {
    id: 'jens-aquarium',
    npc: 'jens',
    order: 1,
    title: 'Ein Aquarium vor dem Bistro',
    intro: [
      'Ma chérie, ich hab in Lissabon ein Café gesehen – mit einem Aquarium vor der Tür! Die Gäste schauen den Fischen zu und vergessen die Zeit.',
      'So was will ich auch! Mit Fischen aus unserem Dorf. Du bist doch die beste Anglerin weit und breit.',
      'Drei Fische, egal welche – und ein Seestern als Deko. Nu, das wird schick! Gell?',
    ],
    reminder: ['Mein Aquarium! Ich hab schon den Platz freigeräumt. Kein Stress – die Fische schwimmen ja noch.'],
    needs: [
      { category: 'fisch', count: 3, label: 'Fische (jede Art)' },
      { item: 'seestern', count: 1, label: 'Seestern' },
    ],
    done: [
      'Magnifique! Schau sie dir an, wie sie schwimmen!',
      'Ich hab ihnen schon Namen gegeben. Der große heißt Gérard. Die anderen auch. Ich konnte mich nicht entscheiden.',
      'Merci, ma chérie. Jetzt ist das Bistro komplett. Na ja – fast. Kunst geht ja immer noch.',
    ],
    place: 'aquarium-jens',
  },
  {
    id: 'lars-insekten',
    npc: 'lars',
    order: 1,
    title: 'Ein Insektenhotel an der Praxis',
    intro: [
      'Schwesterherz, ich hab einen neuen Patientenkreis entdeckt: Wildbienen. Die brauchen dringend eine Unterkunft.',
      'Ein Insektenhotel neben der Praxis! Aus Ästen, Steinen und ein paar Blumen davor.',
      'Zehn Äste, fünf Kieselsteine, drei Wildblumensträuße – und zwei Krabbeltiere als Erstbewohner. Damit die anderen sehen: Hier ist was los.',
    ],
    reminder: ['Das Insektenhotel? Die Bienen haben schon angefragt. Aber Bienen sind geduldig. Na ja, meistens.'],
    needs: [
      { item: 'ast', count: 10, label: 'Äste' },
      { item: 'stein', count: 5, label: 'Kieselsteine' },
      { item: 'wildblumen', count: 3, label: 'Wildblumensträuße' },
      { category: 'insekt', count: 2, label: 'Krabbeltiere (jede Art)' },
    ],
    done: [
      'Perfekt! Ein Fünf-Sterne-Hotel für Insekten. Mit Blumen-Frühstück.',
      'Die Erstbewohner haben sofort eingecheckt. Keine Beschwerden bisher.',
      'Danke, Lina. Ab sofort bin ich nicht nur Hausarzt, sondern auch Hotelier. Für Bienen. Zimmerservice inklusive.',
    ],
    place: 'insektenhotel',
  },
  {
    id: 'thalia-aussicht',
    npc: 'thalia',
    order: 1,
    title: 'Ein Aussichtspunkt mit Fernrohr',
    intro: [
      'Lina! Von der Wiese hinter meinem Haus sieht man fast bis zum Meer. Da gehört ein Aussichtspunkt hin! Mit Fernrohr!',
      'Nachts kann man damit Sterne gucken, tagsüber Schiffe. Und eine kleine Tafel mit Fundstücken aus der Gegend.',
      'Ich bräuchte 15 Kieselsteine, 10 Äste, einen Glitzerstein für die Spitze, zwei Funde für die Tafel – und 2.000 Sternchen fürs Fernrohr. Gute Optik ist teuer!',
    ],
    reminder: ['Der Aussichtspunkt! Ich hab den Platz schon kartiert. Er wartet auf uns. Plätze sind sehr geduldig.'],
    needs: [
      { item: 'stein', count: 15, label: 'Kieselsteine' },
      { item: 'ast', count: 10, label: 'Äste' },
      { item: 'glitzerstein', count: 1, label: 'Glitzerstein' },
      { category: 'fossil', count: 2, label: 'Funde (Fossilien oder Kristalle)' },
    ],
    stars: 2000,
    done: [
      'Er steht! Unser Aussichtspunkt!',
      'Schau mal durchs Fernrohr. Tagsüber siehst du die Wellen, nachts die Sterne. Und ganz links, wenn du dich anstrengst: Omas Bank.',
      'Danke, Lina. Das ist jetzt offiziell der schönste Ort auf meiner Karte. Gleich nach deinem Haus.',
    ],
    place: 'aussichtspunkt',
  },
];

/**
 * Zweite Runde (Phase 2): persönlichere Wünsche, die mehr als „sammeln“ verlangen – selbst Gemachtes, Gekochtes,
 * Gebasteltes, Gefundenes und Gefeiertes. Kommen nach dem ersten Wunsch des Bewohners (`order: 2`).
 * Belohnung: eine Szene und ein Geschenk (Möbel/Tasse/Buch) statt eines Ortes auf der Karte.
 */
export const WISHES_2: readonly WishDef[] = [
  {
    id: 'oma-likoer',
    npc: 'gisela',
    order: 2,
    title: 'Omas Premium-Eierlikör',
    recipe: 'eierlikoer-premium',
    intro: [
      'Kind, ich hab eine Bitte. Eine kleine. Für den Kaffeeklatsch hätte ich gern ein Likörchen – aber diesmal keinen gekauften.',
      'Ein richtiger Eierlikör, selbst gemacht, mit den Eiern deiner Hühner. Premium, sag ich dir! Ich hab dir das Rezept aufgeschrieben.',
      '(Es ist nur fürs Gespräch. Ich trinke höchstens ein winziges Gläschen. Eins. Vielleicht zwei.)',
    ],
    reminder: ['Mein Likörchen? Lass dir Zeit, Kind. Der Kaffeeklatsch läuft nicht weg. Er ist nur etwas durstig.'],
    needs: [{ item: 'eierlikoer-premium', count: 1, label: 'Premium-Eierlikör (Rezept im Kochstudio / am Herd)' }],
    done: [
      'Na, dann wollen wir mal probieren … Mmh. Hmm. MMH!',
      'Köstlich! Das ist Likör mit Charakter. Dezent – aber mit Haltung. So wie ich.',
      'Ein Gläschen für mich, eins für dich. … Na gut, für dich nur ein Schlückchen. Du bist ja noch ein Kind. Mit zig Jahren.',
      'Das hast du fein gemacht, Kindchen. Und sag keinem, dass ich nachgeschenkt hab.',
    ],
    rewardItems: [{ itemId: 'likoer-set', count: 1 }],
  },
  {
    id: 'olaf-flugzeug',
    npc: 'olaf',
    order: 2,
    title: 'Ein Flugzeugmodell zum Nachbauen',
    intro: [
      'Lina, ich muss dir was gestehen: Ich baue seit Jahren Flugzeugmodelle. Maßstab eins zu zweiundsiebzig. Mit Pinzette. Und viel Geduld.',
      'Ich hab eins im Auge: eine zweimotorige Propellermaschine mit Doppeldecker-Flügeln und Rundmotoren. Ein Prachtstück! Das möchte ich mit dir zusammen bauen.',
      'Wir brauchen zwölf Äste für die Tragflächen, sechs Kiesel als Ballast, zwei Jakobsmuscheln für die Propeller und 600 Sternchen für den Premium-Bausatz. Das ist eine Investition, mein Schatz.',
    ],
    reminder: ['Das Flugzeug? Es steht im Hangar, bildlich gesprochen. Es hat keine Eile. Ich habe die Anleitung schon dreimal gelesen.'],
    needs: [
      { item: 'ast', count: 12, label: 'Äste' },
      { item: 'stein', count: 6, label: 'Kieselsteine' },
      { item: 'jakobsmuschel', count: 2, label: 'Jakobsmuscheln' },
    ],
    stars: 600,
    done: [
      'Und – Fahrwerk eingerastet! Siehst du das? Die Spannweite, die Verstrebungen, die Seilzüge!',
      'Ich habe die Nieten einzeln gesetzt. Okay, aufgemalt. Aber einzeln!',
      'Das Schönste an Flugzeugen: Man muss sie nicht fliegen, um sie zu lieben.',
      'Das hier gehört dir, mein Schatz. Stell es irgendwohin, wo es Aufwind hat. Zum Beispiel auf die Kommode.',
    ],
    rewardItems: [{ itemId: 'modellflugzeug', count: 1 }],
  },
  {
    id: 'christin-volkstanz',
    npc: 'christin',
    order: 2,
    title: 'Ein Volkstanz auf dem Dorfplatz',
    intro: [
      'Lina, Olaf und ich tanzen ja regelmäßig im Tanzverein. Volkstänze. Mit Figuren, Kreuzungen und Takt. Alles hat seine Ordnung.',
      'Ich möchte einmal bei uns im Dorf einen aufführen – auf dem Dorfplatz, mit Blumen und Kuchen. Du darfst mittanzen. Du musst nur den Takt halten.',
      'Dafür bräuchte ich einen bunten Strauß für die Tanzfläche und einen Apfelkuchen für hinterher. Ein Tanz ohne Kuchen ist nur Gymnastik.',
    ],
    reminder: ['Der Volkstanz hat keine Eile, Lina. Wir üben ohnehin noch die Aufstellung. Olaf kennt links und rechts nicht immer genau.'],
    needs: [
      { item: 'strauss-bunt', count: 1, label: 'Bunter Strauß' },
      { item: 'apfelkuchen', count: 1, label: 'Apfelkuchen' },
    ],
    done: [
      'Und – Schritt, Schritt, Drehung, Klatschen! Olaf, du bist links! Links!',
      'Es war nicht perfekt. Olaf hat einmal die Seite gewechselt. Aber es war ordentlich genug.',
      'Der Dorfplatz sieht schön aus, wenn getanzt wird. Danke, Lina. Du darfst ab jetzt immer bei uns mittanzen.',
    ],
  },
  {
    id: 'jens-urlaub',
    npc: 'jens',
    order: 2,
    title: 'Urlaub mit Onkel Jens',
    intro: [
      'Ma chérie, ich hab Fernweh. Und weil Fernweh ansteckend ist, hab ich beschlossen: Du kommst mit!',
      'Zwei Wochen Urlaub. Ich übernehme den Charme, du Flug und Hotel: 1.500 Sternchen. Dazu etwas Reiseproviant, zwei Gerichte, damit wir nicht verhungern.',
      'Und jetzt die große Frage, die ich seit Tagen nicht beantworten kann: Hawaii oder Japan? Du darfst wählen!',
    ],
    reminder: ['Unser Urlaub! Der Koffer steht schon bereit – der Koffer steht immer bereit. Wähl in Ruhe.'],
    needs: [{ category: 'essen', count: 2, label: 'Reiseproviant (zwei Gerichte)' }],
    stars: 1500,
    done: [],
    trip: true,
    options: [
      {
        id: 'hawaii',
        label: '🌺 Hawaii',
        tripText: '✈️ Zwei Wochen Hawaii … Sonne, Brandung und Jens im Blumenhemd. 🌺',
        lei: true,
        done: [
          'Aloha! Blumenketten, Brandung, ein Sonnenuntergang wie von mir gemalt – und ich hab mich sofort verbrannt. Stilvoll natürlich! Deine Blumenkette steht dir übrigens fabelhaft.',
          'Du hast im Meer geplanscht, ich hab Skizzen gemacht. Und ein Kellner hat „Lina“ auf deinen Becher geschrieben. Mit Herz.',
          'Ich hab dir eine Tasse mitgebracht. Und mir ein Hemd gekauft, das nie wieder jemand sehen darf. Merci!',
        ],
        rewardItems: [{ itemId: 'tasse-stadt-honolulu', count: 1 }],
      },
      {
        id: 'japan',
        label: '🗾 Japan',
        tripText: '✈️ Zwei Wochen Japan … Tempel, Matcha und Rehe, die sich verbeugen. 🗾',
        done: [
          'Konnichiwa! Du hast tatsächlich ein bisschen Japanisch gesprochen. Ich hab nur genickt und gelächelt. Das reicht meistens.',
          'Tempel, Tee und Rehe, die sich verbeugen. Wir haben stundenlang Matcha getrunken und kein Wort gesagt. Ein Wunder!',
          'Ich hab dir eine Tasse mitgebracht. Arigatō – das war der schönste Urlaub seit Langem.',
        ],
        rewardItems: [{ itemId: 'tasse-stadt-nara', count: 1 }],
      },
    ],
  },
  {
    id: 'lars-wolfram',
    npc: 'lars',
    order: 2,
    title: 'Ein Wolfram-Stein',
    intro: [
      'Schwesterherz, ich hab einen Plan für mein Erspartes: Wolfram. Dunkel, schwer, fast schwarz – und er behält seinen Wert. Papa nennt das eine solide Anlage. Das hat er über meine Ideen noch nie gesagt.',
      'Thalia sagt, so einen findet man mit der Schaufel – aber sehr, sehr selten. Wenn du einen ausgräbst, bring ihn mir. Ich revanchiere mich, versprochen.',
    ],
    reminder: ['Der Wolframit? Geduld. Eine gute Anlage sitzt man aus. Er liegt seit Millionen Jahren dort, auf ein paar Tage mehr kommt’s ihm nicht an.'],
    needs: [{ item: 'wolframit', count: 1, label: 'Wolframit (mit der Schaufel ausgraben, selten)' }],
    done: [
      'Wolframit! Wirklich! Schwer wie ein Ziegelstein und wertbeständig wie Papas Sparbuch.',
      'Weißt du, wofür man Wolfram nimmt? Für Glühfäden, Bohrer, Dartpfeile. Ich nehme ihn als Wertanlage. Und als Briefbeschwerer, solange er im Tresor nichts zu tun hat.',
      'Als Dank bekommst du mein Lieblingsbuch. Oli hat es mir aufgeschwatzt, jetzt geb ich es nur noch an dich weiter: ein sehr dicker Science-Fiction-Roman über einen Planeten aus Sand und Politik. Lies es im Sessel mit Tee. Und nicht auf den Fuß fallen lassen – ärztlich nicht empfohlen.',
    ],
    rewardItems: [{ itemId: 'buch-sandsterne', count: 1 }],
  },
  {
    id: 'thalia-party',
    npc: 'thalia',
    order: 2,
    title: 'Eine richtig große Party',
    intro: [
      'Lina! Unsere Samstagspartys sind schön, aber ich will eine, über die das Dorf noch in einem Jahr redet. Mit allem: Essen, Blumen, Musik, Lichterketten und einer Discokugel!',
      'Du bringst vier Leckereien mit, einen bunten Strauß für die Tanzfläche und 400 Sternchen für Getränke und Musik. Die Discokugel besorge ich. Ich weiß schon, wo. Frag nicht.',
    ],
    reminder: ['Die Party! Ich hab schon eine Playlist. Und einen Plan B für die Playlist. Und einen Plan C: Oma singt.'],
    needs: [
      { category: 'essen', count: 4, label: 'Leckereien (vier Gerichte)' },
      { item: 'strauss-bunt', count: 1, label: 'Bunter Strauß' },
    ],
    stars: 400,
    done: [
      'Die Lichterketten leuchten! Die Musik läuft! Und da – schau, die Discokugel!',
      'Alle sind gekommen. Sogar Oma. Sogar Olaf. Er hat getanzt. Ich hab es für die Nachwelt festgehalten.',
      'Das war die beste Party aller Zeiten. Und ich hab Erfahrung. Danke, Lina! Die Discokugel gehört dir.',
    ],
    rewardItems: [{ itemId: 'discokugel', count: 1 }],
  },
];

export const WISHES_3: readonly WishDef[] = [
  {
    id: 'thalia-matteo',
    npc: 'thalia',
    order: 3,
    title: 'Ein Brieffreund aus Italien',
    intro: [
      'Lina, ich muss dir was gestehen. Ich hätte gern einen Brieffreund. Genauer: Pater Matteo, Pfarrer in einem Bergdorf in Italien. Er hat in einem Magazin einen Artikel über sein Bergdorf und die Wanderwege dort geschrieben – und ich bewundere seine Ausdrucksweise.',
      'Und auf dem Foto zum Artikel sieht er außerdem sehr nett aus. Wissenschaftlich gesehen irrelevant. Aber nicht uninteressant.',
      'Ich möchte ihm ein Päckchen schicken: einen Bergkristall aus unseren Funden, Lavendelkekse und 100 Sternchen für Porto. Aber allein trau ich mich nicht. Hilfst du mir? Du hast die schönere Handschrift.',
    ],
    reminder: ['Der Brief an Pater Matteo? Ich hab schon dreimal angefangen. Und dreimal „Sehr geehrter“ durchgestrichen.'],
    needs: [
      { item: 'bergkristall', count: 1, label: 'Bergkristall' },
      { item: 'lavendelkekse', count: 1, label: 'Lavendelkekse' },
    ],
    stars: 100,
    done: [
      'Wir schreiben gemeinsam. „Sehr geehrter Pater Matteo“ – zu steif. „Lieber Pater Matteo“ – zu vertraut. Wir nehmen „Buongiorno“.',
      'Das Päckchen ist unterwegs! Ich war so nervös, dass ich die Adresse zweimal geschrieben habe. Aber einmal richtig.',
      'Wenn er antwortet, lese ich dir den Brief vor. Mit Betonung. Und mit Wörterbuch.',
    ],
  },
  {
    id: 'oli-kino',
    npc: 'oli',
    order: 2,
    title: 'Mitternachtskino mit Lini',
    intro: [
      'Lini, in der Stadt läuft eine Mitternachtsvorstellung. Ein alter Kultfilm, „Verlorene Autobahn“. Von deinem Lieblingsregisseur – du weißt schon, der mit dem Radierkopf auf deinem Pulli.',
      'Ich hab ehrlich gesagt keine Ahnung, worum es geht. Soll ja keiner verstehen. Aber ich würde es so gern mit dir sehen. Du erklärst mir hinterher alles. Oder auch nichts. Das ist ja der Witz.',
      'Zwei Karten und ein bisschen Kinogeld: 120 Sternchen. Und zwei Snacks, die man im Dunkeln leise essen kann. Nicht zu knusprig, bitte. Die Leute zischen sonst.',
    ],
    reminder: ['Das Mitternachtskino? Ich hab schon geguckt – wir kriegen Plätze ganz hinten. Zum Kuscheln. Und zum Nicht-Verstehen.'],
    needs: [{ category: 'essen', count: 2, label: 'Snacks (zwei Gerichte)' }],
    stars: 120,
    done: [
      'Das war … ich habe wirklich kein Wort verstanden. Es gab eine Autobahn bei Nacht, einen Mann mit sehr langsamer Stimme und ungefähr elf Mal dieselbe Tür. Ich glaube, es war wichtig.',
      'Aber du hast die ganze Zeit gestrahlt. Und ich hab die ganze Zeit dich angeguckt. Das war der beste Film meines Lebens, Lini. 💕',
      'Ich hab uns zur Erinnerung das Plakat mitgenommen. Häng es irgendwo auf, wo ich es nachts im Vorbeigehen sehe. Dann rätsle ich weiter.',
    ],
    rewardItems: [{ itemId: 'poster-verlorene-autobahn', count: 1 }],
  },
  {
    id: 'oli-bandshirt',
    npc: 'oli',
    order: 3,
    title: 'Das seltene Tourshirt',
    intro: [
      'Lini, darf ich dir was Nerdiges beichten? Es gibt ein Shirt von „Letzte Ruhestätte“, von der allerletzten Tour. Nur hundert Stück gedruckt. Die Band gibt es nicht mehr. Ich hab es mal in einer Sammlerkiste gesehen und es nicht gekauft. Ich ärgere mich bis heute.',
      'Thalia kennt einen Sammler, der tauscht. Er will einen Bernstein und, na ja, Sammlerpreis: 300 Sternchen. Ich weiß, ich weiß. Ein Shirt. Aber es ist EIN Shirt.',
      'Ich würde es nur zu besonderen Anlässen tragen. Also ungefähr alle paar Tage. Besondere Anlässe gibt es ja ständig.',
    ],
    reminder: ['Das „Letzte Ruhestätte“-Shirt? Ich hab die Größe schon dreimal nachgeprüft. Es ist M. Es war immer M.'],
    needs: [{ item: 'bernstein', count: 1, label: 'Bernstein (zum Tauschen)' }],
    stars: 300,
    done: [
      'Es ist da. Das Shirt. Das echte, von der letzten Tour, mit dem verblichenen Blitz. Es riecht nach Keller und Konzert.',
      'Lini … ich hab ein bisschen geweint. Wegen eines Shirts. Sag es keinem. Und danke. Wirklich. Ich trag es mit Stolz. Und ich wasche es nie wieder heiß.',
    ],
  },
];

/**
 * Dritte Herzenswünsche (Dez. 2026): gemeinsame Ausflüge und Abende – jeweils als kleine Szene mit Abblende (`trip`).
 * Oma: Grünkohl-Einkauf in Dessau · Olaf: Ostsee · Christin: Schwarzwald · Lars: Sumo-Abend mit Ronny · Jens: Steffen zu Besuch.
 */
export const WISHES_4: readonly WishDef[] = [
  {
    id: 'oma-dessau',
    npc: 'gisela',
    order: 3,
    title: 'Grünkohl aus Dessau',
    intro: [
      'Kindchen, hör mal. Jetzt im Winter gibt es in Dessau auf dem Markt den besten Grünkohl der Welt. Nicht den aus der Dose. Pfui!',
      'Ich komm ja eigentlich von da. Ich möchte mit dir hinfahren, einkaufen, über den Markt schlendern – und dann zeig ich dir, wie man ihn richtig kocht. Mit Kartoffeln und Rippchen. Du magst doch Rippchen.',
      'Für die Fahrkarten brauchen wir 250 Sternchen. Und Proviant für unterwegs, ein Gericht. Ich hab natürlich Kekse dabei, aber Kekse sind kein Mittagessen. Hat Ludwig immer gesagt. Ich hab nie zugehört.',
    ],
    reminder: ['Dessau läuft nicht weg, Kindchen. Aber der Grünkohl schon, wenn wir zu lange warten. Ich hab das letzte Wort.'],
    recipe: 'omas-gruenkohl',
    needs: [{ category: 'essen', count: 1, label: 'Reiseproviant (ein Gericht)' }],
    stars: 250,
    trip: true,
    tripText: '🚆 Ein Tag in Dessau … der Wochenmarkt, Omas alte Straße, und jeder Händler kennt sie beim Vornamen. 🥬',
    done: [
      'Na, war das schön! Hast du gesehen, wie der Gemüsemann geguckt hat? „Gisela, du lebst ja noch!“ Frechheit. Aber er hat uns den besten Kohl gegeben.',
      'Und jetzt kochst du ihn selbst: Kohl, zwei Kartoffeln und ein Rippchen, ab in die Küche. Und nicht sparen! Das Rezept gehört jetzt dir.',
      'Ich hab dir noch eine Tasse vom Markt mitgebracht. Damit du Dessau nicht vergisst. Wie könntest du auch.',
    ],
    rewardItems: [
      { itemId: 'omas-gruenkohl', count: 2 },
      { itemId: 'tasse-stadt-dessau', count: 1 },
    ],
  },
  {
    id: 'olaf-ostsee',
    npc: 'olaf',
    order: 3,
    title: 'Ein Tag an der Ostsee',
    intro: [
      'Lina, Christin und ich haben früher an der Ostsee gewohnt. Manchmal fehlt mir das Meer da oben. Der Wind, die Möwen, die Fischbrötchen.',
      'Ich würde so gern mal wieder hinfahren. Zu dritt. Ich hab sogar schon gerechnet: Benzin, Parken, Fischbrötchen – 600 Sternchen. Mit Puffer. Ich bin ja nicht leichtsinnig.',
      'Und zwei Gerichte als Proviant. Christin besteht darauf. Sie sagt, auf der Autobahn gibt es nur „Unfug zum Essen“.',
    ],
    reminder: ['Die Ostsee? Ich hab die Route schon dreimal geplant. Einmal mit Stau, einmal ohne, einmal mit Pause für Christin.'],
    needs: [{ category: 'essen', count: 2, label: 'Proviant (zwei Gerichte)' }],
    stars: 600,
    trip: true,
    tripText: '🚗 Ein Tag an der Ostsee … Wind, Möwen, Fischbrötchen, und Papa im Strandkorb, die Zeitung verkehrt herum. 🌊',
    done: [
      'Das war ein Tag! Ich hab drei Fischbrötchen gegessen. Christin sagt, es waren vier. Ich zähle das letzte als halbes, es hat eine Möwe mitgegessen.',
      'Und unser alter Strandkorb steht noch. Nummer 112. Christin hat geweint, ich hab nur Sand im Auge gehabt. Viel Sand.',
      'Hier, eine Tasse vom Leuchtturm. Damit du immer weißt, wo wir hingehören, wenn wir mal Heimweh haben: hierher. Zu dir.',
    ],
    rewardItems: [{ itemId: 'tasse-stadt-warnemuende', count: 1 }],
  },
  {
    id: 'christin-schwarzwald',
    npc: 'christin',
    order: 3,
    title: 'Ein Wochenende im Schwarzwald',
    intro: [
      'Lina, Olaf und ich waren schon ein paarmal im Schwarzwald. Diese Ruhe. Diese ordentlich gestapelten Holzscheite überall. Herrlich.',
      'Ich möchte gern mit dir hin. Ein Wochenende: wandern, Kuckucksuhren angucken, Kirschtorte essen. Die Zugfahrt und die Pension kosten 600 Sternchen.',
      'Und wenn du magst, backst du uns einen Apfelkuchen für die Fahrt. Und einen bunten Strauß für die Pensionswirtin – sie hat uns letztes Mal das Zimmer mit Blick geschenkt.',
    ],
    reminder: ['Der Schwarzwald? Ich hab die Wanderwege schon nach Länge sortiert. Und nach Steigung. Und nach Aussicht.'],
    needs: [
      { item: 'apfelkuchen', count: 1, label: 'Apfelkuchen' },
      { item: 'strauss-bunt', count: 1, label: 'Bunter Strauß' },
    ],
    stars: 600,
    trip: true,
    tripText: '🚂 Ein Wochenende im Schwarzwald … Tannen, Nebel, eine Kuckucksuhr, die pünktlich ruft, und eine Kirschtorte, so hoch wie Papa. 🌲',
    done: [
      'Was für ein Wochenende. Die Wirtin hat sich so über den Strauß gefreut. Und Olaf hat versucht, eine Kuckucksuhr zu verstehen. Er hat verloren.',
      'Weißt du, was ich am schönsten fand? Dass du da warst. Und dass du dein Bett gemacht hast. Ohne Erinnerung!',
      'Ich hab dir eine Tasse mitgebracht. Mit Bollenhut. Bitte ganz gerade ins Regal stellen.',
    ],
    rewardItems: [{ itemId: 'tasse-stadt-schwarzwald', count: 1 }],
  },
  {
    id: 'lars-sumo',
    npc: 'lars',
    order: 3,
    title: 'Sumo-Abend mit Ronny',
    intro: [
      'Schwesterherz, am Wochenende läuft das große Sumo-Turnier. Live. Mitten in der Nacht, aber das ist mir egal.',
      'Ronny kommt rüber. Ronny ist Polizist, der sorgt für Ordnung im Wohnzimmer. Und ich hätte gern, dass du dabei bist. Dann erkläre ich dir jede Regel. Zweimal.',
      'Wir brauchen nur Snacks, zwei Gerichte. Ärztlich verordnet. Getränke bringt Ronny. Ich sag nichts dazu.',
    ],
    reminder: ['Das Sumo-Turnier! Ronny hat schon geübt, „Yokozuna“ richtig auszusprechen. Er schafft es nicht. Es ist herrlich.'],
    needs: [{ category: 'essen', count: 2, label: 'Snacks (zwei Gerichte)' }],
    trip: true,
    tripText: '📺 Sumo-Abend bei Lars … Ronny brüllt „Yokozuna!“, Lars erklärt jede Regel zweimal, und alle stehen auf, wenn einer aus dem Ring fliegt. 🥢',
    done: [
      'Was für ein Abend! Ronny hat so laut gejubelt, dass sein eigener Funkwagen draußen gehupt hat. Glaub ich zumindest.',
      'Und du hast den Sieger vorhergesagt. Dreimal! Ich bin Arzt, ich weiß, wann jemand Talent hat. Diagnose: Sumo-Expertin.',
      'Hier, das Poster vom Turnier. Ronny hat was draufgeschrieben. Mit Kuli. Er hatte nichts anderes. Ärztlich unbedenklich.',
    ],
    rewardItems: [{ itemId: 'poster-sumo', count: 1 }],
  },
  {
    id: 'jens-steffen',
    npc: 'jens',
    order: 3,
    title: 'Steffen kommt zu Besuch',
    intro: [
      'Ma chérie, große Neuigkeiten! Steffen kommt aus San Francisco. Mein Steffen! Wir kennen uns seit Ewigkeiten, und er war noch nie hier im Dorf.',
      'Ich möchte ein Abendessen geben, wie es sich gehört: lange Tafel, Kerzen, Stefan und Brocki kommen auch. Und du, meine Kleene, sitzt neben mir.',
      'Ich koche, aber du hilfst: drei Gerichte für die Tafel und ein bunter Strauß für den Tisch. Nu glar, ohne Blumen ist es nur ein Abendessen. Mit Blumen ist es ein Fest.',
    ],
    reminder: ['Steffen landet bald! Ich hab die Tischordnung schon zwölfmal geändert. Du sitzt immer neben mir. Das ändert sich nicht.'],
    needs: [
      { category: 'essen', count: 3, label: 'Gerichte für die Tafel (drei)' },
      { item: 'strauss-bunt', count: 1, label: 'Bunter Strauß' },
    ],
    trip: true,
    tripText: '🍷 Ein langer Abend im Bistro … Steffen erzählt von San Francisco, Brocki von fernen Völkern, Stefan repariert nebenbei Jens’ Handy. 🕯️',
    done: [
      'Was für ein Abend, ma chérie. Steffen hat gesagt, er hat seit Jahren nicht so gelacht. Ich auch nicht. Brocki hat einen Vortrag über Tischsitten gehalten. Beim Dessert.',
      'Steffen mag dich sehr. Er sagt, du hast „the best vibes in town“. Ich hab gesagt: Nu freilich, sie ist ja auch meine Nichte.',
      'Er hat dir eine Tasse aus San Francisco dagelassen. Mit der roten Brücke. Fabelhaft, oder?',
    ],
    rewardItems: [{ itemId: 'tasse-stadt-san-francisco', count: 1 }],
  },
];

export const ALL_WISHES: readonly WishDef[] = [...WISHES, ...WISHES_2, ...WISHES_3, ...WISHES_4];
export const WISH_BY_ID: Readonly<Record<string, WishDef>> = Object.fromEntries(ALL_WISHES.map((w) => [w.id, w]));

/** Omas Brief, sobald alle eingezogen sind: Es gibt Herzenswünsche */
export const WISH_LETTER = {
  id: 'herzenswuensche',
  subject: 'Herzenswünsche',
  body:
    'Liebe Lina,\n\njetzt sind wir alle hier. Wer hätte das gedacht! Das Dorf ist voll – und mein Herz auch.\n\n' +
    'Ich hab mir sagen lassen, dass jeder hier noch so einen kleinen Herzenswunsch hat. Ich auch, ehrlich gesagt.\n\n' +
    'Frag doch mal nach, wenn du jemanden triffst. Ganz ohne Eile. Wünsche haben Zeit.\n\nDeine Oma',
} as const;

/** Volkstanz mit Christin & Olaf (nach Christins zweitem Wunsch): einmal am Tag */
export const FOLKDANCE_POINTS = 10;
export const FOLKDANCE_LINES: readonly (readonly string[])[] = [
  ['Christin zählt an: „Eins, zwei, drei – und Drehung!“ Olaf dreht sich in die richtige Richtung. Meistens.', 'Ihr tanzt im Kreis, klatscht in die Hände und tauscht die Plätze. Es ist erstaunlich ordentlich.'],
  ['„Und Seitenwechsel!“ ruft Christin. Olaf und Lina wechseln. Winston wechselt auch. Aus Prinzip.', 'Am Ende verbeugen sich alle voreinander. Christin nickt anerkennend. Das ist ihr höchstes Lob.'],
  ['Ein neuer Tanz! „Der Schrittwechsel ist leicht“, sagt Christin. Er ist nicht leicht. Aber er macht Spaß.', 'Olaf zählt laut mit. Christin zählt leise mit. Du zählst gar nicht, du tanzt einfach.'],
  ['Christin hakt sich bei dir unter: „Und eine Runde im Kreis!“ Alle drehen sich, die Röcke fliegen, Olaf verliert fast die Brille.', 'Danach gibt es für alle ein Stück Kuchen. Ein Tanz ohne Kuchen ist schließlich nur Gymnastik.'],
];

/**
 * Oliver („Oli“) – Linas Freund. Zieht direkt zu Lina ins Haus.
 * Strahlendes Lächeln, schwarzer Troyer; liebt Kraftsport im Gym,
 * Hardcore-Punk-Konzerte, Informatik, Kochen & guten Kaffee.
 * Nennt Lina „Lini“.
 */
import { LOOKS, OLI_WARDROBE } from './looks';
import { STYLE_ARRIVAL_LINES } from '../catalog';
import type { NpcDef } from './types';

const WIESE = { x: 4, y: 19, w: 12, h: 8 };
const PLATZ = { x: 23, y: 16, w: 9, h: 7 };
const STRAND = { x: 22, y: 30, w: 14, h: 3 };

export const OLI: NpcDef = {
  id: 'oli',
  name: 'Oli',
  personality: 'Linas Freund, strahlendes Lächeln, herzlich & verspielt; Kraftsport, Hardcore-Punk, Informatik, Kochen & Kaffee; nennt Lina „Lini“',
  appearance: LOOKS.oli,
  wardrobe: OLI_WARDROBE,
  home: 'haus-lina',
  movesIn: 'oliEingezogen',
  birthday: { day: 29, month: 7 },
  birthdayLines: {
    greeting: ['Lini! Heute ist mein Geburtstag! 🎂', 'Ich wollte eigentlich keine große Sache draus machen …', '… aber wenn du mir einen Kuss gibst, ist es der beste Geburtstag aller Zeiten. 💕'],
    thanks: ['Ein Geschenk für mich?! An meinem Geburtstag? 🥹', 'Lini, du bist das allerbeste Geschenk. Aber das hier nehm ich trotzdem. Danke!'],
  },
  schedule: [
    { from: '00:00', label: 'schläft', activity: { kind: 'zuhause', sleeping: true } },
    { from: '07:00', label: 'macht Kaffee', activity: { kind: 'zuhause' } },
    { from: '08:30', label: 'Training auf der Wiese', activity: { kind: 'spazieren', area: WIESE } },
    { from: '10:30', label: 'programmiert', activity: { kind: 'zuhause' } },
    { from: '12:30', label: 'kocht Mittagessen', activity: { kind: 'zuhause' } },
    { from: '14:00', label: 'Bummel über den Dorfplatz', activity: { kind: 'spazieren', area: PLATZ } },
    { from: '16:00', label: 'hört Punk am Strand', activity: { kind: 'spazieren', area: STRAND } },
    { from: '18:00', label: 'kocht Abendessen', activity: { kind: 'zuhause' } },
    { from: '20:00', label: 'trainiert', activity: { kind: 'zuhause' } },
    { from: '21:00', label: 'programmiert', activity: { kind: 'zuhause' } },
    { from: '23:30', label: 'schläft', activity: { kind: 'zuhause', sleeping: true } },
  ],
  preferences: {
    loves: ['barsch-karaage', 'airfryer-rippchen', 'ruehrei', 'fischbroetchen', 'ei', 'hering', 'dorsch', 'keks', 'glitzerstein', 'kuerbissuppe', 'strauss-rosen', 'strauss-schwarz'],
    likes: ['dango', 'wachtelei', 'apfel', 'birne', 'pfirsich', 'barsch', 'scholle', 'bachforelle', 'makrele', 'sonnenblume', 'rose', 'hirschkaefer', 'stein', 'tomate', 'tomatensalat', 'ratatouille', 'kartoffelsuppe', 'strauss-bunt', 'strauss-sonne', 'raeuchermakrele', 'dorsch-gemuese'],
    dislikes: ['weinbergschnecke', 'ohrenqualle'],
  },
  dialogue: {
    greetings: [
      { text: ['Lini! Tanzen wir? 💃', 'Ich hab Thalia gefragt, ob sie Hardcore spielt. Sie hat Nein gesagt. Dann eben Disco.'], when: { tags: ['party'] }, weight: 8 },
      { text: ['Guten Morgen, Lini! ☕', 'Kaffee ist schon fertig. Frisch gemahlen, natürlich. Alles andere wäre ein Verbrechen.'], when: { phases: ['morgendaemmerung', 'morgen'] } },
      { text: ['Hey Lini! 😊', 'Na, wie geht\'s meiner Lieblingsperson?'] },
      { text: ['Lini! Da bist du ja.', 'Ich hab dich vermisst. Ja, ich weiß, es waren nur zwei Stunden. Trotzdem.'] },
      { text: ['Hey du! Hast du schon was gegessen?', 'Ich hab heute was Leckeres vor. Lass dich überraschen.'], when: { phases: ['mittag'] } },
      { text: ['Na, Lini? Langer Tag?', 'Komm, setz dich. Ich mach uns was Warmes.'], when: { phases: ['abend', 'abenddaemmerung'] } },
      { text: ['Du bist ja noch wach, Lini.', 'Ich auch. Mein Code kompiliert gerade … also eigentlich warte ich nur.'], when: { phases: ['nacht'] } },
      { text: ['Alles, alles Liebe zum Geburtstag, Lini! 🎂💕', 'Ich hab dir einen Kuchen gebacken. Drei Stockwerke. Okay, zwei. Einer ist umgefallen.', 'Aber der Rest ist mit ganz viel Liebe gemacht!'], when: { tags: ['geburtstag-lina'] }, weight: 10 },
      { text: ['Regen? Perfekt!', 'Dann bleiben wir drin, ich koch was und wir machen es uns gemütlich.'], when: { tags: ['wetter-regen'] }, weight: 3 },
      { text: ['Schnee, Lini! ❄️', 'Wer zuerst einen Schneemann baut, kriegt einen Kakao. Ich verlier auch absichtlich.'], when: { tags: ['wetter-schnee'] }, weight: 3 },
    ],
    chat: [
      { text: ['Machst du heute wieder Rippchen im AirFryer, Lini?', 'Dann deck ich schon mal den Tisch. Und klau mir eins, bevor sie auf dem Teller liegen.'], weight: 2 },
      { text: ['Du hast schon wieder Kohl gekauft, oder? Drei Köpfe.', 'Ich weiß noch nicht, was du daraus machst. Aber ich weiß, dass ich zweimal nachnehme.'] },
      { text: ['Weißt du, was ich an deinem AirFryer mag?', 'Er piept, und dann strahlst du. Das ist mein Lieblingsgeräusch in der Küche.'], when: { minHearts: 2 } },
      { text: ['Lini, wie viele Pflanzen sind das jetzt eigentlich bei uns?', 'Ich hab aufgehört zu zählen. Ich gieß sie trotzdem alle. Sogar die, die gar keine Pflanzen sind.'] },
      { text: ['Du siehst so zufrieden aus, wenn du unter deiner schweren Decke liegst.', 'Ich guck dann manchmal einfach nur zu. Das ist mein ruhigster Moment am Tag.'], when: { minHearts: 2 } },
      { text: ['Heute Abend Sofa, schwere Decke, Wärmflasche und Käse?', 'Ich hol schon mal das Brett. Es ist ein sehr gutes Brett.'], when: { phases: ['abend', 'abenddaemmerung'] } },
      { text: ['Dein Käse hat schon wieder eine eigene Schublade im Kühlschrank.', 'Ich hab es nicht gebaut. Ich hab es nur akzeptiert.'] },
      { text: ['Weißt du, was ich an dir mag? Du kannst überall schlafen.', 'Sofa, Futon, Auto, Zug. Ich beneide dich ein bisschen. Und ich passe gern auf, dass du nicht rutschst.'] },
      { text: ['Ich hab mir heute die Bento-Box angeschaut, die du für mich gepackt hast.', 'Jedes Fach genau passend. Du hast sogar einen Apfel zum Häschen geschnitzt. Wie kann man so lieb sein?'] },
      { text: ['Fünf Minuten länger liegen bleiben?', '… Okay, zehn. Mit dir und der schweren Decke ist das keine Verschwendung, das ist Pflege.'], when: { phases: ['morgendaemmerung', 'morgen'] } },
      { text: ['Kürbiszeit! Ich mach die Suppe, du schnitzt das Gesicht?', 'Oder andersrum. Hauptsache, am Ende gibt’s beides. Lini, wollen wir?'], when: { seasons: ['herbst'] }, weight: 3 },
      { text: ['Lini, dein Doktor No läuft heute wieder.', 'Ich hab schon die Taschentücher hingelegt. Und deinen Platz auf dem Sofa freigehalten. Ich bin ein guter Freund.'] },
      { text: ['Wenn Dr. No „Ein Schritt. Dann noch einer.“ sagt, dann krieg ich auch Lust, was zu machen.', 'Aufräumen zum Beispiel. Oder Hanteln. Oder … nee, ich glaub, Hanteln.'] },
      { text: ['Lini, heute Abend Horrorfilm?', 'Ich such einen aus. Einen nicht ganz so gruseligen. … Okay, du suchst aus. Aber ich halte das Kissen.'], weight: 2 },
      { text: ['Ich hab die ganze Nacht an die Puppe aus der Serie gedacht.', 'Wie kannst du sowas gucken und danach seelenruhig einschlafen? Du bist unglaublich.'], when: { phases: ['morgen', 'morgendaemmerung'] } },
      { text: ['Lini, heute Abend True Crime?', 'Aber diesmal nicht wieder bis drei Uhr nachts. … Okay, bis zwei.'] },
      { text: ['Du kochst einfach am besten, Lini.', 'Ich koch ja auch gern – aber bei dir schmeckt’s irgendwie nach Zuhause.'] },
      { text: ['Ich hab gestern heimlich die Datingshow weitergeschaut.', 'Ohne dich! Ich weiß, das war Verrat. Bernd und Bärbel sind übrigens zusammen. Sorry.'] },
      { text: ['Ich hab Mo gefragt, ob er zur Party kommt.', 'Er hat „vielleicht“ gesagt. Thalia hat sich seitdem zweimal umgezogen. Nur so als Info, Lini.'], when: { tags: ['party'] }, weight: 8 },
      { text: ['Heute war Beintag im Training.', 'Morgen komm ich die Treppe nicht mehr hoch. Hat sich aber gelohnt! 💪'] },
      { text: ['Weißt du, was das Beste nach dem Training ist?', 'Eier. Ganz viele Eier. Und danach: du.'] },
      { text: ['Gestern hab ich auf einem Hardcore-Konzert einen Song gehört, der 47 Sekunden lang war.', 'Das war der längste des Abends. 🤘'] },
      { text: ['Im Moshpit sind alle total nett, weißt du?', 'Wenn jemand hinfällt, helfen ihm sofort fünf Leute hoch. Wie hier im Dorf. Nur lauter.'] },
      { text: ['Ich hab das Dorf als Graph modelliert.', 'Kürzester Weg von überall: zu dir. Immer. Mathematisch bewiesen.'] },
      { text: ['Mein Programm hat einen Bug.', 'Ich such ihn jetzt seit drei Stunden. … Ah. Ich hab „Lini“ statt „Line“ getippt. Passiert mir ständig.'] },
      { text: ['Kaffee-Tipp vom Profi:', 'Nie kochendes Wasser! Kurz warten, dann aufgießen. Der Kaffee wird es dir danken.'] },
      { text: ['Heute Abend koch ich uns was.', 'Pasta? Curry? Oder mein berühmtes Rührei? … Okay, das ist nur in diesem Haus berühmt.'] },
      { text: ['Winston hat mir heute beim Training zugeschaut.', 'Er war nicht beeindruckt. Er hat sich hingelegt und geschnarcht.'] },
      { text: ['Deine Oma hat mich heute gemustert.', 'Von oben bis unten. Dann hat sie gesagt: „Na gut.“ Ich glaube, das war ein Kompliment.'] },
      { text: ['Dein Papa hat mir einen Haushaltsplan für uns erstellt.', 'Mit Diagrammen. Er hat sich so gefreut, ich konnte nicht Nein sagen.'], when: { tags: ['olaf-da'] } },
      { text: ['Du hast Hühner! Das heißt: frische Eier für mein Training!', 'Ich hab sie schon alle mit Namen begrüßt. Sie haben mich ignoriert.'], when: { tags: ['huehner'] }, weight: 2 },
      { text: ['Weißt du, was ich an diesem Dorf mag?', 'Dass du hier bist. Der Rest ist Bonus.'], when: { minHearts: 3 } },
      { text: ['Manchmal schau ich dich einfach an und denk mir:', 'Wie hab ich so ein Glück gehabt?', '… Okay, jetzt guck nicht so. Ich werd rot.'], when: { minHearts: 4 } },
      { text: ['Im Frühling will ich immer sofort laufen gehen.', 'Meistens halte ich nach zwei Minuten an und mache Fotos von Blüten. Das ist Cardio für die Seele.'], when: { seasons: ['fruehling'] } },
      { text: ['Im Sommer trainiere ich draußen. Barfuß im Sand, ein bisschen wie im Film.', 'Dann kommt eine Möwe und klaut mein Proteinbrot. Die ist jetzt stärker als ich.'], when: { seasons: ['sommer'] } },
      { text: ['Herbst heißt: Kaffee und dicke Pullis.', 'Ich trag den schwarzen Troyer, du trägst deinen Lieblingspulli. Wir sehen aus wie ein Schattentheater. Mit Kuscheln.'], when: { seasons: ['herbst'] } },
      // Kotatsu-Abend: Winter, abends, zu Hause – und eine Kotatsu steht im Haus
      { text: ['Lini … unter der Kotatsu ist es so poka poka. Ich steh nie wieder auf.', 'Reichst du mir eine Mikan? … Ich mein: eine Mandarine. Siehst du? Ich lern mit.', 'Noch eine Folge? Eine noch. Dann schlafen wir. … Hier drunter.'], when: { seasons: ['winter'], phases: ['abend', 'abenddaemmerung', 'nacht'], tags: ['kotatsu', 'zuhause'] }, weight: 4 },
      { text: ['Winterabende sind die besten.', 'Decke, Tee, deine Beine auf meinem Schoß. … Und im Hintergrund irgendein Horrorfilm, bei dem ich so tue, als hätte ich keine Angst.'], when: { seasons: ['winter'] } },
      { text: ['Gewitter, Lini! ⚡', 'Ich zähl mit dir die Sekunden. Und wenn es zu laut wird, halt ich die Hand. Also deine. Nicht aus Angst. Aus Prinzip.'], when: { tags: ['wetter-gewitter'] }, weight: 3 },
      { text: ['Heute ist so ein Tag, an dem man nichts muss.', 'Ich hab das sofort ausgenutzt. Seit zehn Minuten sitze ich einfach nur hier. Es ist großartig.'], when: { tags: ['wetter-wolkig'] } },
      { text: ['Ich hab nachts nochmal an unseren Kaffee gedacht.', 'Siebträger, Mahlgrad, Temperatur … ich glaube, ich bin kurz davor, einen perfekten Espresso zu machen. Ich sag es seit Wochen.'], when: { phases: ['morgendaemmerung', 'morgen'] } },
      { text: ['Ich hab mir überlegt, wie unser Haus in zehn Jahren aussieht.', 'Mehr Regale. Mehr Platten. Und mehr von dir. Das ist die Zusammenfassung. Der Rest ist Details.'], when: { minHearts: 2 } },
      { text: ['Ich bin heute im Moshpit gewesen. In meinem Kopf.', 'Beim Staubsaugen. Ich hab im Takt gesaugt. Das war Tanzen. Fast Sport.'] },
      { text: ['Hardcore ist eigentlich superfreundlich.', 'Die Leute schreien und danach umarmen sie sich. Fast wie bei deiner Familie. Nur mit mehr Schweiß.'] },
      { text: ['Hab heute eine Playlist für dich gemacht, Lini.', 'Fünfzig Songs. Es ist alles Punk. Aber ich hab ganz hinten ein Lied versteckt, bei dem du weinen musst. Aus Versehen. Okay, mit Absicht.'] },
      { text: ['Weißt du, was ich beim Kochen lerne?', 'Wenn man gut würzt und Geduld hat, wird sogar ein Ei zu etwas Besonderem. Ich glaub, das gilt auch für Menschen. Also für uns. Also für dich. Ach, du weißt schon.'] },
      { text: ['Lars hat mir ärztlich verordnet, mehr Wasser zu trinken.', 'Ich hab gesagt: Im Kaffee ist doch Wasser drin. Er hat mir ein Glas hingestellt und gewartet, bis es leer war.'], when: { tags: ['lars-da'] } },
      { text: ['Jens hat mir gestern ein französisches Wort beigebracht.', 'Ich hab es vergessen. Aber ich weiß noch, dass es ganz nach Zuhause klang. Wie du.'], when: { tags: ['jens-da'] } },
      { text: ['Thalia hat mir erklärt, in welchem Land die Clubs am längsten offen haben. Mit Karte.', 'Ich glaub, sie plant was. Und ich glaub, ich bin eingeladen.'], when: { tags: ['thalia-da'] } },
      { text: ['Du, Lini … ich bin noch nie so gern nach Hause gekommen.', 'Das sag ich nicht, damit du rot wirst. Okay, doch. Aber es stimmt auch.'], when: { minHearts: 5 } },
      { text: ['Ich hab gestern wieder gegen denselben Boss in „Dark Souls“ verloren. Zwölf Mal.','Beim dreizehnten Mal hab ich gewonnen – und laut geschrien. Die Nachbarn wissen jetzt, wie das Spiel heißt.'] },
      { text: ['Lars und ich zocken heute Abend wieder zusammen, Lini.','Er ist besser im Zielen, ich bin besser im Fluchen. Das ergänzt sich wunderbar. Du darfst zuschauen und mich trösten.'] },
      { text: ['In „GTA V“ fahre ich ausschließlich nach Verkehrsregeln.','Das ist die schwerste Herausforderung des ganzen Spiels. Du lachst, aber nach dem dritten Blitzer wird man demütig.'] },
      { text: ['Du bist richtig lustig nach einem Feierabendbier, Lini. Am liebsten ein Budweiser, ich weiß.','Dann imitierst du Winston. Winston ist stolz. Ich auch.'] },
      { text: ['Du hast schon wieder einen Plan, wie wir Thalia verkuppeln, oder? Ich seh’s dir an.','Ich bin der Fahrer. Ich weiß nicht, wohin. Aber ich fahre.'] },
      { text: ['Eure Studienreise nach Tschechien, du und Thalia: eine Woche, bestimmt hat Thalia jeden Hügel kartiert.','Du musst mir mal alle Fotos zeigen, Lini. Ich verspreche auch, nicht zu viel zu kommentieren.'] },
      { text: ['Mo hat geschrieben. Er lässt dich grüßen, Lini.', 'Wir wollen bald mal wieder zu dritt kochen. Du kochst, Mo und ich bewundern. Das ist unsere Stärke.'] },
      { text: ['Mo hat mir ein neues Riff auf der E-Gitarre vorgespielt. Über Handy. Sehr laut.', 'Ich hab gesagt, ich mach den Gesang. Er hat gesagt: „Schreien zählt nicht als Gesang.“ Wir proben trotzdem.'] },
      { text: ['Mo hat mir wieder ein Buch geliehen. Philosophie.', 'Ich bin auf Seite zwölf und schon sehr nachdenklich. Und ein bisschen müde. Das gehört wohl dazu.'] },
      { text: ['Wollen wir heute Abend weiter „Berserk“ gucken, Lini?', 'Ich bin emotional bereit. Bin ich nicht. Aber mit dir auf dem Sofa schon.'] },
      { text: ['Ich hab heute Morgen beim Bäcker „Gabagool“ gesagt. Wie Tony in den „Sopranos“.', 'Die Verkäuferin hat nur genickt. Du hast gelacht. Mission erfüllt.'] },
      { text: ['Hab gestern nochmal „Blade Runner“ geguckt. Dieser Regen, dieses Neonlicht …', 'Lini, ich glaube, unser Zuhause braucht mehr Neon. Nur ein bisschen. Ein Schild. Mit Herz.'] },
      { text: ['Seit ich „Dune“ gesehen hab, laufe ich am Strand ohne Rhythmus.', 'Damit kein Sandwurm kommt. Bisher klappt’s hervorragend.'] },
      { text: ['Ich hab den Kühlschrank aufgefüllt, Lini: Cola Zero ganz vorne, Monster Energy White in der Tür.', 'Für Gemüse war leider kein Platz mehr. Rein zufällig.'] },
    ],
    gifts: {
      liebt: [['Lini! Das ist ja genau mein Ding! 😍', 'Du kennst mich einfach am besten.']],
      mag: [['Oh, danke dir! 😊', 'Das kommt auf meinen Schreibtisch. Direkt neben den Bildschirm.']],
      neutral: [['Für mich? Danke, Lini!', 'Ich find bestimmt was, wofür ich das gebrauchen kann.']],
      'mag-nicht': [['Ähm … danke? 😅', 'Ich stell das mal ganz vorsichtig … da hin. Weit weg.']],
    },
    giftsByItem: {
      ei: ['Eier! Proteine! 💪', 'Morgen gibt\'s Rührei für uns beide. Mit ganz viel Liebe und ein bisschen Pfeffer.'],
      keks: ['Omas Kekse? Die sind legendär.', 'Ich teil mit dir. Also … den halben. Okay, ein Drittel.'],
    },
    giftRepeat: ['Noch was? Lini, du verwöhnst mich! 💕'],
    heartUp: [['Lini …', 'Ich bin so froh, dass ich hier bei dir bin.', 'Ich guck jeden Morgen kurz, ob du wirklich da bist. Bist du. Jedes Mal.']],
    atHome: [['Aus dem Haus duftet es nach Kaffee.', '„Bin drinnen, Lini! Komm rein!“']],
    atHomeSleeping: [['Leises Schnarchen aus dem Haus.', 'Oli schläft schon.']],
    goodbye: ['Bis später, Lini! 💕', 'Hab dich lieb!', 'Pass auf dich auf, ja?', 'Ich freu mich schon, wenn du wiederkommst!'],
  },
  dailyTreat: { itemId: 'keks', chance: 0.25, lines: ['Ach, warte – ich hab dir was gebacken!', 'Selbstgemacht. Nach Omas Rezept. Sie sagt, ihrer ist besser. Sie hat recht.'] },
  letters: [
    { id: 'airfryer', subject: 'Für deine Küche', body: 'Lini,\n\nich hab dir einen AirFryer besorgt. Ich weiß doch, wie sehr du Rippchen liebst. Und Pommes. Und eigentlich alles, was knusprig ist.\n\nStell ihn auf die Küchenzeile oder einen Tisch. Ich deck dann den Tisch.\n\nDein Oli 🍟💕', gift: { itemId: 'airfryer', count: 1 } },
    { id: 'tasse-schwarz', subject: 'Für dein Regal', body: 'Lini,\n\nich hab diese Tasse gesehen und musste an dich denken: komplett schwarz, mit goldenem Emblem. Ich weiß, du hast schon viele – aber die hier passt einfach zu dir. Schwarz, schlicht, mit einem kleinen Glanz.\n\nStell sie neben die anderen. Und wenn du sie benutzt, mach ich uns einen Kaffee rein.\n\nDein Oli ☕💕', gift: { itemId: 'tasse-klassik-schwarz', count: 1 } },
    { id: 'vergissmeinnicht-rosa', subject: 'Für unser Beet', body: 'Lini,\n\nich hab rosa Vergissmeinnicht-Samen gefunden! Rosa! Ich wusste gar nicht, dass es das gibt.\n\nWenn du sie neben die blauen pflanzt, kommt vielleicht etwas Lila raus. Wie der Himmel an unserer Herzbank. Also … fast.\n\nDein Oli 💕', gift: { itemId: 'samen-vergissmeinnicht-rosa', count: 2 } },
    { id: 'zettel', subject: 'Zettel am Kühlschrank', body: 'Lini,\n\nbin beim Training. Kaffee steht in der Kanne, noch warm.\n\nHab einen schönen Tag! 💕\n\nOli', gift: { itemId: 'keks', count: 1 } },
    { id: 'konzert', subject: 'Konzert-Bericht', body: 'Lini,\n\ngestern war es soooo laut. Mein linkes Ohr piept noch.\n\nAber das Beste am Abend war, nach Hause zu kommen. Zu dir. 🤘💕\n\nOli' },
    { id: 'code', subject: 'Programmiert für dich', body: 'Lini,\n\nwhile (true) {\n  hab_dich_lieb();\n}\n\nDas Programm läuft für immer. Absichtlich.\n\nOli' },
  ],
  heartLetters: {
    1: { id: 'herz-1', subject: 'Für unsere Morgen', body: 'Lini,\n\nich hab dir eine richtig gute Kaffeemaschine besorgt. Stell sie auf, und ich mach uns jeden Morgen den besten Kaffee im ganzen Dorf.\n\nDein Oli', gift: { itemId: 'kaffeemaschine', count: 1 } },
    2: { id: 'herz-2', subject: 'Musik für uns', body: 'Lini,\n\nein Plattenspieler! Keine Sorge, ich spiel nicht nur Hardcore. Ich hab auch was Ruhiges dabei. Für gemütliche Abende.\n\nDein Oli', gift: { itemId: 'plattenspieler', count: 1 } },
    3: { id: 'herz-3', subject: 'Ein Mixtape', body: 'Lini,\n\nich hab dir ein Mixtape gemacht. Lauter Lieder, die mich an dich erinnern.\n\nDie Hälfte ist Punk. Die andere Hälfte auch. Aber mit Herz.\n\nDein Oli', gift: { itemId: 'mixtape', count: 1 } },
    4: { id: 'herz-4', subject: 'Damit du nie im Dunkeln bist', body: 'Lini,\n\neine Sternenlampe für unser Zimmer. Dann haben wir jeden Abend unseren eigenen Sternenhimmel – auch wenn es draußen regnet.\n\nDein Oli', gift: { itemId: 'sternenlampe', count: 1 } },
    5: { id: 'herz-5', subject: 'Wir zwei', body: 'Lini,\n\nich hab ein Foto von uns beiden einrahmen lassen.\n\nWenn ich es anschaue, muss ich jedes Mal lächeln. So wie jetzt gerade.\n\nIch hab dich lieb. Für immer.\n\nDein Oli', gift: { itemId: 'foto-lina-oli', count: 1 } },
  },
};

/** Brief vor dem Einzug */
export const OLI_ANNOUNCEMENT = {
  id: 'einzug',
  subject: 'Ich komme zu dir!',
  body: 'Lini,\n\nich hab meine Sachen gepackt: Laptop, Hanteln, Kaffeebohnen – und ganz viel Vorfreude.\n\nIch sitz schon im Zug. Gleich bin ich bei dir. Endlich wohnen wir zusammen!\n\nDein Oli 💕',
};

/** Einzugsszene */
export const OLI_WELCOME: readonly string[] = [
  'Lini! 😊',
  'Da bin ich! Mit Sack und Pack.',
  'Okay, eigentlich mit einem Koffer, zwei Hanteln und meinem Computer. Das Wichtigste eben.',
  'Ich hab dich so vermisst.',
  'Und jetzt wohnen wir zusammen. In deinem kleinen Häuschen. Ich freu mich so!',
  'Meinen Schreibtisch, die Hantelbank und einen AirFryer für dich hab ich dir in die Tasche gepackt – stell sie hin, wo du magst. Du hast das bessere Auge dafür.',
  STYLE_ARRIVAL_LINES.oli,
];

/** Picknick (Oli, tagsüber) */
export const PICNIC_LINES: readonly (readonly string[])[] = [
  ['Ich hab Sandwiches gemacht. Und Kaffee in der Thermoskanne, natürlich.', 'Schau mal, wie schön die Wiese ist.', '… Fast so schön wie du, wenn du in der Sonne blinzelst. Sorry, das musste raus. 😊'],
  ['Picknick mit dir ist das Beste.', 'Kein Laptop, kein Training, keine Bugs. Nur wir zwei und die Sonne.', 'Und Winston, der versucht, mein Sandwich zu klauen.'],
  ['Weißt du noch, unser erstes Date?', 'Ich war so aufgeregt, dass ich meinen Kaffee umgekippt hab.', 'Und du hast gelacht. Da wusste ich: Die ist es.'],
];

/** Picknick in der Hanami-Woche: unter rosa Blüten */
export const HANAMI_PICNIC_LINES: readonly string[] = [
  'Hanami-Picknick! Ich hab extra eine rosa Serviette eingepackt. Passend zu den Bäumen.',
  'Schau mal, wie die Blüten runterwirbeln … „Hanafubuki“, hast du gesagt. Blütenschnee. Ich merk mir das.',
  'Ich hab eine Blüte in deinen Haaren entdeckt. Ich lass sie da. Steht dir.',
];

/** Sterne gucken (Oli, abends) */
export const STARS_LINES: readonly (readonly string[])[] = [
  ['Schau mal, Lini – eine Sternschnuppe! 🌠', 'Schnell, wünsch dir was!', '… Ich hab mir gewünscht, dass Winston nicht mehr auf meinem Fuß schläft. … Gelogen. Ich hab mir dich gewünscht. Schon wieder.'],
  ['So viele Sterne …', 'Wusstest du, dass manche davon schon gar nicht mehr da sind? Ihr Licht ist nur noch unterwegs.', 'Bei mir ist das anders. Ich bin genau hier. Und ich geh nirgends hin.'],
  ['Da! Noch eine! 🌠', 'Ich glaube, das Universum mag dich auch.', 'Kann ich gut verstehen.'],
];

/** Nach einem Küsschen (Lina gibt Oli eins) */
export const KISS_LINES: readonly (readonly string[])[] = [
  ['*Küsschen* 😘', 'Mmh. Noch eins? … Nur eins. Okay, zwei.'],
  ['*wird ein bisschen rot*', 'Lini … du kannst doch nicht einfach so süß sein. Das ist unfair.'],
  ['*Nasenstupser* Boop. 👃', 'Ich liebe dich, Lini.'],
  ['Mmmh, du schmeckst nach Kaffee.', 'Mein Lieblingsgeschmack. Direkt nach dir.'],
  ['*Küsschen auf die Stirn*', 'So. Jetzt bist du offiziell geküsst. Mit Stempel.', 'Gültig bis morgen früh. Dann gibt’s einen neuen.'],
  ['*grinst ganz breit*', 'Ich hab vergessen, was ich sagen wollte.', 'Egal. Es war bestimmt nicht so wichtig wie das hier.'],
  ['Noch eins für unterwegs? 😘', '*Küsschen* … und eins für Winston. Der guckt schon so eifersüchtig.', 'Aber nur auf den Kopf, Winston. Das hier ist meins.'],
];

/** Wenn Lina nach Hause kommt und Oli wach ist */
export const WELCOME_KISS_LINES: readonly string[] = [
  'Oli kommt dir entgegen: „Da bist du ja!“ – *Küsschen* 😘',
  'Oli strahlt: „Lini! Ich hab dich vermisst.“ – *Küsschen* 💕',
  '„Willkommen zu Hause, Lini. Ich liebe dich.“ – *Küsschen* 😘',
  'Oli: „Na, du Hübsche?“ – *Küsschen auf die Wange* 💋',
];

/** Spontan zwischendurch, wenn beide zu Hause sind */
export const SPONTANEOUS_KISS_LINES: readonly string[] = [
  'Oli gibt dir einfach so ein Küsschen. 😘',
  'Oli: „Ich musste gerade an dich denken.“ – *Küsschen* 💕',
  'Oli schleicht sich an: *Küsschen auf die Wange* – „Hab dich!“',
  'Oli: „Kurze Küsschen-Pause.“ 😘',
];

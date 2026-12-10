/**
 * Feste: Begrüßung (Meldung beim Spielstart), Sprüche & Geschenke der Bewohner.
 * Geschenke gibt es einmal pro Fest und Jahr beim ersten Gespräch.
 */
import type { FestivalId } from '../core/festivals';

export const FESTIVAL_INFO: Record<FestivalId, { name: string; toast: string; /** solange außer Oma noch niemand eingezogen ist */ toastSolo?: string }> = {
  advent: { name: 'Adventszeit', toast: '🕯️ Adventszeit! Auf dem Dorfplatz steht ein Weihnachtsbaum.' },
  weihnachten: { name: 'Weihnachten', toast: '🎄 Frohe Weihnachten! Die Bewohner haben Geschenke für dich.', toastSolo: '🎄 Frohe Weihnachten! Oma Gisela hat ein Geschenk für dich.' },
  silvester: { name: 'Silvester', toast: '🎆 Silvester! Ab 20 Uhr gibt\'s Feuerwerk über dem Dorf.' },
  neujahr: { name: 'Neujahr', toast: '🍀 Frohes neues Jahr!' },
  ostern: { name: 'Ostern', toast: '🐣 Frohe Ostern! Irgendwo im Dorf sind bunte Eier versteckt …' },
  halloween: { name: 'Halloween', toast: '🎃 Halloween! Vor den Häusern leuchten Kürbisse.' },
  geburtstag: { name: 'Linas Geburtstag', toast: '🎂 Alles Liebe zum Geburtstag, Lina! Schau mal, wer dir gratulieren will …' },
  // Japanische Jahreszeiten-Momente, die Lina ins Dorf gebracht hat (kommen jedes Jahr wieder)
  hanami: { name: 'Hanami', toast: '🌸 Hanami! Die Bäume im Dorf blühen rosa – Zeit für ein Picknick unter Blüten.' },
  tanabata: { name: 'Tanabata', toast: '🎋 Tanabata! Auf dem Dorfplatz steht ein Bambus voller Wunschzettel.' },
  tsukimi: { name: 'Tsukimi', toast: '🌕 Tsukimi! Heute ist Herbstvollmond – Zeit zum Mondschauen.' },
};

export interface FestGift {
  itemId: string;
  count: number;
  lines: readonly string[];
}

/** Geschenke: Fest → Bewohner → Geschenk (fehlt = kein Geschenk, nur Sprüche) */
export const FEST_GIFTS: Partial<Record<FestivalId, Record<string, FestGift>>> = {
  weihnachten: {
    gisela: { itemId: 'plaetzchen', count: 5, lines: ['Frohe Weihnachten, Kindchen! 🎄', 'Hier, Plätzchen. Selbst gebacken. Die gekauften sind ja nur Pappe.', 'Und iss nicht alle auf einmal! … Na gut, iss sie auf einmal. Es ist Weihnachten.'] },
    olaf: { itemId: 'sparschwein', count: 1, lines: ['Frohe Weihnachten, mein Schatz!', 'Ein Sparschwein. Ich weiß, ich weiß. Aber schau: Es hat eine Weihnachtsmütze!'] },
    christin: { itemId: 'weihnachtsstern', count: 1, lines: ['Frohe Weihnachten, Lina!', 'Ein Weihnachtsstern für dein Zimmer. Bitte nicht zu viel gießen. Und gerade hinstellen!'] },
    oli: { itemId: 'kuscheldecke', count: 1, lines: ['Frohe Weihnachten, Lini! 🎄💕', 'Eine Kuscheldecke – für uns beide. Für Filmabende. Und für Winston, der sie eh klaut.'] },
    jens: { itemId: 'lebkuchenherz', count: 1, lines: ['Joyeux Noël, ma chérie! 🎄', 'Ein Lebkuchenherz – mit Zuckerguss und einem Hauch Glitzer. Natürlich.'] },
    lars: { itemId: 'kamillentee', count: 3, lines: ['Frohe Weihnachten, Schwesterherz!', 'Kamillentee. Gegen zu viel Plätzchen. Ärztlich empfohlen.', '… Und von Oma abgesegnet. Ausnahmsweise sind wir uns einig.'] },
    thalia: { itemId: 'bergkristall', count: 1, lines: ['Frohe Weihnachten, Süße! 🎁', 'Ein Bergkristall. Den hab ich in Tschechien gekauft und nie hergegeben. Bis jetzt.'] },
  },
  geburtstag: {
    gisela: { itemId: 'keks', count: 5, lines: ['Mein Mäuschen hat Geburtstag! 🎂', 'Kekse. Fünf Stück. Eins für jedes Jahr, das ich dich schon besonders lieb hab.', '… Na gut, es sind mehr Jahre. Aber mehr Kekse passten nicht in die Dose.'] },
    olaf: { itemId: 'apfelkuchen', count: 1, lines: ['Alles Gute zum Geburtstag, mein Schatz! 🎂', 'Christin hat gebacken, ich hab den Kuchen getragen. Ohne Delle. Ich bin sehr stolz.'] },
    christin: { itemId: 'rose', count: 3, lines: ['Alles Liebe zum Geburtstag, Lina! 🌹', 'Drei Rosen. Ganz gerade geschnitten. Ich hab nachgemessen.'] },
    oli: { itemId: 'geburtstagstorte', count: 1, lines: ['Happy Birthday, Lini! 🎂💕', 'Die Torte hab ich selbst gemacht. Winston hat schon probiert. Er findet sie gut.', 'Ich hab dich so lieb. Heute ganz besonders. Und morgen auch.'] },
    jens: { itemId: 'crepes', count: 2, lines: ['Bon anniversaire, ma chérie! 🎉', 'Crêpes – hauchdünn, wie am Montmartre. Und mit so viel Puderzucker, dass Christin nervös wird.'] },
    lars: { itemId: 'pfefferminztee', count: 2, lines: ['Alles Gute, Schwesterherz! 🎂', 'Ich hab dich untersucht: Du bist ein Jahr älter.', 'Diagnose: immer noch die beste kleine Schwester der Welt. Unheilbar.'] },
    thalia: { itemId: 'amethyst', count: 1, lines: ['HAPPY BIRTHDAAAY! 🎉🎂', 'Eine Amethyst-Druse – außen unscheinbar, innen voller Glitzer. Wie ich vor dem ersten Kaffee.'] },
  },
  silvester: {
    gisela: { itemId: 'gluecksklee', count: 1, lines: ['Guten Rutsch, Kindchen!', 'Hier, ein Glücksklee. Und rutsch nicht wirklich aus – das hab ich letztes Jahr gemacht.'] },
  },
  hanami: {
    jens: { itemId: 'dango', count: 2, lines: ['Hanami, ma chérie! 🌸', 'Ich hab Dango gemacht – rosa, weiß, grün, wie in Kyoto.', 'Sehen fast aus wie Macarons am Spieß. Fast. Nu, probier mal!'] },
  },
  tsukimi: {
    oli: { itemId: 'dango', count: 3, lines: ['Lini, heute ist Tsukimi! 🌕', 'Jens hat mir gezeigt, wie man Dango macht. Sie sind ein bisschen eckig geworden.', 'Heute Abend gucken wir den Mond an, ja? Du hast gesagt, man sieht da einen Hasen drin. Ich will den Hasen sehen.'] },
  },
  ostern: {
    gisela: { itemId: 'osterei', count: 3, lines: ['Frohe Ostern, Kindchen! 🐣', 'Ich hab Eier gefärbt. Die blauen sind die schönsten. Die anderen auch, aber die blauen mehr.'] },
  },
};

/** Sprüche ohne Geschenk: Fest → Bewohner → Zeilen */
export const FEST_LINES: Partial<Record<FestivalId, Record<string, readonly string[]>>> = {
  advent: {
    gisela: ['Adventszeit! Da wird gebacken.', 'Zimtsterne, Vanillekipferl, Butterplätzchen. Wer mithilft, darf naschen. Wer nicht mithilft, auch.'],
    jens: ['Die Adventszeit!', 'Ich hab das Bistro geschmückt. Mit 400 Lichtern. Zu viel? Pas du tout!'],
    oli: ['Lini, ich hab einen Adventskalender für dich gebastelt!', '24 Türchen. In jedem ist ein Zettel: „Ich hab dich lieb“. Ich weiß, sehr kreativ.'],
  },
  silvester: {
    olaf: ['Silvester! Zeit für die Jahresbilanz.', 'Fazit: Das Jahr war gut. Sehr gut. Mit dir im Dorf sogar ausgezeichnet.'],
    oli: ['Um Mitternacht will ich bei dir sein, Lini.', 'Für den ersten Kuss im neuen Jahr. Ist Tradition. Seit … jetzt.'],
    lars: ['Gute Vorsätze? Mehr Sport, weniger Schokolade.', 'Hab ich letztes Jahr auch gesagt. Hat drei Tage gehalten. Rekord!'],
    thalia: ['Gleich gibt\'s Feuerwerk! 🎆', 'Wusstest du, dass die Farben von Metallsalzen kommen? Strontium ist rot, Kupfer blau … ach, guck einfach!'],
  },
  neujahr: {
    gisela: ['Frohes neues Jahr, Kindchen!', 'Ich hab mir vorgenommen, weniger zu meckern.', '… Das gilt aber erst ab morgen.'],
    jens: ['Bonne année, chérie!', 'Mein Vorsatz: mehr reisen, mehr malen, mehr Glitzer. Also wie immer!'],
  },
  ostern: {
    thalia: ['Frohe Ostern!', 'Wusstest du, dass der Ostertermin vom Mond abhängt? Erster Sonntag nach dem ersten Frühlingsvollmond. Den Termin hab ich in meinen Kalender eingetragen. Mit Party-Emoji.'],
    christin: ['Frohe Ostern!', 'Ich hab die Ostereier nach Farben sortiert versteckt. Damit es ordentlich bleibt.'],
  },
  hanami: {
    gisela: ['Kindchen, du und dein „Hanami“.', 'Unter Bäumen sitzen und Blüten angucken – das hieß bei uns früher „Sonntag“.', '… Aber schön ist es. Das geb ich zu. Ausnahmsweise.'],
    olaf: ['Hanami, sagt Lina. Blüten gucken.', 'Ich wollte die Blüten an einem Baum zählen. Bei 112 hab ich aufgehört und einfach nur geguckt.', 'Das war die beste Rechnung des Jahres.'],
    christin: ['Die Blüten fallen wirklich überall hin.', '… Heute fege ich nicht. Lina sagt, beim Hanami gehört das dazu. Ich halte das aus. Glaub ich.'],
    oli: ['Lini, die Bäume sind ganz rosa! Wie in deinen Animes.', 'Machen wir ein Hanami-Picknick? Ich trag den Korb. Du suchst den schönsten Baum aus.'],
    lars: ['Hanami! Picknick unter Kirschblüten.', 'Als Arzt sag ich: Pollenflug. Als Bruder sag ich: Wo ist die Picknickdecke?'],
    thalia: ['HANAMI! Party unter Blüten!', 'In Japan sitzen da Hunderte Leute mit Decken im Park. Wir sind zu acht – plus Winston.', 'Und trotzdem die beste Hanami-Party der Welt. Ich hab beschlossen.'],
  },
  tanabata: {
    gisela: ['Tanabata, sagst du? Wünsche auf Zettel schreiben und an einen Bambus hängen?', 'Ich hab geschrieben: „Dass alle gesund bleiben.“ Und klein drunter: „Und dass Lars öfter anruft.“', 'Er wohnt zwar im Dorf. Trotzdem.'],
    olaf: ['Auf meinem Tanzaku steht: „Gute Zinsen für alle.“', 'Christin sagt, das ist kein Wunsch, das ist ein Haushaltsplan. Ich sag: beides.'],
    christin: ['Ich hab die Wunschzettel am Bambus nach Farben sortiert.', 'Auf meinem steht: „Ordnung im Dorf.“ Und darunter, ganz klein: „Dass es allen gut geht.“', 'Das ist eigentlich das Wichtigere. Aber das andere passte besser in die Zeile.'],
    oli: ['Ich hab auch einen Wunschzettel aufgehängt, Lini.', 'Was draufsteht, verrat ich nicht. … Okay, nur so viel: Du kommst drin vor. Zweimal.'],
    jens: ['Tanabata, ma chérie! Ich hab drei Wunschzettel geschrieben.', 'Einen für Paris, einen für Kyoto und einen für eine Business-Class-Lounge mit Glitzer.', 'Man soll ja groß träumen. Nu freilich.'],
    lars: ['Tanabata! Mein Wunschzettel ist ganz vernünftig:', '„Ein Wolfram-Stein. Als Wertanlage.“ In Druckbuchstaben, damit es auch ankommt.'],
    thalia: ['Weißt du, was ich auf meinen Tanzaku geschrieben hab?', '„Lina soll aufhören, mich zu verkuppeln.“ … Kleiner Scherz!', 'Da steht: „Noch ganz viele Partys mit Lina.“'],
  },
  tsukimi: {
    gisela: ['Mondschauen? Tsukimi? Kindchen, den Mond guck ich mir seit Jahrzehnten an.', '… Aber noch nie mit Klößchen am Spieß. Das probier ich heute. Wer nicht wagt, der nicht gewinnt.'],
    olaf: ['Heute ist der Mond ganz rund. Ich hab im Kalender nachgeschaut.', 'Lina sagt „Tsukimi“ dazu. Ich sag: ein ordentlicher Mond.'],
    christin: ['Ich hab für heute Abend Decken rausgelegt. Gefaltet. Fürs Mondschauen.', 'Lina sagt, zum Tsukimi stellt man Gräser in eine Vase. Ich hab sie gerade gerückt.'],
    jens: ['Tsukimi, ma chérie. In Kyoto hab ich den Herbstmond über einem Teich gesehen.', 'Nu, und heute sehen wir ihn über unserem Dorf. Genauso schön. Fast schöner – du bist ja dabei.'],
    lars: ['Vollmond heute. In der Praxis heißt das: Alle schlafen schlecht und kommen morgen zu mir.', 'Aber „Tsukimi“ klingt netter. Ich guck heute Abend mit.'],
    thalia: ['Tsukimi! Mond gucken mit Snacks. Das ist quasi eine Party, nur leiser.', 'Ich bring Musik mit. Leise Musik. … Mittelleise.'],
  },
  halloween: {
    jens: ['Buh! 👻', 'Ich bin ein sehr eleganter Vampir. Mit Umhang aus Samt. Die Zähne sind aus dem Bastelladen.'],
    gisela: ['Halloween? Pfui. Amerikanischer Quatsch.', '… Aber die Kürbissuppe ess ich trotzdem. Die ist köstlich.'],
    lars: ['Ich geh als Skelett!', 'Ich kenn mich ja aus. Alle 206 Knochen. Willst du sie hören? … Nein? Schade.'],
    oli: ['Lini, ich hab Kürbisse geschnitzt!', 'Einer sieht aus wie Winston. Er ist beleidigt.'],
    thalia: ['Halloween am Strand – mit Gruselgeschichten!', 'Kennst du die Geschichte vom versteinerten Hai, der nachts wieder aufwacht? … Nein? Gut so.'],
  },
};

/** Ostereier zum Suchen (am Ostersonntag und -montag) */
export const EASTER_EGGS_PER_DAY = 6;

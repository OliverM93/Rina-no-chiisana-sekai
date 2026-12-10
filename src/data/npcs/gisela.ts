/**
 * Oma Gisela – Linas Oma.
 *
 * Herzlich, frech, misstrauisch, hat zu allem eine starke Meinung
 * („köstlich!“ – „pfui!“) und IMMER das letzte Wort. Sitzt gern auf ihrer
 * Bank vorm Haus, verteilt Weisheiten und Kekse.
 * Likörchen & Zigarette: nur dezent und humorvoll, nie glorifizierend.
 */
import { LOOKS } from './looks';
import type { NpcDef } from './types';

const PLATZ = { x: 23, y: 16, w: 9, h: 7 };
const STRAND = { x: 18, y: 30, w: 16, h: 3 };

export const GISELA: NpcDef = {
  id: 'gisela',
  name: 'Oma Gisela',
  personality: 'herzlich, frech, misstrauisch, starke Meinungen, immer das letzte Wort, durchdenkt alles viel zu viel; Witwe von Ludwig (Sportlehrer, Sportfan), an den sie gern zurückdenkt',
  appearance: LOOKS.gisela,
  home: 'haus-gisela',
  schedule: [
    { from: '00:00', label: 'schläft', activity: { kind: 'zuhause', sleeping: true } },
    { from: '07:00', label: 'Morgenkaffee auf der Bank', activity: { kind: 'sitzen', bench: 'bank-gisela' } },
    { from: '10:30', label: 'Bummel über den Dorfplatz', activity: { kind: 'spazieren', area: PLATZ } },
    { from: '12:30', label: 'kocht Mittagessen', activity: { kind: 'zuhause' } },
    { from: '14:00', label: 'Kaffee und Kuchen auf der Bank', activity: { kind: 'sitzen', bench: 'bank-gisela' } },
    { from: '17:00', label: 'Abendspaziergang am Strand', activity: { kind: 'spazieren', area: STRAND } },
    { from: '19:00', label: 'Feierabend auf der Bank', activity: { kind: 'sitzen', bench: 'bank-gisela' } },
    { from: '22:00', label: 'schläft', activity: { kind: 'zuhause', sleeping: true } },
  ],
  preferences: {
    loves: ['kohleintopf', 'pfirsich', 'herzmuschel', 'wildblumen', 'rose', 'vergissmeinnicht', 'hering', 'ei', 'apfelkuchen', 'lavendelkekse', 'kamillentee', 'kraeutermischung', 'kartoffelsuppe', 'kraeuterquark', 'strauss-bunt', 'strauss-lavendel'],
    likes: ['dango', 'tamagoyaki', 'wachtelei', 'apfel', 'jakobsmuschel', 'schneckenhaus', 'seestern', 'glitzerstein', 'tulpe', 'lavendel', 'sonnenblume', 'scholle', 'dorsch', 'marienkaefer', 'zitronenfalter', 'kartoffel', 'petersilie', 'karottensuppe', 'kuerbissuppe', 'schnittlauch', 'strauss-rosen', 'strauss-sonne', 'strauss-mischfarben', 'strauss-kraeuter', 'raeuchermakrele'],
    dislikes: ['birne', 'ast', 'stein', 'waldameise', 'weinbergschnecke', 'maikaefer', 'heupferd', 'grashuepfer', 'ohrenqualle', 'aal', 'wels', 'strandkrabbe'],
  },

  dialogue: {
    greetings: [
      { text: ['Was für ein Krach! … Ich meine: Was für eine schöne Musik.', 'Ich tanz nicht. … Na gut, einen. Ludwig hätte getanzt.'], when: { tags: ['party'] }, weight: 8 },
      { text: ['Morgen, Kindchen!', 'Vor meinem ersten Kaffee red ich eigentlich mit niemandem.', '… Mit dir mach ich mal eine Ausnahme.'], when: { phases: ['morgendaemmerung', 'morgen'] } },
      { text: ['Na, Lina? Schon was Ordentliches gegessen?', 'Du siehst so dünn aus. … Doch, tust du.'], when: { phases: ['morgen', 'mittag'] } },
      { text: ['Da bist du ja! Ich hab dich schon von Weitem gesehen.', 'Ich seh alles. Merk dir das.'] },
      { text: ['Lina, Schätzchen! Komm her, lass dich anschauen.', 'Hm. Die Haare könnten mal wieder gekämmt werden. Aber sonst: hübsch wie immer.'] },
      { text: ['Ah, Besuch! Endlich passiert hier mal was.'], when: { phases: ['nachmittag'] } },
      { text: ['So spät noch unterwegs?', 'Na, ich sag nichts. … Doch: Zieh dir eine Jacke an.'], when: { phases: ['abend', 'abenddaemmerung'] } },
      { text: ['Sonntag! Da gibt\'s Kuchen. Das ist Gesetz.', 'Wer das Gesetz gemacht hat? Ich. Gerade eben.'], when: { weekdays: [0] }, weight: 2 },
      { text: ['Montag.', 'Ich hab dem Montag gesagt, er soll sich benehmen. Er hat nicht widersprochen. Ich werte das als Zustimmung.'], when: { weekdays: [1] }, weight: 2 },
      { text: ['Alles Liebe zum Geburtstag, mein Schatz! 🎂', 'Wie alt bist du jetzt? … Nein, sag nichts. Für mich bleibst du sowieso mein kleines Mäuschen.', 'Ende der Diskussion.'], when: { tags: ['geburtstag-lina'] }, weight: 10 },
      { text: ['Bei dem Regen gehst du raus?', 'Ohne Schirm?! Du holst dir noch was weg!', '… Na ja, wenigstens werden die Blumen gegossen.'], when: { tags: ['wetter-regen'] }, weight: 3 },
      { text: ['Hörst du das Donnern? Da oben wird Möbel gerückt.', 'Hat meine Mutter immer gesagt. Und die hatte auch immer das letzte Wort.'], when: { tags: ['wetter-gewitter'] }, weight: 3 },
      { text: ['Schnee! Wie früher.', 'Da sind wir in Dessau mit dem Schlitten zur Schule. Da gibt es keinen einzigen Berg. Wir waren trotzdem die Schnellsten.'], when: { tags: ['wetter-schnee'] }, weight: 3 },
      { text: ['Hast du den Regenbogen gesehen?', 'Am Ende liegt ein Topf voll Gold, sagt man.', 'Wenn du ihn findest: Halbe-halbe!'], when: { tags: ['regenbogen'] }, weight: 4 },
      { text: ['Kindchen! Mein Lieblingsbesuch.', '… Ja, ich weiß, das sag ich zu allen. Bei dir stimmt’s.'], when: { minHearts: 2 } },
    ],
    chat: [
      { text: ['Rippchen, Kind? Die isst du doch so gern.', 'Mein Ludwig auch. Der hat sie mit den Fingern gegessen, und ich hab jedes Mal „pfui“ gesagt.', 'Mit Messer und Gabel schmecken sie aber nur halb so gut. Das geb ich zu. Einmal.'] },
      { text: ['Du kochst mit Kohl? Gut so.', 'Kohl ist ehrlich. Der tut nicht so, als wär er was Besseres. Wie ich.'] },
      { text: ['Dieses Ding in deiner Küche … AirFryer, sagt ihr?', 'Pommes ohne Fett? Da stimmt doch was nicht. … Gib mal eine. … Hm. Na gut.'] },
      // Oma durchdenkt alles viel zu viel
      { text: ['Ich hab heute Morgen zwanzig Minuten überlegt, ob ich die Bank links oder rechts abwische.', 'Dann hab ich überlegt, warum ich überhaupt überlegt hab. Dann war der Kaffee kalt.', 'Köstlich. Also die Überlegung. Der Kaffee nicht.'], weight: 2 },
      { text: ['Soll ich Kekse backen? Oder ist das zu viel? Oder zu wenig?', 'Wenn ich keine backe, fehlt was. Wenn ich welche backe, essen alle zu viel.', 'Ich hab sie gebacken. Nur das Nachdenken hat gedauert.'] },
      { text: ['Man kann nicht einfach irgendwas machen, Kind. Man muss es bedenken.', 'Erst von vorn, dann von hinten, dann von der Seite.', '… Bei der Sache mit dem Briefkasten bin ich immer noch bei „von der Seite“.'] },
      { text: ['Als ich hierher ziehen wollte, hab ich drei Wochen gegrübelt.', 'Ludwig hat gesagt: „Gisela, du denkst zu viel.“ Ich hab gesagt: „Das muss ich erst mal bedenken.“', 'Dann hab ich es bedacht. Er hatte recht. Aber das sag ich ihm nicht.'], weight: 2 },
      // Omas Spruch
      { text: ['Weißt du, was ich immer sage, Kind?', '„Wer nicht wagt, der nicht gewinnt. Wer nicht vögelt, bekommt kein Kind.“', 'Schau nicht so. Das hab ich nicht erfunden. Das sagt man so. Köstlich, oder?'], weight: 2 },
      { text: ['Und wenn du die Thalia verkuppeln willst, Kind –', '„Wer nicht wagt, der nicht gewinnt. Wer nicht vögelt, bekommt kein Kind.“', 'Genau so. Ich hab nichts gesagt. Du hast nichts gehört.'] },
      { text: ['Du magst Käse, Kind? Das hast du von mir.', 'Käse geht bei mir immer. Köstlich! Nur der Schimmelkäse – pfui.'] },
      { text: ['Schlaf ruhig lang, Kind. Wer ausgeschlafen ist, hat weniger Ärger. Meistens.', 'Und iss was Ordentliches danach.'] },
      { text: ['Kartoffelsuppe! Mit Schnittlauch und einem Würstchen.', 'So hat Ludwig sie geliebt. Nach dem Training, mit einem Brot. Ach, der Ludwig.'], weight: 3 },
      { text: ['Pflanz Petersilie, Kind. Die braucht jede Suppe.', 'Und wenn jemand sagt, es geht auch ohne: Der hat keine Ahnung. Pfui!'] },
      { text: ['Der Doktor im Fernsehen, den du so gern guckst – der mit den strengen Augenbrauen.', 'Der guckt wie mein Ludwig, wenn ich zu viel Zucker in den Kuchen getan hab. Streng. Und dann hat er doch zwei Stück gegessen. Köstlich.'] },
      { text: ['Du lernst ja Japanisch, Kind, hat Olaf erzählt.', 'Sag mal was. … Aha. Und was heißt das? … Klingt wie Niesen. Aber hübsch, hübsch.'] },
      { text: ['Neulich hat mich der Briefträger mit „Konnichiwa“ begrüßt.', 'Ich hab gesagt: Hier sagt man „Guten Tag“, junger Mann. … Aber ich hab ihm zugenickt. Man will ja nicht so sein.'] },
      { text: ['Mein Ludwig hat immer behauptet: „Wer Japanisch kann, kann auch Judo.“', 'Das stimmt nicht. Aber er hat es gern geglaubt. Er hat dann einmal den Gartenzaun „geworfen“. Der Zaun hat gewonnen.'], weight: 2 },
      { text: ['Du sagst vor dem Essen immer so ein Wort. „Itadakimasu“, nicht?', 'Find ich reizend. Bei mir sagt man „Guten Appetit“ – und danach hat keiner mehr Zeit zum Reden. Und jetzt iss.'] },
      { text: ['Was heißt „Oma“ auf Japanisch? … „Obaachan“?', 'Obaachan. Hm. Klingt wie ein Kuchen, den ich noch nicht kenne. Aber von dir lass ich\'s mir gefallen.'], when: { minHearts: 1 } },
      { text: ['Du hast in der Uni Japanisch gelernt – und ich in der Küche Kuchenbacken.', 'Ich würde sagen, ich hab das Nützlichere erwischt. … Aber sag das Ding mit dem Kuchen mal auf Japanisch. Für mich.'] },
      { text: ['Der Lars hat ja so viele Verehrerinnen im Wartezimmer. Die sind gar nicht alle krank.', 'Das hat er von meinem Ludwig. Der wusste auch nie, wie er dazu kam. Er hat nur freundlich gelächelt. Das reicht manchmal.'], when: { tags: ['lars-da'] } },
      { text: ['Hast du schon was Orangenes im Beet?', 'Rot neben Gelb, mein Kind. Ludwig hat immer behauptet, das hätte er erfunden. Hat er nicht. Aber ich hab ihn reden lassen.'] },
      { text: ['Du guckst immer noch diese Gruselfilme, Kind?', 'Pfui. Davon kriegt man Falten. … Erzähl mir trotzdem, wie er ausgeht.'] },
      { text: ['Du guckst immer diese Sendungen, wo sich fremde Leute zum Essen treffen.', 'Zu meiner Zeit hat man sich beim Tanztee kennengelernt. Ganz ohne Kamera. … Na gut, der Ludwig hatte eine dabei.'] },
      { text: ['Kindchen, du kochst so gern – das hast du von mir.', 'Nicht von deinem Vater. Der hat mal Nudeln ohne Wasser gekocht. Einmal. Wir reden nicht drüber.'] },
      { text: ['Oli hat bald Geburtstag, am 29. Juli.', 'Ich back ihm einen Kuchen. Mit Sahne. Der Junge ist zu dünn, und Widerspruch nehm ich nicht an.'], when: { tags: ['bald-geburtstag-oli'] }, weight: 4 },
      { text: ['Dein Bruder hat bald Geburtstag, am 3. Januar.', 'Ich back ihm was. Wer den ganzen Tag Leute abhorcht, braucht Kuchen. Ärztlich nicht empfohlen. Von mir schon.'], when: { tags: ['bald-geburtstag-lars'] }, weight: 4 },
      { text: ['Christin hat bald Geburtstag, am 4. Juni.', 'Ich schenk ihr ein Deckchen. Sie sortiert sicher die Fransen. Das ist ihr Dank.'], when: { tags: ['bald-geburtstag-christin'] }, weight: 4 },
      { text: ['Olaf hat bald Geburtstag, am 3. April. Dein Onkel Jens auch. Zwillinge.', 'Ich back zwei Kuchen. Einer ist natürlich größer. Rate mal, welcher.'], when: { tags: ['bald-geburtstag-olaf'] }, weight: 4 },
      { text: ['Jens hat bald Geburtstag, am 3. April, genau wie Olaf. Zwillinge.', 'Ich back zwei Kuchen. Der Jens kriegt den mit mehr Zucker. Der braucht das für seine gute Laune. Die hat er von mir.'], when: { tags: ['bald-geburtstag-jens'] }, weight: 4 },
      { text: ['Thalia hat bald Geburtstag, am 11. August.', 'Ich back ihr was. Die rennt jeden Tag ins Fitnessstudio – da muss ja was nachkommen.'], when: { tags: ['bald-geburtstag-thalia'] }, weight: 4 },
      { text: ['Musik auf dem Dorfplatz! Ludwig hätte sich jetzt erst mal warmgemacht. Vor dem Tanzen. Sportlehrer eben.', 'Ich mach mich nicht warm. Ich tanz gleich so. … Nach dem Kuchen.'], when: { tags: ['party'] }, weight: 8 },
      { text: ['Dein Bruder ist jetzt Arzt im Dorf. Ich erzähl’s jedem. Zweimal.', 'Ich trau ihm trotzdem nicht. Ärzte wollen nur dein Geld!', '… Er nimmt aber gar keins von mir. Verdächtig, oder?'], when: { tags: ['lars-da'] }, weight: 3 },
      { text: ['Lars hat mir Tabletten verschrieben.', 'Ich hab ihm Kamillentee verschrieben. Wir werden sehen, wer recht hat.', '… Ich. Natürlich.'], when: { tags: ['lars-da'] }, weight: 3 },
      { text: ['Der Jens mit seinem Bistro …', 'Seine Croissants sind köstlich. Seine Hemden: pfui!', 'Aber sag ihm nichts. Er ist ja ein Guter.'], when: { tags: ['jens-da'] }, weight: 2 },
      { text: ['Du hast Hühner? Wie Ludwig damals!', 'Der hatte eins, das hieß Frieda. Frieda hat jeden Morgen um fünf gekräht. Obwohl sie ein Huhn war.'], when: { tags: ['huehner'] }, weight: 3 },
      { text: ['Wachteln! Die sind ja winzig.', 'Für ein Spiegelei brauchst du davon ungefähr zwölf. Sag ich nur.'], when: { tags: ['wachteln'] }, weight: 3 },
      { text: ['Neben deinem Haus steht noch Ludwigs alte Werkbank.', 'Ludwig hat da früher alles Mögliche gebaut. Aus Ästen! Aus Steinen! Einmal sogar einen Stuhl, der gehalten hat.'], weight: 2 },
      { text: ['Weißt du, was Ludwig immer gesagt hat?', '„Wer rastet, der rostet!“', 'Er war ja Sportlehrer. Mit Leib und Seele. … Und mit Trillerpfeife.'], weight: 2 },
      { text: ['Ludwig hat jedes Fußballspiel im Radio gehört.', 'Und jedes Mal so laut mitgeschimpft, dass die Nachbarn dachten, wir streiten.', 'Ach, ich vermiss das. Sogar das Schimpfen.'], weight: 2 },
      { text: ['Wenn ich auf meiner Bank sitze, denk ich oft an Ludwig.', 'Er saß immer links. Deshalb sitz ich rechts.', 'Der Platz bleibt frei. Ende der Diskussion.'], weight: 2 },
      { text: ['Ludwig hätte dich jetzt eine Runde um den Dorfplatz laufen lassen.', '„Knie hoch, Lina! Und lächeln!“', 'Er hat dich immer „meine kleine Sprinterin“ genannt.'], weight: 2 },
      { text: ['Ludwig hat mir seinen Antrag gemacht – auf dem Sportplatz, in der Halbzeitpause.', 'Ich hab Ja gesagt. Und er hat sich so gefreut, dass er die zweite Halbzeit verpasst hat.', 'Das erste und einzige Mal.'], when: { minHearts: 2 }, weight: 2 },
      { text: ['Bei so einem Wetter hat Ludwig trotzdem seine Runden gedreht.', 'Und ich hab ihm danach Tee gekocht. Mit einem Schuss Rum.', '… Für die Gesundheit natürlich.'], when: { tags: ['wetter-regen'] }, weight: 3 },
      { text: ['Siehst du die Sterne?', 'Ludwig hat immer gesagt, der hellste da oben ist der, der beim Weitsprung geschummelt hat.', '… Ich glaube, er meinte sich selbst.'], when: { phases: ['abend', 'nacht'] }, weight: 2 },
      { text: ['Dein Winston ist ein feiner Hund.', 'Er hat mir heute zugehört. Ganz ohne Widerworte. Das kann hier sonst keiner.'] },
      { text: ['Winston hat mich vorhin angeguckt, als hätte er seit Wochen nichts gegessen.', 'Ich hab ihm ein Stückchen Leberwurstbrot gegeben. Sag\'s nicht weiter.'] },
      { text: ['Weißt du, was ich von Ärzten halte?', 'Erst messen sie dir den Blutdruck, dann ist er hoch. Kein Wunder, bei den Preisen!', 'Ein Löffel Honig und früh ins Bett – fertig. Kostet nix.'] },
      { text: ['Dein Bruder, der Herr Doktor, meint, ich soll weniger Zucker essen.', 'Pah! Ich esse seit Jahrzehnten Zucker und lebe noch. Und zwar prächtig.'] },
      { text: ['Diese neumodischen Avocados …', 'Pfui! Schmeckt wie Seife mit Butter.'] },
      { text: ['Pfannkuchen mit Apfelmus. Das ist richtiges Essen!', 'Köstlich. Da braucht man keine Avocado.'] },
      { text: ['Kaffee muss so stark sein, dass man danach freiwillig die Fenster putzt.', 'Alles andere ist braunes Wasser.'] },
      { text: ['Weißt du, was das Schöne am Älterwerden ist?', 'Man hat immer recht.', 'Und wenn nicht, hat man es bis zum Abend wieder vergessen.'] },
      { text: ['Dieser Brunnen da auf dem Platz …', 'Wer weiß, wer da alles reinspuckt. Ich trink da nix draus. Nie im Leben.'] },
      { text: ['Hast du deine Haustür abgeschlossen?', 'Man weiß nie! Hier läuft ja jeder rum. … Also, du und ich. Aber trotzdem.'] },
      { text: ['Die Möwen am Strand haben es auf meine Kekse abgesehen.', 'Ich hab sie im Blick. Alle.'] },
      { text: ['Fertigessen aus der Packung?', 'Pfui! Da ist doch nur Chemie drin. Komm lieber zu mir, ich koch dir was.'] },
      { text: ['Stricken beruhigt die Nerven.', 'Und man hat gleich zwei Nadeln zur Hand, falls jemand frech wird.', '… War ein Scherz. Halb.'] },
      { text: ['Wenn du an den Bäumen rüttelst, fällt manchmal Obst runter.', 'Pfirsiche sind köstlich. Birnen … pfui. Die sind immer so mehlig.'] },
      { text: ['Was du nicht brauchst, steckst du in die Verkaufskiste vor deinem Haus.', 'Und die Sternchen gibst du nicht gleich alle aus! Sparen, Kindchen, sparen.'] },
      { text: ['Am Strand liegen jeden Tag neue Muscheln.', 'Die Herzmuscheln sind die schönsten. Nur, falls du mal nicht weißt, was du mir schenken sollst.'] },
      { text: ['Ein Likörchen am Abend – rein medizinisch, versteht sich.', 'Und erzähl das bloß nicht deinem Bruder.'], when: { phases: ['abend', 'abenddaemmerung'] }, weight: 2 },
      { text: ['Was guckst du so? Das ist mein Pfefferminzbonbon.', '… Na gut, und ein klitzekleines Likörchen.', 'Und du fängst mit sowas gar nicht erst an, hörst du? Wasser ist für junge Leute.'], when: { phases: ['abend', 'abenddaemmerung'] }, weight: 2 },
      { text: ['Ich rauch nur noch eine am Tag. Und die ist schon lange her.', 'Fang du bloß nie damit an! Sonst krieg ich Ärger – mit mir selbst.'], when: { phases: ['nachmittag', 'abend'] } },
      { text: ['Bei dem Wind fliegt mir noch die Frisur weg.', 'Und die war beim Friseur! Für teures Geld!'], when: { seasons: ['herbst'] } },
      { text: ['Zieh dir was Warmes an, sonst holst du dir den Tod!', '… Oder wenigstens einen Schnupfen. Dann gibt’s Hühnersuppe. Meine. Da kommst du nicht drum rum.'], when: { seasons: ['winter'] } },
      { text: ['Viel trinken bei der Hitze, Kind!', 'Wasser. Oder Tee. Die bunte Limo zählt nicht, die ist nur Farbe.'], when: { seasons: ['sommer'] } },
      { text: ['Die Blumen blühen, die Vögel zwitschern …', '… und ich hab Heuschnupfen. Typisch.'], when: { seasons: ['fruehling'] } },
      { text: ['Ich strick dir einen Schal. Welche Farbe willst du?', '… Ach, ich nehm Rosa. Rosa steht dir.', 'Ende der Diskussion.'], when: { minHearts: 1, maxHearts: 2 } },
      { text: ['Weißt du, ich bin froh, dass du hier bist.', '…', 'So. Genug geschmust. Geh spielen.'], when: { minHearts: 3 } },
      { text: ['Du bist mein Lieblingsenkelkind.', 'Sag\'s bloß nicht weiter.'], when: { minHearts: 4 } },
      { text: ['Lina, du siehst blass aus.', '… Doch. Keine Widerrede.', 'Hier, ein Keks. … Siehst du? Schon besser. Ich hab’s ja gesagt.'] },
      { text: ['Hast du schon was gefangen mit Ludwigs Angel?', 'Ludwig hat früher Hechte rausgezogen, so groß wie ich!', '… Na gut, wie mein Arm. Aber trotzdem.'] },
      { text: ['Dein Beet! Gieß es ordentlich.', 'Aber nicht zu viel. Und nicht zu wenig. Genau richtig eben.', 'Wie viel genau richtig ist? Das weiß man einfach.'] },
      { text: ['Ein Hering in Sahnesoße mit Pellkartoffeln.', 'Köstlich! Da kommen mir die Tränen.'] },
      { text: ['Bring mir bloß keine Krabbeltiere ins Haus!', 'Außer Marienkäfer. Die bringen Glück.'] },
      { text: ['Hast du dein Häuschen schon schön eingerichtet?', 'Ein Kotatsu? Ein Tisch mit Decke drunter? Was es nicht alles gibt …', '… Na gut. Klingt eigentlich ganz gemütlich. Aber erzähl\'s keinem.'] },
      { text: ['Dein Vater wohnt jetzt also auch hier.', 'Ich hab ihm gleich gesagt, dass seine Weste schief sitzt.', 'Christin hat sie dann gerade gezogen. Die gefällt mir. Ordentliches Mädchen.'], when: { tags: ['olaf-da'] }, weight: 2 },
      { text: ['Olaf will mir ein Sparbuch einrichten.', 'Ich hab gesagt: Mein Geld ist unterm Kopfkissen am sichersten.', 'Ende der Diskussion.'], when: { tags: ['olaf-da'] } },
      { text: ['Diese Winkekatze in den Katalogen …', 'Die guckt einen so an. Ein bisschen unheimlich, wenn du mich fragst.', 'Du findest sie niedlich? … Unheimlich. Damit ist das geklärt.'] },
      { text: ['Ich komme eigentlich aus Dessau, Kind. Bauhaus-Stadt!','Da sind die Fenster groß und die Meinungen noch größer. Deshalb hab ich immer das letzte Wort.'] },
      { text: ['Bier? Gutes Bier ist wie gute Kekse: köstlich, aber in Maßen.','Lars trinkt zu gern davon, pfui. Und du auch, hör ich. … Ich sage nichts. … Eins. Ein Bier. So.'] },
      { text: ['Lars und Oli sitzen vor ihren flimmernden Kisten und nennen das Spaß?','Frische Luft, Kind! … Ludwig hätte natürlich Fußball geguckt. Aber das ist was anderes.'] },
      { text: ['Kind, dieses weiße Monster-Zeug … da ist doch nur Zucker und Strom drin!', 'Gib mal her. Ich probier nur. Rein wissenschaftlich. … Pfui! … Noch einen Schluck.'] },
    ],
    gifts: {
      liebt: [
        ['Ach, Kindchen! Das ist ja … das ist ja köstlich! 😍', 'Das bekommt einen Ehrenplatz auf der Fensterbank.'],
        ['Na, du weißt, was sich gehört! Genau sowas mag ich.', 'Komm her, lass dich drücken. … So, genug jetzt.'],
      ],
      mag: [
        ['Oh, wie nett! Für mich? Das stell ich hin, wo ich’s jeden Tag seh.', 'Das kann ich gut gebrauchen. Ganz bestimmt.'],
        ['Hm! Nicht schlecht. Gar nicht schlecht.', 'Du hast Geschmack. Woher wohl.'],
      ],
      neutral: [
        ['Aha. Danke.', '… Ich leg\'s mal da hin. Irgendwohin.'],
        ['Na ja. Der Gedanke zählt, sagt man ja.'],
      ],
      'mag-nicht': [
        ['Pfui! Was soll ich denn damit?', '… Na gut, ich nehm\'s trotzdem. Weil du\'s bist.'],
        ['Das mag ich gar nicht. Gar nicht!', 'Aber danke, Kindchen. Nächstes Mal bringst du mir was Ordentliches, ja?'],
      ],
    },
    giftsByItem: {
      birne: ['Birnen? Pfui! Die sind immer so mehlig.', 'Na gut. Vielleicht back ich einen Kuchen draus. Vielleicht.'],
      ast: ['Einen Ast?', 'Soll ich mir einen Spazierstock schnitzen? Ich bin doch noch nicht alt!'],
      stein: ['Ein Stein. Danke.', 'Den kann ich nach den Möwen werfen. … Nein, natürlich nicht. Aber sie müssen das ja nicht wissen.'],
      keks: ['Das ist doch mein eigener Keks!', 'Ach, du willst teilen. Wie lieb.', 'Den ess ich jetzt aber selbst.'],
      seestern: ['Ein Seestern! So einen hab ich zuletzt gesehen, da war ich so klein wie Winston.', 'Den häng ich mir an die Tür. Damit alle sehen, was meine Enkelin findet.'],
      glitzerstein: ['Oh, der funkelt ja!', 'Den versteck ich gut. Hier gibt\'s bestimmt Diebe. … Möwen zum Beispiel.'],
      pfirsich: ['Ein Pfirsich! Köstlich! 😋', 'Die aus dem Laden sind alle gespritzt. Die hier sind ehrlich.'],
      hering: ['Ein Hering! Den hat Olaf mir früher immer von der Ostsee mitgebracht.', 'Köstlich! Den leg ich gleich ein. Mit Zwiebeln.'],
      rose: ['Eine Rose … für mich?', 'Ach, Kindchen. Das hat schon lange keiner mehr gemacht.', '… Ich hab nur was im Auge. Gar nichts ist.'],
      marienkaefer: ['Ein Marienkäfer! Der bringt Glück.', 'Den lass ich gleich im Garten fliegen. Flieg, Käferchen, flieg!'],
      weinbergschnecke: ['Pfui! Eine Schnecke!', 'Die frisst mir doch den ganzen Salat weg! Bring die bloß weit weg!'],
      ohrenqualle: ['Iiih! Das glibbert ja!', 'Pfui Teufel. Damit gehst du sofort zurück ins Meer!'],
      aal: ['Ein Aal! Der zappelt ja noch!', 'Pfui! Der sieht aus wie eine Schlange. Nimm den weg!'],
    },
    giftRepeat: ['Schon wieder ein Geschenk? Du verwöhnst mich ja!', 'Aber jetzt ist Schluss, sonst werd ich noch eitel.'],
    heartUp: [
      ['Weißt du was, Lina?', 'Du bist ein gutes Kind. Hab ich immer gesagt.', 'Na ja. Fast immer.'],
      ['Ich hab dich lieb, Mäuschen. 💕', '… Was? Ich hab gar nichts gesagt.'],
    ],
    atHome: [
      ['Du klopfst. Drinnen dudelt ein Radio.', '„Ich bin beschäftigt! Komm später wieder!“', '„… Oder komm rein, ich hab Kuchen!“', 'Und hinterher, ganz laut: „Aber Schuhe aus!“'],
      ['Aus dem Fenster duftet es nach Bratkartoffeln.', '„Lina? Ich koche! Nicht stören! Später gibt\'s was!“'],
    ],
    atHomeSleeping: [
      ['Hinter der Tür hört man ein gemütliches Schnarchen. 😴', 'Oma Gisela schläft. Morgen ist auch noch ein Tag.'],
      ['Alles dunkel. Auf der Fußmatte steht: „Nach 22 Uhr nur im Notfall klingeln. Und das ist KEIN Notfall.“'],
    ],
    goodbye: ['Na, dann lauf mal.', 'Und denk dran: Jacke an!', 'Bis später, Kindchen. Tschüss! … Nein, ich sag zuletzt tschüss. Tschüss.'],
  },

  dailyTreat: {
    itemId: 'keks',
    chance: 0.4,
    lines: ['Hier, ein Keks. Du siehst hungrig aus.', 'Keine Widerrede!'],
  },

  letters: [
    { id: 'waermflasche', subject: 'Gegen kalte Füße', body: 'Liebes Kind,\n\ndu hast bestimmt wieder kalte Füße. Das haben junge Leute heutzutage. Ich hab dir eine Wärmflasche gestrickt – also einen Bezug. Die Flasche ist von der Drogerie.\n\nBitte füll sie mit heißem, nicht kochendem Wasser. Und geh früh schlafen.\n\nDeine Oma', gift: { itemId: 'waermflasche', count: 1 } },
    { id: 'tulpen-gelb', subject: 'Gelbe Tulpen', body: 'Liebes Kind,\n\nich hab im Schrank noch Zwiebeln von gelben Tulpen gefunden. Rote hast du ja schon.\n\nPflanz die gelben daneben. Wenn beide blühen und du sie pflückst, fällt manchmal ein Samen heraus, aus dem etwas Orangenes wächst. Das hat schon Ludwig gemacht. Der alte Zauberer.\n\nOma\n\nP. S. Nicht ausgraben, um nachzuschauen!', gift: { itemId: 'samen-tulpe-gelb', count: 3 } },
    { id: 'lavendel-weiss', subject: 'Weißer Lavendel', body: 'Liebes Kind,\n\nweißen Lavendel gibt es kaum. Den hab ich von einer Dame, die ihn nur an Menschen abgibt, die sie mag. Ich hab ihr gesagt, du bist eine.\n\nNeben den lila gepflanzt, wird er mit etwas Glück rosa. Frag nicht, wie das geht. Ich weiß nur, dass es geht.\n\nOma', gift: { itemId: 'samen-lavendel-weiss', count: 2 } },
    { id: 'kekse', subject: 'Zu viele Kekse', body: 'Liebe Lina,\n\nich hab zu viele Kekse gebacken. Also eigentlich genau richtig viele – für dich. Iss nicht alle auf einmal!\n\nDeine Oma', gift: { itemId: 'keks', count: 3 } },
    { id: 'warm', subject: 'Zieh dich warm an!', body: 'Liebe Lina,\n\ndenk dran, dich warm anzuziehen. Und iss was Ordentliches. Und ruf mal an.\n\nAch so, du wohnst ja jetzt nebenan. Dann komm halt vorbei!\n\nOma' },
    { id: 'muschel', subject: 'Strandfund', body: 'Lina, Schätzchen!\n\nAm Strand hab ich eine Muschel gefunden, die sah aus wie du, wenn du schmollst. Ich leg sie dir bei.\n\nOma Gisela', gift: { itemId: 'herzmuschel', count: 1 } },
    { id: 'wasser', subject: 'Gesundheitstipp', body: 'Liebe Lina,\n\nheute hat mir jemand gesagt, ich soll mehr Wasser trinken. Ich hab gesagt: Kaffee ist auch Wasser.\n\nEnde der Diskussion.\n\nDeine Oma' },
    { id: 'pfirsich', subject: 'Aus meinem Vorrat', body: 'Liebe Lina,\n\nhier ein Pfirsich aus meinem Vorrat. Der ist besser als die aus dem Laden. Die im Laden sind nur gespritzt.\n\nOma', gift: { itemId: 'pfirsich', count: 1 } },
    { id: 'sparen', subject: 'Ein guter Rat', body: 'Liebe Lina,\n\nein guter Rat von deiner Oma: Wer den Pfennig nicht ehrt, ist des Sternchens nicht wert.\n\nSo. Jetzt weißt du\'s.\n\nOma Gisela' },
  ],
  heartLetters: {
    1: { id: 'herz-1', subject: 'Streng geheim!', body: 'Liebe Lina,\n\ndu kommst mich so oft besuchen – das gefällt mir. Hier ist mein Keksrezept.\n\nStreng geheim! Wehe, du zeigst es jemandem.\n\nOma Gisela', gift: { itemId: 'keksrezept', count: 1 } },
    2: { id: 'herz-2', subject: 'Für den kleinen Herrn', body: 'Liebe Lina,\n\ndein Winston schläft ja überall – auf der Wiese, auf dem Futon, auf meinen Füßen.\n\nHier ist eine Anleitung für ein ordentliches Körbchen. Dein Opa Ludwig hat damals so eins für unseren Waldi gebaut – zwischen zwei Fußballspielen. Die Werkbank steht ja noch neben deinem Haus.\n\nDeine Oma', gift: { itemId: 'rezept-hundekoerbchen', count: 1 } },
    3: { id: 'herz-3', subject: 'Für kalte Tage', body: 'Liebe Lina,\n\nich hab dir einen Schal gestrickt. Rosa.\n\nIch weiß, du wolltest vielleicht eine andere Farbe. Aber Rosa steht dir. Ende der Diskussion.\n\nDeine Oma', gift: { itemId: 'strickschal', count: 1 } },
    4: { id: 'herz-4', subject: 'Für die Piepmätze', body: 'Liebe Lina,\n\nich sitze so gern auf meiner Bank und schaue den Vögeln zu. Die Meisen sind die frechsten – die erinnern mich an dich.\n\nHier ist Opas Bauplan für ein Vogelhäuschen. Bau es ordentlich, sonst zieht keiner ein!\n\nDeine Oma', gift: { itemId: 'rezept-vogelhaus', count: 1 } },
    5: { id: 'herz-5', subject: 'Damit du mich nicht vergisst', body: 'Liebe Lina,\n\nich hab dir ein Foto von mir beigelegt. Damit du mich nicht vergisst.\n\nNicht, dass das ginge.\n\nDeine Oma, die dich sehr lieb hat.\n(Das bleibt unter uns!)', gift: { itemId: 'omas-foto', count: 1 } },
  },
};

/** Begrüßungsszene beim Einzug (direkt nach Linas Ankunft). */
export const GISELA_WELCOME: readonly string[] = [
  'Lina! Da bist du ja endlich. Ich warte schon seit Stunden!',
  '… Na gut, seit zehn Minuten. Aber gefühlt seit Stunden.',
  'Ich bin nämlich auch gerade eingezogen. Das lila Häuschen hinter der Brücke – mit der Bank davor.',
  'Die Bank ist meine. Nur, damit das klar ist.',
  'Du bist ja ganz dünn! Hier, ein Keks. Keine Widerrede.',
  'Und hör gut hin, Kind: Hier fiept und raschelt es manchmal. Vielleicht findet dich jemand. Oder du ihn.',
];

/** Wenn Lina an den Weihnachtstagen (24.–26.12.) ankommt: nach „… seit zehn Minuten“ */
export const GISELA_WELCOME_XMAS: readonly string[] = [
  'Und frohe Weihnachten, Kindchen! Ausgerechnet heute ziehst du ein – das ist ja das schönste Geschenk.',
  'Schnee, Lichter, und jetzt auch noch du. Ich sag ja: Wer nicht wagt, der nicht gewinnt.',
];

export const GISELA_WELCOME_2: readonly string[] = [
  'Und hör zu: Wenn du an den Bäumen rüttelst, fällt manchmal Obst runter. Am Strand liegen Muscheln.',
  'Was du nicht brauchst, steckst du in die Verkaufskiste vor deinem Haus. Dafür gibt\'s Sternchen.',
  'Und noch was, Kind: Wer sich mit den Leuten unterhält, ihnen mal eine Kleinigkeit schenkt oder einfach dazusitzt, dem wachsen Herzen. Die siehst du oben im Gespräch.',
  'Aber nur, wenn du magst. Mitzählen tut hier keiner. Ich bin Oma, nicht vom Finanzamt.',
  'So. Ich geh jetzt Kaffee kochen. Besuch mich mal!',
  '… Und zwar bald. Ich hab das letzte Wort.',
];

/**
 * Nach einer längeren Pause (`WELCOME_BACK_DAYS`) begrüßt Oma Lina beim nächsten Gespräch besonders herzlich –
 * ohne Vorwurf, ohne Belohnung, ohne Zähler. Eine Variante je Tag.
 */
export const WELCOME_BACK_DAYS = 7;
export const GISELA_WELCOME_BACK: readonly (readonly string[])[] = [
  ['Lina! Schön, dass du da bist.', 'Ich hab mir schon gedacht: Die Kleine hat bestimmt viel um die Ohren. Das ist auch richtig so – das Dorf läuft ja nicht weg.', 'Komm, setz dich kurz zu mir. Was gibt’s Neues?'],
  ['Na, wen haben wir denn da! Kindchen, schön, dich zu sehen.', 'Hier ist alles beim Alten: Die Bank steht, der Kaffee ist heiß, und ich hab recht. Wie immer.'],
  ['Lina! Da freut sich aber jemand. Ich. Ich freu mich.', 'Ludwig hat immer gesagt: Pausen gehören zum Training dazu. Da hatte er ausnahmsweise recht.'],
];

/** Oma Gisela gibt Lina Werkzeuge (beim Einzug bzw. nach dem M4-Update beim nächsten Gespräch) */
export const GISELA_TOOLS: readonly string[] = [
  'Ach, und warte mal. Ich hab hier noch was für dich.',
  'Ludwigs alte Angel. Die hat er gehütet wie seinen Augapfel. Gleich nach seiner Trillerpfeife.',
  'Dazu ein Kescher für Schmetterlinge – aber bring mir keine Krabbeltiere ins Haus!',
  'Und eine Gießkanne. In Rosa. Rosa steht dir.',
  'Und ein paar Blumensamen für das Beet neben deinem Haus. Gießen nicht vergessen!',
  'Rote Tulpen, gelbe Tulpen. Pflanz sie nebeneinander, hat Ludwig immer gesagt. Da passiert mit etwas Glück was Hübsches. Was, verrat ich nicht.',
  'Mit den Tasten 1, 2 und 3 nimmst du die Sachen in die Hand. Q steckt sie wieder weg.',
  '… Woher ich das weiß? Ich weiß alles. Ende der Diskussion.',
];

/** Im Winter (Dezember–Februar) ruht das Beet draußen – Oma sagt das gleich dazu, statt „Gießen nicht vergessen!“ */
const GISELA_SEEDS_WINTER: readonly string[] = [
  'Und ein paar Blumensamen für das Beet neben deinem Haus. Jetzt im Winter schläft es – einpflanzen darfst du trotzdem, im Frühling geht’s dann los.',
  'Rote Tulpen, gelbe Tulpen. Pflanz sie nebeneinander, hat Ludwig immer gesagt. Da passiert mit etwas Glück was Hübsches. Was, verrat ich nicht.',
  'Wenn du nicht bis März warten willst: Im Katalog gibt’s ein Frühbeet mit Glasdeckel. Da wächst auch im Schnee was. Ludwig hat darin im Januar Radieschen gezogen und war stolz wie nach einem Sportfest.',
];

/** Omas Werkzeug-Zeilen – im Winter mit dem Hinweis aufs ruhende Beet */
export function giselaToolLines(winter: boolean): string[] {
  if (!winter) return [...GISELA_TOOLS];
  const seeds = GISELA_TOOLS.findIndex((l) => l.includes('Blumensamen'));
  return [...GISELA_TOOLS.slice(0, seeds), ...GISELA_SEEDS_WINTER, ...GISELA_TOOLS.slice(seeds + 2)];
}

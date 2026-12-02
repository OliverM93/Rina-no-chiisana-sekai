/**
 * Olis Gruß zum ersten Start: Oli erscheint (so wie er im Spiel aussieht) und erklärt Lina das Spiel.
 * Läuft automatisch nur beim allerersten Start; danach im Hauptmenü unter „💌 Olis Gruß“ jederzeit wieder.
 * Text von Oli – bitte nur mit ihm abgestimmt ändern.
 */

/** Wer spricht (Name im Sprechblasen-Schild) */
export const INTRO_SPEAKER = 'Oli';

/** Die Sätze, je Klick einer */
export const INTRO_LINES: readonly string[] = [
  'Lina, meine Teuerste!',
  'Der Weihnachtsmann hat sich dieses Jahr eifrig hinter den Rechner geklemmt und dir ein kleines Spiel zusammengeschustert. Ich hoffe, es wird dir gefallen.',
  'Die ein oder andere Person wirst du wiedererkennen.',
  'Je nach Monat und Jahreszeit kannst du in der Welt andere Dinge entdecken. Geburtstagsfeiern, Weihnachtszeit und Feten gibt es auch – alles in Echtzeit.',
  'So bleibt das Spiel über das ganze Jahr interessant und macht dir hoffentlich immer wieder eine Freude. Und keine Sorge: Du verpasst nichts für immer – spiel einfach, wann du Lust hast.',
  'Dein Spielstand wird auf diesem Laptop gespeichert. Sicher ihn ab und zu im Menü unter „Spielstand exportieren“ – damit kannst du auch auf dem anderen Laptop weiterspielen.',
  'Ein kleiner Tipp: Wenn du bei all deinen Liebsten alle Herzen gesammelt hast, gibt es noch einen kleinen Bonus.',
  'So, ich muss jetzt wieder zurück. Ich liebe dich! 💕',
];

/** Merker im Browser: Intro schon gesehen (unabhängig vom Spielstand, damit es auch nach „Neues Spiel“ nicht wieder kommt) */
export const INTRO_SEEN_KEY = 'rina-intro-gesehen';

import { LAND } from '../land.js';
// Alle Texte und Werte des Mittelalters, die nur zu Berlin passen: Gebaut wird mit Feldsteinen, gehandelt wird auf der Spree. Die Regeln in mittelalter/ sind für alle Länder gleich.
export const TEXTE = {
  art: {
    erz: null, mine: null,
    stein: { name: 'Steinsammler', knopf: 'Steine', kurz: 'jedes Jahr Feldsteine', tipp: 'Runde Steine aus Schweden liegen überall auf den Höhen. Unten im Tal gibt es nur Sand und Sumpf.' },
    kietz: { name: 'Kietz', kosten: { holz: 25, silber: 10 }, kurz: 'Fischer am Wasser', tipp: 'Ein Kietz ist ein Fischerdorf gleich bei einer Burg oder Stadt. Tippe auf ein Feld am Ufer.' },
    hafen: { name: 'Anlegestelle', knopf: 'Hafen', kosten: { holz: 40, stein: 25, silber: 20 }, kurz: 'Korn wird zu Silber', tipp: 'Kähne bringen das Korn über Spree, Havel und Elbe nach Hamburg. Tippe auf ein Feld an einem großen Fluss, nah bei einer Stadt.' },
    roden: { tipp: 'Tippe auf ein Waldfeld am Waldrand. Auf dem Sand wächst nicht viel, aber das Holz ist gut.' },
  },
  /** jahr: Das Spiel beginnt im Januar 1240 */
  jahr: 1240, beginn: 'Berlin und Cölln sind zwei kleine Orte an der Spree. Nun sollen sie wachsen.',
  /** So viele Menschen müssen im Land leben, bevor das nächste Gebiet dazukommt */
  gebietab: [9000, 19000, 31000, 45000],
  /** Besonders guter Boden steht in land.js. Feldsteine liegen auf den Höhen (steinhoehe, in Metern). Im Kiefernwald ist der Boden mager (sand). fern: Silber im Jahr von einer Straße, die aus dem Land führt */
  gutboden: LAND.gutboden, grundboden: 1.16, sand: LAND.kiefern, steinorte: [], steinhoehe: 42, erzhoehe: 999, fern: 16, keinstein: 'Hier im Tal liegen keine Steine. Suche weiter oben auf den Feldern.', brueche: 'Steinsammler', gutname: { stein: 'Feldsteine' },
  /** Orte, nach denen neue Dörfer nicht heißen sollen. bild: eigenes Modell für ein Bauwerk, werkbild: eigenes Modell für ein Werkzeug */
  ohne: [], bild: {}, werkbild: { stein: 'feldsteine' },
  fertig: { stein: 'Die ersten Steine rollen vom Acker. Der Rücken tut allen weh.' },
  start: { bild: 'nikolai', titel: 'Willkommen in Berlin', lage: [13.38, 52.525], nah: 26, film: ['Es ist das Jahr 1240. An der Spree liegen zwei Orte, die noch kaum jemand kennt: Cölln auf der Insel und Berlin am Ufer gegenüber.', 'Die Markgrafen Johann und Otto wollen hier etwas Großes bauen. Siedler und Händler sind schon unterwegs. Hilf ihnen!'] },
  text: { zweiter: 'Tippe auf den zweiten Ort.', wegfertig: 'Der Weg ist fertig.', gebietknopf: 'Gebiet gewinnen', gebietda: n => `${n} gehört jetzt dazu.`, menschen: 'Menschen in deinem Land', kauf: 'Händler kommen ins Land. Tippe oben auf Holz, Nahrung oder Steine, um etwas zu kaufen.' },
  gut: { nahrung: 'Dörfer ernten auf den Feldern ringsum. Mühlen, Klöster und Fischer helfen. Anlegestellen verschiffen einen Teil. Was nicht in den Speicher passt, kaufen Händler.', holz: 'Roden bringt sofort Holz, Holzfäller liefern jedes Jahr. An Holz fehlt es hier nicht.', stein: 'Felsen gibt es in Berlin keine. Aber das Eis hat Millionen runder Steine aus Schweden hergeschoben. Man sammelt sie von den Äckern und baut daraus Kirchen und Mauern.', silber: 'Silber kommt aus Steuern, aus dem Handel zwischen Städten und aus dem Verkauf von Korn.' },
  sieg: (jahre, ew, staedte, doerfer) => ['Aus zwei mach eins', `<p>In ${jahre} Jahren ist aus Sumpf und Sand ein volles Land geworden. ${ew} Menschen leben in ${staedte} Städten und ${doerfer} Dörfern.</p><p>Berlin und Cölln bauten sich 1307 ein gemeinsames Rathaus, mitten auf der Brücke zwischen den Städten. Gestritten haben sie trotzdem weiter.</p><p>Fast alle deine Dörfer gibt es noch. Heute sind sie Stadtteile, und viele haben noch ihre alte Kirche.</p><p>Du kannst weiterbauen, so lange du magst.</p>`],
};

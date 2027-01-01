import { LAND } from '../land.js';
// Alle Texte und Werte des Mittelalters, die nur zu Brandenburg passen: Statt Silber und Stein gibt es hier Lehm, Fische und Korn. Die Regeln in mittelalter/ sind für alle Länder gleich.
export const TEXTE = {
  art: {
    erz: null, mine: null,
    stein: { name: 'Ziegelhütte', kurz: 'jedes Jahr Ziegel aus Lehm', tipp: 'Lehm gibt es an Flüssen und Seen. Tippe auf ein helles Feld am Wasser.' },
    kietz: { name: 'Kietz', kosten: { holz: 25, silber: 10 }, kurz: 'Fischer am Wasser', tipp: 'Ein Kietz ist ein Fischerdorf gleich bei einer Burg oder Stadt. Tippe auf ein Feld am Ufer.' },
    hafen: { name: 'Kornspeicher', kosten: { holz: 40, stein: 25, silber: 20 }, kurz: 'Korn wird zu Silber', tipp: 'Kähne bringen das Korn nach Hamburg oder Stettin. Tippe auf ein Feld an einem großen Fluss, nah bei einer Stadt.' },
    roden: { tipp: 'Tippe auf ein Waldfeld am Waldrand. Auf dem Sand wächst nicht viel, aber das Holz ist gut.' },
  },
  /** jahr: Das Spiel beginnt im Januar 1225 */
  jahr: 1225, beginn: 'Die Brüder Johann und Otto regieren jetzt die Mark Brandenburg.',
  /** So viele Menschen müssen im Land leben, bevor das nächste Gebiet dazukommt */
  gebietab: [10000, 20000, 32000, 46000],
  /** Besonders guter Boden steht in land.js. Ziegel gibt es überall, wo Wasser ist (lehm), echten Stein nur bei Rüdersdorf [Länge, Breite, Radius]. Im Kiefernwald ist der Boden mager (sand). fern: Silber im Jahr von einer Straße, die aus dem Land führt */
  gutboden: LAND.gutboden, grundboden: 1.16, sand: LAND.kiefern, lehm: true, steinorte: [[13.79, 52.475, 1.6]], steinhoehe: 999, erzhoehe: 999, fern: 16, keinstein: 'Hier gibt es keinen Lehm. Suche an einem Fluss oder See.', brueche: 'Ziegelhütten', gutname: { stein: 'Ziegel' },
  /** Orte, nach denen neue Dörfer nicht heißen sollen. bild: eigenes Modell für ein Bauwerk, werkbild: eigenes Modell für ein Werkzeug */
  ohne: [], bild: { rabenstein: 'burg', lehnin: 'lehnin', zinna: 'zinna' }, werkbild: { stein: 'ziegelhuette' },
  fertig: { stein: 'Der erste Ofen raucht. In ein paar Tagen sind die Ziegel hart.' },
  start: { bild: 'havelmark', titel: 'Willkommen in der Mark Brandenburg', lage: [12.75, 52.42], nah: 28, film: ['Es ist das Jahr 1225. Zwei Brüder werden erwachsen und dürfen endlich selbst regieren: Johann und Otto, die Markgrafen von Brandenburg.', 'Ihr Land ist groß, sandig und ziemlich leer. Hilf ihnen, es zu füllen: Siedler, Mönche und Händler stehen schon an der Elbe und warten.'] },
  text: { zweiter: 'Tippe auf den zweiten Ort.', wegfertig: 'Der Weg ist fertig.', gebietknopf: 'Gebiet gewinnen', gebietda: n => `${n} gehört jetzt zur Mark.`, menschen: 'Menschen in deinem Land', kauf: 'Händler kommen ins Land. Tippe oben auf Holz, Nahrung oder Ziegel, um etwas zu kaufen.' },
  gut: { nahrung: 'Dörfer ernten auf den Feldern ringsum. Mühlen, Klöster und Fischer helfen. Kornspeicher verschiffen einen Teil. Was nicht in den Speicher passt, kaufen Händler.', holz: 'Roden bringt sofort Holz, Holzfäller liefern jedes Jahr. An Holz fehlt es hier nicht.', stein: 'Steine zum Bauen gibt es in der Mark fast keine, nur runde Findlinge auf den Feldern. Darum brennt man Ziegel aus Lehm.', silber: 'Silber kommt aus Steuern, aus dem Handel zwischen Städten und aus dem Verkauf von Korn.' },
  sieg: (jahre, ew, staedte, doerfer) => ['Aus Sand gebaut', `<p>In ${jahre} Jahren ist aus der leeren Mark ein volles Land geworden. ${ew} Menschen leben in ${staedte} Städten und ${doerfer} Dörfern.</p><p>Johann und Otto haben wirklich viele Jahre gemeinsam regiert, fast ohne Streit. Man nennt sie bis heute die Städtegründer.</p><p>Du kannst weiterbauen, so lange du magst.</p>`],
};

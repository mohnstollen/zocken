import { LAND } from '../land.js';
// Alle Texte und Werte des Mittelalters, die nur zu Sachsen-Anhalt passen. Die Regeln in mittelalter/ sind für alle Länder gleich.
export const TEXTE = {
  art: { saline: { name: 'Siedehaus', kosten: { nahrung: 15, holz: 40, silber: 25 }, kurz: 'macht aus Salzwasser Silber', tipp: 'Nur an wenigen Stellen kommt salziges Wasser aus der Erde. Das Feuer frisst jedes Jahr Holz.' }, erz: { kurz: 'findet Kupfer, Silber und Eisen', tipp: 'Schicke den Sucher ins Hügelland. Er meldet auch Spuren.' }, stein: { tipp: 'Stein gibt es am Harz, an der Saale und an wenigen Hügeln im Flachland.' } },
  solquellen: LAND.solquellen,
  beginn: 'Du übernimmst das Erzstift Magdeburg.',
  /** So viele Menschen müssen im Land leben, bevor das nächste Gebiet dazukommt */
  gebietab: [15000, 28000, 38000, 50000],
  /** Besonders guter Boden steht in land.js. Stein gibt es ab dieser Höhe und rund um die Steinorte [Länge, Breite, Radius], Erz sucht man ab erzhoehe */
  gutboden: LAND.gutboden, steinorte: [[11.88, 51.63, 1.8], [11.25, 52.32, 2.2], [11.83, 52.06, 1.3], [11.74, 51.80, 1.4], [11.60, 51.28, 2]], steinhoehe: 240, erzhoehe: 150,
  /** Orte, nach denen neue Dörfer nicht heißen sollen. bild: eigenes Modell für ein Bauwerk */
  ohne: [], bild: { falkenstein: 'burg' },
  start: { bild: 'dombau', titel: 'Willkommen in Magdeburg', lage: [11.68, 51.95], nah: 27, film: ['Es ist das Jahr 1200. Auf der Elbe fahren Schiffe mit Korn und Salz, und in der Börde wächst das beste Getreide.', 'Du regierst als Erzbischof von Magdeburg über Stadt und Land. Siedler, Mönche und Händler warten auf deine Entscheidungen.'] },
  text: { zweiter: 'Tippe auf den zweiten Ort.', wegfertig: 'Der Weg ist fertig.', gebietknopf: 'Gebiet gewinnen', gebietda: n => `${n} gehört jetzt zu deinem Land.`, menschen: 'Menschen in deinem Land', kauf: 'Händler kommen ins Land. Tippe oben auf Holz, Nahrung oder Stein, um etwas zu kaufen.' },
  gut: { nahrung: 'Dörfer ernten auf den Feldern ringsum. Mühlen und Klöster helfen. Was nicht in den Speicher passt, kaufen Händler.', holz: 'Roden bringt sofort Holz, Holzfäller liefern jedes Jahr. Die Salzsieder verbrennen viel davon.', stein: 'Steinbrüche liefern jedes Jahr. Im flachen Norden gibt es fast keine Steine.', silber: 'Silber kommt aus Steuern, Salz, Bergwerken und Handel zwischen Städten.' },
  sieg: (jahre, ew, staedte, doerfer) => ['Ein blühendes Land', `<p>In ${jahre} Jahren hast du aus dem Erzstift ein großes Land gemacht. ${ew} Menschen leben in ${staedte} Städten und ${doerfer} Dörfern.</p><p>Du kannst weiterbauen, so lange du magst.</p>`],
};

// Alle Texte und Werte des Mittelalters, die nur zu Sachsen passen. Die Regeln in mittelalter/ sind für alle Länder gleich.
export const TEXTE = {
  art: {}, beginn: 'Du übernimmst die Mark Meißen.',
  /** So viele Menschen müssen im Land leben, bevor das nächste Gebiet dazukommt */
  gebietab: [15000, 34000, 44000, 56000],
  /** Besonders guter Boden: Lommatzscher Pflege als Ellipse [Länge, Breite, Stauchung x, y, Radius]. Stein gibt es ab dieser Höhe und rund um die Steinorte [Länge, Breite, Radius], Erz sucht man ab erzhoehe */
  gutboden: [[13.27, 51.2, 1, 1.2, 5]], steinorte: [[14.12, 50.93, 5], [12.77, 51.03, 1.6]], steinhoehe: 270, erzhoehe: 220,
  /** Orte, nach denen neue Dörfer nicht heißen sollen. bild: eigenes Modell für ein Bauwerk */
  ohne: ['freital'], bild: {},
  start: { bild: 'stadt', titel: 'Willkommen in der Mark Meißen', lage: [13.45, 51.1], nah: 26, text: 'Es ist das Jahr 1200. Zwischen Elbe und Erzgebirge ist noch viel Wald, und du regierst das Land. Siedler, Bergleute und Händler warten auf deine Entscheidungen.', tipp: '<b>Tippe</b> dann auf ein leuchtendes Feld.' },
  text: { zweiter: 'Tippe auf den zweiten Ort.', wegfertig: 'Der Weg ist fertig.', gebietknopf: 'Gebiet gewinnen', gebietda: n => `${n} gehört jetzt zu deinem Land.`, menschen: 'Menschen in deinem Land', kauf: 'Händler kommen ins Land. Tippe oben auf Holz, Nahrung oder Stein, um etwas zu kaufen.' },
  gut: { nahrung: 'Dörfer ernten auf den Feldern ringsum. Mühlen und Klöster helfen. Was nicht in den Speicher passt, kaufen Händler.', holz: 'Roden bringt sofort Holz, Holzfäller liefern jedes Jahr.', stein: 'Steinbrüche liefern jedes Jahr. Es gibt sie nur im Hügelland und Gebirge.', silber: 'Silber kommt aus Steuern, Bergwerken und Handel zwischen Städten.' },
  sieg: (jahre, ew, staedte, doerfer) => ['Ein blühendes Land', `<p>In ${jahre} Jahren hast du aus der Mark Meißen ein großes Land gemacht. ${ew} Menschen leben in ${staedte} Städten und ${doerfer} Dörfern.</p><p>Du kannst weiterbauen, so lange du magst.</p>`],
};

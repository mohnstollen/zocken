// Alle Texte und Werte des Mittelalters, die nur zu Thüringen passen. Die Regeln in mittelalter/ sind für alle Länder gleich.
export const TEXTE = {
  art: { waid: { name: 'Waid', kosten: { nahrung: 20, holz: 25, silber: 20 }, kurz: 'blaue Farbe für viel Silber', tipp: 'Waid braucht guten Boden und eine Stadt in der Nähe, die ihn verkauft.' }, erz: { kurz: 'findet Silber, Eisen und Gold' } },
  beginn: 'Du übernimmst die Landgrafschaft Thüringen.',
  /** So viele Menschen müssen im Land leben, bevor das nächste Gebiet dazukommt */
  gebietab: [15000, 28000, 38000, 50000],
  /** Besonders guter Boden: Thüringer Becken und Goldene Aue als Ellipsen [Länge, Breite, Stauchung x, y, Radius]. Stein gibt es ab dieser Höhe und rund um die Steinorte [Länge, Breite, Radius], Erz sucht man ab erzhoehe */
  gutboden: [[10.95, 51.13, 0.55, 1, 5.5], [10.95, 51.44, 0.45, 1, 2.6]], steinorte: [[10.74, 50.94, 1.6]], steinhoehe: 320, erzhoehe: 320,
  /** Orte, nach denen neue Dörfer nicht heißen sollen. bild: eigenes Modell für ein Bauwerk */
  ohne: ['oberhof', 'lauscha'], bild: { wartburg: 'wartburg' },
  start: { bild: 'wartburg', titel: 'Willkommen auf der Wartburg', lage: [10.72, 51.02], nah: 26, text: 'Es ist das Jahr 1200, und du regierst als Landgraf über Thüringen. Auf der Wartburg singen Dichter, in Erfurt klingeln die Kassen. Siedler, Mönche und Händler warten auf deine Entscheidungen.', tipp: '<b>Tippe</b> dann auf ein leuchtendes Feld.' },
  text: { zweiter: 'Tippe auf den zweiten Ort.', wegfertig: 'Der Weg ist fertig.', gebietknopf: 'Gebiet gewinnen', gebietda: n => `${n} gehört jetzt zu deinem Land.`, menschen: 'Menschen in deinem Land', kauf: 'Händler kommen ins Land. Tippe oben auf Holz, Nahrung oder Stein, um etwas zu kaufen.' },
  gut: { nahrung: 'Dörfer ernten auf den Feldern ringsum. Mühlen und Klöster helfen. Was nicht in den Speicher passt, kaufen Händler.', holz: 'Roden bringt sofort Holz, Holzfäller liefern jedes Jahr.', stein: 'Steinbrüche liefern jedes Jahr. Es gibt sie nur im Hügelland und Gebirge.', silber: 'Silber kommt aus Steuern, Bergwerken, Waid und Handel zwischen Städten.' },
  sieg: (jahre, ew, staedte, doerfer) => ['Ein blühendes Land', `<p>In ${jahre} Jahren hast du aus der Landgrafschaft ein großes Land gemacht. ${ew} Menschen leben in ${staedte} Städten und ${doerfer} Dörfern.</p><p>Du kannst weiterbauen, so lange du magst.</p>`],
};

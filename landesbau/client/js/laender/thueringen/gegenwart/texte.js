// Alle Texte und Werte der Gegenwart, die nur zu Thüringen passen. Die Regeln in gegenwart/ sind für alle Länder gleich.
export const TEXTE = {
  art: {
    see: { kurz: 'aus einer leeren Grube', tipp: 'Tippe auf eine leere Grube. Sie läuft voll Wasser.' }, sonne: { tipp: 'Tippe auf ein freies Feld. In leeren Gruben ist auch Platz.' },
    park: { name: 'Landschaftspark', knopf: 'Park', kosten: { geld: 75 }, kurz: 'heilt eine alte Halde', tipp: 'Tippe auf eine alte Halde. Alles Giftige wird zugedeckt, dann wächst Gras darüber.' },
  },
  bahn: 'Stadtbahn', beginn: 'Deutschland ist wieder ein Land, und Thüringen gibt es auch wieder.',
  /** So viele Menschen müssen von neuer Arbeit leben, bevor die nächste Region dazukommt. kraft: Strom je Kohlekraftwerk im Jahr */
  gebietab: [20000, 50000, 90000], kraft: 45, ohne: [],
  /** In dieser Reihenfolge schlägt die Karte neue Regionen vor; seen: dort liegen die meisten Gruben */
  reihe: [1, 2, 3], seen: 3, gaeste: 'Gäste an Seen und in Parks',
  /** Mitte der Stadt (sonst eine Kirche; ein Paar wechselt im Monat wechsel), Wahrzeichen [Ort, Modell, Größe] */
  bauten: { erfurt: 'erfurtdom', gotha: 'schloss', weimar: 'schloss', altenburg: 'schloss', rudolstadt: 'schloss', meiningen: 'schloss', sondershausen: 'schloss', greiz: 'schloss' }, wechsel: 1e9, vorn: [['jena', 'jentower', 1], ['oberhof', 'schanze', 0.8], ['unterwellenborn', 'kulturpalast', 0.7]],
  start: { bild: 'altwerk', titel: 'Alles wird anders', lage: [11.03, 50.99], nah: 26, text: 'Es ist der Herbst 1990. Seit ein paar Tagen ist Deutschland wieder ein Land, und Thüringen gibt es auch wieder. Alle dürfen reisen, wählen und sagen, was sie denken. Aber die alten Fabriken schließen, und viele ziehen fort. Du planst die Mitte von Thüringen und sorgst dafür, dass es sich lohnt zu bleiben.', tipp: '<b>Tippe</b> dann auf ein leuchtendes Feld oder, für Autobahnen, auf zwei Städte.' },
  text: { zweiter: 'Tippe auf die zweite Stadt.', wegfertig: 'Die Autobahn ist frei. Bitte anschnallen!', gebietknopf: 'Region übernehmen', gebietda: n => `${n}: Hier planst du jetzt auch.`, menschen: 'Menschen mit neuer Arbeit', kauf: 'Strom und Wissen kannst du jetzt auch zukaufen. Tippe dafür oben auf den Vorrat.', fremd: 'Hier planst du noch nicht' },
  gut: { geld: 'Geld kommt aus Steuern, Firmen und von Gästen an Seen und in Parks. Strom und Wissen, die nicht mehr in den Speicher passen, werden verkauft.', strom: 'Strom kommt aus Kohlekraftwerken, Windparks und Solarparks. Ist er alle, laufen die Fabriken nur halb.', wissen: 'Wissen kommt aus Forschungsinstituten. Du brauchst es für moderne Fabriken, Windparks, Solarparks und schnelles Internet.' },
  /** Alles über die Löcher, aus denen Seen werden */
  loch: {
    nur: 'Ein Badesee entsteht nur in einer leeren Grube.', noch: jahr => `Hier wird noch gebaggert, etwa bis ${jahr}.`, leer: name => `${name}: Hier wird nicht mehr gebaggert. Aus dem Loch kann ein See werden.`, see: name => `${name}: Das Loch läuft voll Wasser.`, sonne: name => `${name}: Hier entsteht ein Solarpark.`, keinsee: 'Die leere Grube wird dann kein See mehr.',
    keins: 'Gerade ist keine Grube leer. Tippe auf eine Grube, um zu sehen, wie lange dort noch gebaggert wird, oder übernimm die nächste Region.', was: 'Bagger', alle: 'sind fort', still: 'stillgelegte Grube', offen: 'hier wird gebaggert',
  },
  sieg: (datum, staedte, ew, arbeit, stat, ohnekohle) => ['Du bist in der Gegenwart', `<p>Es ist der ${datum}. In deinen ${staedte} Städten leben ${ew} Menschen, ${arbeit} davon von neuer Arbeit. Aus Gruben sind ${stat.seen} Seen geworden und aus Halden ${stat.parks} Parks${ohnekohle ? ', und kein Kohlekraftwerk läuft mehr' : ''}.</p><p class="wissen">Was als Nächstes kommt, steht in keinem Geschichtsbuch. Das entscheiden die Menschen, die jetzt hier leben.</p><p>Du kannst weiterbauen, so lange du magst.</p>`],
};

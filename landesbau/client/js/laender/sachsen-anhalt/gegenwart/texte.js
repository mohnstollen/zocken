// Alle Texte und Werte der Gegenwart, die nur zu Sachsen-Anhalt passen. Die Regeln in gegenwart/ sind für alle Länder gleich.
export const TEXTE = {
  art: {
    park: { name: 'Landschaftspark', knopf: 'Park', kosten: { geld: 75 }, kurz: 'heilt eine giftige Grube', tipp: 'Tippe auf eine alte Halde oder Giftgrube. Alles wird zugedeckt, dann wächst Gras darüber.' },
    aue: { name: 'Auwald', knopf: 'Auwald', kosten: { geld: 85 }, kurz: 'gibt dem Fluss Platz', tipp: 'Tippe auf ein Feld an einem großen Fluss, weit weg von Häusern. Der Kreis zeigt, welche Städte er schützt.' },
  },
  bahn: 'Stadtbahn', beginn: 'Deutschland ist wieder ein Land, und Sachsen-Anhalt gibt es auch wieder.',
  /** So viele Menschen müssen von neuer Arbeit leben, bevor die nächste Region dazukommt. kraft: Strom je Kohlekraftwerk im Jahr */
  gebietab: [25000, 75000, 130000], kraft: 45, ohne: [],
  /** In dieser Reihenfolge schlägt die Karte neue Regionen vor; seen: dort liegen die meisten Gruben */
  reihe: [1, 3, 2], seen: 1, gaeste: 'Gäste an Seen und in Parks',
  /** Mitte der Stadt (sonst eine Kirche; ein Paar wechselt im Monat wechsel), Wahrzeichen [Ort, Modell, Größe] */
  bauten: { magdeburg: 'mdom', halle: 'marktkirche', naumburg: 'naumdom', merseburg: 'mersedom', halberstadt: 'halberdom', havelberg: 'havdom', quedlinburg: 'stift', wittenberg: 'thesen', wernigerode: 'whrschloss', dessau: 'bauhaus', koethen: 'schloss', bernburg: 'schloss', ballenstedt: 'schloss', blankenburg: 'schloss', weissenfels: 'schloss', zeitz: 'schloss', stolberg: 'schloss', moeckern: 'schloss', letzlingen: 'schloss', tangerhuette: 'schloss', zerbst: 'nikolairuine' }, wechsel: 1e9, vorn: [['halle', 'scheiben', 0.8], ['magdeburg', 'jahrtausendturm', 1], ['eisleben', 'kegel', 0.75], ['sangerhausen', 'kegel', 0.75], ['bitterfeld', 'kulturpalast', 0.7], ['zielitz', 'kalihalde', 0.95], ['leuna', 'chemie', 0.85], ['thale', 'seilbahn', 0.9]],
  start: { bild: 'altwerk', titel: 'Alles wird anders', lage: [11.95, 51.37], nah: 25, film: ['Es ist der Herbst 1990. Seit ein paar Tagen ist Deutschland wieder ein Land. Alle dürfen reisen, wählen und sagen, was sie denken.', 'Aber die großen Chemiewerke schließen, und viele ziehen fort. Du planst Halle und den Süden und sorgst dafür, dass es sich lohnt zu bleiben.'] },
  text: { zweiter: 'Tippe auf die zweite Stadt.', wegfertig: 'Die Autobahn ist frei. Bitte anschnallen!', gebietknopf: 'Region übernehmen', gebietda: n => `${n}: Hier planst du jetzt auch.`, menschen: 'Menschen mit neuer Arbeit', kauf: 'Strom und Wissen kannst du jetzt auch zukaufen. Tippe dafür oben auf den Vorrat.', fremd: 'Hier planst du noch nicht' },
  gut: { geld: 'Geld kommt aus Steuern, Firmen und von Gästen an Seen und in Parks. Strom und Wissen, die nicht mehr in den Speicher passen, werden verkauft.', strom: 'Strom kommt aus Kohlekraftwerken, Windparks und Solarparks. Ist er alle, laufen die Fabriken nur halb.', wissen: 'Wissen kommt aus Forschungsinstituten. Du brauchst es für moderne Fabriken, Windparks, Solarparks und schnelles Internet.' },
  /** Alles über die Löcher, aus denen Seen werden */
  loch: {
    nur: 'Ein Badesee entsteht nur in einem leeren Tagebau.', noch: jahr => `Hier wird noch Kohle gefördert, etwa bis ${jahr}.`, leer: name => `${name}: Hier wird keine Kohle mehr gefördert. Aus dem Loch kann ein See werden.`, see: name => `${name}: Das Loch läuft voll Wasser.`, sonne: name => `${name}: Hier entsteht ein Solarpark.`, keinsee: 'Der leere Tagebau wird dann kein See mehr.',
    keins: 'Gerade ist kein Tagebau leer. Tippe auf einen Tagebau, um zu sehen, wie lange er noch läuft, oder übernimm die nächste Region.', was: 'Kohle', alle: 'alle', still: 'stillgelegter Tagebau', offen: 'hier wird Braunkohle gefördert',
  },
  sieg: (datum, staedte, ew, arbeit, stat, ohnekohle) => ['Du bist in der Gegenwart', `<p>Es ist der ${datum}. In deinen ${staedte} Städten leben ${ew} Menschen, ${arbeit} davon von neuer Arbeit. Aus Gruben sind ${stat.seen} Seen geworden und aus giftigem Schlamm ${stat.parks} Parks${ohnekohle ? ', und kein Kohlekraftwerk läuft mehr' : ''}.</p><p class="wissen">Was als Nächstes kommt, steht in keinem Geschichtsbuch. Das entscheiden die Menschen, die jetzt hier leben.</p><p>Du kannst weiterbauen, so lange du magst.</p>`],
};

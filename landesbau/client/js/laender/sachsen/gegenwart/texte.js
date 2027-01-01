// Alle Texte und Werte der Gegenwart, die nur zu Sachsen passen. Die Regeln in gegenwart/ sind für alle Länder gleich.
import { am } from './kalender.js';
export const TEXTE = {
  art: {}, bahn: 'S-Bahn', beginn: 'Deutschland ist wieder ein Land, und den Freistaat Sachsen gibt es auch wieder.',
  /** So viele Menschen müssen von neuer Arbeit leben, bevor die nächste Region dazukommt. kraft: Strom je Kohlekraftwerk im Jahr */
  gebietab: [25000, 80000, 160000], kraft: 65, ohne: ['moritzburg'],
  /** In dieser Reihenfolge schlägt die Karte neue Regionen vor; seen: dort liegen die meisten Tagebaue */
  reihe: [1, 2, 3], seen: 3, gaeste: 'Gäste an den Seen',
  /** Mitte der Stadt (sonst eine Kirche; ein Paar wechselt im Monat wechsel), Wahrzeichen [Ort, Modell, Größe] */
  bauten: { dresden: ['ruine', 'frauenkirche'], meissen: 'dom', schellenberg: 'schloss', muskau: 'schloss' }, wechsel: am(2005, 10), vorn: [['chemnitz', 'marx', 0.8], ['leipzig', 'uniriese', 1], ['leipzig', 'voelki', 0.8]],
  start: { bild: 'altwerk', titel: 'Alles wird anders', lage: [12.45, 51.27], nah: 26, text: 'Es ist der Herbst 1990. Seit ein paar Tagen ist Deutschland wieder ein Land, und Sachsen gibt es auch wieder. Alle dürfen reisen, wählen und sagen, was sie denken. Aber die alten Fabriken schließen, und viele ziehen fort. Du planst die Region Leipzig und sorgst dafür, dass es sich lohnt zu bleiben.', tipp: '<b>Tippe</b> dann auf ein leuchtendes Feld oder, für Autobahnen, auf zwei Städte.' },
  text: { zweiter: 'Tippe auf die zweite Stadt.', wegfertig: 'Die Autobahn ist frei. Bitte anschnallen!', gebietknopf: 'Region übernehmen', gebietda: n => `${n}: Hier planst du jetzt auch.`, menschen: 'Menschen mit neuer Arbeit', kauf: 'Strom und Wissen kannst du jetzt auch zukaufen. Tippe dafür oben auf den Vorrat.', fremd: 'Hier planst du noch nicht' },
  gut: { geld: 'Geld kommt aus Steuern, Firmen und von Gästen an den Seen. Strom und Wissen, die nicht mehr in den Speicher passen, werden verkauft.', strom: 'Strom kommt aus Kohlekraftwerken, Windparks und Solarparks. Ist er alle, laufen die Fabriken nur halb.', wissen: 'Wissen kommt aus Forschungsinstituten. Du brauchst es für moderne Fabriken, Windparks, Solarparks und schnelles Internet.' },
  /** Alles über die Löcher, aus denen Seen werden */
  loch: {
    nur: 'Ein Badesee entsteht nur in einem leeren Tagebau.', noch: jahr => `Hier wird noch Kohle gefördert, etwa bis ${jahr}.`, leer: name => `${name}: Hier wird keine Kohle mehr gefördert. Aus dem Loch kann ein See werden.`, see: name => `Der ${name} läuft voll Wasser.`, sonne: name => `Im ${name} entsteht ein Solarpark.`, keinsee: 'Der leere Tagebau wird dann kein See mehr.',
    keins: 'Gerade ist kein Tagebau leer. Tippe auf einen Tagebau, um zu sehen, wie lange er noch läuft, oder übernimm die nächste Region.', was: 'Kohle', alle: 'wird nicht mehr gebraucht', still: 'stillgelegter Tagebau', offen: 'Braunkohle',
  },
  sieg: (datum, staedte, ew, arbeit, stat, ohnekohle) => ['Du bist in der Gegenwart', `<p>Es ist der ${datum}. In deinen ${staedte} Städten leben ${ew} Menschen, ${arbeit} davon von neuer Arbeit. Aus Tagebauen sind ${stat.seen} Seen geworden${ohnekohle ? ', und kein Kohlekraftwerk läuft mehr' : ''}.</p><p class="wissen">Was als Nächstes kommt, steht in keinem Geschichtsbuch. Das entscheiden die Menschen, die jetzt hier leben.</p><p>Du kannst weiterbauen, so lange du magst.</p>`],
};

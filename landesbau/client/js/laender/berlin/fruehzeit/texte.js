import { LAND } from '../land.js';
// Alle Texte und Werte der Frühzeit, die nur zu Berlin passen: Die Sprewanen in Köpenick leben auf dem Wasser und bauen Boote. Am Ende erobert der Markgraf die Burg Spandau. Die Regeln in fruehzeit/ sind für alle Länder gleich.
export const TEXTE = {
  art: {
    fischer: { tipp: 'Tippe auf einen See oder Fluss nah bei einem Ort. Die Havel, die Dahme und der Müggelsee geben am meisten.' },
    siede: { name: 'Bootsbauer', knopf: 'Boote', kosten: { nahrung: 20, holz: 25 }, kurz: 'Kähne zum Tauschen', tipp: 'Hier fährt jeder mit dem Kahn. Tippe auf das Ufer eines Sees oder breiten Flusses, nah bei einem Ort.' },
    ofen: { tipp: 'Erz liegt in feuchten Wiesen am Wasser. Für die Holzkohle muss Wald in der Nähe sein.' },
  },
  worte: { siedeplatz: 'Bootsbauer brauchen einen See oder einen breiten Fluss.', siedenah: 'Zu nah an den nächsten Bootsbauern.', siedegut: 'Kähne', siedeholz: 'für die Kähne', wasser: 'Hier ist kein See und kein größerer Fluss.', keinerz: 'Hier gibt es kein Erz. Suche in den nassen Wiesen am Wasser.', hinter: 'Räuber ziehen durchs Land. Aber alle sitzen sicher hinter den Wällen.' },
  /** Boote baut man an Seen und breiten Flüssen */
  ufer: true,
  bild: { siede: 'bootsplatz', quelle: 'moorsee' }, brennholz: 'Holz für Öfen und Kähne',
  fertig: { siede: 'Der erste Kahn schwimmt. Er leckt nur ein bisschen.', hain: 'Der Hain ist geweiht. Am Abend brennt dort ein Feuer.' },
  nirgends: { siede: 'Dafür muss ein Ort nah an einem See oder breiten Fluss liegen.' },
  stufen: ['Weiler', 'Großes Dorf', 'Burgort'], ausbau: ['Handwerker ansiedeln', 'Zum Burgort ausbauen'],
  /** holz: Ertrag je Waldfeld neben einem Ort; lichtung: so viele Äcker hat jeder Ort zu Beginn; sand: im Kiefernwald ist der Boden mager; gutboden: [Länge, Breite, Stauchung x, y, Radius]; niederung: bis zu dieser Höhe gibt es Wiesenerz */
  holz: 2, lichtung: 4, grundboden: 1.1, sand: LAND.kiefern, gutboden: LAND.gutboden, niederung: 60,
  /** Die Insel in der Havel, auf der heute die Zitadelle Spandau steht [Länge, Breite] */
  felsort: [13.2200, 52.5412],
  urwald: 'Im großen Sumpf siedelt niemand. Zu nass, zu dunkel, zu viele Mücken.', wildroden: 'So tief im Sumpfwald rodet noch niemand.', felsen: 'Diese Insel bleibt frei. Sie ist sumpfig, aber man sieht von hier jedes Boot.', wallfehlt: 'Dafür muss gleich nebenan ein Burgwall stehen.',
  fern: 'Honig und Felle aus dem Sumpfwald', gaben: 'Geschenke an die Verbündeten', abgaben: 'Abgaben an den Markgrafen', beginn: 'Auf der Insel Kopanica wird der Burgwall ausgebessert.',
  notiz: { wall: 'Ein neuer Burgwall schützt das Land.', hain: 'Ein Hain wird geweiht.', siede: 'Der erste Kahn gleitet ins Wasser.', stufe: n => `${n} wird zum Burgort.`, wild: 'Zeidler ziehen in den großen Sumpf.', bund: n => `Bündnis geschlossen: ${n}.` },
  orakel: { voll: 'Zwei Kraniche landen am Teufelssee und tanzen. Das wird ein gutes Jahr!', blut: 'Die Kraniche kreisen und fliegen erschrocken weiter! Im Herbst droht ein Überfall. Schützt eure Orte mit Burgwällen.', still: 'Am Teufelssee quakt nur ein Frosch. Ein gewöhnliches Jahr beginnt.' },
  quelle: { bild: 'moorsee', sub: 'Ein schwarzer See im Moor', voll: 'die Kraniche tanzen', blut: 'die Kraniche fliehen', still: 'ein Frosch quakt', text: 'Um diesen See ranken sich viele Sagen. In einer ist hier ein Schloss im Moor versunken, und in manchen Nächten steigt eine Prinzessin aus dem Wasser. Ob die Sprewanen hier wirklich zu ihren Göttern beteten, weiß niemand. Das Orakel mit den Kranichen ist erfunden. Aber im März kommen sie tatsächlich aus dem Süden zurück.' },
  ende: {
    sitz: 'spandau', sitzname: 'Verlassener Burgwall', burgname: 'Neue Burg Spandau', notiz: 'Der Markgraf nimmt das Land an der Havel. Fürst Jaxa entkommt nach Kopanica.',
    brand: ['Erobert im Sommer 1157', 'Mehr als 400 Jahre lang stand hier eine Burg der Heveller. Dann bauten die neuen Herren weiter nördlich, und die alte Insel wurde verlassen. Forscher haben hier Häuser, Brücken und Werkstätten ausgegraben.'],
    burg: ['Burg des Markgrafen', 'Auf dieser Insel baute der Markgraf eine neue Burg. 1197 steht ihr Name zum ersten Mal in einer Urkunde: Spandowe. Heute ist hier die Zitadelle. Die Orte an der Havel geben jetzt jedes Jahr ein Fünftel ihrer Tauschwaren ab.'],
  },
  start: { bild: 'wall', titel: 'Willkommen bei den Sprewanen', lage: [13.6, 52.44], nah: 24, film: ['Es ist das Jahr 1110. Berlin gibt es noch nicht. Überall sind Seen, Sumpf und Kiefernwald.', 'Dein Stamm wohnt an Spree und Dahme, rund um die Inselburg Kopanica. Achte auf den Teufelssee: Im März verraten dort die Kraniche, was das Jahr bringt.'] },
  text: { zweiter: 'Tippe auf den zweiten Ort.', wegfertig: 'Der Pfad ist frei.', gebietknopf: 'Geschenke schicken', gebietda: n => n === 'Der große Sumpf' ? 'Zeidler ziehen in den großen Sumpf.' : `${n} und die Sprewanen sind nun verbündet.`, menschen: 'Burgbezirke', fremd: 'Gehört noch nicht zu deinem Bündnis', kauf: 'Händler aus der Ferne sind da. Tippe oben auf Nahrung, Holz oder Eisen, um etwas einzutauschen.', kaufen: 'eintauschen', kasse: 'zum Tauschen', bruecke: ['eine Furt', 'Furten'] },
  gut: { nahrung: 'Weiler ernten auf den Feldern ringsum, Fischer helfen. Eine gute Ernte kündigt sich im März am Teufelssee an. Was nicht in den Speicher passt, tauschen Händler ein.', holz: 'Roden bringt sofort Holz. Orte am Waldrand holen sich dort jedes Jahr welches, solange der Wald steht.', eisen: 'Eisen kommt aus Rennöfen. Das Erz liegt als rostige Klumpen in den nassen Wiesen, gleich unter dem Gras.', ware: 'Getauscht wird mit Kähnen, Honig, Wachs, Fellen und Fisch. Dafür bringen die Händler Salz, Tuch und Silber.' },
  /** In dieser Reihenfolge schlägt der Hinweis neue Gebiete vor. bezirke: So viele Burgbezirke braucht es für das nächste */
  reihe: [1, 3, 2, 4], bezirke: [4, 5, 7, 9], bezirk: ['Bezirk', 'Bezirke'], wallda: 'Der Burgwall steht. Hier seid ihr sicher.', wallnah: 'Burgwall in der Nähe', ausgebaut: n => `${n} ist jetzt ein Burgort.`,
  heute: 'Diesen slawischen Namen gibt es hier noch heute.', echt: j => `Der Name ist slawisch. In einer Urkunde steht er zuerst ${j}.`, alt: 'Diesen Namen gibt es hier noch heute. Er ist slawisch. Wie alt der Ort wirklich ist, weiß man nicht genau.',
  sieg: (ew, n) => ['Eine neue Zeit an Spree und Havel', `<p>${ew} Menschen leben in ${n} Orten. An der Havel herrscht jetzt ein Markgraf. Fürst Jaxa sitzt tropfnass in Kopanica und erzählt jedem die Geschichte mit dem Pferd.</p><p>Bald kommen Bauern aus dem Westen, und die Familien vermischen sich. Viele slawische Namen sind geblieben: Pankow, Steglitz, Köpenick, Spandau. Und an der Furt im Sumpf entsteht eine Stadt, die auch so einen Namen trägt: Berlin.</p><p>Du kannst weiterbauen, so lange du magst.</p>`],
};

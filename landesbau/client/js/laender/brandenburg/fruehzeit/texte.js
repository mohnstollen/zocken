import { LAND } from '../land.js';
// Alle Texte und Werte der Frühzeit, die nur zu Brandenburg passen: Die Stämme an Havel und Spree zahlen dem König von Anfang an Tribut. Am Ende befreien sie sich. Die Regeln in fruehzeit/ sind für alle Länder gleich.
export const TEXTE = {
  art: {
    fischer: { tipp: 'Tippe auf einen See oder Fluss nah bei einem Ort. Breite Flüsse und Seen geben mehr.' },
    siede: { name: 'Teerschweler', kosten: { nahrung: 20, holz: 20 }, kurz: 'Teer und Pech zum Tauschen', tipp: 'Teer kommt aus Kiefern. Tippe auf ein helles Feld am Kiefernwald, nah bei einem Ort.' },
    ofen: { tipp: 'Erz liegt in feuchten Wiesen am Wasser. Für die Holzkohle muss Wald in der Nähe sein.' },
  },
  worte: { siedeplatz: 'Teerschweler brauchen ein freies Feld mit viel Kiefernwald ringsum.', siedenah: 'Zu nah an den nächsten Teerschwelern.', siedegut: 'Teer und Pech', siedeholz: 'für die Teergruben', wasser: 'Hier ist kein See und kein größerer Fluss.', keinerz: 'Hier gibt es kein Erz. Suche in den nassen Wiesen am Wasser.', hinter: 'Räuber ziehen durchs Land. Aber alle sitzen sicher hinter den Wällen.' },
  bild: { siede: 'teerofen', quelle: 'triglaw' }, brennholz: 'Holz für Öfen und Teergruben',
  fertig: { siede: 'Aus der Grube tropft der erste schwarze Teer.', hain: 'Der Hain ist geweiht. Am Abend brennt dort ein Feuer.' },
  /** So viele Felder Kiefernwald braucht ein Teerschweler ringsum */
  teer: 3,
  nirgends: { siede: 'Dafür muss ein freies Feld am Kiefernwald liegen, nah bei einem Ort.' },
  stufen: ['Weiler', 'Großes Dorf', 'Burgort'], ausbau: ['Handwerker ansiedeln', 'Zum Burgort ausbauen'],
  /** Besonders guter Boden: Uckermark, Nauener Platte, Oderbruchrand und Luckauer Becken als Ellipsen [Länge, Breite, Stauchung x, y, Radius]; bis zu welcher Höhe es Wiesenerz gibt; holz: Ertrag je Waldfeld neben einem Ort; lichtung: so viele Äcker hat jeder Ort zu Beginn; sand: im Kiefernwald ist der Boden mager */
  holz: 2, lichtung: 4, grundboden: 1.24, sand: LAND.kiefern, gutboden: LAND.gutboden, niederung: 100,
  /** Platz für die Kirche des Bischofs [Länge, Breite] */
  felsort: [12.60, 52.43],
  urwald: 'Im großen Wald siedelt niemand. Die Höhen sind trocken, und Wasser gibt es kaum.', wildroden: 'So tief im großen Wald rodet noch niemand.', felsen: 'Dieser Platz neben der Burg bleibt frei.', wallfehlt: 'Dafür muss gleich nebenan ein Burgwall stehen.',
  fern: 'Honig und Felle aus dem großen Wald', gaben: 'Geschenke an die Verbündeten', abgaben: 'Tribut an den König', beginn: 'Fürst Tugumir übergibt die Brennabor dem König. Ab jetzt zahlt ihr Tribut.',
  notiz: { wall: 'Ein neuer Burgwall schützt das Land.', hain: 'Ein Hain wird geweiht.', siede: 'Die erste Teergrube qualmt.', stufe: n => `${n} wird zum Burgort.`, wild: 'Zeidler ziehen in den großen Wald.', bund: n => `Bündnis geschlossen: ${n}.` },
  orakel: { voll: 'Das schwarze Pferd geht ruhig über alle Speere. Das wird ein gutes Jahr!', blut: 'Das Pferd stößt an einen Speer! Im Herbst droht ein Überfall. Schützt eure Orte mit Burgwällen.', still: 'Das Pferd bleibt stehen und frisst Gras. Ein gewöhnliches Jahr beginnt.' },
  quelle: { bild: 'triglaw', sub: 'Hier fragt man den Gott Triglaw', voll: 'das Pferd geht ruhig', blut: 'das Pferd stößt an', still: 'das Pferd frisst Gras', text: 'Triglaw heißt Dreikopf. Ein Bild von ihm stand hier noch um 1150, so steht es in einer alten Chronik. Das Pferd, das man über Speere führte, ist aus einem anderen Tempel in Stettin überliefert. Ob es das hier auch gab, weiß niemand.' },
  ende: {
    tribut: true, sitz: 'brandenburg', sitzname: 'Abgebrannte Bischofskirche', notiz: 'Die Stämme vertreiben Markgraf und Bischof. Der Tribut ist abgeschafft.',
    kirche: ['Kirche des Bischofs', 'Gebaut im Auftrag des Königs', 'Im Jahr 948 richtete König Otto an der Havel zwei Bistümer ein, eines hier und eines in Havelberg. Die Kirche war wohl klein und aus Holz. Die meisten Leute blieben bei ihren alten Göttern.'],
    brand: ['Zerstört im Juli 983', 'Nach dem Aufstand kam fast 200 Jahre lang kein Bischof mehr hierher. Sie nannten sich weiter Bischof von Brandenburg, wohnten aber sicher hinter der Elbe.'],
  },
  start: { bild: 'wall', titel: 'Willkommen bei den Hevellern', lage: [12.75, 52.46], nah: 27, film: ['Es ist das Jahr 940. Überall glitzert Wasser, und mitten in der Havel liegt die Burg Brennabor.', 'Ihr Fürst Tugumir hat sie gerade dem König der Sachsen übergeben. Darum geht jetzt jedes Jahr ein Fünftel eurer Tauschwaren an ihn. Mach das Beste daraus! Achte auf den Harlungerberg: Jeden März zeigt dort ein schwarzes Pferd, was das Jahr bringt.'] },
  text: { zweiter: 'Tippe auf den zweiten Ort.', wegfertig: 'Der Pfad ist frei.', gebietknopf: 'Geschenke schicken', gebietda: n => n === 'Der große Wald' ? 'Zeidler ziehen in den großen Wald.' : `${n} und Havelland sind nun verbündet.`, menschen: 'Burgbezirke', fremd: 'Gehört noch nicht zu deinem Bündnis', kauf: 'Händler aus der Ferne sind da. Tippe oben auf Nahrung, Holz oder Eisen, um etwas einzutauschen.', kaufen: 'eintauschen', kasse: 'zum Tauschen', bruecke: ['eine Furt', 'Furten'] },
  gut: { nahrung: 'Weiler ernten auf den Feldern ringsum, Fischer helfen. Eine gute Ernte kündigt sich im März auf dem Harlungerberg an. Was nicht in den Speicher passt, tauschen Händler ein.', holz: 'Roden bringt sofort Holz. Orte am Waldrand holen sich dort jedes Jahr welches, solange der Wald steht.', eisen: 'Eisen kommt aus Rennöfen. Das Erz liegt als rostige Klumpen in den nassen Wiesen, gleich unter dem Gras.', ware: 'Getauscht wird mit Honig, Wachs, Fellen, Teer und Tüchern. Ein Fünftel davon holt jedes Jahr der König.' },
  /** In dieser Reihenfolge schlägt der Hinweis neue Gebiete vor. bezirke: So viele Burgbezirke braucht es für das nächste */
  reihe: [1, 2, 3, 4], bezirke: [4, 5, 7, 9], bezirk: ['Bezirk', 'Bezirke'], wallda: 'Der Burgwall steht. Hier seid ihr sicher.', wallnah: 'Burgwall in der Nähe', ausgebaut: n => `${n} ist jetzt ein Burgort.`,
  heute: 'Diesen slawischen Namen gibt es hier noch heute.', echt: j => `Der Name ist slawisch. In einer Urkunde steht er zuerst ${j}.`, alt: 'Diesen Namen gibt es hier noch heute. Er ist slawisch. Wie alt der Ort wirklich ist, weiß man nicht genau.',
  sieg: (ew, n) => ['Das Land an der Havel ist frei', `<p>${ew} Menschen leben in ${n} Orten. Der Markgraf ist fort, und niemand zahlt mehr Tribut. Abends erzählt man am Wasser, wie schnell er laufen konnte.</p><p>Fast 200 Jahre lang blieben die Stämme zwischen Elbe und Oder ihre eigenen Herren. Viele ihrer Namen gibt es noch, auch Potsdam, Cottbus und Berlin.</p><p>Du kannst weiterbauen, so lange du magst.</p>`],
};

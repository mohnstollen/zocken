import { LAND } from '../land.js';
// Alle Texte und Werte der Industriezeit, die nur zu Berlin passen: Die Kohle kommt mit dem Kahn, das Bier aus dem Berg und der Strom aus Berlin. Die Regeln in industrie/ sind für alle Länder gleich.
export const TEXTE = {
  /** In Berlin ist ein Ort keine eigene Stadt. So heißen die Orte in allen Sätzen, die für alle Länder gleich sind. */
  teil: 'Ort',
  stufen: ['Kleiner Ort', 'Ort mit Arbeiterviertel', 'Ort mit Gaslicht', 'Großstadt'],
  art: {
    zeche: null,
    weberei: { name: 'Weberei', tipp: 'Tippe auf ein Feld vor einem Ort, mit Abstand zu den Häusern. An einem Bach oder Fluss läuft sie mit Wasserkraft.' },
    hafen: { name: 'Kohlenhafen', knopf: 'Hafen', kosten: { geld: 45, eisen: 10, ziegel: 10 }, kurz: 'bringt Kohle aus Schlesien', tipp: 'Tippe auf ein Feld an Spree, Havel oder einem Kanal, nah bei einem Ort. Kähne bringen die Kohle bis ans Ufer.' },
    eisenwerk: { name: 'Eisengießerei', knopf: 'Gießerei', kurz: 'Schienen und Säulen', tipp: 'Tippe auf ein Feld vor einem Ort, mit Abstand zu den Häusern. Eine Gießerei braucht viel Kohle.' },
    porzellan: { name: 'Brauerei', knopf: 'Brauerei', kosten: { geld: 60, ziegel: 30 }, kurz: 'Bier, Malz und Limonade', tipp: 'Bier braucht tiefe, kühle Keller. Die kann man nur auf einer Anhöhe graben, unten im Tal steht gleich das Wasser.' },
    zucker: { name: 'Rieselfeld', knopf: 'Rieselfeld', kosten: { geld: 55, ziegel: 30 }, kurz: 'macht aus Abwasser Gemüse', tipp: 'Rohre bringen das Abwasser hinaus aufs Feld. Tippe auf ein leuchtendes Feld vor einem Ort. Der Kreis zeigt, wem das hilft.' },
    werft: { name: 'Elektrofabrik', knopf: 'Elektro', kosten: { geld: 110, eisen: 40, ziegel: 50 }, kurz: 'Kabel, Motoren, Glühlampen', tipp: 'Tippe auf ein Feld an Spree, Havel oder einem Kanal, vor einem Ort mit 8.000 Menschen. Kähne bringen Kohle und Kupfer.' },
    talsperre: { name: 'Wasserwerk', kosten: { geld: 100, eisen: 25, ziegel: 50 }, tipp: 'Tippe auf ein Feld an einem Fluss oder See. Der Kreis zeigt, wie weit die Leitungen reichen.' },
    garten: { name: 'Laubenkolonie', knopf: 'Lauben', kurz: 'Grün für enge Straßen', tipp: 'Tippe auf ein Feld nah an einem großen Ort.' },
  },
  /** Was Werkzeuge im Jahr bringen, wenn es anders ist als in den anderen Ländern. weite: So viele Felder weit hilft ein Rieselfeld. keller: So hoch über dem Meer muss eine Brauerei stehen. */
  fabrik: { hafen: { geld: 4, kohle: 26, leute: 1500 }, zucker: { geld: 12, kohle: -4, leute: 2000 }, werft: { geld: 26, kohle: -6, eisen: -5, leute: 15000 } }, weite: { zucker: 7 }, keller: 42,
  /** Im April 1838 geht es los */
  jahr: 1838, ab: 3, beginn: 'Zwischen Berlin und Potsdam wird eine Eisenbahn gebaut.',
  /** Ab so vielen Menschen lohnt sich das erste Arbeiterviertel */
  klein: 3000,
  /** So viele Menschen passen je Ausbaustufe an einen Ort. Es gibt viele Orte dicht beieinander, darum wird keiner davon allein riesig. */
  wohnen: [9000, 60000, 220000, 450000],
  /** Flaches Land vor der Stadt, auf dem Abwasser gut versickert */
  ruebenland: [...LAND.gutboden, [13.14, 52.475, 1, 0.6, 8]],
  /** So viele Menschen müssen in deinen Orten leben, bevor die Bahn im nächsten Gebiet genehmigt wird. ohne: entsteht erst später, darum kein eigener Ort im Spiel */
  gebietab: [320000, 460000, 700000, 1000000], sperrhoehe: -99, ohne: ['friedenau', 'grunewald', 'westend', 'frohnau', 'karlshorst'],
  /** Ein Wasserwerk statt einer Talsperre, denn Berge gibt es hier nicht */
  wasser: { grund: 'Ein Wasserwerk braucht einen Fluss oder See.', nah: 'Zu nah am nächsten Wasserwerk.', posten: 'Lauben und Wasserwerke', notiz: 'Ein Wasserwerk pumpt sauberes Wasser in die Häuser.' },
  /** Die erste lange Strecke: von, nach. sonder: besondere Strecke zwischen diesen zwei Orten (alphabetisch) */
  strecke: ['mitte', 'zehlendorf'], sonder: { paar: 'friedrichshain,kreuzberg', ort: 'oberbaum', ziegel: 40, modell: 'hochbahn', gebiet: 0, plan: 'Hoch über der Straße und dann über die Spree: Das wird die erste U-Bahn in Deutschland.' },
  /** Was in der Mitte eines Ortes steht, sonst eine Kirche. werkbild: eigenes Modell für ein Werkzeug */
  bauten: { mitte: 'schlossbe', charlottenburg: 'charlschloss', spandau: 'marktkirche', koepenick: 'koepenickschloss', kreuzberg: 'kreuzbergdenkmal', neukoelln: 'rixdorf', britz: 'windmuehle', gatow: 'windmuehle', niederschoenhausen: 'gutshaus', friedrichsfelde: 'gutshaus', biesdorf: 'biesdorfschloss', tegel: 'tegelschloss', luebars: 'dorfbe', wartenberg: 'dorfbe', falkenberg: 'dorfbe', hellersdorf: 'dorfbe', bohnsdorf: 'dorfbe', rahnsdorf: 'dorfbe', mueggelheim: 'dorfbe', schmoeckwitz: 'dorfbe', ...Object.fromEntries(['schmargendorf', 'kladow', 'heiligensee', 'wittenau', 'reinickendorf', 'pankow', 'rosenthal', 'blankenfelde', 'buchholz', 'blankenburg', 'karow', 'heinersdorf', 'hohenschoenhausen', 'lichtenberg', 'marzahn', 'kaulsdorf', 'mahlsdorf', 'tempelhof', 'buckow', 'rudow', 'mariendorf', 'marienfelde', 'lichtenrade', 'dahlem'].map(o => [o, 'feldkirche'])) },
  werkbild: { ziegelei: 'ringofen', hafen: 'kohlenhafen', porzellan: 'brauerei', zucker: 'riesel', werft: 'siemens', talsperre: 'wasserwerk', maschinen: 'borsig', garten: 'lauben' }, rauch: an => ({ ziegelei: () => an(0, 2, 0, 0.55, 0.8), zucker: () => {}, porzellan: () => an(0.5, 1.7, -0.3, 0.55, 0.8), maschinen: () => an(0.6, 1.8, -0.5, 0.4, 0.9) }),
  /** So heißen die Zeilen in der Abrechnung */
  posten: { fabrik: 'Fabriken, Brauereien und Rieselfelder', zeche: 'Kohlenhäfen', eisen: 'Maschinen- und Elektrofabriken' },
  grund: { zeche: 'Hier liegt keine Kohle.', hafen: 'Kähne brauchen Spree, Havel oder einen Kanal.', werft: 'Eine Elektrofabrik braucht einen großen Fluss oder Kanal. Kähne bringen Kohle und Kupfer.', zucker: 'Hier geht das nicht gut. Ein Rieselfeld braucht flaches, offenes Land.', porzellan: 'Hier im Tal laufen die Keller voll Wasser. Suche weiter oben, zum Beispiel in Prenzlauer Berg.', kohleaus: 'Die Kohle ist aus, die Fabriken laufen nur halb. Baue einen Kohlenhafen.', eisenaus: 'Das Eisen ist aus, Maschinen- und Elektrofabriken laufen nur halb. Baue eine Eisengießerei.' },
  fertig: { hafen: 'Der erste Kahn aus Schlesien macht fest. Alle haben schwarze Hände.', eisenwerk: 'Das Eisen fließt in die Form. Draußen leuchtet der Himmel rot.', porzellan: 'Im Keller ist es kalt und dunkel. Genau richtig.', zucker: 'Es gluckert im Rohr. Der Kohl freut sich, die Nase nicht.', werft: 'Es knistert, es summt, und dann leuchtet die erste Lampe.', talsperre: 'Die Pumpen schnaufen. Bald kommt Wasser aus jedem Hahn.', ziegelei: 'Im Ofen wandert das Feuer im Kreis. Die ersten Ziegel sind fertig.', garten: 'Die ersten Lauben stehen. Jede hat eine Fahne.' },
  nirgends: { hafen: 'Dafür braucht es freies Ufer an Spree, Havel oder einem Kanal, nah bei einem Ort.', werft: 'Dafür braucht es freies Ufer an Spree, Havel oder einem Kanal und einen Ort mit 8.000 Menschen und freien Arbeitern.', maschinen: 'Dafür braucht es einen Ort mit 8.000 Menschen und freien Arbeitern.', talsperre: 'Dafür fehlt freies Ufer an einem Fluss oder See.', zucker: 'Dafür braucht es offenes Land und einen Ort mit freien Arbeitern, zum Beispiel auf dem Barnim oder dem Teltow.', porzellan: 'Dafür braucht es eine Anhöhe und einen Ort mit freien Arbeitern, zum Beispiel in Prenzlauer Berg.' },
  start: { bild: 'borsig', titel: 'Berlin gibt Dampf', lage: [13.36, 52.5], nah: 27, film: ['Es ist der Frühling 1838. Um Berlin läuft noch eine Mauer mit vierzehn Toren. Wer Mehl oder Fleisch hereinbringt, muss dort Steuern zahlen.', 'Vor dem Potsdamer Tor wird gehämmert: Hier soll die erste Eisenbahn in Preußen losfahren. Und vor dem Oranienburger Tor baut ein Zimmermann namens Borsig eine Fabrik. Los geht es!'], zwei: 'Tippe erst auf Berlin und dann auf Schöneberg.' },
  text: { verbinden: 'Zwei Orte verbinden', zweiter: 'Tippe auf den zweiten Ort.', wegfertig: 'Einsteigen bitte! Der erste Zug fährt.', gebietknopf: 'Genehmigen lassen', gebietda: n => `${n}: Hier darfst du jetzt bauen.`, menschen: 'Menschen in deinen Orten', kauf: 'Händler liefern jetzt auch Kohle, Eisen und Ziegel. Tippe dafür oben auf den Vorrat.' },
  gut: { geld: 'Geld bringen Fabriken, Brauereien, Fahrkarten und Steuern. Je mehr Orte am selben Netz hängen, desto mehr bringt die Bahn.', kohle: 'In Berlin liegt keine Kohle im Boden. Sie kommt mit dem Kahn aus Schlesien in deine Häfen. Ist sie alle, laufen die Fabriken nur halb.', eisen: 'Eisen braucht man für Schienen und Maschinen. Es kommt aus Gießereien oder vom Händler.', ziegel: 'Ziegeleien brennen Ziegel für Häuser und Fabriken. Was nicht ins Lager passt, wird billig verkauft.' },
  sieg: (jahr, orte, ew, bahnhoefe) => ['Groß-Berlin', `<p>Es ist das Jahr ${jahr}. In deinen ${orte} Orten leben ${ew} Menschen, ${bahnhoefe} haben einen Bahnhof.</p><p class="wissen">In Wirklichkeit wurden am 1. Oktober 1920 acht Städte, 59 Dörfer und 27 Gutsbezirke zu einer einzigen Stadt. Groß-Berlin hatte fast 3,9 Millionen Einwohner. Nur London und New York waren größer.</p><p>Du kannst weiterbauen, so lange du magst.</p>`],
};

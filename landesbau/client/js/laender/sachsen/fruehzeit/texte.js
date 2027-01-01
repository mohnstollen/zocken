// Alle Texte und Werte der Frühzeit, die nur zu Sachsen passen. Die Regeln in fruehzeit/ sind für alle Länder gleich.
export const TEXTE = {
  art: {}, stufen: ['Weiler', 'Großes Dorf', 'Burgort'], ausbau: ['Handwerker ansiedeln', 'Zum Burgort ausbauen'],
  /** Besonders guter Boden: Lommatzscher Pflege und Oberlausitz als Ellipsen [Länge, Breite, Stauchung x, y, Radius]; bis zu welcher Höhe es Sumpferz gibt; holz: Ertrag je Waldfeld neben einem Ort */
  holz: 2, gutboden: [[13.27, 51.2, 1, 1.2, 5], [14.4, 51.2, 0.6, 1, 3.4]], niederung: 175,
  urwald: 'Im Miriquidi siedelt noch lange niemand. Der Wald ist zu dicht, der Boden zu karg.', wildroden: 'So tief im Miriquidi rodet noch niemand.', felsen: 'Der Felsen über der Elbe bleibt frei.', wallfehlt: 'Dafür muss gleich nebenan ein Burgwall stehen.',
  fern: 'Pfad nach Böhmen', gaben: 'Geschenke an die Verbündeten', abgaben: 'Abgaben an den König', beginn: 'Die Alten der Daleminzier geben dir das Wort.',
  notiz: { wall: 'Ein neuer Burgwall schützt das Land.', hain: 'Ein Hain wird geweiht.', stufe: n => `${n} wird zum Burgort.`, wild: 'Zeidler ziehen in den Miriquidi.', bund: n => `Bündnis geschlossen: ${n}.` },
  orakel: { voll: 'Weizen, Hafer und Eicheln schwimmen auf der Quelle. Das wird ein gutes Jahr!', blut: 'Blut und Asche in der Quelle! Im Herbst droht ein Überfall. Schützt eure Orte mit Burgwällen.', still: 'Die heilige Quelle liegt still. Ein gewöhnliches Jahr beginnt.' },
  quelle: { bild: 'quelle', sub: 'Heilige Quelle der Glomaci', voll: 'Weizen und Hafer', blut: 'Blut und Asche', still: 'nichts zu sehen', text: 'Bischof Thietmar von Merseburg schrieb um 1015: Vor guten Jahren schwämmen hier Weizen, Hafer und Eicheln, vor einem Krieg Blut und Asche. Die Quelle lag bei Lommatzsch.' },
  ende: {
    sitz: 'gana', sitzname: 'Gana', burgname: 'Burg Meißen', notiz: 'König Heinrich lässt über der Elbe die Burg Meißen bauen.',
    brand: ['Verlassen seit dem Winter 929', 'Wo Gana genau lag, ist nicht ganz sicher. Viele Fachleute suchen es bei Stauchitz. Dort fand man verbrannte Erde und Reste eines mächtigen Walls.'],
    burg: ['Burg des Königs', 'Aus dieser Burg wurde die Stadt Meißen. Dein Bündnis zahlt jetzt jedes Jahr ein Fünftel seiner Tauschwaren an den König.'],
  },
  start: { bild: 'wall', titel: 'Willkommen bei den Daleminziern', lage: [13.28, 51.22], nah: 26, text: 'Es ist das Jahr 881. Fast überall ist Wald. Dein Stamm lebt in kleinen Weilern am Wasser, zwischen Elbe und Mulde. Vertraue auf die heilige Quelle: Jeden März zeigt sie, was das Jahr bringt.', tipp: '<b>Tippe</b> dann auf ein leuchtendes Feld.' },
  text: { zweiter: 'Tippe auf den zweiten Ort.', wegfertig: 'Der Pfad ist frei.', gebietknopf: 'Geschenke schicken', gebietda: n => n === 'Miriquidi' ? 'Zeidler ziehen in den Miriquidi.' : `${n} und Daleminzier sind nun Verbündete.`, menschen: 'Burgbezirke', fremd: 'Gehört noch nicht zu deinem Bündnis', kauf: 'Händler aus der Ferne sind da. Tippe oben auf Nahrung, Holz oder Eisen, um etwas einzutauschen.', kaufen: 'eintauschen', kasse: 'zum Tauschen', bruecke: ['eine Furt', 'Furten'] },
  gut: { nahrung: 'Weiler ernten auf den Feldern ringsum, Fischer helfen. Eine gute Ernte kündigt sich im März an der Quelle an. Was nicht in den Speicher passt, tauschen Händler ein.', holz: 'Roden bringt sofort Holz. Orte am Waldrand holen sich dort jedes Jahr welches, solange der Wald steht.', eisen: 'Eisen kommt aus Rennöfen. Erz gibt es nur in feuchten Niederungen an den Flüssen.', ware: 'Münzen benutzt hier niemand. Getauscht wird mit Honig, Wachs, Fellen, Töpfen und Tüchern.' },
  /** In dieser Reihenfolge schlägt der Hinweis neue Gebiete vor. bezirke: So viele Burgbezirke braucht es für das nächste */
  reihe: [2, 3, 1, 4], bezirke: [4, 6, 8, 10], bezirk: ['Bezirk', 'Bezirke'], wallda: 'Der Burgwall steht. Hier seid ihr sicher.', wallnah: 'Burgwall in der Nähe', ausgebaut: n => `${n} ist jetzt ein Burgort.`,
  heute: 'Diesen slawischen Namen gibt es hier noch heute.', echt: j => `Der Name ist slawisch. In einer Urkunde steht er zuerst ${j}.`, alt: 'Diesen Namen gibt es hier noch heute. Er ist slawisch. Wie alt der Ort wirklich ist, weiß man nicht genau.',
  sieg: (ew, n) => ['Die Burg fällt, die Dörfer bleiben', `<p>${ew} Menschen leben in ${n} Orten. Sie ernten weiter Hirse, fangen Fisch und erzählen an der Quelle ihre Geschichten.</p><p>Hunderte Orte in Sachsen tragen bis heute slawische Namen, auch Leipzig, Dresden und Chemnitz.</p><p>Du kannst weiterbauen, so lange du magst.</p>`],
};

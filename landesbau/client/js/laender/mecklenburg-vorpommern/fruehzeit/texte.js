import { LAND } from '../land.js';
// Alle Texte und Werte der Frühzeit, die nur zu Mecklenburg-Vorpommern passen: Die Ranen auf Rügen leben vom Meer, vom Bernstein und vom Handel. Am Ende erobern die Dänen Arkona. Die Regeln in fruehzeit/ sind für alle Länder gleich.
export const TEXTE = {
  art: {
    fischer: { kurz: 'Hering, Dorsch und Hecht', tipp: 'Tippe auf die Küste, einen See oder einen Fluss nah bei einem Ort.' },
    siede: { name: 'Bernsteinsammler', knopf: 'Bernstein', kosten: { nahrung: 30, holz: 10 }, kurz: 'Gold des Meeres zum Tauschen', tipp: 'Bernstein liegt nach jedem Sturm am Strand. Tippe auf ein Feld an der Küste, nah bei einem Ort.' },
    ofen: { tipp: 'Erz liegt in feuchten Wiesen am Wasser. Für die Holzkohle muss Wald in der Nähe sein.' },
    markt: { tipp: 'Händler kommen mit Schiffen. Tippe auf die Küste oder einen größeren Fluss, nah bei einem großen Dorf mit einem Pfad.' },
  },
  worte: { siedeplatz: 'Bernstein liegt nur an der Küste.', siedenah: 'Zu nah an den nächsten Bernsteinsammlern.', siedegut: 'Bernstein', wasser: 'Hier ist kein Meer, kein See und kein größerer Fluss.', handelsplatz: 'Händler brauchen die Küste oder einen größeren Fluss.', keinerz: 'Hier gibt es kein Erz. Suche in den nassen Wiesen am Wasser.', hinter: 'Fremde Schiffe liegen vor der Küste. Aber alle sitzen sicher hinter den Wällen.' },
  /** Bernstein gibt es an jeder Küste, und dort legen auch Händler an. Holz brauchen die Sammler nicht. */
  strand: true, siedeverbrauch: 0,
  bild: { siede: 'bernsteinkorb', markt: 'strandmarkt' }, brennholz: 'Holz für die Öfen',
  /** Diese Orte zählen als Burg und sehen anders aus */
  burgen: { arkona: 'arkona' },
  fertig: { siede: 'Im ersten Korb glitzern gelbe und braune Steine.', fischer: 'Die ersten Netze hängen zum Trocknen am Strand.', hain: 'Der Hain ist geweiht. Am Abend brennt dort ein Feuer.', markt: 'Die ersten Schiffe werden auf den Strand gezogen.' },
  nirgends: { siede: 'Dafür muss ein Ort nah an der Küste liegen.', markt: 'Mache zuerst ein Dorf an der Küste oder an einem größeren Fluss groß und verbinde es mit einem Pfad.' },
  stufen: ['Weiler', 'Großes Dorf', 'Burgort'], ausbau: ['Handwerker ansiedeln', 'Zum Burgort ausbauen'],
  /** holz: Ertrag je Waldfeld neben einem Ort; lichtung: so viele Äcker hat jeder Ort zu Beginn; sand: im Kiefernwald ist der Boden mager; gutboden: [Länge, Breite, Stauchung x, y, Radius]; niederung: bis zu dieser Höhe gibt es Wiesenerz */
  holz: 2, lichtung: 4, grundboden: 1.08, sand: LAND.kiefern, gutboden: LAND.gutboden, niederung: 60,
  urwald: 'Im großen Wald siedelt niemand. Der Boden ist zu sandig.', wildroden: 'So tief im großen Wald rodet noch niemand.', felsen: 'Dieser Hügel bleibt frei. Von hier sieht man über die ganze Insel.', wallfehlt: 'Dafür muss gleich nebenan ein Burgwall stehen.',
  fern: 'Honig und Felle aus dem großen Wald', gaben: 'Geschenke an die Verbündeten', abgaben: 'Abgaben an den König der Dänen', beginn: 'Die Nachbarn lassen sich taufen. Die Ranen vertrauen weiter auf Svantevit.',
  notiz: { wall: 'Ein neuer Burgwall schützt das Land.', hain: 'Ein Hain wird geweiht.', siede: 'Am Strand werden die ersten Körbe mit Bernstein voll.', stufe: n => `${n} wird zum Burgort.`, wild: 'Zeidler ziehen in den großen Wald.', bund: n => `Bündnis geschlossen: ${n}.` },
  orakel: { voll: 'Das weiße Pferd geht mit dem rechten Huf zuerst über die Speere. Das wird ein gutes Jahr!', blut: 'Das Pferd hebt zuerst den linken Huf! Im Herbst droht ein Überfall vom Meer. Schützt eure Orte mit Burgwällen.', still: 'Das Pferd bleibt stehen und frisst Gras. Ein gewöhnliches Jahr beginnt.' },
  quelle: { bild: 'schimmel', sub: 'Dieses Pferd gehört dem Gott Svantevit', voll: 'der rechte Huf zuerst', blut: 'der linke Huf zuerst', still: 'das Pferd frisst Gras', text: 'Auf diesem Pferd durfte nur der Priester reiten. Manchmal stand es morgens verschwitzt im Stall. Dann sagten die Leute, der Gott sei nachts damit in den Kampf geritten. All das hat der Däne Saxo Grammaticus aufgeschrieben. Wo die Weide lag, ist nicht bekannt.' },
  ende: {
    sitz: 'arkona', sitzname: 'Zerstörter Tempel', burgname: 'Burg von Fürst Jaromar', notiz: 'Arkona ist gefallen. Fürst Jaromar lässt sich taufen und gehorcht nun dem König der Dänen.',
    brand: ['Zerstört im Juni 1168', 'Die Dänen zogen das Götterbild mit Seilen aus dem Tempel, hackten es klein und kochten damit ihr Essen. Aus dem Holz ihrer Wurfmaschinen bauten sie gleich daneben eine Kirche. Von der Burg steht heute nur noch ein Teil, den Rest hat sich das Meer geholt.'],
    burg: ['Hof des neuen Herrn', 'Jaromar blieb Fürst, weil er Christ wurde. Auf dem Rugard bei Bergen hatte er eine Burg, und gleich daneben ließ er um 1180 eine Kirche aus Backstein bauen. Dein Land gibt jetzt jedes Jahr ein Fünftel seiner Tauschwaren ab.'],
  },
  start: { bild: 'wall', titel: 'Willkommen bei den Ranen', lage: [13.38, 54.47], nah: 27, film: ['Es ist das Jahr 1121. Auf den weißen Klippen von Rügen steht die Burg Arkona, und in ihr wohnt ein Gott mit vier Köpfen.', 'Dein Stamm fischt, handelt und fährt weit über das Meer. Achte auf die Weide bei Arkona: Im März verrät dort ein weißes Pferd die Zukunft.'] },
  text: { zweiter: 'Tippe auf den zweiten Ort.', wegfertig: 'Der Pfad ist frei.', gebietknopf: 'Geschenke schicken', gebietda: n => n === 'Der große Wald' ? 'Zeidler ziehen in den großen Wald.' : `${n} und die Ranen sind nun verbündet.`, menschen: 'Burgbezirke', fremd: 'Gehört noch nicht zu deinem Bündnis', kauf: 'Händler aus der Ferne sind da. Tippe oben auf Nahrung, Holz oder Eisen, um etwas einzutauschen.', kaufen: 'eintauschen', kasse: 'zum Tauschen', bruecke: ['eine Furt oder Fähre', 'Furten und Fähren'] },
  gut: { nahrung: 'Weiler ernten auf den Feldern ringsum, Fischer helfen. Eine gute Ernte kündigt sich im März auf der Pferdeweide an. Was nicht in den Speicher passt, tauschen Händler ein.', holz: 'Roden bringt sofort Holz. Orte am Waldrand holen sich dort jedes Jahr welches, solange der Wald steht.', eisen: 'Eisen kommt aus Rennöfen. Das Erz liegt als rostige Klumpen in den nassen Wiesen, gleich unter dem Gras.', ware: 'Getauscht wird mit Bernstein, Honig, Wachs, Fellen und Hering. Dafür bringen die Händler Salz, Tuch und Silber.' },
  /** In dieser Reihenfolge schlägt der Hinweis neue Gebiete vor. bezirke: So viele Burgbezirke braucht es für das nächste */
  reihe: [1, 2, 3, 4], bezirke: [4, 5, 7, 9], bezirk: ['Bezirk', 'Bezirke'], wallda: 'Der Burgwall steht. Hier seid ihr sicher.', wallnah: 'Burgwall in der Nähe', ausgebaut: n => `${n} ist jetzt ein Burgort.`,
  heute: 'Diesen slawischen Namen gibt es hier noch heute.', echt: j => `Der Name ist slawisch. In einer Urkunde steht er zuerst ${j}.`, alt: 'Diesen Namen gibt es hier noch heute. Er ist slawisch. Wie alt der Ort wirklich ist, weiß man nicht genau.',
  sieg: (ew, n) => ['Eine neue Zeit auf Rügen', `<p>${ew} Menschen leben in ${n} Orten. Arkona gibt es nicht mehr, aber die Dörfer stehen noch, und die Heringe kommen wie jedes Jahr.</p><p>Bei den Obotriten bekam Pribislaw, der Sohn von Niklot, sein Land zurück. Von ihm stammen die Herzöge von Mecklenburg ab. Sie regierten bis 1918. Und viele slawische Namen gibt es noch, auch Rostock und Schwerin.</p><p>Du kannst weiterbauen, so lange du magst.</p>`],
};

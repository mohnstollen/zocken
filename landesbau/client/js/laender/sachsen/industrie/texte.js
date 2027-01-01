// Alle Texte und Werte der Industriezeit, die nur zu Sachsen passen. Die Regeln in industrie/ sind für alle Länder gleich.
export const TEXTE = {
  art: {}, jahr: 1835, ab: 5, beginn: 'In Leipzig wird eine Eisenbahngesellschaft gegründet.',
  /** So viele Menschen müssen in den Städten leben, bevor die Bahn im nächsten Gebiet genehmigt wird. Talsperren gibt es ab sperrhoehe. ohne: wird nicht zur Stadt im Spiel */
  gebietab: [205000, 360000, 560000, 850000], sperrhoehe: 290, ohne: ['moritzburg'],
  /** Die erste lange Strecke: von, nach. sonder: Strecke mit großem Bauwerk zwischen diesen zwei Städten (alphabetisch) */
  strecke: ['leipzig', 'dresden'], sonder: { paar: 'plauen,reichenbach', ort: 'goeltzsch', ziegel: 80, plan: 'Mit der großen Brücke über das Göltzschtal.' },
  /** Was in der Mitte der Stadt steht, sonst eine Kirche */
  bauten: { dresden: 'frauenkirche', meissen: 'dom', schellenberg: 'schloss', muskau: 'schloss' },
  start: { bild: 'weg', titel: 'Die Eisenbahn kommt', lage: [12.6, 51.32], nah: 26, text: 'Es ist der Sommer 1835. In den Städten arbeiten die Leute noch mit der Hand, und Waren rollen auf Pferdewagen. Zwölf Leipziger Bürger haben aber eine Eisenbahngesellschaft gegründet, und du sollst sie bauen.', tipp: '<b>Tippe</b> dann auf ein leuchtendes Feld oder, für die Bahn, auf zwei Städte.' },
  text: { zweiter: 'Tippe auf die zweite Stadt.', wegfertig: 'Einsteigen bitte! Der erste Zug fährt.', gebietknopf: 'Genehmigen lassen', gebietda: n => `${n}: Hier darfst du jetzt bauen.`, menschen: 'Menschen in deinen Städten', kauf: 'Händler liefern jetzt auch Kohle, Eisen und Ziegel. Tippe dafür oben auf den Vorrat.' },
  gut: { geld: 'Geld bringen Fabriken, Fahrkarten und Steuern. Je mehr Städte am selben Netz hängen, desto mehr bringt die Bahn.', kohle: 'Zechen fördern Kohle. Fabriken, Züge und Öfen verbrauchen sie. Ist sie alle, laufen die Fabriken nur halb.', eisen: 'Eisen braucht man für Schienen und Maschinen. Es kommt aus Eisenwerken oder vom Händler.', ziegel: 'Ziegeleien brennen Ziegel für Häuser, Fabriken und Brücken.' },
  sieg: (jahr, staedte, ew, bahnhoefe) => ['Ein Land unter Dampf', `<p>Es ist das Jahr ${jahr}. In deinen ${staedte} Städten leben ${ew} Menschen, ${bahnhoefe} haben einen Bahnhof.</p><p class="wissen">In Wirklichkeit waren es 1910 in diesen Städten rund 2,4 Millionen. In keinem anderen großen Land des Deutschen Reichs lebten die Menschen so dicht beieinander.</p><p>Du kannst weiterbauen, so lange du magst.</p>`],
};

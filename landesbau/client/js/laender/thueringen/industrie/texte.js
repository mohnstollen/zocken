// Alle Texte und Werte der Industriezeit, die nur zu Thüringen passen. Die Regeln in industrie/ sind für alle Länder gleich.
export const TEXTE = {
  art: { porzellan: { name: 'Porzellanfabrik', knopf: 'Porzellan', kosten: { geld: 55, ziegel: 25 }, kurz: 'weißes Gold aus dem Wald', tipp: 'Die Öfen brauchen viel Holz. Tippe auf ein Feld am Wald vor einer Stadt, mit Abstand zu den Häusern.' } },
  jahr: 1844, ab: 7, beginn: 'In Erfurt wird die Thüringische Eisenbahn-Gesellschaft gegründet.',
  /** So viele Menschen müssen in den Städten leben, bevor die Bahn im nächsten Gebiet genehmigt wird. Talsperren gibt es ab sperrhoehe. ohne: wird nicht zur Stadt im Spiel */
  gebietab: [125000, 190000, 290000, 450000], sperrhoehe: 290, ohne: [],
  /** Die erste lange Strecke: von, nach. sonder: Strecke mit großem Bauwerk zwischen diesen zwei Städten (alphabetisch) */
  strecke: ['weimar', 'eisenach'], sonder: { paar: 'arnstadt,suhl', ort: 'brandleite', ziegel: 60, tunnel: true, plan: 'Mit einem langen Tunnel unter dem Rennsteig hindurch.' },
  /** Was in der Mitte der Stadt steht, sonst eine Kirche */
  bauten: { erfurt: 'erfurtdom', gotha: 'schloss', weimar: 'schloss', altenburg: 'schloss', rudolstadt: 'schloss', meiningen: 'schloss', sondershausen: 'schloss', greiz: 'schloss', schleiz: 'schloss' },
  start: { bild: 'weg', titel: 'Die Eisenbahn kommt', lage: [11.05, 50.98], nah: 26, text: 'Es ist der Sommer 1844. Wer von Weimar nach Eisenach will, sitzt zwei Tage in der Kutsche und fährt durch ein halbes Dutzend Grenzen. In Erfurt wurde jetzt eine Eisenbahngesellschaft gegründet, und du sollst die Strecke bauen.', tipp: '<b>Tippe</b> dann auf ein leuchtendes Feld oder, für die Bahn, auf zwei Städte.' },
  text: { zweiter: 'Tippe auf die zweite Stadt.', wegfertig: 'Einsteigen bitte! Der erste Zug fährt.', gebietknopf: 'Genehmigen lassen', gebietda: n => `${n}: Hier darfst du jetzt bauen.`, menschen: 'Menschen in deinen Städten', kauf: 'Händler liefern jetzt auch Kohle, Eisen und Ziegel. Tippe dafür oben auf den Vorrat.' },
  gut: { geld: 'Geld bringen Fabriken, Fahrkarten und Steuern. Je mehr Städte am selben Netz hängen, desto mehr bringt die Bahn.', kohle: 'Zechen fördern Kohle. Fabriken, Züge und Öfen verbrauchen sie. Ist sie alle, laufen die Fabriken nur halb.', eisen: 'Eisen braucht man für Schienen und Maschinen. Es kommt aus Eisenwerken oder vom Händler.', ziegel: 'Ziegeleien brennen Ziegel für Häuser, Fabriken und Tunnel.' },
  sieg: (jahr, staedte, ew, bahnhoefe) => ['Ein Land unter Dampf', `<p>Es ist das Jahr ${jahr}. In deinen ${staedte} Städten leben ${ew} Menschen, ${bahnhoefe} haben einen Bahnhof.</p><p class="wissen">In Wirklichkeit waren es 1910 in diesen Städten rund 830.000. Große Städte gab es kaum, aber überall kleine Fabriken, selbst tief im Wald.</p><p>Du kannst weiterbauen, so lange du magst.</p>`],
};

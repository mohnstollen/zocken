import { LAND } from '../land.js';
// Alle Texte und Werte der Industriezeit, die nur zu Brandenburg passen. Die Regeln in industrie/ sind für alle Länder gleich.
export const TEXTE = {
  art: {
    weberei: { name: 'Tuchfabrik', knopf: 'Tuchfabrik' },
    hafen: { name: 'Hafen', kosten: { geld: 50, eisen: 10 }, kurz: 'verkauft Ziegel nach Berlin', tipp: 'Tippe auf ein Feld an einem großen Fluss oder Kanal, nah bei einer Stadt. Kähne bringen deine Ziegel nach Berlin.' },
    porzellan: { name: 'Glashütte', knopf: 'Glashütte', kosten: { geld: 60, ziegel: 30 }, kurz: 'macht aus Sand Glas', tipp: 'Sand gibt es hier überall, Holz für den Ofen auch. Tippe auf ein Waldfeld vor einer Stadt, mit Abstand zu den Häusern.' },
    zucker: { name: 'Zuckerfabrik', knopf: 'Zucker', kosten: { geld: 55, ziegel: 25 }, kurz: 'macht aus Rüben viel Geld', tipp: 'Rüben mögen keinen Sand. Tippe auf ein leuchtendes Feld vor einer Stadt, zum Beispiel bei Nauen oder in der Uckermark.' },
    talsperre: { name: 'Wasserwerk', kosten: { geld: 100, eisen: 25, ziegel: 50 }, tipp: 'Tippe auf ein Feld an einem Fluss oder See. Der Kreis zeigt, wie weit die Leitungen reichen.' },
  },
  /** Im April 1838 geht es los */
  jahr: 1838, ab: 3, beginn: 'Zwischen Potsdam und Berlin wird eine Eisenbahn gebaut.',
  /** Ab so vielen Menschen lohnt sich das erste Arbeiterviertel */
  klein: 5000,
  /** Boden, auf dem Zuckerrüben gut wachsen */
  ruebenland: LAND.gutboden,
  /** So viele Menschen müssen in den Städten leben, bevor die Bahn im nächsten Gebiet genehmigt wird. ohne: wird nicht zur Stadt im Spiel */
  gebietab: [140000, 230000, 360000, 520000], sperrhoehe: -99, ohne: ['berlin'],
  /** Ein Wasserwerk statt einer Talsperre, denn Berge gibt es hier nicht */
  wasser: { grund: 'Ein Wasserwerk braucht einen Fluss oder See.', nah: 'Zu nah am nächsten Wasserwerk.', posten: 'Gärten und Wasserwerke', notiz: 'Ein Wasserwerk pumpt sauberes Wasser in die Häuser.' },
  /** Die große Stadt in der Mitte: wächst von allein, aber Strecken führen hin. zug: Geld im Jahr je Strecke, mal Wurzel der Menschen am anderen Ende */
  haupt: { ort: 'berlin', zug: 0.03, posten: 'Züge nach Berlin', titel: 'Hauptstadt von Preußen', text: 'Berlin wächst von ganz allein. Hier baust du nicht selbst. Aber jede Strecke nach Berlin bringt Geld, und alle Städte an deinem Netz verdienen mit.' },
  /** Die erste lange Strecke: von, nach. sonder: besondere Strecke zwischen diesen zwei Städten (alphabetisch) */
  strecke: ['berlin', 'brandenburg'], sonder: { paar: 'berlin,zossen', ort: 'schnellbahn', ziegel: 30, modell: 'schnellbahn', gebiet: 0, plan: 'Schnurgerade und mit Strom: Hier fahren Züge schneller als irgendwo sonst.' },
  /** Was in der Mitte der Stadt steht, sonst eine Kirche. werkbild: eigenes Modell für ein Werkzeug */
  bauten: { berlin: 'bertor', potsdam: 'sanssouci', brandenburg: 'havelmark', cottbus: 'spremturm', frankfurt: 'frankmarien', prenzlau: 'prenzmarien', oranienburg: 'oranschloss', koenigswusterhausen: 'jagdschloss', rheinsberg: 'rheinsbergschloss', doberlug: 'schlossdob', wilsnack: 'wunderblut', belzig: 'eisenhardt', schwedt: 'schloss', luebbenau: 'schloss', luebben: 'schloss', elsterwerda: 'schloss', finsterwalde: 'schloss', fuerstenberg: 'schloss', lieberose: 'schloss', meyenburg: 'schloss', senftenberg: 'festung', ziesar: 'bischofsburg', perleberg: 'roland', joachimsthal: 'kaiserbahnhof', werder: 'windmuehle' },
  werkbild: { ziegelei: 'ringofen', porzellan: 'glashuette', talsperre: 'wasserwerk' }, rauch: an => ({ ziegelei: () => an(0, 2, 0, 0.55, 0.8), porzellan: () => an(0.3, 1.5, -0.1, 0.55, 0.8) }),
  fertig: { porzellan: 'Der Ofen glüht. Die ersten Flaschen sind geblasen.', talsperre: 'Die Pumpen schnaufen. Bald kommt Wasser aus jedem Hahn.', ziegelei: 'Im Ofen wandert das Feuer im Kreis. Die ersten Ziegel sind fertig.' },
  nirgends: { talsperre: 'Dafür fehlt freies Ufer an einem Fluss oder See.', zucker: 'Dafür braucht es fette Erde und eine Stadt mit freien Arbeitern. In der Uckermark gibt es viel davon.' },
  start: { bild: 'weg', titel: 'Die Eisenbahn kommt', lage: [13.1, 52.42], nah: 27, film: ['Es ist der Frühling 1838. Wer von Potsdam nach Berlin will, sitzt stundenlang in der Kutsche und schluckt Staub.', 'In ganz Preußen gibt es noch keine Eisenbahn. Du sollst die erste bauen. Der alte König brummt: Warum soll man ein paar Stunden früher in Potsdam sein?'], zwei: 'Tippe erst auf Potsdam und dann auf Berlin.' },
  text: { zweiter: 'Tippe auf die zweite Stadt.', wegfertig: 'Einsteigen bitte! Der erste Zug fährt.', gebietknopf: 'Genehmigen lassen', gebietda: n => `${n}: Hier darfst du jetzt bauen.`, menschen: 'Menschen in deinen Städten', kauf: 'Händler liefern jetzt auch Kohle, Eisen und Ziegel. Tippe dafür oben auf den Vorrat.' },
  gut: { geld: 'Geld bringen Fabriken, Fahrkarten, Steuern und die Züge nach Berlin. Je mehr Städte am selben Netz hängen, desto mehr bringt die Bahn.', kohle: 'Zechen fördern Kohle. Fabriken, Züge und Öfen verbrauchen sie. Ist sie alle, laufen die Fabriken nur halb.', eisen: 'Eisen braucht man für Schienen und Maschinen. Es kommt aus Eisenwerken oder vom Händler.', ziegel: 'Ziegeleien brennen Ziegel für deine Städte. Was übrig ist, verkaufen die Häfen nach Berlin.' },
  sieg: (jahr, staedte, ew, bahnhoefe) => ['Mark unter Dampf', `<p>Es ist das Jahr ${jahr}. In deinen ${staedte} Städten leben ${ew} Menschen, ${bahnhoefe} haben einen Bahnhof.</p><p class="wissen">In Wirklichkeit lebten 1910 in diesen Städten rund 850.000 Menschen und in Berlin über zwei Millionen. Halb Berlin ist aus Ziegeln von der Havel gebaut.</p><p>Du kannst weiterbauen, so lange du magst.</p>`],
};

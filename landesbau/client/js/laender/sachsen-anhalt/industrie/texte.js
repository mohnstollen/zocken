import { LAND } from '../land.js';
// Alle Texte und Werte der Industriezeit, die nur zu Sachsen-Anhalt passen. Die Regeln in industrie/ sind für alle Länder gleich.
export const TEXTE = {
  art: { zucker: { name: 'Zuckerfabrik', knopf: 'Zucker', kosten: { geld: 55, ziegel: 25 }, kurz: 'macht aus Rüben viel Geld', tipp: 'Rüben brauchen fette Erde, wie in der Börde. Tippe auf ein leuchtendes Feld vor einer Stadt, mit Abstand zu den Häusern.' } },
  jahr: 1838, ab: 5, beginn: 'Zwischen Magdeburg und Halle wird eine Eisenbahn geplant.',
  /** Boden, auf dem Zuckerrüben gut wachsen */
  ruebenland: LAND.gutboden,
  /** So viele Menschen müssen in den Städten leben, bevor die Bahn im nächsten Gebiet genehmigt wird. Talsperren gibt es ab sperrhoehe. ohne: wird nicht zur Stadt im Spiel */
  gebietab: [190000, 290000, 430000, 650000], sperrhoehe: 230, ohne: [],
  /** Die erste lange Strecke: von, nach. sonder: Strecke mit großem Bauwerk zwischen diesen zwei Städten (alphabetisch) */
  strecke: ['magdeburg', 'halle'], sonder: { paar: 'blankenburg,elbingerode', ort: 'bismarcktunnel', ziegel: 60, tunnel: true, plan: 'Mit Zahnstange und Tunnel den steilen Harz hinauf.' },
  /** Was in der Mitte der Stadt steht, sonst eine Kirche */
  bauten: { magdeburg: 'mdom', halle: 'marktkirche', naumburg: 'naumdom', merseburg: 'mersedom', halberstadt: 'halberdom', havelberg: 'havdom', quedlinburg: 'stift', wittenberg: 'thesen', wernigerode: 'whrschloss', dessau: 'schloss', koethen: 'schloss', bernburg: 'schloss', zerbst: 'schloss', ballenstedt: 'schloss', blankenburg: 'schloss', weissenfels: 'schloss', zeitz: 'schloss', stolberg: 'schloss', letzlingen: 'schloss', annaburg: 'schloss', mansfeld: 'schloss' },
  nirgends: { talsperre: 'Dafür fehlt ein Fluss im Bergland. Lass dir die Bahn im Harz genehmigen.', zucker: 'Dafür braucht es fette Erde und eine Stadt mit freien Arbeitern.' },
  start: { bild: 'weg', titel: 'Die Eisenbahn kommt', lage: [11.75, 51.85], nah: 27, film: ['Es ist der Sommer 1838. Wer von Magdeburg nach Halle will, rumpelt einen ganzen Tag lang mit der Kutsche über staubige Straßen.', 'Jetzt soll hier eine Eisenbahn fahren, über die Grenzen von drei Ländern hinweg. Du sollst die Strecke bauen.'], zwei: 'Tippe erst auf Magdeburg und dann auf Schönebeck.' },
  text: { zweiter: 'Tippe auf die zweite Stadt.', wegfertig: 'Einsteigen bitte! Der erste Zug fährt.', gebietknopf: 'Genehmigen lassen', gebietda: n => `${n}: Hier darfst du jetzt bauen.`, menschen: 'Menschen in deinen Städten', kauf: 'Händler liefern jetzt auch Kohle, Eisen und Ziegel. Tippe dafür oben auf den Vorrat.' },
  gut: { geld: 'Geld bringen Fabriken, Fahrkarten und Steuern. Je mehr Städte am selben Netz hängen, desto mehr bringt die Bahn.', kohle: 'Zechen fördern Kohle. Fabriken, Züge und Öfen verbrauchen sie. Ist sie alle, laufen die Fabriken nur halb.', eisen: 'Eisen braucht man für Schienen und Maschinen. Es kommt aus Eisenwerken oder vom Händler.', ziegel: 'Ziegeleien brennen Ziegel für Häuser, Fabriken und Tunnel.' },
  sieg: (jahr, staedte, ew, bahnhoefe) => ['Ein Land unter Dampf', `<p>Es ist das Jahr ${jahr}. In deinen ${staedte} Städten leben ${ew} Menschen, ${bahnhoefe} haben einen Bahnhof.</p><p class="wissen">In Wirklichkeit waren es 1910 in diesen Städten rund 1,25 Millionen. Zucker, Kali, Kohle und Chemie machten die Gegend zu einer der reichsten in Deutschland.</p><p>Du kannst weiterbauen, so lange du magst.</p>`],
};

import { LAND } from '../land.js';
// Alle Texte und Werte der Industriezeit, die nur zu Mecklenburg-Vorpommern passen. Die Regeln in industrie/ sind für alle Länder gleich.
export const TEXTE = {
  art: {
    weberei: { name: 'Tuchfabrik', knopf: 'Tuchfabrik' },
    zeche: { name: 'Grube', kosten: { geld: 40, ziegel: 10 }, kurz: 'fördert Torf oder Kohle', tipp: 'Leuchtende Felder: Hier liegt Torf oder Braunkohle.' },
    hafen: { name: 'Hafen', kosten: { geld: 50, eisen: 10, ziegel: 15 }, kurz: 'bringt Kohle aus England', tipp: 'Tippe auf ein Feld am Meer oder an einem großen Fluss, nah bei einer Stadt. Schiffe bringen Kohle und holen Getreide ab.' },
    werft: { name: 'Werft', kosten: { geld: 90, eisen: 40, ziegel: 30 }, kurz: 'baut Schiffe, viel Arbeit', tipp: 'Tippe auf ein Feld am Meer oder an einem großen Fluss, vor einer Stadt mit 8.000 Menschen.' },
    bad: { name: 'Seebad', kosten: { geld: 55, ziegel: 25 }, kurz: 'Urlaub am Meer bringt Geld', tipp: 'Tippe auf ein Feld am Strand, nah bei einem Ort. Neben einem Hafen will niemand baden.' },
    zucker: { name: 'Zuckerfabrik', knopf: 'Zucker', kosten: { geld: 55, ziegel: 25 }, kurz: 'macht aus Rüben viel Geld', tipp: 'Rüben mögen keinen Sand. Tippe auf ein leuchtendes Feld vor einer Stadt, zum Beispiel bei Grevesmühlen oder Malchin.' },
    talsperre: { name: 'Wasserwerk', kosten: { geld: 100, eisen: 25, ziegel: 50 }, tipp: 'Tippe auf ein Feld an einem Fluss oder See. Der Kreis zeigt, wie weit die Leitungen reichen.' },
    porzellan: null,
  },
  /** Was Werkzeuge im Jahr bringen, wenn es anders ist als in den anderen Ländern */
  fabrik: { hafen: { geld: 4, kohle: 24, leute: 2500 }, zeche: { kohle: 14, leute: 1500 }, werft: { geld: 22, kohle: -4, eisen: -5, leute: 12000 }, bad: { geld: 14, leute: 2500 } },
  /** Im Oktober 1846 geht es los */
  jahr: 1846, ab: 9, beginn: 'Zwischen Berlin und Hamburg wird eine Eisenbahn gebaut.',
  /** Häfen, Werften und Seebäder stehen am Meer */
  kueste: true,
  /** Ab so vielen Menschen lohnt sich das erste Arbeiterviertel, ab so vielen das Gaslicht */
  klein: 5000, mittel: 30000,
  /** Boden, auf dem Zuckerrüben gut wachsen */
  ruebenland: LAND.gutboden,
  /** So viele Menschen müssen in den Städten leben, bevor die Bahn im nächsten Gebiet genehmigt wird. ohne: wird nicht zur Stadt im Spiel */
  gebietab: [95000, 175000, 270000, 380000], sperrhoehe: -99, ohne: [],
  /** Ein Wasserwerk statt einer Talsperre, denn Berge gibt es hier nicht */
  wasser: { grund: 'Ein Wasserwerk braucht einen Fluss oder See.', nah: 'Zu nah am nächsten Wasserwerk.', posten: 'Gärten und Wasserwerke', notiz: 'Ein Wasserwerk pumpt sauberes Wasser in die Häuser.' },
  /** Auf diese Insel fährt die Bahn nur mit der Fähre, also auf der besonderen Strecke */
  insel: { orte: ['bergen', 'garz', 'putbus', 'sassnitz', 'binz', 'sellin', 'goehren'], grund: 'Züge nach Rügen müssen auf die Fähre. Sie fährt auf der Strecke von Stralsund nach Bergen.' },
  /** Die erste lange Strecke: von, nach. sonder: besondere Strecke zwischen diesen zwei Städten (alphabetisch). faehre: Auf dem Wasser liegen keine Schienen, dort fährt ein Schiff */
  strecke: ['ludwigslust', 'wismar'], sonder: { paar: 'bergen,stralsund', ort: 'ruegenbruecke', ziegel: 40, modell: 'trajekt', faehre: true, gebiet: 2, plan: 'Über das Wasser fährt der ganze Zug auf einem Schiff.' },
  /** Was in der Mitte der Stadt steht, sonst eine Kirche. werkbild: eigenes Modell für ein Werkzeug */
  bauten: { rostock: 'rostmarien', schwerin: 'schwerinschloss', stralsund: 'stralrathaus', greifswald: 'greifdom', wismar: 'wisnikolai', guestrow: 'guestrowschloss', neubrandenburg: 'vortor', neustrelitz: 'strelitzmarkt', ludwigslust: 'ludwigsschloss', doberan: 'doberan', bergen: 'arndtturm', anklam: 'anklamtor', neustadtglewe: 'ritterburg', gadebusch: 'schloss', doemitz: 'festung', malchow: 'klosterturm', plau: 'ritterburg', stavenhagen: 'reuterhaus', dargun: 'dargun', kluetz: 'bothmer', rehna: 'kloster', zarrentin: 'kloster', neukloster: 'neukloster', suelze: 'saline', penkun: 'schloss', mirow: 'schloss', franzburg: 'schloss', putbus: 'circus', binz: 'kurhaus', sellin: 'baedervilla', goehren: 'baedervilla', heringsdorf: 'baedervilla', zinnowitz: 'baedervilla', boltenhagen: 'baedervilla', kuehlungsborn: 'baedervilla', graal: 'baedervilla', lubmin: 'baedervilla', poel: 'leuchtturm', stargard: 'hoehenburg', woldegk: 'windmuehle', kroepelin: 'windmuehle', loecknitz: 'ritterburg', usedom: 'anklamtor', prerow: 'kapitaenshaus', ahrenshoop: 'kapitaenshaus', hiddensee: 'kapitaenshaus' },
  werkbild: { zeche: 'torfstich', ziegelei: 'ringofen', hafen: 'kohlenhafen', werft: 'werft', bad: 'seebad', talsperre: 'wasserwerk' }, rauch: an => ({ ziegelei: () => an(0, 2, 0, 0.55, 0.8), zeche: () => {}, werft: () => an(-1.15, 1.3, -0.95, 0.4, 0.8) }),
  /** So heißen die Zeilen in der Abrechnung */
  posten: { fabrik: 'Fabriken, Werften und Bäder', zeche: 'Häfen und Gruben', eisen: 'Werften und Maschinenfabriken' },
  grund: { zeche: 'Hier liegt keine Kohle und auch kein Torf.', hafen: 'Schiffe brauchen das Meer oder einen großen Fluss.', werft: 'Eine Werft braucht das Meer oder einen großen Fluss.', bad: 'Ein Seebad braucht einen Strand am Meer.', badhafen: 'Zu nah am Hafen. Badegäste mögen keinen Kohlenstaub.', badnah: 'Zu nah am nächsten Seebad.', kohleaus: 'Die Kohle ist aus, die Fabriken laufen nur halb. Baue einen Hafen oder eine Grube.', eisenaus: 'Das Eisen ist aus, Werften und Maschinenfabriken laufen nur halb. Baue ein Eisenwerk.' },
  fertig: { zeche: 'Die ersten Schubkarren sind voll. Der Winter kann kommen.', hafen: 'Das erste Schiff aus England macht fest. Alle haben schwarze Hände.', werft: 'Der erste Dampfer rutscht ins Wasser. Es spritzt bis in die dritte Reihe.', bad: 'Die ersten Gäste halten einen Zeh ins Meer und kreischen.', talsperre: 'Die Pumpen schnaufen. Bald kommt Wasser aus jedem Hahn.', ziegelei: 'Im Ofen wandert das Feuer im Kreis. Die ersten Ziegel sind fertig.' },
  nirgends: { zeche: 'Alle Moore und Kohlefelder in deinen Gebieten sind belegt.', hafen: 'Dafür braucht es freies Ufer am Meer oder an einem großen Fluss, nah bei einer Stadt.', werft: 'Dafür braucht es freies Ufer und eine Stadt mit 8.000 Menschen und freien Arbeitern.', bad: 'Dafür fehlt freier Strand nah bei einem Ort. Lass dir ein Gebiet am Meer genehmigen.', talsperre: 'Dafür fehlt freies Ufer an einem Fluss oder See.', zucker: 'Dafür braucht es fette Erde und eine Stadt mit freien Arbeitern, zum Beispiel bei Malchin oder Strasburg.' },
  start: { bild: 'weg', titel: 'Die Eisenbahn kommt', lage: [11.34, 53.4], nah: 27, film: ['Es ist der Herbst 1846. In Mecklenburg geht alles gemütlich zu. Die Gutsherren jagen, die Tagelöhner schuften, und die Post kommt, wenn das Pferd Lust hat.', 'Doch von Berlin her hört man ein Pfeifen. Eine Eisenbahn nach Hamburg soll mitten durchs Land fahren. Du darfst sie bauen. Und wer weiß, vielleicht fährt sie eines Tages bis ans Meer.'], zwei: 'Tippe erst auf Ludwigslust und dann auf Hagenow.' },
  text: { zweiter: 'Tippe auf die zweite Stadt.', wegfertig: 'Einsteigen bitte! Der erste Zug fährt.', gebietknopf: 'Genehmigen lassen', gebietda: n => `${n}: Hier darfst du jetzt bauen.`, menschen: 'Menschen in deinen Städten', kauf: 'Händler liefern jetzt auch Kohle, Eisen und Ziegel. Tippe dafür oben auf den Vorrat.' },
  gut: { geld: 'Geld bringen Fabriken, Seebäder, Fahrkarten und Steuern. Je mehr Städte am selben Netz hängen, desto mehr bringt die Bahn.', kohle: 'Kohle kommt mit dem Schiff aus England in deine Häfen. Ein wenig liefern auch die Gruben. Ist sie alle, laufen die Fabriken nur halb.', eisen: 'Eisen braucht man für Schienen, Schiffe und Maschinen. Es kommt aus Eisenwerken oder vom Händler.', ziegel: 'Ziegeleien brennen Ziegel für deine Städte. Was nicht ins Lager passt, wird billig verkauft.' },
  sieg: (jahr, staedte, ew, bahnhoefe) => ['Volldampf bis ans Meer', `<p>Es ist das Jahr ${jahr}. In deinen ${staedte} Städten leben ${ew} Menschen, ${bahnhoefe} haben einen Bahnhof.</p><p class="wissen">In Wirklichkeit lebten 1910 in diesen Orten rund 550.000 Menschen. Große Fabriken gab es wenige, aber jeden Sommer kamen mehr Badegäste. Das ist bis heute so.</p><p>Du kannst weiterbauen, so lange du magst.</p>`],
};

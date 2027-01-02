import { LAND } from '../land.js';
// Alle Texte und Werte des Mittelalters, die nur zu Mecklenburg-Vorpommern passen: Statt Silber und Stein gibt es hier Lehm, Heringe und Koggen. Die Regeln in mittelalter/ sind für alle Länder gleich.
export const TEXTE = {
  art: {
    erz: null, mine: null,
    stein: { name: 'Ziegelhütte', kurz: 'jedes Jahr Ziegel aus Lehm', tipp: 'Lehm gibt es an Flüssen, Seen und an der Küste. Tippe auf ein helles Feld am Wasser.' },
    kietz: { name: 'Fischerlager', kosten: { holz: 25, silber: 10 }, kurz: 'Heringe und Hechte', tipp: 'Fischer brauchen ein Ufer und eine Burg oder Stadt in der Nähe. Ob Meer oder See, ist ihnen egal.' },
    saline: { name: 'Siedehaus', kosten: { nahrung: 15, holz: 40, silber: 25 }, kurz: 'macht aus Salzwasser Silber', tipp: 'Nur an wenigen Stellen kommt salziges Wasser aus der Erde. Das Feuer frisst jedes Jahr Holz.' },
    hafen: { name: 'Hafen', kosten: { holz: 40, stein: 25, silber: 20 }, kurz: 'Koggen bringen Silber', tipp: 'Koggen brauchen das Meer. Tippe auf ein Feld an der Küste, nah bei einer Stadt mit einem Weg.' },
    roden: { tipp: 'Tippe auf ein Waldfeld am Waldrand.' },
  },
  /** jahr: Das Spiel beginnt im Januar 1218 */
  jahr: 1218, beginn: 'Fürst Heinrich Borwin regiert an der Küste.',
  /** So viele Menschen müssen im Land leben, bevor das nächste Gebiet dazukommt */
  gebietab: [10000, 20000, 32000, 46000],
  /** Besonders guter Boden steht in land.js. Ziegel gibt es überall, wo Wasser ist (lehm). Im Kiefernwald ist der Boden mager (sand). kueste: Häfen stehen am Meer. Salz kommt aus den Quellen bei Sülze, Greifswald und Conow [Länge, Breite]. fern: Silber im Jahr von einer Straße, die aus dem Land führt */
  gutboden: LAND.gutboden, grundboden: 0.95, sand: LAND.kiefern, lehm: true, kueste: true, solquellen: [[12.659, 54.11], [13.37, 54.1], [11.32, 53.2]], steinorte: [], steinhoehe: 999, erzhoehe: 999, fern: 16, keinstein: 'Hier gibt es keinen Lehm. Suche an einem Fluss, an einem See oder an der Küste.', brueche: 'Ziegelhütten', schiffe: 'Seehandel', gutname: { stein: 'Ziegel' },
  nirgends: { hafen: 'Dafür braucht es freie Küste nah bei einer Stadt mit einem Weg.', kietz: 'Dafür braucht es freies Ufer nah bei einer Burg oder Stadt.', saline: 'Im eigenen Land ist gerade keine Salzquelle frei.' },
  /** Orte, nach denen neue Dörfer nicht heißen sollen. bild: eigenes Modell für ein Bauwerk, werkbild: eigenes Modell für ein Werkzeug */
  ohne: ['kuehlungsborn', 'sassnitz', 'putbus', 'heringsdorf', 'heiligendamm', 'ludwigslust', 'neustrelitz', 'badkleinen', 'graal', 'rerik', 'ahlbeck', 'werle', 'ilow', 'dobin', 'rethra', 'reric', 'basedow', 'hohenzieritz', 'stove'], bild: { neukloster: 'neukloster', dargun: 'dargun', eldena: 'eldena' }, werkbild: { stein: 'ziegelhuette', kietz: 'hering', hafen: 'kogge' },
  fertig: { stein: 'Der erste Ofen raucht. In ein paar Tagen sind die Ziegel hart.', kietz: 'Die ersten Körbe sind voll. Die Möwen wissen es schon.', hafen: 'Die erste Kogge macht fest. Der Steuermann fragt zuerst nach Bier.' },
  start: { bild: 'rostmarien', titel: 'Willkommen an der Ostsee', lage: [12.0, 54.0], nah: 30, film: ['Es ist das Jahr 1218. Fünfzig Jahre lang gab es hier Krieg und Streit. Jetzt will Fürst Heinrich Borwin endlich Ruhe und viele neue Nachbarn.', 'Rostock bekommt gerade sein Stadtrecht. Siedler, Mönche und Kaufleute machen sich auf den Weg. Hilf dem Fürsten, seine Küste zu füllen!'] },
  text: { zweiter: 'Tippe auf den zweiten Ort.', wegfertig: 'Der Weg ist fertig.', gebietknopf: 'Gebiet gewinnen', gebietda: n => `${n} gehört jetzt dazu.`, menschen: 'Menschen in deinem Land', kauf: 'Händler kommen ins Land. Tippe oben auf Holz, Nahrung oder Ziegel, um etwas zu kaufen.' },
  gut: { nahrung: 'Dörfer ernten auf den Feldern ringsum. Mühlen, Klöster und Fischer helfen. Häfen verschiffen einen Teil. Was nicht in den Speicher passt, kaufen Händler.', holz: 'Roden bringt sofort Holz, Holzfäller liefern jedes Jahr. Siedehäuser verbrennen viel davon.', stein: 'Steine zum Bauen gibt es hier fast keine, nur runde Findlinge auf den Feldern. Darum brennt man Ziegel aus Lehm.', silber: 'Silber kommt aus Steuern, aus dem Handel zwischen Städten, aus Salz und von den Koggen.' },
  sieg: (jahre, ew, staedte, doerfer) => ['Rot wie Backstein', `<p>In ${jahre} Jahren ist aus der stillen Küste ein volles Land geworden. ${ew} Menschen leben in ${staedte} Städten und ${doerfer} Dörfern.</p><p>Aus dem Bund der Städte wurde wirklich die Hanse. Stralsund und Wismar sind heute sogar Welterbe, weil man ihren Reichtum noch sehen kann.</p><p>Du kannst weiterbauen, so lange du magst.</p>`],
};

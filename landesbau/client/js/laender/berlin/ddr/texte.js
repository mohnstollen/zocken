// Alle Texte und Werte der geteilten Stadt, die nur zu Berlin passen. Die Regeln in ddr/ sind für alle Länder gleich.
import { am } from './kalender.js';
/** Westberlin auf der Karte: [Länge, Breite, Häuser] */
const WESTEN = [[13.365, 52.55, 34], [13.385, 52.555, 26], [13.34, 52.53, 24], [13.39, 52.497, 34], [13.31, 52.487, 30], [13.352, 52.483, 30], [13.435, 52.478, 36], [13.2, 52.537, 24], [13.33, 52.457, 24], [13.33, 52.575, 24], [13.385, 52.46, 18], [13.26, 52.435, 16], [13.29, 52.585, 14], [13.445, 52.445, 16], [13.265, 52.54, 14], [13.35, 52.6, 16], [13.385, 52.425, 14], [13.4, 52.39, 10], [13.49, 52.42, 10], [13.16, 52.475, 7], [13.29, 52.62, 10]];
export const TEXTE = {
  /** In Berlin ist ein Ort keine eigene Stadt. So heißt er in allen Sätzen, die für alle Länder gleich sind; worte: was hier sonst noch anders heißt */
  teil: 'Stadtteil', worte: { Fernstraße: 'Hauptstraße' },
  stufen: ['Stadtteil mit alten Häusern', 'Stadtteil mit Kaufhalle', 'Stadtteil mit Fernwärme', 'Stadtteil mit neuem Zentrum'],
  art: {
    hafen: { name: 'Kohlenhafen', knopf: 'Hafen', kosten: { geld: 60, beton: 30 }, kurz: 'Kohle und Waren mit dem Kahn', tipp: 'Tippe auf ein Feld an der Spree, der Dahme oder einem Kanal, nicht weit von einem Stadtteil.' },
    stahl: { name: 'Elektrowerk', knopf: 'Elektro', kosten: { geld: 110, beton: 60 }, kurz: 'Kabel und Röhren, bringt viel Geld', tipp: 'Tippe auf ein Feld an der Spree, der Dahme oder einem Kanal, nicht weit von einem Stadtteil.' },
    talsperre: { name: 'Strandbad', knopf: 'Strandbad', kosten: { geld: 50, beton: 25 }, kurz: 'Sand, Wasser und Eis am Stiel', tipp: 'Tippe auf ein Feld an einem See. Der Kreis zeigt, wer hier badet.' },
    neubau: { tipp: 'Tippe auf ein Feld am Rand eines Stadtteils.' },
    weg: { name: 'Hauptstraße', knopf: 'Straße', kurz: 'verbindet zwei Stadtteile' },
    tagebau: null, see: null,
  },
  fabrik: { hafen: { kohle: 38, waren: 8, geld: -3 }, stahl: { geld: 36, kohle: -8 } }, schmutz: { stahl: 0 },
  posten: { stahl: 'Elektrowerke' },
  grund: { hafen: 'Die Kähne brauchen einen großen Fluss oder einen Kanal.', stahl: 'Die schweren Kabelrollen fahren mit dem Kahn. Baue an einem großen Fluss oder Kanal.', stahlnah: 'Zu nah am nächsten Elektrowerk.' },
  notiz: { hafen: n => `Am Ufer entsteht ein Kohlenhafen, in der Nähe von ${n}.`, stahl: n => `Ein Elektrowerk geht in Betrieb, in der Nähe von ${n}.` },
  nirgends: { stahl: 'In deinen Bezirken ist am Wasser kein Platz mehr für ein Elektrowerk.', hafen: 'In deinen Bezirken ist am Wasser kein Platz mehr für einen Hafen.' },
  beginn: 'In der Stalinallee wachsen Häuser wie Paläste. Zwischen Ost- und Westberlin sind die Telefonleitungen gekappt.',
  /** So viele Menschen müssen in neuen Wohnungen leben, bevor das nächste Gebiet dazukommt. Ab gross Einwohnern gibt es schon eine Kaufhalle, ab truemmer stehen nach dem Krieg noch Ruinen. mitte: So viele Menschen braucht ein Stadtteil für ein neues Zentrum. abgaben: So viele Menschen bringen ein Geld im Jahr */
  gebietab: [45000, 110000, 190000], gross: 240000, mitte: 60000, abgaben: 13000, truemmer: 20000, sperrhoehe: 0,
  ohne: ['tiergarten', 'moabit', 'wedding', 'gesundbrunnen', 'kreuzberg', 'charlottenburg', 'westend', 'wilmersdorf', 'schmargendorf', 'grunewald', 'spandau', 'staaken', 'siemensstadt', 'falkenhagenerfeld', 'gatow', 'kladow', 'tegel', 'heiligensee', 'frohnau', 'hermsdorf', 'luebars', 'wittenau', 'reinickendorf', 'maerkisches', 'schoeneberg', 'friedenau', 'tempelhof', 'neukoelln', 'britz', 'buckow', 'gropiusstadt', 'rudow', 'mariendorf', 'marienfelde', 'lichtenrade', 'steglitz', 'lichterfelde', 'lankwitz', 'dahlem', 'zehlendorf', 'wannsee'],
  /** Für 1950 fehlt hier eine Zählung */
  schaetzung: { rummelsburg: 21000, adlershof: 20000 },
  /** Die großen Neubaugebiete der Siebziger und Achtziger sind am Anfang noch Felder: [Länge, Breite, Radius in Feldern] */
  spaet: [[13.56, 52.545, 5.5], [13.6, 52.535, 4.5], [13.515, 52.565, 4], [13.505, 52.575, 3.5]],
  /** In dieser Reihenfolge schlägt die Karte neue Gebiete vor; berge: dort gibt es Seen zum Baden */
  reihe: [1, 3, 2], berge: [1, 2, 3], ohnesperre: 'Dafür fehlt freies Ufer an einem See. Übernimm das Gebiet rund um Köpenick.',
  wasser: { grund: 'Ein Strandbad gehört an einen See.', nah: 'Zu nah am nächsten Strandbad.', posten: 'Kulturhäuser und Strandbäder', notiz: 'Ein Strandbad wird eröffnet.' },
  /** Der Westen der Stadt: Man sieht ihn, aber man kann dort nichts bauen. zu: Darum geht auch keine Straße hinüber */
  haupt: { ort: 'charlottenburg', name: 'Westberlin', waren: 0, pop: { 1950: 2147000, 1961: 2197000, 1970: 2122000, 1980: 1896000, 1990: 2131000 }, zu: 'Westberlin gehört nicht zur DDR. Dorthin kannst du keine Straße bauen.', posten: '', titel: 'Die andere Hälfte der Stadt', text: 'Hier baust du nicht. Westberlin gehört zum Westen und liegt wie eine Insel mitten in der DDR. Amerikaner, Briten und Franzosen passen darauf auf.', tabu: ['', 'Das ist Westberlin. Es gehört zum Westen.', 'Das ist Westberlin. Es gehört zum Westen.'], teile: WESTEN },
  /** Mitte des Stadtteils (sonst eine Kirche), neues Zentrum, Wahrzeichen [Ort, Modell, Größe, ab Monat] */
  bauten: { mitte: 'rathausrot', prenzlauerberg: 'wasserturm', friedrichshain: 'mietshaus', treptow: 'archenhold', koepenick: 'koepenickschloss', schoeneweide: 'peterbehrens', niederschoenhausen: 'gutshaus', friedrichsfelde: 'gutshaus', biesdorf: 'biesdorfschloss', pankow: 'pankowrathaus', altglienicke: 'falkenbergfarben', karlshorst: 'rennbahn', rummelsburg: 'klingenberg', baumschulenweg: 'garten', adlershof: 'werk', weissensee: 'friedhof', buch: 'klinik', gruenau: 'boote', ...Object.fromEntries(['malchow', 'wartenberg', 'falkenberg', 'hellersdorf', 'bohnsdorf', 'rahnsdorf', 'mueggelheim', 'schmoeckwitz'].map(o => [o, 'dorfbe'])), ...Object.fromEntries(['rosenthal', 'blankenfelde', 'buchholz', 'blankenburg', 'karow', 'heinersdorf', 'hohenschoenhausen', 'lichtenberg', 'marzahn', 'kaulsdorf', 'mahlsdorf'].map(o => [o, 'feldkirche'])) },
  zentrum: { mitte: ['fernsehturm', 1.15], friedrichshain: ['kulturpalast', 0.85] }, vorn: [['mitte', 'dombe', 0.85, 0], ['mitte', 'palast', 0.85, am(1976, 4)], ['friedrichshain', 'stalinallee', 0.9, 0], ['treptow', 'ehrenmal', 0.85, 0], ['friedrichsfelde', 'tierpark', 0.9, am(1955, 7)], ['prenzlauerberg', 'planetarium', 0.8, am(1987, 10)], ['adlershof', 'ddrfernsehen', 0.85, am(1952, 12)], ['koepenick', 'koepenickrathaus', 0.85, 0], ['friedrichshagen', 'wasserwerk', 0.8, 0]], hinten: [],
  /** Autobahnen, die erst später fertig werden: Nummer auf der Karte, ab diesem Monat */
  autobahn: 0, neubahn: {},
  werkbild: { hafen: 'kohlenhafen', stahl: 'peterbehrens', talsperre: 'strandbad' },
  fertig: { hafen: 'Der erste Kahn liegt am Kai. Der Kran greift zu, und alles ist schwarz.', stahl: 'Die Maschinen drehen Kabel so dick wie dein Arm.', talsperre: 'Der Sand ist da. Der erste Junge springt vom Steg, obwohl das verboten ist.' },
  start: { bild: 'stalinallee', titel: 'Eine Stadt, zwei Länder', lage: [13.45, 52.515], nah: 27, film: ['Es ist der Sommer 1952. Der Krieg hat Berlin zur Hälfte zerstört. Vier fremde Mächte teilen sich die Stadt, und der Osten ist Hauptstadt der DDR. Frei wählen darf dort niemand.', 'Du planst den Osten von Berlin. Noch kann man mit der S-Bahn einfach hinüber in den Westen fahren. Viele tun das und kommen nicht zurück. Baue eine Stadt, in der man gern bleibt.'] },
  text: { zweiter: 'Tippe auf den zweiten Stadtteil.', wegfertig: 'Die Straße ist frei. Die ersten Lastwagen rollen.', gebietknopf: 'Gebiet übernehmen', gebietda: n => `${n}: Hier planst du jetzt auch.`, menschen: 'Menschen in neuen Wohnungen', kauf: 'Kohle, Beton und Waren kannst du jetzt auch zukaufen. Tippe dafür oben auf den Vorrat.', fremd: 'Hier planst du noch nicht', langweilig: 'Abends ist nichts los. Ein Kulturhaus oder ein Strandbad hilft.' },
  gut: { geld: 'Geld kommt aus Elektrowerken, Betrieben und Abgaben. Mieten bringen nichts ein, sie sind zu billig. Was nicht mehr ins Lager passt, wird verkauft.', kohle: 'Kohle kommt mit dem Kahn in deine Häfen. Kraftwerke, Betriebe und Öfen verbrennen sie. Reicht sie nicht, bringen ab 1957 Züge welche aus der Lausitz, aber das kostet Geld. Ist gar keine da, laufen die Betriebe nur halb.', beton: 'Beton kommt aus Betonwerken. Du brauchst ihn für Wohnungen, Straßen und fast alle großen Bauten.', waren: 'Waren kommen aus Betrieben und Häfen und füllen die Läden. Sind die Regale leer, werden die Menschen unzufrieden.' },
  sieg: (datum, teile, ew, neubau) => ['Die Mauer ist offen', `<p>Es ist der ${datum}. In deinen ${teile} Stadtteilen leben ${ew} Menschen, ${neubau} davon in neuen Wohnungen.</p><p class="wissen">Seit dem 9. November 1989 ist die Grenze offen, und am 3. Oktober 1990 wurde Deutschland wieder ein Land. Wo die Mauer stand, liegt heute an vielen Stellen eine doppelte Reihe Pflastersteine in der Straße. Man kann einfach darübersteigen.</p><p>Du kannst weiterbauen, so lange du magst.</p>`],
};

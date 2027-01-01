"""Was die Karten der Länder unterscheidet. Lage und Maße stehen noch einmal in client/js/laender/<land>/land.js."""

SACHSEN = dict(
    name='Sachsen', E0=275000, N0=5730000, W=92, H=68, epsg=25833,                     # linke obere Ecke, Felder, UTM-Zone
    bbox=(275000, 5555000, 505000, 5735000), dgm=((695000, 921000), (5550000, 5745000)),  # Rohdaten: Fläche im Netz des Landes, Höhen in EPSG:25832
    fluss={'Elbe': 5, 'Vereinigte Mulde': 4, 'Zwickauer Mulde': 3, 'Freiberger Mulde': 3, 'Zschopau': 2.4, 'Weiße Elster': 3, 'Spree': 2.8, 'Lausitzer Neiße': 3, 'Pleiße': 2, 'Große Röder': 1.6, 'Schwarze Elster': 2, 'Flöha': 1.7, 'Chemnitz': 1.5,
           'Schwarzer Schöps': 1.3, 'Weißer Schöps': 1.2, 'Schwarzwasser': 1.4, 'Wesenitz': 1.2, 'Parthe': 1.2, 'Wyhra': 1.1, 'Göltzsch': 1.2, 'Müglitz': 1.2, 'Rote Weißeritz': 1.1, 'Wilde Weißeritz': 1.2, 'Döllnitz': 1.1, 'Jahna': 1, 'Triebisch': 1.1, 'Löbauer Wasser': 1.1, 'Mandau': 1.1, 'Kirnitzsch': 1, 'Sebnitz': 1, 'Preßnitz': 1, 'Zwönitz': 1, 'Bobritzsch': 1, 'Weiße Mulde': 1, 'Trieb': 1, 'Pulsnitz': 1.1, 'Weißeritz': 1.3, 'Lachsbach': 1, 'Hoyerswerdaer Schwarzwasser': 1.1, 'Gottleuba': 1}, durch=(),
    # Jahr, ab dem es den See gibt (Fertigstellung oder Freigabe), und ob dort um 1980 ein Tagebau war
    see={'Bärwalder See': (2008, 1), 'Speicherbecken Lohsa II': (1997, 1), 'Zwenkauer See': (2015, 1), 'Partwitzer See': (2004, 1), 'Berzdorfer See': (2010, 1), 'Störmthaler See': (2011, 1), 'Talsperre Quitzdorf': (1972, 0), 'Neuwieser See': (2002, 1), 'Talsperre Bautzen': (1977, 0),
         'Geierswalder See': (2004, 1), 'Seelhausener See': (2005, 1), 'Werbeliner See': (1998, 1), 'Cospudener See': (2000, 0), 'Talsperre Pöhl': (1964, 0), 'Hainer See': (2007, 1), 'Talsperre Eibenstock': (1987, 0), 'Blunoer Südsee': (2005, 1), 'Knappensee': (1945, 0), 'Speicherbecken Borna': (1980, 0),
         'Haselbacher See': (2002, 1), 'Markkleeberger See': (2006, 1), 'Speicher Witznitz': (1954, 0), 'Groitzscher See': (2020, 1), 'Speicher Großer Teich Torgau': (1500, 0), 'Haubitzer See': (2007, 1), 'Kahnsdorfer See': (2007, 1), 'Bockwitzer See': (2005, 1), 'Kulkwitzer See': (1973, 0), 'Olbersdorfer See': (1999, 1),
         'Talsperre Göttwitzsee': (1500, 0), 'Talsperre Döllnitzsee': (1500, 0), 'Olbasee': (1950, 0), 'Schlossteich': (1500, 0), 'Naunhofer See': (1980, 0), 'Autobahnsee Ammelshain': (1980, 0)},
    namenlos=lambda x, y: 1500 if x > 60 else 2000,                                     # Seen ohne Namen: in der Lausitz alte Fischteiche, sonst junge Gruben
    grube80=('Tagebau Nochten', 'Tagebau Vereinigtes Schleenhain'), grube26=('Tagebau Nochten', 'Tagebau Reichwalde', 'Tagebau Vereinigtes Schleenhain', 'Tagebau Profen'), loch80=[], loch26=[],
    # Offenes Altsiedelland (Länge, Breite, Radius in km): geschätzt nach den überlieferten Siedelgebieten. Bis zu welcher Höhe in der Frühzeit und im Mittelalter gerodet war
    alt=[(13.30, 51.21, 17), (13.55, 51.13, 7), (13.72, 51.04, 10), (13.88, 50.97, 5), (14.42, 51.18, 14), (14.20, 51.22, 10), (14.68, 51.12, 7), (14.93, 51.13, 8), (12.36, 51.27, 14), (12.27, 51.17, 8), (12.68, 51.39, 8), (12.88, 51.24, 7), (12.79, 51.05, 5), (12.65, 51.48, 6), (13.03, 51.53, 6), (13.22, 51.35, 5), (12.93, 51.16, 5)], grenze=(330, 620),
    # Autobahnen um 1980: A 4 nur bis Bautzen (dahinter gesperrt, siehe 'zu'), A 72 ab Treuen/Plauen, A 17 und A 38 noch nicht gebaut
    um80=lambda t, x, feld: x < feld(14.50, 51.2)[0] if 'A4' in t else 'E441' in t and x > feld(12.17, 50.47)[0] if 'A72' in t else 'A17' not in t and 'A38' not in t,
    gesperrt=lambda t, x, feld: 'A4' in t and feld(14.50, 51.2)[0] <= x < feld(14.655, 51.19)[0])

THUERINGEN = dict(
    name='Thüringen', E0=556500, N0=5728000, W=82, H=68, epsg=25832,
    bbox=(545000, 5545000, 775000, 5740000), dgm=((545000, 775000), (5545000, 5740000)),
    fluss={'Saale': 4.4, 'Unstrut': 3.4, 'Werra': 3.6, 'Weiße Elster': 3, 'Ilm': 2.3, 'Gera': 2.3, 'Schwarza': 1.7, 'Wipper': 1.7, 'Helme': 1.8, 'Hörsel': 1.7, 'Nesse': 1.3, 'Pleiße': 1.8, 'Helbe': 1.3, 'Apfelstädt': 1.4, 'Felda': 1.2, 'Lossa': 1.1, 'Orla': 1.2, 'Wipfra': 1.1, 'Gramme': 1.1, 'Sormitz': 1.1, 'Wisenta': 1.1, 'Auma': 1.1,
           'Steinach': 1.1, 'Leine': 1.3, 'Roda': 1.1, 'Weida': 1.4, 'Zorge': 1.2, 'Schleuse': 1.3, 'Wilde Gera': 1.1, 'Hasel': 1.3, 'Schmalkalde': 1, 'Loquitz': 1.2, 'Sprotte': 1, 'Ulster': 1.3, 'Ohra': 1.1, 'Itz': 1.1, 'Zahme Gera': 1, 'Bode': 1, 'Salza': 1}, durch=('Saale', 'Weida'),
    see={'Talsperre Bleiloch': (1932, 0), 'Talsperre Burgkhammer': (1932, 0), 'Talsperre Wisenta': (1934, 0), 'Talsperre Walsburg': (1939, 0), 'Talsperre Hohenwarte I': (1941, 0), 'Talsperre Eichicht': (1945, 0), 'Talsperre Weida': (1956, 0), 'Talsperre Kelbra': (1966, 0), 'Talsperre Ohra': (1966, 0), 'Talsperre Frohndorf': (1970, 0),
         'Talsperre Schömbach': (1972, 0), 'Talsperre Großbrembach': (1974, 0), 'Talsperre Hohenfelden': (1975, 0), 'Talsperre Zeulenroda': (1975, 0), 'Talsperre Seebach': (1976, 0), 'Talsperre Dachwig': (1976, 0), 'Talsperre Schönbrunn': (1977, 0), 'Talsperre Tüngeda/Wangenheim': (1978, 0), 'Talsperre Hohenleuben': (1982, 0), 'Talsperre Wechmar': (1983, 0),
         'Hochwasserrückhaltebecken Ratscher': (1983, 0), 'Talsperre Birkungen': (1985, 0), 'Talsperre Lössau': (1985, 0), 'Talsperre Heyda': (1989, 0), 'Vorsperre Deesbach': (1991, 0), 'Talsperre Schmalwasser': (1993, 0), 'Haselbacher See': (2003, 1), 'Talsperre Goldisthal': (2003, 0), 'Pumpspeicherwerk Goldisthal - Oberbecken': (2003, 0), 'Talsperre Leibis-Lichte': (2005, 0), 'Talsperre Tambach-Dietharz': (1906, 0)},
    namenlos=lambda x, y: 1500 if x > 52 and y > 38 else 2000,                          # alte Fischteiche liegen bei Plothen und Dreba, der Rest sind junge Kiesgruben
    # Braunkohle bei Meuselwitz und Zechau, Uran bei Ronneburg (Lichtenberg) und Culmitzsch: Kreise (Länge, Breite, Radius in km), heute ist alles verfüllt oder geflutet
    grube80=(), grube26=(), loch80=[(12.39, 51.075, 2.1), (12.335, 51.03, 1.5), (12.145, 50.845, 1.6), (12.205, 50.795, 1.3)], loch26=[],
    alt=[(10.85, 51.13, 20), (11.10, 51.22, 16), (11.05, 51.00, 15), (11.35, 51.08, 15), (10.62, 51.17, 15), (10.47, 51.24, 9), (10.70, 50.98, 13), (10.95, 50.86, 7), (11.20, 51.37, 9), (10.85, 51.45, 11), (10.60, 51.47, 6), (11.60, 50.95, 6), (11.63, 51.03, 6), (11.60, 50.78, 5), (11.38, 50.68, 6), (11.60, 50.72, 7),
         (10.38, 50.60, 6), (10.53, 50.45, 9), (10.62, 50.48, 6), (10.25, 50.82, 7), (10.15, 50.95, 5), (10.35, 50.99, 6), (12.05, 50.90, 6), (12.42, 50.98, 9), (12.30, 50.92, 6), (12.38, 51.07, 6), (10.14, 51.37, 5)], grenze=(390, 640),
    um80=lambda t, x, feld: x > feld(10.40, 51.0)[0] if 'A4' in t else 'A9' in t,      # A 4 ab Eisenach nach Osten und A 9, alles andere ist jünger
    gesperrt=lambda t, x, feld: 'A4' in t and x < feld(10.18, 51.0)[0])                 # das westliche Stück lag an der Grenze und war bis 1984 zu

SACHSEN_ANHALT = dict(
    name='Sachsen-Anhalt', E0=602500, N0=5885000, W=77, H=97, epsg=25832,
    bbox=(595000, 5630000, 805000, 5895000), dgm=((595000, 805000), (5630000, 5895000)),
    fluss={'Elbe': 5, 'Saale': 4, 'Mulde': 3, 'Vereinigte Mulde': 3, 'Unstrut': 3, 'Weiße Elster': 2.6, 'Bode': 2.6, 'Havel': 3, 'Schwarze Elster': 2, 'Ohre': 1.7, 'Jeetze': 1.5, 'Milde': 1.3, 'Biese': 1.5, 'Aland': 1.6, 'Tanger': 1.1, 'Uchte': 1.1, 'Wipper': 1.5, 'Helme': 1.5, 'Selke': 1.3, 'Ilse': 1.1, 'Holtemme': 1.3, 'Großer Graben': 1,
           'Ehle': 1.1, 'Nuthe': 1.1, 'Fuhne': 1.1, 'Eine': 1.1, 'Aller': 1.3, 'Geisel': 1, 'Salza': 1, 'Ziethe': 1, 'Trübengraben': 1, 'Rossel': 1, 'Wethau': 1, 'Dumme': 1, 'Purnitz': 1}, durch=('Bode',), breit=('Elbe',),   # breit: nördlich von Tangermünde gibt es die Elbe in den Daten nur als Fläche
    # -9000: natürliche Seen, die es schon in der Bronzezeit gab
    see={'Arendsee': (-9000, 0), 'Süßer See': (-9000, 0), 'Schollener See': (-9000, 0), 'Kamernscher See': (-9000, 0), 'Alte Elbe': (1500, 0), 'Kühnauer See': (1500, 0), 'Wörlitzer See': (1769, 0), 'Barleber See I': (1935, 0), 'Adamsee': (1935, 0), 'Salbker See I': (1935, 0), 'Zillierbachtalsperre': (1936, 0), 'Eckerstausee': (1942, 0), 'Talsperre Wippra': (1952, 0),
         'Talsperre Königshütte': (1956, 0), 'Rappbodetalsperre': (1959, 0), 'Vorsperre Hassel': (1960, 0), 'Vorsperre Rappbode': (1961, 0), 'Bergwitzsee': (1964, 0), 'Talsperre Kelbra': (1966, 0), 'Talsperre Wendefurth': (1967, 0), 'Muldestausee': (1976, 0), 'Jersleber See': (1975, 0), 'Niegripper See': (1975, 0), 'Barleber See II': (1980, 0), 'Löderburger See': (1970, 0),
         'Förstergrube': (1965, 0), 'Postgrube': (1965, 0), 'Grube Hermine': (1965, 0), 'Roitzscher Grube': (1970, 0), 'Hufeisensee': (1975, 0), 'Kiessee Barby': (1990, 0), 'Ludwigsee': (1970, 0), 'Alte Grube Möhlau': (1970, 0),
         'Geiseltalsee': (2011, 1), 'Großer Goitzschesee': (2002, 1), 'Gremminer See': (2009, 1), 'Gröberner See': (2005, 1), 'Seelhausener See': (2005, 1), 'Holzweißiger Ost-See': (2000, 1), 'Concordia See': (2003, 1), 'Königsauer See': (2000, 1), 'Wallendorfer See': (2002, 1), 'Raßnitzer See': (2002, 1), 'Tagebaurestloch Merseburg-Ost': (2002, 1), 'Großkaynaer See': (2006, 1), 'Runstedter See': (2002, 0),
         'Tagebausee Streckau': (1990, 1), 'Restloch Zipsendorf': (1995, 1), 'Landschaftssee Köckern': (1995, 1)},
    namenlos=lambda x, y: 2000, grube80=('Tagebau Profen', 'Tagebau Amsdorf'), grube26=('Tagebau Profen', 'Tagebau Amsdorf'),
    # Braunkohle um 1980: Geiseltal, Goitzsche und Harbke waren größer als die Seen von heute
    loch80=[(11.95, 51.29, 1.6), (12.42, 51.62, 2.6), (12.47, 51.77, 1.8), (11.03, 52.17, 1.6), (11.34, 51.83, 2.2)], loch26=[],
    alt=[(11.95, 51.48, 16), (12.10, 51.42, 11), (11.80, 51.38, 12), (11.90, 51.25, 11), (12.10, 51.10, 11), (11.75, 51.15, 8), (11.60, 51.28, 7), (11.48, 51.42, 11), (11.58, 51.55, 11), (11.75, 51.68, 12), (11.95, 51.76, 12), (11.70, 51.88, 12), (11.45, 51.80, 11), (11.25, 51.84, 11), (11.05, 51.92, 11), (11.35, 52.00, 12), (11.55, 52.08, 12),
         (11.28, 52.18, 8), (11.42, 52.27, 6), (11.85, 51.98, 7), (11.30, 51.50, 6), (11.20, 51.42, 5), (12.10, 51.88, 5), (12.62, 51.87, 4), (11.85, 52.60, 8), (11.15, 52.82, 7), (11.00, 52.70, 6), (11.75, 52.83, 6), (11.45, 52.72, 5), (11.05, 52.52, 4), (12.0, 52.48, 4)], grenze=(260, 520),
    um80=lambda t, x, feld: 'A2' in t or 'A9' in t or 'A14' in t and x > feld(12.05, 51.5)[0],   # A 2, A 9 und von der A 14 nur das Stück von Halle nach Leipzig
    gesperrt=lambda t, x, feld: False)

BRANDENBURG = dict(
    name='Brandenburg', E0=247500, N0=5937500, W=96, H=100, epsg=25833, innen='Berlin',   # innen: liegt mitten im Land und gehört auf der Karte dazu
    bbox=(238000, 5675000, 497000, 5950000), dgm=((630000, 915000), (5680000, 5960000)),
    fluss={'Elbe': 5, 'Oder': 5, 'Havel': 4, 'Spree': 3.2, 'Lausitzer Neiße': 3, 'Dahme': 2.4, 'Schwarze Elster': 2.4, 'Rhin': 1.8, 'Dosse': 1.8, 'Alte Oder': 1.8, 'Nuthe': 1.7, 'Ucker': 1.7, 'Stepenitz': 1.6, 'Löcknitz': 1.5, 'Randow': 1.3, 'Welse': 1.3, 'Plane': 1.3, 'Jäglitz': 1.2, 'Nieplitz': 1.3,
           'Kleine Elster': 1.3, 'Malxe': 1.3, 'Berste': 1.1, 'Buckau': 1.1, 'Temnitz': 1.1, 'Karthane': 1.1, 'Panke': 1, 'Stöbber': 1, 'Strom': 1, 'Quillow': 1, 'Schlaube': 1.1, 'Erpe': 1, 'Dömnitz': 1, 'Pulsnitz': 1.2, 'Tranitz': 1}, durch=('Havel', 'Spree', 'Dahme', 'Rhin', 'Ucker', 'Nieplitz'), breit=('Elbe', 'Oder'), weit=('Havel', 'Dahme'), heisst={'Schnelle Havel': 'Havel'}, arme=0.7,
    kanal={'Finowkanal': (1746, 1.4), 'Oder-Spree-Kanal': (1891, 1.8), 'Teltowkanal': (1906, 1.8), 'Oder-Havel-Kanal': (1914, 2), 'Havelkanal': (1952, 1.8)},
    # Fast alle Seen sind seit der Eiszeit da. Die in der Lausitz waren Tagebaue, dazu kommen Talsperre, Karpfenteiche und Kiesgruben
    see={'Cottbuser Ostsee': (2024, 1), 'Helenesee': (1960, 0), 'Stoßdorfer See': (1966, 0), 'Talsperre Spremberg': (1965, 0), 'Senftenberger See': (1973, 0), 'Gräbendorfer See': (2007, 1), 'Schlabendorfer See': (2012, 1), 'Drehnaer See': (2012, 1), 'Lichtenauer See': (2011, 1), 'Schönfelder See': (2005, 1), 'Bischdorfer See': (2013, 1),
         'Bergheider See': (2014, 1), 'Partwitzer See': (2015, 1), 'Geierswalder See': (2013, 1), 'Großräschener See': (2024, 1), 'Klinger See': (2021, 1), 'Altdöberner See': (2021, 1), 'Sedlitzer See': (2025, 1), 'Ost-See': (2000, 0), 'Borschützer See': (2000, 0),
         'Neuendorfer Teich': (1500, 0), 'Hälterteich': (1500, 0), 'Teufelsteich': (1500, 0), 'Unterteich': (1500, 0)}, sonst=(-9000, 0), klein=0.15,
    namenlos=lambda x, y: 2000, grube80=('Tagebau Jänschwalde', 'Tagebau Welzow Süd'), grube26=('Tagebau Jänschwalde', 'Tagebau Welzow Süd'),     # Braunkohle um 1980: Meuro, Greifenhain, Seese, Cottbus-Nord, dazu die damalige Lage von Jänschwalde und Welzow
    loch80=[(13.97, 51.55, 1.3), (14.03, 51.62, 1.2), (13.92, 51.79, 1.2), (14.40, 51.79, 1.0), (14.53, 51.82, 1.3), (14.27, 51.58, 1.6)], loch26=[],
    alt=[(12.55, 52.42, 9), (12.95, 52.42, 8), (12.85, 52.58, 7), (12.35, 52.58, 6), (13.20, 52.50, 6), (13.40, 52.42, 8), (13.58, 52.45, 6), (13.75, 52.55, 5), (14.50, 52.45, 8), (14.15, 52.55, 5), (13.90, 53.30, 13), (13.90, 53.12, 8), (14.25, 53.15, 6), (11.55, 53.08, 7), (11.95, 53.15, 7), (12.45, 53.10, 8), (12.45, 52.90, 7), (12.82, 52.93, 7),
         (13.75, 51.85, 11), (13.95, 51.75, 8), (14.30, 51.78, 9), (13.95, 51.95, 6), (14.65, 51.95, 6), (13.50, 51.62, 6), (13.25, 51.60, 6), (12.60, 52.15, 5), (13.10, 52.00, 5), (14.20, 52.15, 5)], grenze=(300, 520),
    # A 14, A 20 und die Berliner Stadtautobahnen gab es noch nicht
    um80=lambda t, x, feld: not any(a in t for a in ('A14', 'A20', 'A100', 'A103', 'A104', 'A111', 'A113', 'A117')),
    gesperrt=lambda t, x, feld: False)

MECKLENBURG_VORPOMMERN = dict(
    name='Mecklenburg-Vorpommern', E0=202500, N0=6070000, W=104, H=73, epsg=25833, kueste=2.6, seegebiet=((12.651, 54.608, 2.0),),   # kueste: so viele Felder Meer liegen vor dem Land noch auf der Karte; seegebiet: Länge, Breite und Umkreis für Orte weiter draußen (Windpark Baltic 1)
    bbox=(195000, 5875000, 480000, 6075000), dgm=((590000, 875000), (5870000, 6090000)),
    fluss={'Elbe': 5, 'Warnow': 3.2, 'Peene': 3.4, 'Elde': 2.4, 'Recknitz': 2, 'Trebel': 2, 'Tollense': 2, 'Uecker': 2, 'Sude': 1.7, 'Nebel': 1.5, 'Stepenitz': 1.5, 'Randow': 1.5, 'Landgraben': 1.3, 'Mildenitz': 1.3, 'Löcknitz': 1.3, 'Havel': 1.6, 'Barthe': 1.2, 'Ostpeene': 1.3, 'Westpeene': 1.1, 'Schaale': 1.2, 'Boize': 1.1, 'Schilde': 1.1,
           'Rögnitz': 1.1, 'Radegast': 1.1, 'Datze': 1.1, 'Zarow': 1.3, 'Wallensteingraben': 1.1, 'Hellbach': 1, 'Beke': 1, 'Ryck': 1.4, 'Ziese': 1, 'Linde': 1, 'Schwinge': 1, 'Maurine': 1, 'Ibitzgraben': 1, 'Dosse': 1}, durch=('Warnow', 'Peene', 'Elde', 'Tollense', 'Havel', 'Nebel', 'Mildenitz'), breit=('Elbe',), arme=0.7,
    kanal={'Ludwigsluster Kanal': (1760, 1), 'Müritz-Elde-Wasserstraße': (1836, 1.8), 'Störkanal': (1836, 1.4), 'Müritz-Havel-Kanal': (1836, 1.6), 'Bützow-Güstrow-Kanal': (1896, 1.2)},
    see={'Polder Anklamer Stadtbruch': (1995, 0), 'Vernässungszone Galenbecker See': (2008, 0), 'Friedrichsmoorer Karpfenteich': (1500, 0)}, sonst=(-9000, 0), klein=0.15,
    namenlos=lambda x, y: 2000, grube80=(), grube26=(), loch80=[], loch26=[],
    alt=[(13.40, 54.42, 12), (13.35, 54.30, 9), (13.28, 54.60, 6), (11.45, 53.85, 10), (11.42, 53.62, 9), (11.70, 53.72, 7), (12.15, 54.02, 9), (12.35, 53.92, 7), (12.55, 53.92, 7), (12.75, 53.82, 8), (12.95, 53.95, 7), (13.15, 53.62, 9), (13.25, 53.48, 7), (12.60, 53.58, 7), (13.05, 54.05, 7), (13.55, 53.90, 8), (13.75, 53.98, 5), (13.95, 53.90, 5),
         (11.85, 53.45, 6), (11.15, 53.72, 6), (10.95, 53.82, 6), (12.20, 53.75, 6), (13.95, 53.50, 7), (12.75, 54.32, 5), (11.20, 53.42, 5), (11.05, 53.38, 5)], grenze=(200, 300),
    # A 11 von früher, A 19 seit 1978, A 24 seit 1982. A 14 und A 20 kamen erst nach 1990
    um80=lambda t, x, feld: any(a in t for a in ('A11', 'A19', 'A24')),
    gesperrt=lambda t, x, feld: False)

LAENDER = {'sachsen': SACHSEN, 'thueringen': THUERINGEN, 'sachsen-anhalt': SACHSEN_ANHALT, 'brandenburg': BRANDENBURG, 'mecklenburg-vorpommern': MECKLENBURG_VORPOMMERN}

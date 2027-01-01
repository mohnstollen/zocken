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

LAENDER = dict(sachsen=SACHSEN, thueringen=THUERINGEN)

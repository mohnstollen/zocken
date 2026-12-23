// Kartenausschnitte [süd, west, nord, ost] je Gegend
export const AREAS = {
  eifel:       { bbox: [50.322, 6.918, 50.386, 7.012] },
  lemans:      { bbox: [47.900, 0.190, 47.966, 0.262] },
  spa:         { bbox: [50.420, 5.952, 50.450, 5.986] },
  monaco:      { bbox: [43.726, 7.412, 43.746, 7.436], step: 0.008 },
  noris:       { bbox: [49.422, 11.104, 49.440, 11.132], step: 0.01 },
  sachsenring: { bbox: [50.782, 12.674, 50.803, 12.706] },
};

// Streckendefinitionen fürs Backen.
//  relation   OSM-Relation mit den Streckenabschnitten (ohne Boxengasse), alternativ allRaceways
//  start      [lat, lon] der Start-/Ziellinie
//  half       halbe Fahrbahnbreite in m (teils spielfreundlich etwas breiter als real)
//  runoff     maximaler Auslauf bis zur Barriere: [Gerade, Kurvenaußenseite]
//  trap       Belag im Auslauf der Kurvenaußenseite: g=Gras k=Kies a=Asphalt
//  corners    [Meter ab Start, Name], rastet auf der nächsten Krümmungsspitze ein
export const TRACKS = {
  nuerburgring: {
    area: 'eifel', relation: 38567, start: [50.3339987, 6.9452952], half: 7, ds: 4, smooth: 7,
    runoff: [11, 26], trap: 'k', real: 5148, ySmooth: 36,
  },
  nordschleife: {
    area: 'eifel', allRaceways: true, start: [50.3378295, 6.9507701], half: 5, ds: 5, smooth: 7,
    exclude: /Müllenbach|Boxengasse|Anbindung zu[mr] (GP|Sprint|Müll)|Rallycross|Variante|Sprintstrecke|Ford|Goodyear|NGK|Schumacher/i,
    via: ['Hatzenbach', 'Karussell', 'Antoniusbuche'], runoff: [4.5, 8], trap: 'g', real: 20832, ySmooth: 42,
  },
  lemans: {
    area: 'lemans', relation: 2126739, start: [47.9498718, 0.2075404], half: 6.5, ds: 5, smooth: 7,
    runoff: [7, 24], trap: 'k', real: 13626, ySmooth: 75, drop: /^Route |Porsche center/i,
  },
  spa: {
    area: 'spa', relation: 284560, start: [50.4440643, 5.9651626], half: 6.5, ds: 4, smooth: 7,
    runoff: [10, 26], trap: 'k', real: 7004, drop: /^Chicane$/,
    extraCorners: [[6750, 'Bus-Stop-Schikane']],
  },
  monaco: {
    area: 'monaco', relation: 148194, links: [[918118157, 12571844664], [14109303023, 14109303022]], start: [43.7350269, 7.4212652], half: 5.2, ds: 3, smooth: 3.5,
    runoff: [0.9, 1.6], trap: 'a', real: 3337, noNames: true,
    extraCorners: [[190, 'Sainte-Dévote'], [640, 'Massenet'], [800, 'Casino'], [1060, 'Mirabeau'], [1200, 'Haarnadel (Loews)'],
      [1380, 'Portier'], [1600, 'Tunnel'], [2080, 'Hafenschikane'], [2330, 'Tabac'], [2520, 'Piscine'], [2900, 'La Rascasse'], [3010, 'Anthony Noghès']],
    // Das Höhenmodell enthält hier Häuserdächer – daher bekannte Höhen [Meter, Höhe]
    heights: [[0, 7], [150, 8], [400, 24], [650, 40], [820, 44], [1000, 38], [1100, 32], [1200, 23], [1300, 16], [1400, 11], [1600, 9], [1900, 6], [2050, 3], [2300, 3], [2800, 3.5], [3000, 4.5], [3337, 7]],
  },
  norisring: {
    area: 'noris', relation: 1889538, start: [49.4305275, 11.1261598], half: 6.5, ds: 3, smooth: 9,
    runoff: [2.2, 5], trap: 'a', real: 2300, noNames: true,
    extraCorners: [[300, 'Grundig-Kehre'], [1150, 'Schöller-S'], [1800, 'Dutzendteich-Kehre']],
  },
  sachsenring: {
    area: 'sachsenring', relation: 2148312, start: [50.7917535, 12.6880493], half: 6.2, ds: 4, smooth: 6,
    runoff: [9, 22], trap: 'k', real: 3645, noNames: true,
    extraCorners: [[330, 'Coca-Cola-Kurve'], [850, 'Omega'], [2650, 'Ralf-Waldmann-Kurve'], [3150, 'Sachsenkurve'], [3400, 'Queckenberg']],
  },
};

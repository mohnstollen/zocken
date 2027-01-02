// Heutige Namen aus Berlin, die slawisch sind: Name, x, y (Felder der Karte). Von Hand gesammelt: Ortsteile, Seen und Fluren.
export const ORTSNAMEN = `
  Buch 58.1 10.7;Buckow 48.2 57.7;Dämeritz 87.7 57.1;Glienicke 62.2 59.7;Grimnitz 16.9 36.0;Hönow 72.5 33.2;Krampe 80.8 62.4;Krienicke 20.5 28.3;Krossin 83.4 69.6;Lanke 15.2 39.3;Marzahn 66.9 30.8;Rudow 56.9 59.1;Seddin 82.1 64.4;Steglitz 33.0 49.7;Stresow 19.5 32.8;Tegel 28.9 20.7
`.trim().split(/;\s*/).map(z => { const [n, x, y] = z.split(' '); return { name: n, x: +x, y: +y }; });

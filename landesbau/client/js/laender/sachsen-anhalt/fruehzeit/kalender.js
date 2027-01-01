// Zeitrechnung der Frühzeit in Sachsen-Anhalt: Das Spiel beginnt im März 1648 vor Christus. Die Jahre zählen rückwärts.
export const AB = 2, START = 1648, jahrzahl = m => `${START - Math.floor((m + AB) / 12)} v. Chr.`;
/** Spielmonat zu einem Datum, zum Beispiel am(1600, 9) für September 1600 vor Christus */
export const am = (jahr, monat) => (START - jahr) * 12 + monat - 1 - AB;

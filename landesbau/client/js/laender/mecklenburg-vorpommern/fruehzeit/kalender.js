// Zeitrechnung der Frühzeit in Mecklenburg-Vorpommern: Das Spiel beginnt im März 1121
export const AB = 2, START = 1121, jahrzahl = m => START + Math.floor((m + AB) / 12);
/** Spielmonat zu einem Datum, zum Beispiel am(1168, 6) */
export const am = (jahr, monat) => (jahr - START) * 12 + monat - 1 - AB;

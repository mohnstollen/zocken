// Was das gewählte Land zur Epoche DDR-Zeit beiträgt: Gebiete, Startwerte, Aufträge, Ereignisse, Texte. Liegt in laender/<Land>/ddr/.
import { lade } from '../land.js';
export const { AB, jahrzahl, am, GEBIETE, WOHNRAUM, WOHNRAUM_SONST, WAHRZEICHEN, KOHLE, PRODUKT, AUFTRAEGE, EREIGNISSE, ZEITTAFEL, TEXTE } = await lade('ddr', ['kalender', 'inhalt', 'auftraege', 'ereignisse', 'texte']);

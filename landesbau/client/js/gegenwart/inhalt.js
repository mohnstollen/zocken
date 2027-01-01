// Was das gewählte Land zur Epoche Gegenwart beiträgt: Gebiete, Startwerte, Aufträge, Ereignisse, Texte. Liegt in laender/<Land>/gegenwart/.
import { lade } from '../land.js';
export const { AB, jahrzahl, am, GEBIETE, WAHRZEICHEN, KRAFTWERKE, TAGEBAUE, FLUTORTE, PLATTE, PRODUKT, AUFTRAEGE, EREIGNISSE, ZEITTAFEL, HALDEN, TEXTE } = await lade('gegenwart', ['kalender', 'inhalt', 'auftraege', 'ereignisse', 'texte']);

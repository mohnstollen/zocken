// Was das gewählte Land zur Epoche Industriezeit beiträgt: Gebiete, Startwerte, Aufträge, Ereignisse, Texte. Liegt in laender/<Land>/industrie/.
import { lade } from '../land.js';
export const { GEBIETE, SCHAETZUNG, WAHRZEICHEN, KOHLE, AUFTRAEGE, EREIGNISSE, TEXTE } = await lade('industrie', ['inhalt', 'auftraege', 'ereignisse', 'texte']);

// Bauwerke zum Antippen: Jeder Eintrag passt zu einem Ort und hat in jeder Epoche, in der er zu sehen ist, einen kurzen Text (Berlin)
import './land-berlin.js';
import { pruefe } from './pruefe-sehenswert.js';

await pruefe({
  namen: [['mitte', 'nikolai', 'm', 'Nikolaikirche'], ['mitte', 'fernsehturm', 'g', 'Berliner Fernsehturm'], ['mitte', 'palast', 'd', 'Palast der Republik'], ['tegel', 'borsig', 'i', 'Borsigtor und Borsigturm'], ['spandau', 'zitadelle', 'g', 'Zitadelle Spandau']],
  nichts: [['rosenthal', 'feldkirche', 'i'], ['marzahn', 'platte', 'd'], ['reinickendorf', 'fabrik', 'i']], zwei: /^Tippe erst auf/,
});

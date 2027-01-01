// Bauwerke zum Antippen: Jeder Eintrag passt zu einem Ort und hat in jeder Epoche, in der er zu sehen ist, einen kurzen Text (Brandenburg)
import './land-brandenburg.js';
import { pruefe } from './pruefe-sehenswert.js';

await pruefe({
  namen: [['brandenburg', 'havelmark', 'm', 'Dom zu Brandenburg'], ['potsdam', 'sanssouci', 'i', 'Schloss Sanssouci'], ['niederfinow', 'hebewerk', 'd', 'Schiffshebewerk'], ['wittenberge', 'uhrenturm', 'd', 'Singer-Uhrenturm'], ['schoenefeld', 'ber', 'g', 'Flughafen BER']],
  nichts: [['templin', 'kirche', 'g'], ['cottbus', 'platte', 'd'], ['wittenberge', 'fabrik', 'i']], zwei: /^Tippe erst auf Potsdam/,
});

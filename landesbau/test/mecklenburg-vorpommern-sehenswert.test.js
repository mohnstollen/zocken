// Bauwerke zum Antippen: Jeder Eintrag passt zu einem Ort und hat in jeder Epoche, in der er zu sehen ist, einen kurzen Text (Mecklenburg-Vorpommern)
import './land-mecklenburg-vorpommern.js';
import { pruefe } from './pruefe-sehenswert.js';

await pruefe({
  namen: [['rostock', 'rostmarien', 'm', 'Marienkirche in Rostock'], ['schwerin', 'schwerinschloss', 'g', 'Schweriner Schloss'], ['stralsund', 'stralrathaus', 'd', 'Rathaus in Stralsund'], ['heiligendamm', 'heiligendamm', 'i', 'Heiligendamm'], ['baltic', 'windsee', 'g', 'Windpark Baltic 1']],
  nichts: [['crivitz', 'kirche', 'i'], ['rostock', 'platte', 'd'], ['parchim', 'fabrik', 'i']], zwei: /^Tippe erst auf Ludwigslust|^Tippe erst auf/,
});

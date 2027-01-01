// Bauwerke zum Antippen: Jeder Eintrag passt zu einem Ort und hat in jeder Epoche, in der er zu sehen ist, einen kurzen Text (Sachsen)
import { pruefe } from './pruefe-sehenswert.js';

await pruefe({
  namen: [['dresden', 'frauenkirche', 'i', 'Frauenkirche'], ['dresden', 'ruine', 'd', 'Ruine der Frauenkirche'], ['chemnitz', 'marx', 'd', 'Karl-Marx-Monument'], ['leipzig', 'kirche', 'm', 'Nikolaikirche']],
  nichts: [['riesa', 'kirche', 'g'], ['dresden', 'platte', 'd'], ['chemnitz', 'marx', 'i']], zwei: /^Tippe erst auf Leipzig/,
});

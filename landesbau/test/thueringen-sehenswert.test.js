// Bauwerke zum Antippen: Jeder Eintrag passt zu einem Ort und hat in jeder Epoche, in der er zu sehen ist, einen kurzen Text (Thüringen)
import './land-thueringen.js';
import { pruefe } from './pruefe-sehenswert.js';

await pruefe({
  namen: [['erfurt', 'erfurtdom', 'i', 'Erfurter Dom'], ['jena', 'jentower', 'd', 'Jentower'], ['wartburg', 'wartburg', 'm', 'Wartburg'], ['eisenach', 'kirche', 'm', 'Georgenkirche']],
  nichts: [['apolda', 'kirche', 'g'], ['erfurt', 'platte', 'd'], ['eisenach', 'fabrik', 'i']], zwei: /^Tippe erst auf Weimar/,
});

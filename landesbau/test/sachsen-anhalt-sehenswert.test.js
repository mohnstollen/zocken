// Bauwerke zum Antippen: Jeder Eintrag passt zu einem Ort und hat in jeder Epoche, in der er zu sehen ist, einen kurzen Text (Sachsen-Anhalt)
import './land-sachsen-anhalt.js';
import { pruefe } from './pruefe-sehenswert.js';

await pruefe({
  namen: [['magdeburg', 'dombau', 'm', 'Dom im Bau'], ['magdeburg', 'mdom', 'i', 'Magdeburger Dom'], ['dessau', 'bauhaus', 'd', 'Bauhaus'], ['wittenberg', 'thesen', 'g', 'Schlosskirche'], ['zielitz', 'kalihalde', 'g', 'Kalimandscharo']],
  nichts: [['stendal', 'kirche', 'g'], ['halle', 'platte', 'd'], ['magdeburg', 'fabrik', 'i']], zwei: /^Tippe erst auf Magdeburg/,
});

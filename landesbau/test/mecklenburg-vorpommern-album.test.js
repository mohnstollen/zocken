// Sammelalbum: was hineinkommt, wie gezählt wird und dass zwei Geräte einander nichts wegnehmen (Mecklenburg-Vorpommern)
import './land-mecklenburg-vorpommern.js';
import { pruefe } from './pruefe-album.js';

await pruefe({
  da: [['f', 'arkona:arkona'], ['f', 'menzlin:steinschiff'], ['m', 'doberan:doberan'], ['i', 'heiligendamm:heiligendamm'], ['d', 'rostock:kabelkran'], ['g', 'baltic:windsee'], ['g', 'schwerin:schwerinschloss']], fehlt: [['m', 'stralsund:ozeaneum'], ['i', 'binz:rettungsturm'], ['g', 'dassow:grenze']],
  hoechstens: 110, bau: 'schwerin:schwerinschloss', klein: 'crivitz:kirche', burg: 'schwerin', stadt: 'rostock', berg: 'granitz',
});

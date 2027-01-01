// Sammelalbum: was hineinkommt, wie gezählt wird und dass zwei Geräte einander nichts wegnehmen (Sachsen-Anhalt)
import './land-sachsen-anhalt.js';
import { pruefe } from './pruefe-album.js';

await pruefe({
  da: [['f', 'mittelberg:himmel'], ['f', 'magdeburg:langhaus'], ['m', 'magdeburg:dombau'], ['i', 'bismarcktunnel:portal'], ['d', 'zielitz:kalihalde'], ['g', 'dessau:bauhaus'], ['g', 'wasserkreuz:trogbruecke']], fehlt: [['m', 'magdeburg:mdom'], ['i', 'dessau:bauhaus'], ['g', 'zschornewitz:kraftwerk']],
  hoechstens: 65, bau: 'dessau:bauhaus', klein: 'freyburg:kirche', burg: 'magdeburg', stadt: 'halle', berg: 'brocken',
});

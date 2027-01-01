// Sammelalbum: was hineinkommt, wie gezählt wird und dass zwei Geräte einander nichts wegnehmen (Brandenburg)
import './land-brandenburg.js';
import { pruefe } from './pruefe-album.js';

await pruefe({
  da: [['f', 'markgrafensteine:findling'], ['f', 'brandenburg:wall'], ['m', 'chorin:chorin'], ['i', 'gollenberg:gleiter'], ['d', 'eisenhuettenstadt:eko'], ['g', 'f60:f60'], ['g', 'potsdam:landtag']], fehlt: [['m', 'perleberg:roland'], ['i', 'wittenberge:uhrenturm'], ['g', 'wandlitz:waldsiedlung']],
  hoechstens: 100, bau: 'potsdam:sanssouci', klein: 'templin:kirche', burg: 'brandenburg', stadt: 'cottbus', berg: 'linum',
});

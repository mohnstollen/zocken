// Sammelalbum: was hineinkommt, wie gezählt wird und dass zwei Geräte einander nichts wegnehmen (Berlin)
import './land-berlin.js';
import { pruefe } from './pruefe-album.js';

await pruefe({
  da: [['f', 'koepenick:wall'], ['m', 'mitte:nikolai'], ['i', 'tegel:borsig'], ['d', 'mitte:palast'], ['d', 'mitte:fernsehturm'], ['g', 'reichstag:reichstag'], ['g', 'treptow:molecule']], fehlt: [['i', 'mitte:fernsehturm'], ['g', 'mitte:palast'], ['m', 'brandenburgertor:bertor']],
  hoechstens: 110, bau: 'mitte:fernsehturm', klein: 'rosenthal:feldkirche', burg: 'spandau', stadt: 'mitte', berg: 'teufelsberg',
});

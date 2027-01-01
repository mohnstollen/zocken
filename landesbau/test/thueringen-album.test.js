// Sammelalbum: was hineinkommt, wie gezählt wird und dass zwei Geräte einander nichts wegnehmen (Thüringen)
import './land-thueringen.js';
import { pruefe } from './pruefe-album.js';

await pruefe({
  da: [['m', 'wartburg:wartburg'], ['m', 'erfurt:erfurtdom'], ['d', 'ronneburg:kegel'], ['f', 'tretenburg:wall'], ['i', 'brandleite:portal']], fehlt: [['g', 'ronneburg:kegel'], ['i', 'jena:jentower']],
  hoechstens: 40, bau: 'jena:jentower', klein: 'apolda:kirche', burg: 'tretenburg', stadt: 'erfurt', berg: 'wartburg',
});

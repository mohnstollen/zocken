// Karte von Sachsen-Anhalt
import './land-sachsen-anhalt.js';
import { pruefe } from './pruefe-karte.js';

pruefe({
  flaeche: 20556, punkte: [[11.6276, 52.1317, 30.9363, 42.4229], [11.9698, 51.4825, 41.4801, 70.9337], [12.6461, 51.8667, 59.4037, 53.0007], [10.6158, 51.7991, 3.5672, 58.0285]], berg: ['brocken', 950], tal: ['havelberg', 40],
  namen: { magdeburg: ['Dorf am Elbfelsen', 'Magdeburg', 'Magdeburg', 'Magdeburg', 'Magdeburg'], haldensleben: ['Steingräber im Wald', 'Haldensleben', 'Neuhaldensleben', 'Haldensleben', 'Haldensleben'], bitterfeld: [false, false, 'Bitterfeld', 'Bitterfeld', 'Bitterfeld-Wolfen'] }, bleibt: [['magdeburg', 'mdom', 'mdom'], ['dessau', 'bauhaus', 'bauhaus'], ['halle', 'scheiben', 'scheiben']],
  gross: ['halle', [1910, 180843], [1990, 309406]], klein: 'freyburg', see: 'Geiseltalsee', talsperre: 'Rappbodetalsperre', tagebau: 1, wege: ['Alte Salzstraße', 'Hellweg', 'Via Regia', 'Straße nach Halle'], luecke: false,
});

// Karte von Thüringen
import './land-thueringen.js';
import { pruefe } from './pruefe-karte.js';

pruefe({
  flaeche: 16202, punkte: [[11.0287, 50.9787, 34.3648, 31.4338], [12.4344, 50.9853, 73.8147, 29.6775], [10.3159, 50.9832, 14.3471, 31.6877]], berg: ['beerberg', 850], tal: ['artern', 180], namen: { erfurt: ['Dörfer an der Gera', 'Erfurt', 'Erfurt', 'Erfurt', 'Erfurt'], langensalza: [false, 'Langensalza', 'Langensalza', 'Bad Langensalza', 'Bad Langensalza'] }, bleibt: [['erfurt', 'erfurtdom', 'erfurtdom'], ['jena', 'jentower', 'jentower']],
  gross: ['erfurt', [1910, 111463], [1990, 208989]], klein: 'apolda', see: 'Alperstedter See', talsperre: 'Talsperre Bleiloch', tagebau: 0, wege: ['Via Regia', 'Kupferstraße', 'Via Imperii'],
});

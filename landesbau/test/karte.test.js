// Karte von Sachsen
import { pruefe } from './pruefe-karte.js';

pruefe({
  flaeche: 18450, punkte: [[12.3761, 51.3411, 16.8997, 15.5895], [14.9306, 51.1306, 88.0576, 26.2598], [12, 50.38, 4.6865, 57.9259]], berg: ['fichtelberg', 950], tal: ['riesa', 130], namen: { chemnitz: [false, 'Chemnitz', 'Chemnitz', 'Karl-Marx-Stadt', 'Chemnitz'] }, bleibt: [['chemnitz', 'marx', 'marx'], ['dresden', 'ruine', 'frauenkirche']],
  gross: ['leipzig', [1910, 589850], [1990, 513580]], klein: 'wurzen', ohnezahl: 'moritzburgi' /* Moritzburg 1910: im Ortsverzeichnis nur zusammen mit Eisenberg */, see: 'Cospudener See', talsperre: 'Talsperre Pöhl', tagebau: 1, wege: ['Via Regia', 'Via Imperii', 'Frankenstraße'],
});

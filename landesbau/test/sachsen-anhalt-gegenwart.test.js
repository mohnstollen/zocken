// Gegenwart in Sachsen-Anhalt
import './land-sachsen-anhalt.js';
import { pruefe } from './pruefe-gegenwart.js';

pruefe({ gross: 'halle', zweite: 'dessau', klein: 'querfurt', autobahn: ['halle', 'dessau', 'magdeburg', 'weissenfels', 'wolfen'], ohneautobahn: ['quedlinburg', 'stendal', 'salzwedel'], still: ['quedlinburg', 'halberstadt'], grube: ['Tagebau Geiseltal', 1993, 6], leer: ['Tagebau Großkayna', 'Runstedter See'], badet: 'merseburg', kraftwerk: ['Kraftwerk Deuben', 'hohenmoelsen'], trocken: 'wittenberg', nass: 'quedlinburg', sicher: 'sangerhausen', aue: 'aken', fern: ['wittenberg', 'dessau'], ziel: 35e4, laune: 74 });

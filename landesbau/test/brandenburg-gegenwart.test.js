// Gegenwart in Brandenburg, mit Berlin als eigenem Land in der Mitte
import './land-brandenburg.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { pruefe } from './pruefe-gegenwart.js';

pruefe({ gross: 'cottbus', zweite: 'frankfurt', klein: 'peitz', autobahn: ['bernau', 'frankfurt', 'cottbus', 'ludwigsfelde', 'wittstock'], ohneautobahn: ['rathenow', 'templin', 'wittenberge', 'schwedt'], still: ['prenzlau', 'templin'], grube: ['Tagebau Meuro', 1999, 12], leer: ['Tagebau Sedlitz', 'Sedlitzer See'], badet: 'senftenberg', kraftwerk: ['Kraftwerk Jänschwalde', 'peitz'], trocken: 'frankfurt', nass: 'schwedt', sicher: 'calau', aue: 'lenzen', fern: ['rathenow', 'brandenburg'], ziel: 30e4, laune: 74 });

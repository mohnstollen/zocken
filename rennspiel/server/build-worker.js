// Baut Strecken in einem eigenen Thread, damit laufende Rennen nicht stocken
import { parentPort, workerData } from 'node:worker_threads';
import { buildTrack } from '../shared/build.js';
try { parentPort.postMessage({ data: buildTrack(workerData.spec, workerData.id) }); } catch (e) { parentPort.postMessage({ error: e.message }); }

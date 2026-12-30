// Einstellungen aus config/
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => JSON.parse(fs.readFileSync(path.join(ROOT, 'config', f), 'utf8'));
export const server = read('server.json');
export const cfg = { ranks: read('ranks.json'), balance: read('balance.json'), buildings: read('buildings.json'), coop: read('coop.json'), server };

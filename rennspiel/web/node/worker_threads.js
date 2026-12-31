// Ersatz für node:worker_threads: baut Strecken in einem Web Worker
export class Worker {
  constructor(_, { workerData }) { this.w = new globalThis.Worker(new URL('../build-worker.js', import.meta.url), { type: 'module' }); this.w.postMessage(workerData); }
  once(ev, f) { if (ev === 'message') this.w.onmessage = e => { this.w.terminate(); f(e.data); }; if (ev === 'error') this.w.onerror = e => { this.w.terminate(); f(new Error(e.message || 'Bau abgebrochen')); }; }
}

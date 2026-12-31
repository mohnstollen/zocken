// WebSocket mit Uhrenabgleich und automatischem Wiederverbinden
export class Net {
  constructor(on) { this.on = on; this.profileKey = 'profile'; this.offset = 0; this.rtt = 99; this.best = 1e9; this.open(); setInterval(() => this.ping(), 2000); }
  open() {
    this.ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws`);
    this.ws.onopen = () => { this.best = 1e9; for (let i = 0; i < 6; i++) setTimeout(() => this.ping(), i * 120); this.on({ t: 'open' }); };
    this.ws.onclose = () => { this.on({ t: 'closed' }); setTimeout(() => this.open(), 1500); };
    this.ws.onmessage = e => { const m = JSON.parse(e.data); if (m.t === 'pong') { const n = performance.now(), r = n - m.c; this.rtt = r; this.best += 0.5; if (r <= this.best) { this.best = r; this.offset = m.s + r / 2 - n; } } else this.on(m); };
  }
  time() { return performance.now() + this.offset; }
  send(o) { if (this.ws.readyState === 1) this.ws.send(JSON.stringify(o)); }
  ping() { this.send({ t: 'ping', c: performance.now() }); }
}

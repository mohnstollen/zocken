// WebSocket mit automatischem Wiederverbinden
export class Net {
  constructor(on) { this.on = on; this.open(); }
  open() {
    this.ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws`);
    this.ws.onopen = () => this.on({ t: 'open' }); this.ws.onclose = () => { this.on({ t: 'closed' }); setTimeout(() => this.open(), 1500); }; this.ws.onmessage = e => this.on(JSON.parse(e.data));
  }
  send(t, o) { if (this.ws.readyState === 1) this.ws.send(JSON.stringify(Array.isArray(t) ? t : { t, ...o })); }
}

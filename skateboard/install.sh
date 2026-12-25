#!/usr/bin/env bash
# Richtet "Kurvenkratzer" auf dem Raspberry Pi als Dienst ein, der beim Booten startet.
# Aufruf im Ordner skateboard:  ./install.sh   (als normaler Benutzer, nicht als root)
set -euo pipefail
cd "$(dirname "$(readlink -f "$0")")"
[ "$(id -u)" -ne 0 ] || { echo "Bitte ohne sudo starten – das Skript fragt selbst danach."; exit 1; }

major() { node -p 'process.versions.node.split(".")[0]' 2>/dev/null || echo 0; }
if [ "$(major)" -lt 18 ] || ! command -v npm >/dev/null; then
  echo "Installiere Node.js …"; sudo apt-get update; sudo apt-get install -y nodejs npm
fi
[ "$(major)" -ge 18 ] || { echo "Node.js 18 oder neuer wird gebraucht (gefunden: $(node -v 2>/dev/null || echo keins)). Raspberry Pi OS Bookworm bringt es mit."; exit 1; }

npm ci --omit=dev --no-audit --no-fund

# Selbst signiertes Zertifikat: manche Browser geben Gamepads nur über HTTPS frei
if [ ! -f data/tls/key.pem ] && command -v openssl >/dev/null; then
  mkdir -p data/tls; san="DNS:$(hostname),DNS:$(hostname).local"
  for ip in $(hostname -I 2>/dev/null); do case "$ip" in *:*) ;; *) san="$san,IP:$ip";; esac; done
  openssl req -x509 -newkey rsa:2048 -nodes -days 3650 -subj "/CN=$(hostname)" -addext "subjectAltName=$san" \
    -keyout data/tls/key.pem -out data/tls/cert.pem 2>/dev/null
  chmod 600 data/tls/key.pem
fi

# Freie Ports suchen: ab dem Wert aus config/server.json, ein schon laufender Kurvenkratzer zählt nicht
sudo systemctl stop kurvenkratzer.service 2>/dev/null || true
free() { node -e '
  const net = require("net"); let p = +process.argv[1];
  const go = () => { const s = net.createServer(); s.on("error", () => { p++; go(); }); s.listen(p, () => s.close(() => console.log(p))); }; go();' "$1"; }
conf() { node -p "JSON.parse(require('fs').readFileSync('config/server.json')).$1"; }
port=$(free "$(conf port)"); tlsport=$(free "$(conf httpsPort)")
[ "$tlsport" != "$port" ] || tlsport=$(free $((port + 1)))

sudo tee /etc/systemd/system/kurvenkratzer.service >/dev/null <<UNIT
[Unit]
Description=Kurvenkratzer Skateboard-Server
After=network-online.target
Wants=network-online.target

[Service]
User=$(id -un)
WorkingDirectory=$PWD
ExecStart=$(command -v node) server/index.js
Environment=NODE_ENV=production PORT=$port HTTPS_PORT=$tlsport
Restart=always
RestartSec=3

[Install]
WantedBy=multi-user.target
UNIT
sudo systemctl daemon-reload
sudo systemctl enable kurvenkratzer.service
sudo systemctl restart kurvenkratzer.service
sleep 2
if ! curl -fsS -o /dev/null "http://localhost:$port/" || ! systemctl is-active --quiet kurvenkratzer.service; then
  echo; echo "Der Server startet nicht. Letzte Meldungen:"; journalctl -u kurvenkratzer -n 8 --no-pager || true
  exit 1
fi
echo; echo "Fertig. Im Browser öffnen:  http://$(hostname).local:$port"
for ip in $(hostname -I 2>/dev/null); do case "$ip" in *:*) ;; *) echo "                oder         http://$ip:$port";; esac; done
[ ! -f data/tls/key.pem ] || echo "Für Gamepads ggf.:  https://$(hostname).local:$tlsport"

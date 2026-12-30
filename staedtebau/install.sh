#!/usr/bin/env bash
# Richtet "Städtebau" auf dem Raspberry Pi als Dienst ein, der beim Booten startet.
# Aufruf im Ordner staedtebau:  ./install.sh   (als normaler Benutzer, nicht als root)
set -euo pipefail
cd "$(dirname "$(readlink -f "$0")")"
[ "$(id -u)" -ne 0 ] || { echo "Bitte ohne sudo starten – das Skript fragt selbst danach."; exit 1; }

major() { node -p 'process.versions.node.split(".")[0]' 2>/dev/null || echo 0; }
if [ "$(major)" -lt 18 ] || ! command -v npm >/dev/null; then
  echo "Installiere Node.js …"; sudo apt-get update; sudo apt-get install -y nodejs npm
fi
[ "$(major)" -ge 18 ] || { echo "Node.js 18 oder neuer wird gebraucht (gefunden: $(node -v 2>/dev/null || echo keins)). Raspberry Pi OS Bookworm bringt es mit."; exit 1; }

npm ci --omit=dev --no-audit --no-fund

# Freien Port suchen: ab dem Wert aus config/server.json, ein schon laufendes Städtebau zählt nicht
sudo systemctl stop staedtebau.service 2>/dev/null || true
port=$(node -e '
  const net = require("net"); let p = JSON.parse(require("fs").readFileSync("config/server.json")).port;
  const go = () => { const s = net.createServer(); s.on("error", () => { p++; go(); }); s.listen(p, () => s.close(() => console.log(p))); }; go();')

sudo tee /etc/systemd/system/staedtebau.service >/dev/null <<UNIT
[Unit]
Description=Städtebau Spielserver
After=network-online.target
Wants=network-online.target

[Service]
User=$(id -un)
WorkingDirectory=$PWD
ExecStart=$(command -v node) server/index.js
Environment=NODE_ENV=production PORT=$port
Restart=always
RestartSec=3

[Install]
WantedBy=multi-user.target
UNIT
sudo systemctl daemon-reload
sudo systemctl enable staedtebau.service
sudo systemctl restart staedtebau.service
sleep 2
if ! curl -fsS -o /dev/null "http://localhost:$port/" || ! systemctl is-active --quiet staedtebau.service; then
  echo; echo "Der Server startet nicht. Letzte Meldungen:"; journalctl -u staedtebau -n 8 --no-pager || true
  exit 1
fi
echo; echo "Fertig. Im Browser öffnen:  http://$(hostname).local:$port"
for ip in $(hostname -I 2>/dev/null); do case "$ip" in *:*) ;; *) echo "                oder         http://$ip:$port";; esac; done

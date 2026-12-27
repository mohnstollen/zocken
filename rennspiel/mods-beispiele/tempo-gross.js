// Zeigt das Tempo groß in der Bildmitte
export default function (api) {
  const box = api.hud('tempo-gross');
  api.css('.tempo-gross{position:absolute;left:50%;top:62%;transform:translateX(-50%);font-size:64px;font-weight:700;text-shadow:0 2px 6px #000}');
  api.on('frame', g => { const st = g.focus()?.st; box.textContent = st ? Math.round(Math.abs(st.vx) * 3.6) : ''; });
}

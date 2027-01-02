#!/usr/bin/env python3
"""Baut client/karte/<Land>/karte.json aus amtlichen, frei nutzbaren Geodaten.

Quelle: © GeoBasis-DE / BKG, Datenlizenz Deutschland Namensnennung 2.0 (dl-de/by-2-0), Daten verändert.
Aufruf:  pip install numpy shapely rasterio pyproj
         python3 werkzeug/karte.py <Ordner für die Rohdaten> sachsen|thueringen|sachsen-anhalt|brandenburg|mecklenburg-vorpommern|berlin     (fehlende Rohdaten werden geladen, je Land ein eigener Ordner)

Ein Feld ist 2,5 km × 2,5 km, in Berlin 500 m × 500 m. Gelände und Bewuchs liegen auf einem halb so großen Raster.
"""
import heapq, json, math, os, sys, urllib.request, warnings
import numpy as np, rasterio, shapely
from pyproj import Transformer
from rasterio.warp import reproject, Resampling
from rasterio.transform import from_origin
from shapely.geometry import shape, Point, Polygon, LineString, box
from shapely.ops import unary_union, linemerge

HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from laender import LAENDER
RAW, WAHL = sys.argv[1:3]; L = LAENDER[WAHL]; OUT = os.path.join(HERE, '../client/karte', WAHL); EPSG, FLUSS, JAHR = L['epsg'], L['fluss'], L['see']
E0, N0, FELD, W, H = L['E0'], L['N0'], L.get('feld', 2500), L['W'], L['H']   # linke obere Ecke, Feldgröße in Metern, Felder
QKM = (FELD / 1000) ** 2; DLM = L.get('dlm', 'dlm1000')      # Quadratkilometer je Feld, Feinheit der Rohdaten
S = 2; GW, GH = W * S, H * S                                 # halbe Felder
BBOX = ','.join(map(str, L['bbox'])) + f',urn:ogc:def:crs:EPSG::{EPSG}'
WFS = {'lan': ('wfs_vg250', 'vg250:vg250_lan'), **{n: (f'wfs_{DLM}', f'{DLM}:objart_{a}') for n, a in {'tagebau': '41005_f', 'strasse': '42003_l', 'bahn': '42014_l', 'wald': '43002_f', 'achse': '44004_l', 'see': '44006_f', 'breit': '44001_f', 'ort': '52001_f', 'park': '41008_f'}.items()}}
BERLIN = {'teile': ('alkis_ortsteile', 'alkis_ortsteile:ortsteile'), 'mauer': ('berlinermauer', 'berlinermauer:a_grenzmauer')}   # Geoportal Berlin, Datenlizenz Deutschland Zero 2.0: Ortsteile und Verlauf der Mauer 1989

def load(url, name):
    f = os.path.join(RAW, name)
    if not os.path.exists(f): print('lade', name); urllib.request.urlretrieve(url, f)
    return f
def layer(n):
    if n in BERLIN: s, t = BERLIN[n]; f = load(f'https://gdi.berlin.de/services/wfs/{s}?service=wfs&version=2.0.0&request=GetFeature&typeNames={t}&outputFormat=application/json&srsName=EPSG:{EPSG}', n + '.json'); return [(shapely.make_valid(shape(x['geometry'])), x['properties']) for x in json.load(open(f))['features']]
    s, t = WFS[n]; f = load(f'https://sgx.geodatenzentrum.de/{s}?service=WFS&version=2.0.0&request=GetFeature&typeNames={t}&srsName=urn:ogc:def:crs:EPSG::{EPSG}&bbox={BBOX}&outputFormat=json', n + '.json')
    return [(shapely.make_valid(shape(x['geometry'])), x['properties']) for x in json.load(open(f))['features']]
u = lambda g: shapely.transform(g, lambda p: np.column_stack([(p[:, 0] - E0) / FELD, (N0 - p[:, 1]) / FELD]))   # Meter -> Feldmaß
r2 = lambda p: [round(float(v), 2) for q in p for v in q]
ll = Transformer.from_crs(4326, EPSG, always_xy=True)
def feld(lon, lat): x, y = ll.transform(lon, lat); return (x - E0) / FELD, (N0 - y) / FELD
polys = lambda g: [p for p in getattr(g, 'geoms', [g]) if p.geom_type == 'Polygon' and p.area > 0]
lines = lambda g: [p for p in getattr(g, 'geoms', [g]) if p.geom_type == 'LineString' and p.length > 0]

# ---------- Umriss und Höhen ----------
land = u(unary_union([g for g, p in layer('lan') if p.get('gen') in (L['name'], L.get('innen'))]))
innen = [max(polys(u(g)), key=lambda p: p.area) for g, p in layer('lan') if p.get('gen') == L.get('innen')]   # Berlin liegt mitten in Brandenburg
if L.get('kueste'):                                           # Land am Meer: Die Karte ist das Land mit allen Inseln und einem Streifen Meer davor, am Stück
    teil = lambda gf: unary_union([u(g) for g, p in layer('lan') if p.get('gen') == L['name'] and p.get('gf') in gf]); fest, nass = teil((4,)), teil((1, 2))
    land = unary_union([fest, nass.intersection(unary_union([fest.buffer(L['kueste']), *[Point(feld(a, b)).buffer(r) for a, b, r in L.get('seegebiet', ())]]))]).buffer(6).buffer(-6).intersection(unary_union([fest, nass]).buffer(0.05))
land = max(polys(land), key=lambda p: p.area); land = Polygon(land.simplify(0.09).exterior); shapely.prepare(land)
meer = None
if L.get('kueste'):
    trocken = [Polygon(p.exterior, [r for r in p.interiors if Polygon(r).area > 0.05]).simplify(0.05) for p in polys(fest.buffer(0.03).buffer(-0.03)) if p.area > 0.03]; trocken = unary_union(trocken).intersection(land.buffer(0.3)); meer = land.difference(trocken).buffer(-0.07, quad_segs=1).buffer(0.1, quad_segs=1).intersection(land).difference(trocken)   # ohne die schmalen Ritzen an der Landgrenze
    trocken = unary_union([land.difference(meer), trocken.buffer(0.5, quad_segs=2).difference(land)]).buffer(0.02, quad_segs=1).buffer(-0.02, quad_segs=1); trocken = unary_union([p.simplify(0.04) for p in polys(trocken) if p.area > 0.03]); meer = land.difference(trocken); shapely.prepare(meer)
(e0, e1), (n0, n1) = L['dgm']; dgm = load('https://sgx.geodatenzentrum.de/wcs_dgm200_inspire?service=WCS&version=2.0.1&request=GetCoverage&coverageId=dgm200_inspire__EL.GridCoverage' + f'&subset=E({e0},{e1})&subset=N({n0},{n1})&format=image/tiff', 'dgm.tif')
step = FELD / S; h = np.full((GH + 1, GW + 1), np.nan, 'f4')
with rasterio.open(dgm) as d:
    a = d.read(1).astype('f4'); a[a < -500] = np.nan
    reproject(a, h, src_transform=d.transform, src_crs=d.crs, src_nodata=np.nan, dst_transform=from_origin(E0 - step / 2, N0 + step / 2, step, step), dst_crs=f'EPSG:{EPSG}', dst_nodata=np.nan, resampling=Resampling.average)
while np.isnan(h).any():                                      # jenseits der Staatsgrenze: Nachbarhöhen fortsetzen
    p = np.pad(h, 1, constant_values=np.nan); n = np.stack([p[1 + j:p.shape[0] - 1 + j, 1 + i:p.shape[1] - 1 + i] for i in (-1, 0, 1) for j in (-1, 0, 1)])

    with warnings.catch_warnings(): warnings.simplefilter('ignore'); h = np.where(np.isnan(h), np.nanmean(n, 0), h)

for a, b, r in L.get('eben', ()):                             # Berge aus Trümmern und Bauschutt gab es früher nicht: Höhe aus dem Kranz ringsum
    x, y = feld(a, b); R = r * 1000 / FELD; I, J = np.meshgrid(np.arange(GW + 1) / S, np.arange(GH + 1) / S); d = np.hypot(I - x, J - y); kranz = np.median(h[(d > R) & (d < R + 1.2)]); drin = d <= R; h[drin] = np.minimum(h[drin], kranz + (h[drin] - kranz) * 0.06)

if meer is not None:                                          # Das Meer liegt auf 0, das Land wenigstens ein kleines Stück darüber
    for j in range(GH + 1):
        for i in range(GW + 1): h[j, i] = 0 if meer.contains(Point(i / S, j / S)) or not land.contains(Point(i / S, j / S)) and meer.distance(Point(i / S, j / S)) < trocken.distance(Point(i / S, j / S)) else max(h[j, i], 1)

# ---------- Dreiecke: ganze Felder als Bitmaske, Randstücke passend zugeschnitten ----------
mask, rand = [], []
for j in range(GH):
    for i in range(GW):
        a, b, c, d = [(x / S, y / S) for x, y in ((i, j), (i, j + 1), (i + 1, j + 1), (i + 1, j))]; bits = 0
        for k, t in enumerate(((a, b, c), (a, c, d))):
            T = Polygon(t)
            if land.contains(T): bits |= 1 << k
            elif land.intersects(T):
                for q in polys(land.intersection(T)):
                    for s in shapely.constrained_delaunay_triangles(q).geoms:
                        p = list(shapely.geometry.polygon.orient(s, 1).exterior.coords)[:3]; rand += r2(p)
        mask.append(bits)

# ---------- Gewässer ----------
near = land.buffer(0.14); achse = {}
for g, p in layer('achse'):
    n = L.get('heisst', {}).get(p.get('nam'), p.get('nam'))
    if n in FLUSS: achse.setdefault(n, []).append(u(g))
def mittellinie(f):                                           # Breite Ströme sind als Fläche gespeichert: zu jedem Punkt am einen Ufer den nächsten am anderen suchen, dazwischen liegt die Mitte
    r = f.exterior; c = list(r.coords); a = max(range(len(c)), key=lambda i: c[i][1]); b = min(range(len(c)), key=lambda i: c[i][1]); a, b = sorted((a, b)); links, rechts = LineString(c[a:b + 1]), LineString(c[b:] + c[1:a + 1])
    m = [(p, rechts.interpolate(rechts.project(p))) for p in (links.interpolate(t) for t in np.arange(0, links.length, 0.15))]; m = np.array([((p.x + q.x) / 2, (p.y + q.y) / 2) for p, q in m])
    return LineString([m[max(0, i - 2):i + 3].mean(0) for i in range(len(m))])
for g, p in layer('breit') if L.get('breit') else []:
    if p.get('nam') in L['breit']: achse.setdefault(p['nam'], []).extend(mittellinie(f) for f in polys(u(g)))
if L.get('lauf'):                                             # In der Stadt sind Spree, Havel und Dahme nur als Flächen gespeichert: den Lauf durch das Wasser suchen, möglichst weit weg vom Ufer
    nass = unary_union([u(g) for n in ('see', 'breit') for g, p in layer(n) if p.get('nam') not in L['kanal']] + [g.buffer(0.03) for n in L['lauf'] for g in achse.get(n, ())]).buffer(0.03); shapely.prepare(nass); ufer = nass.boundary; shapely.prepare(ufer); Q = 0.05
    for n, st in L['lauf'].items():
        weg_ = []; st = [Point(feld(*p)) for p in st]; st = [s if nass.contains(s) else shapely.ops.nearest_points(nass.buffer(-0.02), s)[0] for s in st]
        for a, b in zip(st, st[1:]):
            f = lambda p: (round(p.x / Q), round(p.y / Q)); A, B = f(a), f(b); best, q, von = {A: 0}, [(0, A)], {}; m = 30
            lage = {}
            def preis(z):
                if z not in lage: P = Point(z[0] * Q, z[1] * Q); lage[z] = 1 + 0.25 / (0.05 + min(0.6, ufer.distance(P))) if nass.contains(P) else 60
                return lage[z]
            while q:
                c, p = heapq.heappop(q)
                if p == B: break
                if c > best[p]: continue
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (1, -1), (-1, 1), (-1, -1)):
                    z = (p[0] + dx, p[1] + dy)
                    if not (min(A[0], B[0]) - 90 < z[0] < max(A[0], B[0]) + 90 and min(A[1], B[1]) - 90 < z[1] < max(A[1], B[1]) + 90): continue
                    k = c + (dx * dx + dy * dy) ** .5 * preis(z)
                    if k < best.get(z, 1e9): best[z] = k; von[z] = p; heapq.heappush(q, (k, z))
            o = [B]
            while o[-1] != A: o.append(von[o[-1]])
            weg_ += [(x * Q, y * Q) for x, y in o[::-1]][1 if weg_ else 0:]
        m = [np.mean(weg_[max(0, i - 4):i + 5], 0) for i in range(len(weg_))]; achse[n] = [LineString(m)]
fluss, stau = [], unary_union([u(g) for g, _ in layer('see')] + [u(g) for g, p in layer('breit') if p.get('nam') in L.get('weit', ())]).buffer(0.01) if L['durch'] else None
def talweg(l):                                                # Im Stausee fehlt die Flussachse: durch die Mitte des Sees ergänzen, denn vor der Staumauer floss der Fluss dort weiter
    Q = 0.05
    while True:
        enden = [(Point(a.coords[i]).distance(Point(b.coords[k])), a.coords[i], b.coords[k]) for x, a in enumerate(l) for b in l[x + 1:] for i in (0, -1) for k in (0, -1)]
        enden = [(d, a, b) for d, a, b in enden if d > 0.05 and land.contains(Point(a)) and land.contains(Point(b)) and stau.distance(Point(a)) < 0.1 and stau.distance(Point(b)) < 0.1]
        if not enden: return l
        _, a, b = min(enden); f = lambda p: (round(p[0] / Q), round(p[1] / Q)); A, B = f(a), f(b); best, q, von = {A: 0}, [(0, A)], {}; rand_ = stau.boundary
        while q:
            c, p = heapq.heappop(q)
            if p == B: break
            if c > best[p]: continue
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (1, -1), (-1, 1), (-1, -1)):
                n = (p[0] + dx, p[1] + dy); P = Point(n[0] * Q, n[1] * Q); k = c + (dx * dx + dy * dy) ** .5 * (1 + 0.1 / (0.03 + rand_.distance(P)) if stau.contains(P) else 40)
                if k < best.get(n, 1e9): best[n] = k; von[n] = p; heapq.heappush(q, (k, n))
        o = [B]
        while o[-1] != A: o.append(von[o[-1]])
        m = linemerge(l + [LineString([a] + [(x * Q, y * Q) for x, y in o[::-1][1:-1]] + [b])]); l = lines(m)
for n, gs in achse.items():
    m = unary_union(gs).intersection(near); m = linemerge(m) if m.geom_type == 'MultiLineString' else m
    for l in talweg(lines(m)) if n in L['durch'] else lines(m):
        if l.length > (0.4 if FLUSS[n] > 2 else 0.8): fluss.append({'n': n, 'b': FLUSS[n], 'l': r2(l.simplify(0.05).coords)})

if L.get('arme'):                                             # Nebenarme dicht neben dem Hauptstrom weglassen, sonst zählt eine Brücke doppelt
    da = {}
    for f in sorted(fluss, key=lambda f: -LineString(np.reshape(f['l'], (-1, 2))).length):
        l = LineString(np.reshape(f['l'], (-1, 2))); v = da.setdefault(f['n'], [])
        if not any(l.difference(k.buffer(L['arme'])).length < 0.35 * l.length for k in v): v.append(l)
        else: f['weg'] = 1
    fluss = [f for f in fluss if 'weg' not in f]
kanal = {n: [] for n in L.get('kanal', {})}
for g, p in layer('achse'):
    if p.get('nam') in kanal: kanal[p['nam']].append(u(g))
def ganz(gs): m = unary_union(gs).intersection(near); return lines(linemerge(m) if m.geom_type == 'MultiLineString' else m)
kanal = [{'n': n, 'j': L['kanal'][n][0], 'b': L['kanal'][n][1], 'l': r2(l.simplify(0.05).coords)} for n, gs in kanal.items() for l in ganz(gs) if l.length > 0.6]
# Bäche, die in den Daten fehlen: aus freier Hand oder in dem Tal, in dem später ein Kanal gebaut wurde
for n, b, l, *grenze in L.get('bach', ()):
    if isinstance(l, str): a, e = (feld(x, 52.45)[0] for x in grenze[0]); fluss += [{'n': n, 'b': b, 'l': list(k['l'])} for k in kanal if k['n'] == l and a <= min(k['l'][::2]) and max(k['l'][::2]) <= e]
    else: fluss.append({'n': n, 'b': b, 'l': r2([feld(*p) for p in l])})

# Jahr, ab dem es den See gibt, und ob dort um 1980 ein Tagebau war
WORT = ('teich', 'Teich', 'Lug', 'Lache', 'Horstsee')
def seit(n, x, y):
    if n in JAHR: return JAHR[n]
    if not n: return (L['namenlos'](x, y), 0)
    if any(w in n for w in WORT): return (1500, 0)
    if any(w in n for w in ('Talsperre', 'Speicher', 'Stausee', 'Vorsperre', 'Pumpspeicher', 'Hochwasser')): return (1975, 0)
    return L.get('sonst', (2000, 0))
tri = [[Polygon([(i / S, j / S), (i / S, (j + 1) / S), ((i + 1) / S, (j + 1) / S)]), Polygon([(i / S, j / S), ((i + 1) / S, (j + 1) / S), ((i + 1) / S, j / S)])] for j in range(GH) for i in range(GW)]
def drape(g):                                                 # Fläche an den Geländedreiecken zerschneiden, damit sie genau aufliegt
    o = []; x0, y0, x1, y1 = g.bounds
    for j in range(max(0, int(y0 * S)), min(GH, int(y1 * S) + 1)):
        for i in range(max(0, int(x0 * S)), min(GW, int(x1 * S) + 1)):
            for T in tri[j * GW + i]:
                for q in polys(g.intersection(T)):
                    if q.area > 1e-5:
                        for s in shapely.constrained_delaunay_triangles(q).geoms: o += r2(list(shapely.geometry.polygon.orient(s, 1).exterior.coords)[:3])
    return o
see, grube80 = [], []
for g, p in layer('see'):
    g = u(g); n = p.get('nam')
    if not g.intersects(land) or g.intersection(land).area < L.get('klein', 0.075): continue
    g = g.intersection(land); g = g.difference(meer) if meer is not None else g
    if g.area < L.get('klein', 0.075): continue
    c = g.centroid; j, t = seit(n, c.x, c.y)
    if t: grube80.append(g.buffer(0.3))
    see.append({'n': n or '', 'j': j, 'x': round(c.x, 2), 'y': round(c.y, 2), 'a': round(g.area * QKM, 1 if QKM > 1 else 2), 't': drape(g.simplify(0.05).buffer(0.03 if g.area > 0.3 else 0.07, quad_segs=2))})
for a, b, r in L.get('teich', ()):                            # kleine Teiche, zu klein für die Daten, aber wichtig für die Dörfer
    x, y = feld(a, b); r *= 1000 / FELD; q = Polygon([(x + math.cos(i * 0.785 + 0.3) * r * (0.8 + 0.35 * (i * 7 % 5) / 5), y + math.sin(i * 0.785 + 0.3) * r * (0.75 + 0.3 * (i * 3 % 4) / 4)) for i in range(8)]); see.append({'n': '', 'j': -9000, 'x': round(x, 2), 'y': round(y, 2), 'a': round(q.area * QKM, 2), 't': drape(q)})
for g, p in layer('breit') if L.get('weit') else []:          # Wo die Havel breit wie ein See ist
    if p.get('nam') in L['weit']:
        for q in polys(u(g).buffer(-L.get('schmal', 0.05)).buffer(L.get('schmal', 0.05)).intersection(land)):
            if q.area > 0.06 * max(1, L.get('schmal', 0) * 20): c = q.centroid; see.append({'n': '', 'j': -9000, 'x': round(c.x, 2), 'y': round(c.y, 2), 'a': round(q.area * QKM, 1 if QKM > 1 else 2), 't': drape(q.simplify(0.05))})
pit = {}
for g, p in layer('tagebau') if L['grube26'] or L['grube80'] else []: pit.setdefault(p.get('nam'), []).append(u(g))
loch = lambda k: [Point(feld(a, b)).buffer(r * 1000 / FELD) for a, b, r in L[k]]
grube26 = unary_union([g for n in L['grube26'] for g in pit[n]] + loch('loch26')).intersection(land)
grube80 = unary_union(grube80 + [g for n in L['grube80'] for g in pit[n]] + loch('loch80')).intersection(land)

# ---------- Bewuchs je Epoche: w Wald, f Feld, h Häuser, t Tagebau, . außerhalb ----------
rng = np.random.default_rng(7); noise = rng.random((GH // 4 + 3, GW // 4 + 3))
def wob(x, y): i, j = int(x / 2), int(y / 2); a, b = x / 2 - i, y / 2 - j; return (noise[j, i] * (1 - a) + noise[j, i + 1] * a) * (1 - b) + (noise[j + 1, i] * (1 - a) + noise[j + 1, i + 1] * a) * b
wald = unary_union([u(g).buffer(0) for g, _ in layer('wald')]); haine = unary_union([Point(feld(a, b)).buffer(r * 1000 / FELD) for a, b, r in L.get('haine', ())]); haine = haine.intersection(unary_union([u(g).buffer(0) for g, _ in layer('park')])).buffer(0.1) if L.get('haine') else haine; wald = wald.union(haine)
shapely.prepare(wald); shapely.prepare(grube80); shapely.prepare(grube26)
ORTE = json.load(open(os.path.join(OUT, 'orte.json')))
stadt = None                                                  # Im Stadtstaat gibt es mehr Häuser als Felder: Ortslagen ohne Wald, Parks und Wasser; stadt10: So weit reichte die Stadt um 1910 (Länge, Breite, Kilometer); spaet: nach 1987 gebaut
if L.get('stadt10'):
    stadt = unary_union([u(g).buffer(0) for g, _ in layer('ort')]).difference(unary_union([u(g).buffer(0) for n in ('park', 'see', 'breit') for g, _ in layer(n)])); kreis = lambda k: unary_union([Point(feld(a, b)).buffer(r * 1000 / FELD) for a, b, r in L[k]])
    stadt = {'i': stadt.intersection(kreis('stadt10')), 'd': stadt.difference(kreis('spaet')), 'g': stadt}; [shapely.prepare(g) for g in stadt.values()]
alt = [(*feld(a, b), r * 1000 / FELD) for a, b, r in L['alt']]; neu = [(x, y, r * L.get('mehr', 1.45)) for x, y, r in alt] + [(*feld(o['lon'], o['lat']), L.get('dorfrand', 2.6)) for o in ORTE if 'm' in o['ep']]
def offen(K, x, y): return any((x - a) ** 2 + (y - b) ** 2 < (r * (0.62 + 0.7 * wob(x, y))) ** 2 for a, b, r in K)
tief, mittel = L['grenze']                                  # bis zu dieser Höhe war in der Frühzeit und im Mittelalter gerodet
decke = {k: [] for k in ('f', 'm', 'i', 'd', 'g')}
for j in range(GH):
    for i in range(GW):
        x, y = (i + 0.5) / S, (j + 0.5) / S; P = Point(x, y)
        if not land.intersects(box(i / S, j / S, (i + 1) / S, (j + 1) / S)): [v.append('.') for v in decke.values()]; continue
        if meer is not None and (meer.contains(P) or not trocken.intersects(box(i / S, j / S, (i + 1) / S, (j + 1) / S))): [v.append('s') for v in decke.values()]; continue
        w = 'w' if wald.contains(P) else 'f'; hoch = h[j, i]
        decke['f'].append('f' if hoch < tief and offen(alt, x, y) else 'w'); decke['m'].append('f' if hoch < mittel and offen(neu, x, y) else 'w')
        haus = lambda e: 'h' if stadt and w == 'f' and stadt[e].contains(P) else w
        decke['i'].append(haus('i')); decke['d'].append('t' if grube80.contains(P) else haus('d')); decke['g'].append('t' if grube26.contains(P) else haus('g'))
def rle(l):
    o, i = [], 0
    while i < len(l):
        k = i
        while k < len(l) and l[k] == l[i]: k += 1
        o.append((str(k - i) if k - i > 1 else '') + l[i]); i = k
    return ''.join(o)

# ---------- Straßen und Bahnen ----------
def netz(gs, mini, tol=0.06):
    m = unary_union([u(g) for g in gs]).intersection(land); m = linemerge(m) if m.geom_type == 'MultiLineString' else m
    return [r2(l.simplify(tol).coords) for l in lines(m) if l.length > mini]
def mitte(gs, mini, nah=0.12):                                          # zwei Richtungsfahrbahnen zu einer Linie: nur Stücke behalten, die nicht schon nahe an einem anderen liegen
    m = unary_union([u(g) for g in gs]).intersection(land); m = linemerge(m) if m.geom_type == 'MultiLineString' else m; o = []
    for l in sorted(lines(m), key=lambda l: -l.length):
        q = l.difference(unary_union(o).buffer(nah)) if o else l; o += [k for k in lines(q) if k.length > mini]
    return o
def flicken(L_, weit):                                       # kleine Lücken schließen: das nächste freie Ende oder ein Punkt auf einer anderen Linie
    L_ = [list(l.coords) for l in L_]; frei = [(i, k) for i in range(len(L_)) for k in (0, -1)]; o = []
    for i, k in frei:
        p = Point(L_[i][k]); z = [(p.distance(LineString(m)), j) for j, m in enumerate(L_) if j != i]
        if not z: continue
        d, j = min(z); q = LineString(L_[j]).interpolate(LineString(L_[j]).project(p))
        if 0.02 < d < weit: o.append((i, k, (q.x, q.y)))
    for i, k, q in o: L_[i] = [q] + L_[i] if k == 0 else L_[i] + [q]
    return [LineString(l) for l in L_]
str_ = [(g, p.get('bez') or '', p.get('wdm')) for g, p in layer('strasse')]
ab = [(g, b.split('#'), u(g).centroid.x) for g, b, w in str_ if w == '1301']
strecke = lambda L_: [r2(l.simplify(0.06).coords) for l in flicken(mitte([g for g, _, _ in L_], L.get('spurlang', 0.4), L.get('spur', 0.12)), L.get('luecke', 0))]
bahn = [(g, p) for g, p in layer('bahn') if (p.get('bkt') or '').startswith('11') or p.get('bkt') == '1400']; NEU = L.get('neubahn', ('5919',))   # Strecken, die es um 1910 noch nicht gab
gleis = lambda alt: (lambda gs: [r2(l.simplify(0.07).coords) for l in flicken(mitte(gs, 1.2, L['spur']), L['luecke'])] if L.get('spur') else netz(gs, 0.5))([g for g, p in bahn if not (alt and any(n in str(p.get('nrb')) for n in NEU) or L.get('spur') and not p.get('nrb'))])
# Alte Wege: kürzeste Strecke über das Gelände, Steigungen zählen mehrfach
def weg(a, b):
    f = lambda p: (min(GW, max(0, round(p[0] * S))), min(GH, max(0, round(p[1] * S)))); a, b = f(a), f(b); best, q, von = {a: 0}, [(0, a)], {}
    while q:
        c, p = heapq.heappop(q)
        if p == b: break
        if c > best[p]: continue
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (1, -1), (-1, 1), (-1, -1), (2, 1), (1, 2), (-1, 2), (-2, 1), (-2, -1), (-1, -2), (1, -2), (2, -1)):
            n = (p[0] + dx, p[1] + dy)
            if not (0 <= n[0] <= GW and 0 <= n[1] <= GH) or n != b and not land.contains(Point(n[0] / S, n[1] / S)): continue
            d = (dx * dx + dy * dy) ** .5; k = c + d * (1 + (abs(float(h[n[1], n[0]] - h[p[1], p[0]])) / d / 22) ** 1.5) + (12 * d if meer is not None and meer.contains(Point(n[0] / S, n[1] / S)) else 0)
            if k < best.get(n, 1e9): best[n] = k; von[n] = p; heapq.heappush(q, (k, n))
    o = [b]
    while o[-1] != a: o.append(von[o[-1]])
    return [(x / S, y / S) for x, y in o[::-1]]
def glatt(l):
    for _ in range(2): l = [l[0]] + [(p[0] * .75 + q[0] * .25, p[1] * .75 + q[1] * .25) if k == 0 else (p[0] * .25 + q[0] * .75, p[1] * .25 + q[1] * .75) for p, q in zip(l, l[1:]) for k in (0, 1)] + [l[-1]]
    return list(LineString(l).simplify(0.04).coords)
pos = {o['id']: feld(o['lon'], o['lat']) for o in ORTE}; wege = {}
for ep in json.load(open(os.path.join(OUT, 'epochen.json'))):
    for n, *st in ep.get('wege', []):
        st = [pos[s] if isinstance(s, str) else shapely.ops.nearest_points(land.buffer(-0.8), Point(feld(*s)))[0].coords[0] for s in st]; l = [st[0]]
        for p, q in zip(st, st[1:]): l += weg(p, q)[1:-1] + [q]
        wege.setdefault(ep['id'], []).append({'n': n, 'l': r2(glatt(l))})
if meer is not None:                                          # je halbes Feld: l Land, s Meer, x beides. ufer: Wasser in den gemischten Feldern als Dreiecke, kueste: Linien um Festland und Inseln
    art, misch = [], []
    for j in range(GH):
        for i in range(GW):
            b = box(i / S, j / S, (i + 1) / S, (j + 1) / S); art.append('s' if meer.contains(b) else 'x' if meer.intersects(b) else 'l')
            if art[-1] == 'x': misch += drape(meer.intersection(b))
    kueste = {'art': rle(art), 'ufer': misch, 'kueste': [r2(r.coords) for p in polys(trocken) for r in (p.exterior, *p.interiors)]}
west = None
if L.get('west'):                                             # Westberlin: die westlichen Ortsteile, in Staaken abgeschnitten an der Mauer, und ein kleines Stück vom Rand der Karte weg, damit man die Mauer ringsum sieht
    teile = [(u(g), p['sch'][6:8], p['sch'][8:]) for g, p in layer('teile')]; west = unary_union([g for g, b, t in teile if L['west'](b, t)]).buffer(0.02); a = Point(feld(*L['ostzipfel'])); zaun = unary_union([u(g) for g, _ in layer('mauer')]).buffer(0.03)
    west = max(polys(unary_union([q for q in polys(west.difference(zaun)) if q.distance(a) > 0.2]).buffer(0.05).buffer(-0.05)), key=lambda p: p.area); west = max(polys(west.intersection(land.buffer(-0.28)).buffer(-0.1).buffer(0.1)), key=lambda p: p.area); west = list(Polygon(west.exterior).simplify(0.06).exterior.coords)
o = {'quelle': '© GeoBasis-DE / BKG (2026), dl-de/by-2-0, Daten verändert', 'w': W, 'h': H, 's': S, 'hoehe': [int(round(float(v))) for v in h.ravel()], 'maske': rle(['abcd'[m] for m in mask]), 'rand': rand,
     'umriss': r2(land.exterior.coords), 'fluss': fluss, 'see': see, 'decke': {k: rle(v) for k, v in decke.items()},
     'autobahn': {'zu': strecke([a for a in ab if L['gesperrt'](a[1], a[2], feld)]), 'd': strecke([a for a in ab if L['um80'](a[1], a[2], feld)]), 'g': strecke(ab)},
     'strasse': [r2(l.simplify(0.09).coords) for l in flicken(mitte([g for g, b, w in str_ if w == '1303'], 0.8, L['spur']), L['luecke'])] if L.get('spur') else netz([g for g, b, w in str_ if w == '1303'], 0.8, 0.09), 'bahn': {'i': gleis(True), 'g': gleis(False)},
     'wege': wege, **({'kanal': kanal} if kanal else {}), **({'meer': kueste} if meer is not None else {}), **({'innen': r2(innen[0].simplify(0.05).exterior.coords)} if innen else {}), **({'west': r2(west)} if west else {})}
json.dump(o, open(os.path.join(OUT, 'karte.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
print({k: len(json.dumps(v)) for k, v in o.items()}, 'Fläche', round(land.area * QKM), 'km²')

#!/usr/bin/env python3
"""Baut client/karte/karte.json aus amtlichen, frei nutzbaren Geodaten.

Quelle: © GeoBasis-DE / BKG, Datenlizenz Deutschland Namensnennung 2.0 (dl-de/by-2-0), Daten verändert.
Aufruf:  pip install numpy shapely rasterio pyproj
         python3 werkzeug/karte.py <Ordner für die Rohdaten>     (fehlende Rohdaten werden geladen)

Ein Feld ist 2,5 km × 2,5 km. Gelände und Bewuchs liegen auf einem halb so großen Raster.
"""
import heapq, json, os, sys, urllib.request, warnings
import numpy as np, rasterio, shapely
from pyproj import Transformer
from rasterio.warp import reproject, Resampling
from rasterio.transform import from_origin
from shapely.geometry import shape, Point, Polygon, LineString, box
from shapely.ops import unary_union, linemerge

RAW = sys.argv[1]; HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '../client/karte')
E0, N0, FELD, W, H = 275000, 5730000, 2500, 92, 68          # linke obere Ecke (EPSG:25833), Feldgröße, Felder
S = 2; GW, GH = W * S, H * S                                 # halbe Felder
BBOX = '275000,5555000,505000,5735000,urn:ogc:def:crs:EPSG::25833'
WFS = {'lan': ('wfs_vg250', 'vg250:vg250_lan'), 'tagebau': ('wfs_dlm1000', 'dlm1000:objart_41005_f'), 'strasse': ('wfs_dlm1000', 'dlm1000:objart_42003_l'), 'bahn': ('wfs_dlm1000', 'dlm1000:objart_42014_l'),
       'wald': ('wfs_dlm1000', 'dlm1000:objart_43002_f'), 'achse': ('wfs_dlm1000', 'dlm1000:objart_44004_l'), 'see': ('wfs_dlm1000', 'dlm1000:objart_44006_f')}

def load(url, name):
    f = os.path.join(RAW, name)
    if not os.path.exists(f): print('lade', name); urllib.request.urlretrieve(url, f)
    return f
def layer(n):
    s, t = WFS[n]; f = load(f'https://sgx.geodatenzentrum.de/{s}?service=WFS&version=2.0.0&request=GetFeature&typeNames={t}&srsName=urn:ogc:def:crs:EPSG::25833&bbox={BBOX}&outputFormat=json', n + '.json')
    return [(shapely.make_valid(shape(x['geometry'])), x['properties']) for x in json.load(open(f))['features']]
u = lambda g: shapely.transform(g, lambda p: np.column_stack([(p[:, 0] - E0) / FELD, (N0 - p[:, 1]) / FELD]))   # Meter -> Feldmaß
r2 = lambda p: [round(float(v), 2) for q in p for v in q]
ll = Transformer.from_crs(4326, 25833, always_xy=True)
def feld(lon, lat): x, y = ll.transform(lon, lat); return (x - E0) / FELD, (N0 - y) / FELD
polys = lambda g: [p for p in getattr(g, 'geoms', [g]) if p.geom_type == 'Polygon' and p.area > 0]
lines = lambda g: [p for p in getattr(g, 'geoms', [g]) if p.geom_type == 'LineString' and p.length > 0]

# ---------- Umriss und Höhen ----------
land = u(unary_union([g for g, p in layer('lan') if p.get('gen') == 'Sachsen']))
land = max(polys(land), key=lambda p: p.area); land = Polygon(land.simplify(0.09).exterior); shapely.prepare(land)
dgm = load('https://sgx.geodatenzentrum.de/wcs_dgm200_inspire?service=WCS&version=2.0.1&request=GetCoverage&coverageId=dgm200_inspire__EL.GridCoverage&subset=E(695000,921000)&subset=N(5550000,5745000)&format=image/tiff', 'dgm.tif')
step = FELD / S; h = np.full((GH + 1, GW + 1), np.nan, 'f4')
with rasterio.open(dgm) as d:
    a = d.read(1).astype('f4'); a[a < -500] = np.nan
    reproject(a, h, src_transform=d.transform, src_crs=d.crs, src_nodata=np.nan, dst_transform=from_origin(E0 - step / 2, N0 + step / 2, step, step), dst_crs='EPSG:25833', dst_nodata=np.nan, resampling=Resampling.average)
while np.isnan(h).any():                                      # jenseits der Staatsgrenze: Nachbarhöhen fortsetzen
    p = np.pad(h, 1, constant_values=np.nan); n = np.stack([p[1 + j:p.shape[0] - 1 + j, 1 + i:p.shape[1] - 1 + i] for i in (-1, 0, 1) for j in (-1, 0, 1)])

    with warnings.catch_warnings(): warnings.simplefilter('ignore'); h = np.where(np.isnan(h), np.nanmean(n, 0), h)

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
FLUSS = {'Elbe': 5, 'Vereinigte Mulde': 4, 'Zwickauer Mulde': 3, 'Freiberger Mulde': 3, 'Zschopau': 2.4, 'Weiße Elster': 3, 'Spree': 2.8, 'Lausitzer Neiße': 3, 'Pleiße': 2, 'Große Röder': 1.6, 'Schwarze Elster': 2, 'Flöha': 1.7, 'Chemnitz': 1.5,
         'Schwarzer Schöps': 1.3, 'Weißer Schöps': 1.2, 'Schwarzwasser': 1.4, 'Wesenitz': 1.2, 'Parthe': 1.2, 'Wyhra': 1.1, 'Göltzsch': 1.2, 'Müglitz': 1.2, 'Rote Weißeritz': 1.1, 'Wilde Weißeritz': 1.2, 'Döllnitz': 1.1, 'Jahna': 1, 'Triebisch': 1.1, 'Löbauer Wasser': 1.1, 'Mandau': 1.1, 'Kirnitzsch': 1, 'Sebnitz': 1, 'Preßnitz': 1, 'Zwönitz': 1, 'Bobritzsch': 1, 'Weiße Mulde': 1, 'Trieb': 1, 'Pulsnitz': 1.1, 'Weißeritz': 1.3, 'Lachsbach': 1, 'Hoyerswerdaer Schwarzwasser': 1.1, 'Gottleuba': 1}
near = land.buffer(0.14); achse = {}
for g, p in layer('achse'):
    if p.get('nam') in FLUSS: achse.setdefault(p['nam'], []).append(u(g))
fluss = []
for n, gs in achse.items():
    m = unary_union(gs).intersection(near); m = linemerge(m) if m.geom_type == 'MultiLineString' else m
    for l in lines(m):
        if l.length > (0.4 if FLUSS[n] > 2 else 0.8): fluss.append({'n': n, 'b': FLUSS[n], 'l': r2(l.simplify(0.05).coords)})

# Jahr, ab dem es den See gibt (Fertigstellung oder Freigabe), und ob dort um 1980 ein Tagebau war
JAHR = {'Bärwalder See': (2008, 1), 'Speicherbecken Lohsa II': (1997, 1), 'Zwenkauer See': (2015, 1), 'Partwitzer See': (2004, 1), 'Berzdorfer See': (2010, 1), 'Störmthaler See': (2011, 1), 'Talsperre Quitzdorf': (1972, 0), 'Neuwieser See': (2002, 1), 'Talsperre Bautzen': (1977, 0),
        'Geierswalder See': (2004, 1), 'Seelhausener See': (2005, 1), 'Werbeliner See': (1998, 1), 'Cospudener See': (2000, 0), 'Talsperre Pöhl': (1964, 0), 'Hainer See': (2007, 1), 'Talsperre Eibenstock': (1987, 0), 'Blunoer Südsee': (2005, 1), 'Knappensee': (1945, 0), 'Speicherbecken Borna': (1980, 0),
        'Haselbacher See': (2002, 1), 'Markkleeberger See': (2006, 1), 'Speicher Witznitz': (1954, 0), 'Groitzscher See': (2020, 1), 'Speicher Großer Teich Torgau': (1500, 0), 'Haubitzer See': (2007, 1), 'Kahnsdorfer See': (2007, 1), 'Bockwitzer See': (2005, 1), 'Kulkwitzer See': (1973, 0), 'Olbersdorfer See': (1999, 1),
        'Talsperre Göttwitzsee': (1500, 0), 'Talsperre Döllnitzsee': (1500, 0), 'Olbasee': (1950, 0), 'Schlossteich': (1500, 0), 'Naunhofer See': (1980, 0), 'Autobahnsee Ammelshain': (1980, 0)}
WORT = ('teich', 'Teich', 'Lug', 'Lache', 'Horstsee')
def seit(n, x, y):
    if n in JAHR: return JAHR[n]
    if not n: return ((1500 if x > 60 else 2000), 0)
    if any(w in n for w in WORT): return (1500, 0)
    if any(w in n for w in ('Talsperre', 'Speicher', 'Stausee', 'Vorsperre', 'Pumpspeicher', 'Hochwasser')): return (1975, 0)
    return (2000, 0)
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
    if not g.intersects(land) or g.intersection(land).area < 0.075: continue
    g = g.intersection(land); c = g.centroid; j, t = seit(n, c.x, c.y)
    if t: grube80.append(g.buffer(0.3))
    see.append({'n': n or '', 'j': j, 'x': round(c.x, 2), 'y': round(c.y, 2), 'a': round(g.area * 6.25, 1), 't': drape(g.simplify(0.05).buffer(0.03 if g.area > 0.3 else 0.07, quad_segs=2))})
pit = {p.get('nam'): [] for _, p in layer('tagebau')}
for g, p in layer('tagebau'): pit[p['nam']].append(u(g))
grube26 = unary_union([g for n in ('Tagebau Nochten', 'Tagebau Reichwalde', 'Tagebau Vereinigtes Schleenhain', 'Tagebau Profen') for g in pit[n]]).intersection(land)
grube80 = unary_union(grube80 + [g for n in ('Tagebau Nochten', 'Tagebau Vereinigtes Schleenhain') for g in pit[n]]).intersection(land)

# ---------- Bewuchs je Epoche: w Wald, f Feld, t Tagebau, . außerhalb ----------
rng = np.random.default_rng(7); noise = rng.random((GH // 4 + 3, GW // 4 + 3))
def wob(x, y): i, j = int(x / 2), int(y / 2); a, b = x / 2 - i, y / 2 - j; return (noise[j, i] * (1 - a) + noise[j, i + 1] * a) * (1 - b) + (noise[j + 1, i] * (1 - a) + noise[j + 1, i + 1] * a) * b
wald = unary_union([u(g).buffer(0) for g, _ in layer('wald')]); shapely.prepare(wald); shapely.prepare(grube80); shapely.prepare(grube26)
# Offenes Altsiedelland (Länge, Breite, Radius in km): geschätzt nach den überlieferten Siedelgebieten
ALT = [(13.30, 51.21, 17), (13.55, 51.13, 7), (13.72, 51.04, 10), (13.88, 50.97, 5), (14.42, 51.18, 14), (14.20, 51.22, 10), (14.68, 51.12, 7), (14.93, 51.13, 8), (12.36, 51.27, 14), (12.27, 51.17, 8), (12.68, 51.39, 8), (12.88, 51.24, 7), (12.79, 51.05, 5), (12.65, 51.48, 6), (13.03, 51.53, 6), (13.22, 51.35, 5), (12.93, 51.16, 5)]
ORTE = json.load(open(os.path.join(OUT, 'orte.json')))
alt = [(*feld(a, b), r / 2.5) for a, b, r in ALT]; neu = [(x, y, r * 1.45) for x, y, r in alt] + [(*feld(o['lon'], o['lat']), 2.6) for o in ORTE if 'm' in o['ep']]
def offen(L, x, y): return any((x - a) ** 2 + (y - b) ** 2 < (r * (0.62 + 0.7 * wob(x, y))) ** 2 for a, b, r in L)
decke = {k: [] for k in ('f', 'm', 'i', 'd', 'g')}
for j in range(GH):
    for i in range(GW):
        x, y = (i + 0.5) / S, (j + 0.5) / S; P = Point(x, y)
        if not land.intersects(box(i / S, j / S, (i + 1) / S, (j + 1) / S)): [v.append('.') for v in decke.values()]; continue
        w = 'w' if wald.contains(P) else 'f'; hoch = h[j, i]
        decke['f'].append('f' if hoch < 330 and offen(alt, x, y) else 'w'); decke['m'].append('f' if hoch < 620 and offen(neu, x, y) else 'w')
        decke['i'].append(w); decke['d'].append('t' if grube80.contains(P) else w); decke['g'].append('t' if grube26.contains(P) else w)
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
def mitte(gs, mini):                                          # zwei Richtungsfahrbahnen zu einer Linie: nur Stücke behalten, die nicht schon nahe an einem anderen liegen
    m = unary_union([u(g) for g in gs]).intersection(land); m = linemerge(m) if m.geom_type == 'MultiLineString' else m; o = []
    for l in sorted(lines(m), key=lambda l: -l.length):
        q = l.difference(unary_union(o).buffer(0.12)) if o else l; o += [k for k in lines(q) if k.length > mini]
    return o
str_ = [(g, p.get('bez') or '', p.get('wdm')) for g, p in layer('strasse')]
ab = [(g, b) for g, b, w in str_ if w == '1301']; bx, by = feld(14.50, 51.2); px, py = feld(12.17, 50.47)
def um80(g, b):                                               # Stand um 1980: A 4 nur bis Bautzen (dahinter gesperrt, siehe 'zu'), A 72 ab Treuen/Plauen, A 17 und A 38 noch nicht gebaut
    c = u(g).centroid; t = b.split('#')
    if 'A4' in t: return c.x < bx
    if 'A72' in t: return 'E441' in t and c.x > px
    return 'A17' not in t and 'A38' not in t
bahn = [(g, p) for g, p in layer('bahn') if (p.get('bkt') or '').startswith('11') or p.get('bkt') == '1400']
gleis = lambda alt: netz([g for g, p in bahn if not (alt and '5919' in str(p.get('nrb')))], 0.5)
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
            d = (dx * dx + dy * dy) ** .5; k = c + d * (1 + (abs(float(h[n[1], n[0]] - h[p[1], p[0]])) / d / 22) ** 1.5)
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
o = {'quelle': '© GeoBasis-DE / BKG (2026), dl-de/by-2-0, Daten verändert', 'w': W, 'h': H, 's': S, 'hoehe': [int(round(float(v))) for v in h.ravel()], 'maske': rle(['abcd'[m] for m in mask]), 'rand': rand,
     'umriss': r2(land.exterior.coords), 'fluss': fluss, 'see': see, 'decke': {k: rle(v) for k, v in decke.items()},
     'autobahn': {'zu': [r2(l.simplify(0.06).coords) for l in mitte([g for g, b in ab if 'A4' in b.split('#') and bx <= u(g).centroid.x < feld(14.655, 51.19)[0]], 0.4)], 'd': [r2(l.simplify(0.06).coords) for l in mitte([g for g, b in ab if um80(g, b)], 0.4)], 'g': [r2(l.simplify(0.06).coords) for l in mitte([g for g, _ in ab], 0.4)]},
     'strasse': netz([g for g, b, w in str_ if w == '1303'], 0.8, 0.09), 'bahn': {'i': gleis(True), 'g': gleis(False)},
     'wege': wege}
json.dump(o, open(os.path.join(OUT, 'karte.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
print({k: len(json.dumps(v)) for k, v in o.items()}, 'Fläche', round(land.area * 6.25), 'km²')

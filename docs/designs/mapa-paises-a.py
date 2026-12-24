"""Mapa de la portada, versión A: maqueta inclinada.

Proyecta el mapa como una maqueta girada y vista en perspectiva suave, y escribe:
  public/images/mapa-paises-a.svg  el mar, la retícula, la tierra en relieve con puntos y las sombras
  data/mapa-paises-a.json          los siete países con grosor, los arcos y dónde va cada ficha
Todo sale calculado de aquí: el navegador solo pinta dos SVG quietos.

El giro acuesta la diagonal de México a Argentina, así el mapa llena un apartado
ancho y bajo. España va en una placa aparte, a la misma escala: en su lugar real
obligaba a achicar todo lo demás y dejaba medio mapa de océano.

La tierra sale de data/diplomado-mapa.json (lon = -125 + 0.1747 x, lat = 62 - 0.1747 y),
los contornos de los países de docs/designs/globo-paises.py y los estados con
trabajo de data/presencia-mexico.json. Es ilustrativo, no son límites exactos.
Uso: py -3 -X utf8 docs/designs/mapa-paises-a.py (desde la raíz).
"""
import gzip, json, math, re

# ---------- cámara ----------
ANCHO, ALTO = 1366, 556
ANCHO_PLACA = 1480             # la imagen sobra a la derecha para no cortarse en pantallas anchas
GIRO = math.radians(26)         # contra el reloj
INCLINA = math.radians(62)      # 0 es visto desde arriba
DIST = 2900                     # más chico, más perspectiva
LON0, V0 = -79.0, 2.0           # punto al que mira
ESC = 11.15                      # px por grado en ese punto
CX, CY = 694, 240
S, C = math.sin(INCLINA), math.cos(INCLINA)
SG, CG = math.sin(GIRO), math.cos(GIRO)
ALTO_PAIS = {"México": 3.2}     # grosor de las piezas, en grados; las demás:
ALTO_OTROS = 1.7
ALTO_TIERRA = 0.55

# latitud estirada parejo: con Mercator Argentina se comía a México
ESTIRA = 1.05
alto_de = lambda la: la * ESTIRA
lat_de = lambda v: v / ESTIRA

def cam(x, y, h=0.0):
    """Punto ya girado (derecha, fondo, altura) a pantalla."""
    f = ESC * DIST / (DIST + (y * S - h * C) * ESC)
    return CX + x * f, CY - (y * C + h * S) * f

def gira_mar(lo, la):
    x, y = lo - LON0, alto_de(la) - V0
    return x * CG - y * SG, x * SG + y * CG

# La placa de España: qué tramo del mapa trae y dónde queda su centro en pantalla.
E_OESTE, E_ESTE, E_SUR, E_NORTE = -13, 6.5, 34.2, 46
E_X, E_Y = 1196, 112
ATLANTICO = -30                 # al este de aquí todo va en la placa de España
_x, _y = (E_X - CX) / ESC, (CY - E_Y) / (ESC * C)
_k = 1 / (1 - _y * S * ESC / DIST)
_c = gira_mar((E_OESTE + E_ESTE) / 2, (E_SUR + E_NORTE) / 2)
CORRE = (_x * _k - _c[0], _y * _k - _c[1])

def gira(lo, la):
    x, y = gira_mar(lo, la)
    return (x + CORRE[0], y + CORRE[1]) if lo > ATLANTICO else (x, y)

def suelta(x, y):
    """Lo contrario de gira_mar."""
    return LON0 + x * CG + y * SG, lat_de(V0 - x * SG + y * CG)

P = lambda lo, la, h=0.0: cam(*gira(lo, la), h)
n1 = lambda v: ("%.1f" % v).rstrip("0").rstrip(".").replace("-0.", "-.") if abs(v) >= 0.05 else "0"

def trazo(pts, cierra=True):
    """Camino con coordenadas relativas, que pesa menos."""
    x, y = round(pts[0][0], 1), round(pts[0][1], 1)
    s = f"M{n1(x)} {n1(y)}l"
    for a, b in pts[1:]:
        dx, dy = round(a - x, 1), round(b - y, 1)
        x, y = round(x + dx, 1), round(y + dy, 1)
        s += f"{n1(dx)} {n1(dy)} "
    return s.strip().replace(" -", "-") + ("z" if cierra else "")

# ---------- países ----------
fuente = open("docs/designs/globo-paises.py", encoding="utf8").read()
pol = lambda s: [tuple(map(float, q.split(","))) for q in s.split()]
PAISES = {k: [pol(v)] for k, v in re.findall(r'^"([^"]+)": "([^"]+)"', fuente, re.M)}
PAISES["Argentina"].append(pol(re.search(r'TIERRA_FUEGO = "([^"]+)"', fuente).group(1)))

# Los dos más chicos van un poco más grandes que su tamaño real para que se vean.
for k, z in (("Panamá", 1.25), ("República Dominicana", 1.4)):
    q = PAISES[k][0]
    a, b = (sum(c[i] for c in q) / len(q) for i in (0, 1))
    PAISES[k] = [[(a + (x - a) * z, b + (y - b) * z) for x, y in q]]

def redondea(p, q=0.2):
    """Una pasada de Chaikin corta: quita el pico sin perder la forma."""
    r = []
    for i, (a, b) in enumerate(p):
        c, d = p[(i + 1) % len(p)]
        r += [(a + (c - a) * q, b + (d - b) * q), (c - (c - a) * q, d - (d - b) * q)]
    return r

def dentro(x, y, p):
    c = False
    for i in range(len(p)):
        (a, b), (d, e) = p[i], p[i - 1]
        if (b > y) != (e > y) and x < (d - a) * (y - b) / (e - b) + a:
            c = not c
    return c

def en_pais(lo, la, aire=0.0):
    prueba = ((0, 0),) if not aire else ((0, 0), (aire, 0), (-aire, 0), (0, aire), (0, -aire))
    return any(dentro(lo + dx, la + dy, q) for qs in PAISES.values() for q in qs for dx, dy in prueba)

def cantos(p, h):
    """Paredes que dan al frente, juntas por tramos: las que ven a la izquierda
    (con luz) y las que ven a la derecha (en sombra)."""
    arriba = [P(lo, la, h) for lo, la in p]
    abajo = [P(lo, la, ALTO_TIERRA * 0.6) for lo, la in p]
    n = len(p)
    area = sum(arriba[i][0] * arriba[(i + 1) % n][1] - arriba[(i + 1) % n][0] * arriba[i][1] for i in range(n))
    sg = 1 if area > 0 else -1
    tono = []
    for i in range(n):
        (a, b), (c, d) = arriba[i], arriba[(i + 1) % n]
        nx, ny = sg * (d - b), -sg * (c - a)
        tono.append(None if ny <= 0 else ("luz" if nx < 0.15 * ny else "sombra"))
    r = {"luz": "", "sombra": ""}
    ini = next(i for i in range(n) if tono[i] != tono[i - 1])
    i = 0
    while i < n:
        t = tono[(ini + i) % n]
        j = i
        while j < n and tono[(ini + j) % n] == t:
            j += 1
        if t:
            ids = [(ini + k) % n for k in range(i, j + 1)]
            r[t] += trazo([arriba[k] for k in ids] + [abajo[k] for k in reversed(ids)])
        i = j
    return r

# ---------- tierra ----------
K = 0.1747
celdas = {}
for x, y in json.load(open("data/diplomado-mapa.json", encoding="utf8"))["puntos"]:
    lo, la = -125 + K * x, 62 - K * y
    celdas.setdefault((math.floor(lo / 3), math.floor(la / 3)), []).append((lo, la))

# La máscara corta el istmo y La Española: se cosen a mano.
for lo, la in ((-85.2, 11), (-84.4, 10.3), (-83.6, 9.6), (-77.4, 7.9), (-76.6, 7.6), (-76, 8.8), (-72.6, 19), (-73.4, 18.5)):
    celdas.setdefault((math.floor(lo / 3), math.floor(la / 3)), []).append((lo, la))

def campo(lo, la):
    """La máscara es gruesa (1.6 grados): se suaviza la costa con una suma de
    campanas. Mayor que 1 es tierra. Los siete países siempre lo son."""
    s, cerca = 0, 9
    i0, j0 = math.floor(lo / 3), math.floor(la / 3)
    for i in (-1, 0, 1):
        for j in (-1, 0, 1):
            for a, b in celdas.get((i0 + i, j0 + j), []):
                d = (lo - a) ** 2 + (la - b) ** 2
                s += math.exp(-d / 1.5)
                cerca = min(cerca, d)
    s = max(s / 0.98, 1.5 - 1.4 * cerca)
    return max(s, 1.35) if en_pais(lo, la) else s

def costas(paso=0.8):
    """Contornos de la tierra (cuadros marchantes sobre el campo), ya encadenados."""
    nx, ny = int(160 / paso), int(121 / paso)
    val = [[campo(-126.5 + i * paso, -58.5 + j * paso) if 0 < i < nx and 0 < j < ny else 0 for i in range(nx + 1)] for j in range(ny + 1)]
    sig, punto = {}, {}
    def cruce(i, j, k, l):
        """Punto en la arista entre dos nudos; la llave no depende del orden."""
        ll = (min((i, j), (k, l)), max((i, j), (k, l)))
        a, b = val[j][i], val[l][k]
        t = (1 - a) / (b - a)
        punto[ll] = (-126.5 + (i + (k - i) * t) * paso, -58.5 + (j + (l - j) * t) * paso)
        return ll
    for j in range(ny):
        for i in range(nx):
            q = [(i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)]
            d = [val[b][a] >= 1 for a, b in q]
            sale = [cruce(*q[k], *q[(k + 1) % 4]) for k in range(4) if d[k] and not d[(k + 1) % 4]]
            entra = [cruce(*q[k], *q[(k + 1) % 4]) for k in range(4) if not d[k] and d[(k + 1) % 4]]
            if len(sale) == 2 and d[0]:
                entra.reverse()
            for a, b in zip(sale, entra):
                sig[a] = b
    anillos = []
    while sig:
        ini, a = next(iter(sig.items()))
        r = [ini]
        del sig[ini]
        while a != ini and a in sig:
            r.append(a)
            a = sig.pop(a)
        anillos.append([punto[k] for k in r])
    return anillos

def simplifica(p, tol):
    """Douglas-Peucker."""
    if len(p) < 3:
        return p
    (a, b), (c, d) = p[0], p[-1]
    l = math.hypot(c - a, d - b) or 1e-9
    k, m = max(((i, abs((c - a) * (b - y) - (a - x) * (d - b)) / l if l > 1e-6 else math.hypot(x - a, y - b)) for i, (x, y) in enumerate(p[1:-1], 1)), key=lambda q: q[1])
    return simplifica(p[:k + 1], tol)[:-1] + simplifica(p[k:], tol) if m > tol else [p[0], p[-1]]

def visible(p):
    q = [P(lo, la) for lo, la in p]
    return min(x for x, _ in q) < ANCHO_PLACA + 10 and max(x for x, _ in q) > -10 and max(y for _, y in q) > -10

def recorta(p):
    """Deja solo lo que cae dentro de la placa de España."""
    for eje, lim, sg in ((0, E_OESTE, 1), (0, E_ESTE, -1), (1, E_SUR, 1), (1, E_NORTE, -1)):
        r = []
        for i, q in enumerate(p):
            o = p[i - 1]
            a, b = sg * (o[eje] - lim), sg * (q[eje] - lim)
            if (a >= 0) != (b >= 0):
                t = a / (a - b)
                r.append(tuple(o[k] + (q[k] - o[k]) * t for k in (0, 1)))
            if b >= 0:
                r.append(q)
        p = r
    return p

ANILLOS, ANILLOS_E = [], []
for r in costas():
    if max(a for a, _ in r) > ATLANTICO:
        q = recorta(redondea(r, 0.25))
        if len(q) > 4:
            ANILLOS_E.append(simplifica(q, 0.05))
        continue
    if len(r) < 5 or not visible(r):
        continue
    m = len(r) // 2
    s = simplifica(r[:m + 1], 0.13)[:-1] + simplifica(r[m:] + r[:1], 0.13)[:-1]
    ANILLOS.append(redondea(s, 0.25))
relieve = lambda rs, h: "".join(trazo([P(lo, la, h) for lo, la in r]) for r in rs)
tierra_arriba, tierra_abajo = relieve(ANILLOS, ALTO_TIERRA), relieve(ANILLOS, -0.35)

# Puntos en renglones paralelos a la pantalla: cada renglón es una sola línea
# de rayas de largo cero con punta redonda, que pesa casi nada.
PASO = 0.92
puntos = 0
def renglones(cabe, corre=(0, 0)):
    global puntos
    filas, y, f = [], -75.0, 0
    while y < 84:
        x, tramos, ini, ant = -75 + (PASO / 2 if f % 2 else 0), [], None, None
        while x < 80:
            lo, la = suelta(x - corre[0], y - corre[1])
            px, py = cam(x, y, ALTO_TIERRA)
            if -10 < px < ANCHO_PLACA + 5 and -5 < py < ALTO + 5 and cabe(lo, la) and campo(lo, la) > 1.18 and not en_pais(lo, la, 0.5):
                ini = x if ini is None else ini
                ant = x
                puntos += 1
            elif ini is not None:
                tramos.append((ini, ant)); ini = None
            x += PASO
        if ini is not None:
            tramos.append((ini, ant))
        if tramos:
            en = lambda a: cam(a, y, ALTO_TIERRA)
            paso = en(PASO)[0] - en(0)[0]
            d = "".join(f"M{n1(en(a)[0])} {n1(en(a)[1])}h{n1(en(b)[0] - en(a)[0] + 0.3)}" for a, b in tramos)
            filas.append(f'<path d="{d}" stroke-dasharray="0 {paso:.3f}" stroke-width="{paso * 0.27:.2f}"/>')
        y += PASO * 1.06
        f += 1
    return chr(10).join(filas)

filas = renglones(lambda lo, la: lo < ATLANTICO)
filas_e = renglones(lambda lo, la: E_OESTE + 0.6 < lo < E_ESTE - 0.6 and E_SUR + 0.6 < la < E_NORTE - 0.6, CORRE)

# ---------- mar ----------
lin = lambda a, b: "M%s %sL%s %s" % tuple(n1(q) for q in (*a, *b))
M = lambda lo, la: cam(*gira_mar(lo, la))
reticula = "".join(lin(M(lo, 75), M(lo, -75)) for lo in range(-180, 46, 15))
reticula += "".join(lin(M(-185, la), M(45, la)) for la in range(-75, 76, 15))

def placa(h, r=1.6):
    """Contorno de la placa de España, con las esquinas redondeadas."""
    pts = []
    for cx, cy, a0 in ((E_ESTE - r, E_NORTE - r, 90), (E_ESTE - r, E_SUR + r, 0), (E_OESTE + r, E_SUR + r, -90), (E_OESTE + r, E_NORTE - r, 180)):
        for k in range(5):
            a = math.radians(a0 - k * 22.5)
            pts.append(P(cx + r * math.cos(a), cy + r * math.sin(a), h))
    return pts
E_GRUESO = -1.5
cara, fondo = placa(0), placa(E_GRUESO)
# la envolvente de las dos caras es la silueta de la placa con su canto
def envolvente(p):
    p = sorted(set(p))
    def media(q):
        r = []
        for v in q:
            while len(r) > 1 and (r[-1][0] - r[-2][0]) * (v[1] - r[-2][1]) - (r[-1][1] - r[-2][1]) * (v[0] - r[-2][0]) <= 0:
                r.pop()
            r.append(v)
        return r[:-1]
    return media(p) + media(p[::-1])
canto_e = trazo(envolvente(cara + fondo))
sombra_e = trazo([(x + 10, y + 16) for x, y in envolvente(cara + fondo)])

suave = {k: [redondea(q) for q in qs] for k, qs in PAISES.items()}
def sombra_de(k):
    """La sombra cae al frente y a la derecha, sin desenfoque."""
    h = ALTO_PAIS.get(k, ALTO_OTROS)
    return "".join(trazo([cam(gira(lo, la)[0] + h * 0.6, gira(lo, la)[1] - h * 0.55, ALTO_TIERRA) for lo, la in q]) for q in suave[k])
sombras = "".join(sombra_de(k) for k in suave if k != "España")

# ---------- piezas, arcos y fichas ----------
SALTILLO = (-101.0, 25.4)
# dónde se clava el poste, qué tan alto es (px), hacia qué lado va la ficha y
# cuánto se levanta el arco (px): así ningún arco pasa por detrás de una ficha
FICHAS = {
    "México": (*SALTILLO, 60, "centro", 0),
    "República Dominicana": (-70.3, 18.9, 45, "der", 76),
    "Panamá": (-81.6, 8.5, 72, "izq", 45),
    "Ecuador": (-78.3, -1.2, 36, "der", 60),
    "Argentina": (-66.3, -43, 24, "der", 190),
    "Uruguay": (-56.0, -32.8, 42, "der", 150),
    "España": (-3.8, 40.0, 32, "centro", 94),
}
salida = {"_nota": "Generado con docs/designs/mapa-paises-a.py. No se edita a mano.", "ancho": ANCHO, "alto": ALTO, "anchoPlaca": ANCHO_PLACA, "estados": "", "cabezas": "", "paises": []}
hm = ALTO_PAIS["México"]
ox, oy = P(*SALTILLO, hm)
for k, (lo, la, poste, lado, alza) in FICHAS.items():
    h = ALTO_PAIS.get(k, ALTO_OTROS)
    x, y = P(lo, la, h)
    luz = sombra = cima = ""
    for q in sorted(suave[k], key=lambda q: -max(gira(a, b)[1] for a, b in q)):
        c = cantos(q, h)
        luz += c["luz"]; sombra += c["sombra"]
        cima += trazo([P(a, b, h) for a, b in q])
    pais = {"pais": k, "cima": cima, "luz": luz, "sombra": sombra, "x": round(x, 1), "y": round(y, 1), "poste": poste, "lado": lado}
    if k != "México":
        pais["arco"] = f"M{n1(ox)} {n1(oy)}Q{n1((ox + x) / 2)} {n1((oy + y) / 2 - 2 * alza)} {n1(x)} {n1(y)}"
    salida["paises"].append(pais)

# Los estados con trabajo, como alfileres sobre México. La lista trae su propio
# cuadro (883 x 570); se pasa a grados con Saltillo y la punta de Baja California.
pres = json.load(open("data/presencia-mexico.json", encoding="utf8"))
bx, by = pres["base"]["x"], pres["base"]["y"]
for e in pres["estados"]:
    if e["trabajamos"] and e["nombre"] != "Coahuila":
        c = [sum(q[i] for q in e["puntos"]) / len(e["puntos"]) for i in (0, 1)]
        lo, la = SALTILLO[0] + (c[0] - bx) * 0.0369, SALTILLO[1] - (c[1] - by) * 0.0345
        if not dentro(lo, la, PAISES["México"][0]):
            print("fuera de México:", e["nombre"], round(lo, 1), round(la, 1))
        x, y = P(lo, la, hm)
        salida["estados"] += f"M{n1(x)} {n1(y)}v-9"
        salida["cabezas"] += f"M{n1(x)} {n1(y - 9)}h.01"
json.dump(salida, open("data/mapa-paises-a.json", "w", encoding="utf8", newline="\n"), ensure_ascii=False, indent=1)

# La tierra se desvanece hacia el norte, antes de tocar la orilla de arriba.
# El eje del degradado va perpendicular a los paralelos ya proyectados.
(ax, ay), (bx_, by_), (qx, qy) = P(-110, 50), P(-60, 50), P(-95, 34)
t = ((qx - ax) * (bx_ - ax) + (qy - ay) * (by_ - ay)) / ((bx_ - ax) ** 2 + (by_ - ay) ** 2)
EJE = 'gradientUnits="userSpaceOnUse" x1="%s" y1="%s" x2="%s" y2="%s"' % tuple(n1(v) for v in (ax + t * (bx_ - ax), ay + t * (by_ - ay), qx, qy))
norte = lambda i, col, o=1: f'<linearGradient id="{i}" {EJE}><stop offset="0" stop-color="{col}" stop-opacity="0"/><stop offset="1" stop-color="{col}" stop-opacity="{o}"/></linearGradient>'

svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {ANCHO_PLACA} {ALTO}">
<defs>
<radialGradient id="r" gradientUnits="userSpaceOnUse" cx="740" cy="{ALTO / 2:g}" r="740" gradientTransform="matrix(1 0 0 .37 0 {n1(ALTO / 2 * 0.63)})"><stop offset="0" stop-color="#8fc3e4" stop-opacity=".16"/><stop offset=".6" stop-color="#8fc3e4" stop-opacity=".09"/><stop offset="1" stop-color="#8fc3e4" stop-opacity="0"/></radialGradient>
{norte("t", "#1b5c80")}{norte("o", "#5b9cc0", 0.55)}{norte("b", "#02273d")}{norte("q", "#86bddc", 0.6)}
</defs>
<path d="{reticula}" stroke="url(#r)" fill="none"/>
<path d="{tierra_abajo}" fill="url(#b)" stroke="url(#b)" stroke-width="1.5"/>
<path d="{tierra_arriba}" fill="url(#t)" stroke="url(#o)" stroke-width=".8"/>
<g stroke="url(#q)" stroke-linecap="round" fill="none">
{filas}
</g>
<path d="{sombras}" fill="#00121f" fill-opacity=".45"/>
<path d="{sombra_e}" fill="#00121f" fill-opacity=".4"/>
<path d="{canto_e}" fill="#04263b"/>
<path d="{trazo(cara)}" fill="#0c4a70" stroke="#7fb6d6" stroke-opacity=".7"/>
<path d="{relieve(ANILLOS_E, 0)}" fill="#02273d"/>
<path d="{relieve(ANILLOS_E, ALTO_TIERRA)}" fill="#1b5c80" stroke="#5b9cc0" stroke-opacity=".55" stroke-width=".8"/>
<g stroke="#86bddc" stroke-opacity=".6" stroke-linecap="round" fill="none">
{filas_e}
</g>
<path d="{sombra_de("España")}" fill="#00121f" fill-opacity=".45"/>
</svg>
'''
open("public/images/mapa-paises-a.svg", "w", encoding="utf8", newline="\n").write(svg)
b = svg.encode("utf8")
print(f"puntos {puntos}, anillos {len(ANILLOS)}, tierra {len(tierra_arriba) / 1024:.1f} KB, svg {len(b) / 1024:.1f} KB, comprimido {len(gzip.compress(b)) / 1024:.1f} KB, json {len(json.dumps(salida)) / 1024:.1f} KB")

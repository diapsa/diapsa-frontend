/**
 * Portada, "La ronda": cinco equipos y la técnica que mide a cada uno, en el
 * orden del titular; el panel de IDAP se enciende conforme se mide.
 *
 * Todo sale de t (0 a CICLO) con vueltas enteras: el bucle cierra sin corte.
 * t = 0 es la imagen fija de la portada.
 *
 * Rodamiento dañado: vibraciones. Desalineación: calienta el cople. Rotor
 * dañado: modula la corriente del motor y se mide desde el tablero.
 */
/* eslint-disable */
import { crearEstudio, TINTA } from './escena-estudio';
import { compilarPorPartes, crearRespiro } from '@/lib/respiro';

const CICLO = 22, INICIO = 1, VIAJE = 1.9, PASO = 3.6;
const LLEGA = (i) => INICIO + VIAJE + PASO * i;
const COND = { rojo: '#ef4444', amarillo: '#f5c542', verde: '#10b981' };

// `renglon`: su lugar en el panel, por prioridad
const EQUIPOS = [
  { tecnica: 'Vibraciones', nombre: 'Bomba de proceso', falla: 'Rodamiento dañado', cuando: 'Hoy', color: COND.rojo, renglon: 0 },
  { tecnica: 'Temperatura', nombre: 'Compresor de aire', falla: 'Desalineación', cuando: 'Este mes', color: COND.amarillo, renglon: 2 },
  { tecnica: 'Ultrasonido', nombre: 'Línea de vapor', color: COND.verde, renglon: 3 },
  { tecnica: 'Aceite', nombre: 'Reductor', color: COND.verde, renglon: 4 },
  { tecnica: 'Energía', nombre: 'Ventilador de extracción', falla: 'Rotor dañado', cuando: 'Esta semana', color: COND.amarillo, renglon: 1 }
];

/** Se arma por partes para no trabar la portada; `opciones.cancelada` la detiene a medio armar y entonces regresa null. */
export async function montarHeroRonda(THREE, container, opciones = {}) {
  const respiro = crearRespiro(opciones.cancelada);
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const { Mesh, BufferAttribute, BufferGeometry, BoxGeometry, TorusGeometry, Shape, Path, Matrix4 } = THREE;
  const { sin, cos, min, max, exp, floor, hypot, pow, asin } = Math;
  const PI = Math.PI, PI2 = PI / 2, VUELTA = PI * 2;
  const lim = (x, a = 0, b = 1) => min(b, max(a, x));
  const suave = (a, b, x) => { const k = lim((x - a) / (b - a)); return k * k * (3 - 2 * k); };
  const par = (f) => [-1, 1].forEach(f);
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

  // Cuadro, lienzo y cámara
  const marco = document.createElement('div');
  marco.style.cssText = 'position:relative;width:100%;aspect-ratio:16/9;overflow:hidden;font-family:inherit;color:#002e46;user-select:none;' +
    'background:radial-gradient(120% 90% at 42% 30%,#f4f8fa 0%,#dfe8ed 52%,#bccad3 100%)';
  container.appendChild(marco);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
  marco.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(22, 16 / 9, 1, 80);

  const desarmar = () => { E.limpiar(); renderer.dispose(); if (renderer.forceContextLoss) renderer.forceContextLoss(); marco.remove(); return null; };

  // Materiales
  const E = crearEstudio(THREE, renderer, scene, { mitad: 7.6, alto: 13, foco: [-.4, 0, -.4], mapa: 1024, sombra: .26, luz: 1.25 });
  const { mat, caja, cil, torno, apoyo } = E;
  const EN_X = [0, 0, -PI2], EN_Z = [PI2, 0, 0];
  const M = {
    acero: mat.acero(), oscuro: mat.aceroOscuro(), laton: mat.laton(), hule: mat.hule(),
    marino: mat.pintura(0x0a3a56), medio: mat.pintura(TINTA.medio), gris: mat.pintura(0x9dabb6), claro: mat.pintura(0xa9b5be),
    tubo: mat.pintura(0x93a6b3), naranja: mat.pintura(TINTA.naranja), concreto: mat.mate(0xa3afb8), negro: mat.plastico(0x11191e), fondo: mat.mate(0x0d2331)
  };
  const estatico = new THREE.Group(); scene.add(estatico);
  const pon = (geo, mt, x, y, z, padre, giro) => E.pieza(geo, mt, x, y, z, padre || estatico, giro);
  const grupo = (x, y, z, padre, giro) => { const g = new THREE.Group(); g.position.set(x, y, z); if (giro) g.rotation.y = giro; (padre || estatico).add(g); return g; };

  // Atajos: caja (P) y cilindro (C) ya puestos
  const toro = (r, g, a, b, ...q) => pon(new TorusGeometry(r, g, a, b), ...q);
  const P = (w, h, d, r, ...q) => pon(caja(w, h, d, r), ...q), C = (a, b, h, s, c, ...q) => pon(cil(a, b, h, s, c), ...q);

  // Tornillería: toda en una sola llamada
  const tornillos = [];
  const tornillo = (g, x, y, z, eje, s) => tornillos.push([g, x, y, z, eje || 'y', s || 1]);
  const corona = (g, n, r, x, y, z, eje, s) => { for (let i = 0; i < n; i++) { const a = (i + .5) / n * VUELTA, c = cos(a) * r, d = sin(a) * r; if (eje === 'x') tornillo(g, x, y + c, z + d, eje, s); else if (eje === 'z') tornillo(g, x + c, y + d, z, eje, s); else tornillo(g, x + c, y, z + d, eje, s); } };

  // Tubería con codos
  function ruta(puntos, radio, giro) {
    const c = new THREE.CurvePath(), p = puntos.map((q) => V3(q[0], q[1], q[2]));
    let a = p[0];
    for (let i = 1; i < p.length; i++) {
      if (i === p.length - 1) { c.add(new THREE.LineCurve3(a, p[i])); break; }
      const e = p[i].clone().add(p[i - 1].clone().sub(p[i]).setLength(giro)), s = p[i].clone().add(p[i + 1].clone().sub(p[i]).setLength(giro));
      c.add(new THREE.LineCurve3(a, e)); c.add(new THREE.QuadraticBezierCurve3(e, p[i].clone(), s)); a = s;
    }
    c.radio = radio;
    return c;
  }
  const tubo = (puntos, radio, giro, mt, g) => { const c = ruta(puntos, radio, giro); return pon(new THREE.TubeGeometry(c, Math.ceil(c.getLength() / .085), radio, 14, false), mt, 0, 0, 0, g || estatico); };
  const brida = (g, x, y, z, r, mt, giro) => { C(r, r, .1, 32, .012, mt, x, y, z, g, giro); };

  // Motor eléctrico: aletas, tapas, ventilador, caja y patas
  // Eje en X, flecha hacia +X. `y` es la altura del eje y `base` donde pisa.
  function motor(g, x, y, z, R, L, mt, base) {
    C(R * .9, R * .9, L, 40, .01, mt, x, y, z, g, EN_X);
    for (let i = 0; i < 28; i++) {
      const a = i / 28 * VUELTA; if (cos(a) > .94 || cos(a) < -.82) continue;
      pon(new BoxGeometry(L * .95, R * .2, R * .055), mt, x, y + cos(a) * R * .95, z + sin(a) * R * .95, g, [a, 0, 0]);
    }
    par((s) => C(R * 1.09, R * 1.09, R * .24, 40, .02, mt, x + s * L / 2, y, z, g, EN_X));
    pon(torno([[0, 0], [R, 0], [R * .78, R * .16], [R * .46, R * .2], [R * .42, R * .34], [0, R * .34]], 36), mt, x + L / 2 + R * .1, y, z, g, EN_X);
    pon(torno([[0, 0], [R * .7, 0], [R * .98, R * .14], [R * 1.03, R * .56], [0, R * .56]], 40), M.marino, x - L / 2 - R * .66, y, z, g, EN_X);
    [.3, .6].forEach((q) => toro(R * q, R * .03, 6, 28, M.oscuro, x - L / 2 - R * .67, y, z, g, [0, PI2, 0]));
    corona(g, 8, R * .95, x + L / 2 + R * .14, y, z, 'x', .8);
    P(R * .9, R * .34, R * .7, .02, mt, x, y + R * 1, z, g);
    P(R * 1.15, R * .5, R * 1, .03, M.claro, x, y + R * 1.36, z, g);
    P(R * 1.25, R * .1, R * 1.1, .012, M.claro, x, y + R * 1.64, z, g);
    par((s) => {
      P(R * .55, y - base, R * 1.7, .03, mt, x + s * L * .34, (y + base) / 2, z, g);
      P(R * .62, .06, R * 2.35, .015, mt, x + s * L * .34, base + .03, z, g);
      par((q) => tornillo(g, x + s * L * .34, base + .08, z + q * R * 1.03));
    });
    P(R * .85, R * .5, .015, .005, M.acero, x, y + R * .1, z + R * 1.06, g);
  }
  // Base común anclada a su cimiento; devuelve su altura
  function base(g, w, d) {
    P(w + .24, .12, d + .24, .03, M.concreto, 0, .06, 0, g);
    P(w, .05, d, .012, M.oscuro, 0, .145, 0, g);
    P(w - .06, .12, d - .16, .01, M.oscuro, 0, .22, 0, g);
    P(w, .04, d, .012, M.oscuro, 0, .3, 0, g);
    for (let i = 0; i < 4; i++) par((s) => tornillo(g, (i / 3 - .5) * (w - .3), .19, s * (d / 2 - .045)));
    return .32;
  }
  // Guarda de cople calada, para ver girar el eje
  function guarda(g, x0, x1, y, z, r, piso) {
    [x0, (x0 + x1) / 2, x1].forEach((x) => pon(new TorusGeometry(r, .022, 6, 24, PI), M.naranja, x, y, z, g, [0, PI2, 0]));
    for (let i = 0; i < 8; i++) { const a = i / 7 * PI; pon(new BoxGeometry(x1 - x0, .018, .018), M.naranja, (x0 + x1) / 2, y + sin(a) * r, z + cos(a) * r, g); }
    par((s) => P(x1 - x0 + .05, y - piso, .03, .008, M.naranja, (x0 + x1) / 2, (y + piso) / 2, z + s * r, g));
  }
  // Lo que gira: vueltas enteras por ciclo
  const giros = [];
  const gira = (g, x, y, z, eje, vueltas, fase) => { const r = grupo(x, y, z, g); giros.push({ r, eje, vueltas, fase: fase || 0 }); return r; };
  function cople(g, x, y, z, vueltas) {
    const r = gira(g, x, y, z, 'x', vueltas);
    C(.07, .07, .66, 20, .01, M.acero, 0, 0, 0, r, EN_X);
    [-.1, .1].forEach((d) => C(.19, .19, .08, 32, .012, M.acero, d, 0, 0, r, EN_X));
    C(.15, .15, .13, 28, .02, M.marino, 0, 0, 0, r, EN_X);
    for (let i = 0; i < 6; i++) { const a = i / 6 * VUELTA; C(.028, .028, .34, 6, .004, M.laton, 0, cos(a) * .145, sin(a) * .145, r, EN_X); }
    return r;
  }
  const alPiso = (x, z) => { C(.28, .28, .05, 32, .01, M.oscuro, x, .025, z); apoyo(.5, .5, x, z, .3); };
  // Voluta en espiral con descarga hacia arriba
  function voluta(r0, r1, alto, ancho, canto) {
    const c = [];
    for (let i = 0; i <= 48; i++) { const a = (42 + 318 * i / 48) * PI / 180, r = r0 + (r1 - r0) * i / 48; c.push([cos(a) * r, sin(a) * r]); }
    for (let i = 1; i <= 3; i++) c.push([r1, alto * i / 3]);
    for (let i = 0; i <= 2; i++) c.push([r1 * .5, alto - i * (alto - r0 * .75) / 3]);
    const n = c.length, P = [], N = [], I = [], sec = [];
    const nm = c.map((_, i) => { const a = c[(i + n - 1) % n], b = c[(i + 1) % n], l = hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; });
    for (let k = 0; k <= 5; k++) sec.push([-PI2 + k / 5 * PI2, canto - ancho / 2]);
    for (let k = 0; k <= 5; k++) sec.push([k / 5 * PI2, ancho / 2 - canto]);
    const en = (i, f) => { const d = canto * (cos(f) - 1); return [c[i][0] + nm[i][0] * d, c[i][1] + nm[i][1] * d]; };
    sec.forEach(([f, z]) => c.forEach((_, i) => { const p = en(i, f); P.push(p[0], p[1], z + canto * sin(f)); N.push(nm[i][0] * cos(f), nm[i][1] * cos(f), sin(f)); }));
    for (let k = 0; k < sec.length - 1; k++) for (let i = 0; i < n; i++) { const a = k * n + i, b = k * n + (i + 1) % n; I.push(a, b, a + n, b, b + n, a + n); }
    par((s) => {
      const b = P.length / 3, cara = c.map((_, i) => new THREE.Vector2(...en(i, PI2)));
      cara.forEach((p) => { P.push(p.x, p.y, s * ancho / 2); N.push(0, 0, s); });
      THREE.ShapeUtils.triangulateShape(cara, []).forEach((t) => I.push(b + t[0], b + t[s > 0 ? 1 : 2], b + t[s > 0 ? 2 : 1]));
    });
    return armar(P, N, I);
  }
  function armar(P, N, I) {
    const g = new BufferGeometry(); g.setIndex(I);
    return g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)).setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  }

  // La célula
  E.losa(13.2, 7.9, -.35, -.25, 0xa3adb5);
  const linea = mat.mate(TINTA.naranja);
  [[12.4, .06, -.35, 3.3], [.06, 7.1, -6.52, -.25], [.06, 7.1, 5.82, -.25]].forEach(([w, d, x, z]) => pon(new THREE.PlaneGeometry(w, d), linea, x, .006, z, 0, [-PI2, 0, 0]));

  if (await respiro()) return desarmar();
  // 1. Motor y bomba de proceso
  const bom = grupo(-3.95, 0, 1.95);
  const yB = base(bom, 3.7, 1.15), yE = .98;
  apoyo(4, 1.5, -3.95, 1.95, .4);
  motor(bom, -1.05, yE, 0, .45, 1, M.medio, yB);
  cople(bom, -.02, yE, 0, 14); guarda(bom, -.24, .2, yE, 0, .29, yB);
  pon(torno([[0, 0], [.17, 0], [.19, .04], [.28, .05], [.31, .08], [.31, .22], [.28, .25], [.22, .28], [.22, .46], [.28, .5], [.31, .53], [.31, .67], [.28, .7], [0, .72]], 40), M.gris, .24, yE, 0, bom, EN_X);
  corona(bom, 6, .245, .285, yE, 0, 'x', .8);
  P(.28, .42, .26, .03, M.gris, .6, yB + .24, 0, bom); P(.36, .06, .74, .015, M.gris, .6, yB + .03, 0, bom);
  C(.06, .06, .05, 24, .008, M.laton, .6, yE - .03, .225, bom, EN_Z);
  [-.3, .3].forEach((z) => tornillo(bom, .6, yB + .08, z));
  pon(torno([[.22, 0], [.27, .02], [.42, .13], [.46, .14], [.46, .2], [0, .2]], 40), M.marino, .93, yE, 0, bom, EN_X);
  const xV = 1.33;
  pon(voluta(.48, .64, .86, .42, .12), M.marino, xV, yE, 0, bom, [0, PI2, 0]);
  P(.3, .3, .6, .03, M.marino, xV, yB + .15, 0, bom); P(.34, .06, .92, .015, M.marino, xV, yB + .03, 0, bom);
  [-.38, .38].forEach((z) => tornillo(bom, xV, yB + .08, z));
  pon(torno([[0, 0], [.4, 0], [.4, .05], [.3, .07], [.22, .14], [.2, .28], [0, .28]], 40), M.marino, xV + .2, yE, 0, bom, EN_X);
  corona(bom, 10, .35, xV + .265, yE, 0, 'x', .8);
  [[M.marino, 0], [M.tubo, .11]].forEach(([m, d]) => { brida(bom, xV + .5 + d, yE, 0, .28, m, EN_X); brida(bom, xV, yE + .88 + d, -.48, .27, m); });
  corona(bom, 8, .225, xV + .67, yE, 0, 'x', .8); corona(bom, 8, .215, xV, yE + 1.05, -.48, 'y', .8);
  // Sensor de vibración en el alojamiento del rodamiento
  const SENS = V3(.4, yE + .3, 0);
  C(.1, .11, .05, 6, .008, M.acero, SENS.x, SENS.y + .02, 0, bom);
  C(.1, .1, .17, 28, .014, M.naranja, SENS.x, SENS.y + .13, 0, bom);
  pon(torno([[0, 0], [.1, 0], [.1, .05], [.07, .1], [0, .12]], 28), M.claro, SENS.x, SENS.y + .22, 0, bom);

  if (await respiro()) return desarmar();
  // 2. Compresor de aire: motor, cople y unidad sobre su tanque
  const com = grupo(.35, 0, 1.75);
  apoyo(2.9, 1.2, .35, 1.75, .4);
  const yT = .72, yP = 1.3, yC = yP + .44;
  pon(torno([[0, -1.3], [.2, -1.28], [.38, -1.2], [.47, -1.08], [.5, -.95], [.5, .95], [.47, 1.08], [.38, 1.2], [.2, 1.28], [0, 1.3]], 44), M.claro, 0, yT, 0, com, EN_X);
  [-.95, .95].forEach((x) => { C(.512, .512, .05, 44, .01, M.gris, x, yT, 0, com, EN_X); });
  [-.75, .75].forEach((x) => { P(.12, .5, .8, .02, M.marino, x, .27, 0, com); P(.3, .05, 1.05, .015, M.marino, x, .025, 0, com); [-.43, .43].forEach((z) => tornillo(com, x, .07, z)); P(.1, .24, .6, .01, M.marino, x, yP - .14, 0, com); });
  P(2.5, .07, .86, .02, M.marino, 0, yP - .035, 0, com);
  motor(com, -.64, yC, 0, .36, .78, M.medio, yP);
  cople(com, .12, yC, 0, 16); guarda(com, -.02, .28, yC, 0, .26, yP);
  P(.72, .66, .66, .09, M.gris, .72, yP + .36, 0, com);
  for (let i = 0; i < 6; i++) pon(new BoxGeometry(.05, .56, .72), M.gris, .5 + i * .09, yP + .38, 0, com);
  C(.24, .24, .06, 32, .012, M.gris, .35, yC, 0, com, EN_X);
  C(.2, .2, .3, 32, .03, M.negro, .72, yP + .92, 0, com); C(.23, .23, .05, 32, .015, M.naranja, .72, yP + 1.08, 0, com);
  pon(cil(.1, .1, .1, 20), M.gris, .72, yP + .73, 0, com);
  tubo([[1.05, yP + .4, 0], [1.42, yP + .4, 0], [1.42, yT + .1, 0], [1.2, yT + .1, 0]], .05, .12, M.acero, com);

  if (await respiro()) return desarmar();
  // 3. Línea de vapor: válvula de globo con volante
  const vap = grupo(1.15, 0, -1.55);
  const yV = .95;
  tubo([[1.5, 3.34, -2.13], [1.5, 3.34, -1.7], [1.5, yV, -1.7], [1.5, yV, 0], [.5, yV, 0]], .15, .3, M.claro, vap);
  tubo([[-.5, yV, 0], [-1.15, yV, 0], [-1.15, 0, 0]], .15, .3, M.claro, vap);
  [1.5, 2.1, 2.7].forEach((y) => C(.162, .162, .04, 28, .006, M.acero, 1.5, y, -1.7, vap));
  P(.09, yV - .12, .09, .01, M.oscuro, 1.5, (yV - .12) / 2, -.7, vap);
  par((s) => { brida(vap, s * .5, yV, 0, .27, M.claro, EN_X); brida(vap, s * .39, yV, 0, .27, M.marino, EN_X); corona(vap, 8, .215, s * .57, yV, 0, 'x', .8); });
  pon(new THREE.SphereGeometry(.29, 28, 20), M.marino, 0, yV, 0, vap); pon(cil(.17, .17, .8, 28), M.marino, 0, yV, 0, vap, EN_X);
  pon(cil(.17, .2, .24, 28), M.marino, 0, yV + .3, 0, vap); brida(vap, 0, yV + .43, 0, .23, M.marino); corona(vap, 8, .18, 0, yV + .5, 0, 'y', .75);
  [-.11, .11].forEach((x) => P(.045, .36, .07, .01, M.marino, x, yV + .66, 0, vap)); P(.3, .07, .12, .015, M.marino, 0, yV + .85, 0, vap);
  C(.028, .028, .62, 14, .004, M.acero, 0, yV + .76, 0, vap);
  toro(.29, .034, 12, 36, M.naranja, 0, yV + .98, 0, vap, [PI2, 0, 0]);
  [0, 1, 2].forEach((i) => C(.02, .02, .56, 10, .004, M.naranja, 0, yV + .98, 0, vap, [PI2, 0, i * PI / 3]));
  pon(cil(.055, .055, .07, 16), M.naranja, 0, yV + .98, 0, vap);

  if (await respiro()) return desarmar();
  // 4. Reductor de engranes con ventana, y su motor atrás
  const red = grupo(3.75, 0, 1.75);
  apoyo(2.3, 1.2, 3.75, 1.75, .4); apoyo(1.1, 1.6, 4.15, .4, .3);
  P(2.3, .16, 1.2, .03, M.concreto, 0, .08, 0, red);
  const yR = .98, GX = -.36, PX = .4;
  const perfil = (w, h, r, hueco) => {
    const s = new Shape(), a = w / 2, b = h / 2;
    [[1, -1], [1, 1], [-1, 1], [-1, -1]].forEach(([p, q], i) => s.absarc(p * (a - r), q * (b - r), r, (i - 1) * PI2, i * PI2)); s.closePath();
    if (hueco) s.holes.push(hueco);
    return s;
  };
  const alma = (forma, grueso, bisel) => { const g = new THREE.ExtrudeGeometry(forma, { depth: grueso, bevelEnabled: !!bisel, bevelSize: bisel, bevelThickness: bisel, bevelSegments: 2, curveSegments: 14 }); g.translate(0, 0, -grueso / 2); return g; };
  const ventana = (g, h) => { h.absarc(GX, 0, .53 + g, PI2, PI * 1.5); h.absarc(PX, 0, .36 + g, -PI2, PI2); h.closePath(); return h; };
  P(1.86, 1.34, .5, .06, M.gris, 0, yR, -.2, red);
  pon(alma(perfil(1.84, 1.32, .12, ventana(0, new Path())), .34, .02), M.gris, 0, yR, .24, red);
  pon(alma(perfil(1.7, 1.2, .08), .02), M.fondo, 0, yR, .07, red);
  const marcoV = ventana(.07, new Shape()); marcoV.holes.push(ventana(0, new Path()));
  pon(alma(marcoV, .05, .006), M.marino, 0, yR, .44, red);
  [[-.36, .565], [-.925, 0], [.815, 0], [.05, .485], [.55, .375], [-.76, .4]].forEach(([x, y]) => par((s) => tornillo(red, x, yR + y * s, .485, 'z', .62)));
  P(2, .09, .96, .02, M.gris, 0, yR + .68, -.02, red); P(2.06, .1, 1.02, .02, M.gris, 0, .27, -.02, red);
  [-.9, -.3, .3, .9].forEach((x) => { tornillo(red, x, yR + .74, .38); tornillo(red, x, yR + .74, -.4); }); [-.93, .93].forEach((x) => tornillo(red, x, .34, .42));
  [-.55, .55].forEach((x) => toro(.075, .024, 8, 22, M.acero, x, yR + .8, 0, red));
  pon(cil(.07, .07, .1, 20), M.laton, 0, yR + .77, 0, red);
  const engrane = (z, r, mt, g) => {
    const s = new Shape(), h = .05;
    for (let i = 0; i < z; i++) [[-.29, -h], [-.13, h * .75], [.13, h * .75], [.29, -h]].forEach(([f, d], k) => { const a = (i + f) / z * VUELTA, q = r + d; s[i || k ? 'lineTo' : 'moveTo'](cos(a) * q, sin(a) * q); });
    s.closePath();
    [0, 1, 2, 3, 4, 5].forEach((i) => { if (z < 20) return; const p = new Path(), a = i / 6 * VUELTA; p.absarc(cos(a) * r * .58, sin(a) * r * .58, r * .17, 0, VUELTA); s.holes.push(p); });
    pon(alma(s, .16, .008), mt, 0, 0, 0, g); C(r * .3, r * .3, .24, 28, .015, M.oscuro, 0, 0, .01, g, EN_Z); C(r * .15, r * .15, .32, 20, .01, M.acero, 0, 0, .01, g, EN_Z);
  };
  const bano = new Shape(); bano.absarc(GX, 0, .53, PI + asin(.3 / .53), PI * 1.5); bano.absarc(PX, 0, .36, -PI2, -asin(.3 / .36)); bano.closePath();
  const charco = pon(alma(bano, .01), mat.vidrio(0xc77700, { opacity: .62 }), 0, yR, .38, scene);
  charco.castShadow = false; charco.position.add(V3(3.75, 0, 1.75));
  // 30 y 18 dientes: 6 y 10 vueltas por ciclo, con el piñón corrido medio diente
  engrane(30, .473, M.laton, gira(red, GX, yR, .24, 'z', 6));
  engrane(18, .284, M.acero, gira(red, PX, yR, .24, 'z', -10, PI / 18));
  const mr = grupo(PX, 0, -.45, red, -PI2);
  P(1.5, .3, .95, .02, M.oscuro, -.95, .15, 0, mr); C(.3, .3, .3, 32, .02, M.marino, -.1, yR, 0, mr, EN_X);
  motor(mr, -.85, yR, 0, .42, .85, M.medio, .3);
  // Toma de muestra: grifo en el costado del cárter
  const TOMA = V3(1.2, .52, .2);
  C(.045, .045, .26, 16, .006, M.laton, 1.05, TOMA.y, .2, red, EN_X); C(.035, .035, .14, 14, .006, M.laton, TOMA.x - .02, TOMA.y - .06, .2, red); P(.18, .025, .05, .006, M.naranja, 1.12, TOMA.y + .07, .2, red);

  if (await respiro()) return desarmar();
  // 5. Ventilador centrífugo de extracción, con su motor y guarda de banda
  const ven = grupo(-2.35, 0, -1.7);
  apoyo(3.2, 1.7, -2, -1.7, .4);
  const yF = 1.32;
  P(3.3, .16, 1.6, .03, M.concreto, .35, .08, 0, ven);
  pon(voluta(.78, 1.06, 1.24, .86, .05), M.tubo, 0, yF, 0, ven);
  P(.68, .07, 1, .012, M.gris, .79, yF + 1.23, 0, ven);
  // Junta flexible, chimenea y sombrerete: por aquí sale el aire
  pon(torno([[.3, 0], [.33, .04], [.3, .08], [.33, .12], [.3, .16]], 36), M.hule, .79, yF + 1.26, 0, ven);
  C(.29, .29, .24, 36, .005, M.claro, .79, yF + 1.53, 0, ven); C(.33, .33, .05, 36, .01, M.marino, .79, yF + 1.44, 0, ven);
  for (let i = 0; i < 4; i++) { const a = (i + .5) * PI2; pon(cil(.014, .014, .24, 8), M.acero, .79 + cos(a) * .27, yF + 1.73, sin(a) * .27, ven); par((s) => tornillo(ven, .55 + i * .16, yF + 1.28, s * .45, 'y', .7)); }
  pon(torno([[0, 0], [.44, 0], [.44, .03], [.06, .2], [0, .2]], 36), M.marino, .79, yF + 1.8, 0, ven);
  [-.55, .55].forEach((x) => { P(.1, .62, .8, .012, M.marino, x, .45, 0, ven); P(.28, .05, .98, .01, M.marino, x, .185, 0, ven); tornillo(ven, x, .23, .44); });
  pon(torno([[.5, 0], [.66, 0], [.66, .05], [.6, .07], [.57, .24], [.62, .3], [.55, .3], [.5, .2]], 44), M.marino, 0, yF, .42, ven, EN_Z);
  corona(ven, 12, .625, 0, yF, .485, 'z', .7);
  C(.54, .54, .02, 40, .002, M.fondo, 0, yF, .44, ven, EN_Z);
  const rod = gira(ven, 0, yF, .52, 'z', -12);
  toro(.46, .03, 8, 40, M.acero, 0, 0, 0, rod);
  for (let i = 0; i < 9; i++) { const a = i / 9 * VUELTA; P(.34, .028, .13, .008, M.acero, cos(a) * .29, sin(a) * .29, 0, rod, [0, 0, a + .5]); }
  pon(torno([[0, 0], [.13, 0], [.12, .08], [.06, .14], [0, .15]], 28), M.naranja, 0, 0, .02, rod, EN_Z);
  [.2, .38].forEach((r) => toro(r, .01, 6, 36, M.oscuro, 0, yF, .72, ven)); [0, 1].forEach((i) => C(.01, .01, 1.14, 8, .002, M.oscuro, 0, yF, .72, ven, [0, 0, PI / 4 + i * PI2]));
  const mv = grupo(1.5, 0, -.1, ven, PI2);
  P(1.1, .22, .95, .02, M.oscuro, 0, .27, 0, mv);
  motor(mv, 0, .8, 0, .4, .75, M.medio, .38);
  const lb = hypot(1.5, yF - .8), ab = Math.atan2(.8 - yF, 1.5);
  P(lb + .62, .62, .2, .08, M.naranja, .75, (yF + .8) / 2, -.72, ven, [0, 0, ab]);

  if (await respiro()) return desarmar();
  // Tablero que alimenta al ventilador
  const tab = grupo(-5.15, 0, -2.35);
  apoyo(1.9, .9, -5.15, -2.35, .4);
  P(1.9, .14, .86, .02, M.oscuro, 0, .07, 0, tab); P(1.86, 2.35, .8, .04, M.claro, 0, 1.3, 0, tab); P(1.96, .08, .92, .02, M.marino, 0, 2.5, 0, tab);
  [-.465, .465].forEach((x, i) => {
    P(.88, 2.12, .05, .02, M.gris, x, 1.3, .41, tab);
    P(.05, .3, .06, .015, M.negro, x + (i ? -.33 : .33), 1.25, .46, tab);
    for (let k = 0; k < 5; k++) pon(new BoxGeometry(.5, .025, .02), M.oscuro, x, .45 + k * .07, .44, tab);
    P(.5, .3, .03, .012, M.negro, x, 2.02, .44, tab);
    [0, 1, 2].forEach((k) => C(.045, .045, .05, 18, .01, k === 1 ? M.naranja : M.acero, x - .17 + k * .17, 1.7, .45, tab, EN_Z));
  });

  if (await respiro()) return desarmar();
  // Charola de cables: del tablero al ventilador y a los motores
  const xM = -.85, yCh = 3.02, zCh = -3.5;
  [-6.2, -3.3, .9, 5.2].forEach((x) => { P(.12, 3.2, .12, .012, M.marino, x, 1.6, zCh); P(.1, .1, .9, .012, M.marino, x, yCh - .12, zCh); P(.32, .05, .32, .01, M.oscuro, x, .025, zCh); });
  [-.22, .22].forEach((d) => P(11.9, .12, .035, .008, M.acero, -.45, yCh, zCh + .12 + d));
  for (let i = 0; i < 32; i++) pon(new BoxGeometry(.05, .02, .44), M.acero, -6.3 + i * .377, yCh - .03, zCh + .12);
  [-.12, -.02, .08].forEach((d, i) => C(.045, .045, 11.7, 10, .004, i === 1 ? M.naranja : M.hule, -.45, yCh + .03, zCh + .12 + d, 0, EN_X));
  tubo([[5.5, 3.34, -3.68], [-6.4, 3.34, -3.68]], .1, .2, M.tubo);
  // Bajadas de la charola y tubería a ras de piso
  tubo([[-5.15, 2.5, -2.55], [-5.15, yCh, -2.75], [-5.15, yCh, zCh + .12]], .07, .12, M.hule);
  toro(.13, .045, 10, 28, M.naranja, -5.15, 2.68, -2.6, 0, [PI2, 0, 0]);
  tubo([[xM, yCh, zCh + .12], [xM, yCh, -2.3], [xM, 1.5, -1.8]], .05, .25, M.hule);
  tubo([[4.15, yCh, zCh + .12], [4.15, .06, zCh + .12], [4.15, .06, -.75]], .05, .12, M.hule);
  const xD = -3.95 + xV, zD = 1.95 - .48;
  tubo([[xD, yE + 1, zD], [xD, yE + 1.45, zD], [xD, yE + 1.45, .45], [xD, .32, .45], [2.5, .32, .45], [2.5, 0, .45]], .155, .34, M.tubo);
  tubo([[-3.95 + xV + .6, yE, 1.95], [-1.52, yE, 1.95], [-1.52, 0, 1.95]], .17, .34, M.tubo);
  alPiso(-1.52, 1.95); alPiso(2.65, -2.25); alPiso(0, -1.55);
  [-1.2, .6, 1.9].forEach((x) => P(.1, .2, .4, .012, M.oscuro, x, .1, .45));
  apoyo(4.6, .3, -.1, .45, .25);

  if (await respiro()) return desarmar();
  // Unir lo que no se mueve: una pieza por material
  scene.updateMatrixWorld(true);
  const enMundo = (g, v) => g.localToWorld(v.clone());
  function unir(raiz, padre, todo) {
    const porMat = new Map(), inv = new Matrix4().copy(padre.matrixWorld).invert();
    raiz.traverse((o) => { if (!o.isMesh) return; const c = todo || o.material; if (!porMat.has(c)) porMat.set(c, []); porMat.get(c).push(o); });
    const salida = [];
    porMat.forEach((mallas, mt) => {
      const P = [], N = [], I = [], m4 = new Matrix4();
      mallas.forEach((m) => {
        const c = m.geometry.clone().applyMatrix4(m4.multiplyMatrices(inv, m.matrixWorld)), b = P.length / 3, p = c.attributes.position.array, n = c.attributes.normal.array;
        for (let i = 0; i < p.length; i++) { P.push(p[i]); N.push(n[i]); }
        if (c.index) for (let i = 0; i < c.index.count; i++) I.push(b + c.index.array[i]); else for (let i = 0; i < p.length / 3; i++) I.push(b + i);
      });
      salida.push([armar(P, N, I), mt, mallas]);
    });
    return salida;
  }
  const juntar = (raiz) => unir(raiz, raiz).forEach(([g, mt, mallas]) => { mallas.forEach((m) => { m.parent.remove(m); m.geometry.dispose(); }); pon(g, mt, 0, 0, 0, raiz); });
  if (await respiro()) return desarmar();
  // Lo que gira sale de lo fijo; copia del compresor para la imagen térmica
  giros.forEach((g) => scene.attach(g.r));
  const deUna = (g) => unir(g, g, M.gris)[0][0], ejeCom = giros[1].r, gTerm = deUna(com).translate(com.position.x, 0, com.position.z), gEje = deUna(ejeCom);
  juntar(estatico); giros.forEach((g) => juntar(g.r));
  {
    const geo = cil(.036, .036, .06, 6, .008), im = new THREE.InstancedMesh(geo, M.acero, tornillos.length), o = new THREE.Object3D(), m4 = new Matrix4();
    tornillos.forEach(([g, x, y, z, eje, s], i) => { o.position.set(x, y, z); o.rotation.set(eje === 'z' ? PI2 : 0, 0, eje === 'x' ? PI2 : 0); o.scale.setScalar(s); o.updateMatrix(); im.setMatrixAt(i, m4.multiplyMatrices(g.matrixWorld, o.matrix)); });
    im.receiveShadow = true; scene.add(im);
  }

  if (await respiro()) return desarmar();
  // Lo que se ve al medir
  const senal = (hex, extra) => mat.luz(hex, Object.assign({ transparent: true, opacity: 0, depthWrite: false }, extra || {}));
  const suelto = (geo, mt, orden) => { const m = new Mesh(geo, mt); m.renderOrder = orden; scene.add(m); return m; };

  // Anillos del piso, del color de la condición
  const ANILLO = [[-3.95, 1.95, 4.3, 1.9], [.35, 1.75, 3.05, 1.7], [1.5, -1.32, 3.2, 1.3], [3.8, 1.35, 2.7, 2.95], [-2, -1.7, 3.7, 2]].map(([x, z, w, d]) => {
    const r = .34, dentro = new Path(perfil(w - .16, d - .16, r - .05).getPoints(10));
    return [perfil(w, d, r, dentro), perfil(w - .16, d - .16, r - .05)].map((f, i) => { const q = suelto(new THREE.ShapeGeometry(f, 10), senal(0xffffff), 2); q.rotation.x = -PI2; q.position.set(x, .012 - i * .003, z); return q; });
  });
  const cCond = EQUIPOS.map((e) => E.color(e.color)), cNeutro = E.color(0x8fa3b0);

  // Cinta: línea con grueso que mira a la cámara
  const N_C = 150, vA = V3(), vB = V3(), vT = V3(), vL = V3();
  function cinta(ancho, hex) {
    const g = new BufferGeometry(), pos = new Float32Array(N_C * 6), col = new Float32Array(N_C * 8), I = [], c = E.color(hex);
    for (let i = 0; i < N_C; i++) { const k = i / (N_C - 1), a = min(1, k * 9, (1 - k) * 9); for (let q = 0; q < 2; q++) col.set([c.r, c.g, c.b, a], (i * 2 + q) * 4); if (i) I.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2); }
    g.setAttribute('position', new BufferAttribute(pos, 3)); g.setAttribute('color', new BufferAttribute(col, 4)); g.setIndex(I);
    const m = suelto(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, depthWrite: false, depthTest: false, side: THREE.DoubleSide }), 6);
    m.frustumCulled = false;
    return { m, trazar(fn) {
      for (let i = 0; i < N_C; i++) {
        const k = i / (N_C - 1); fn(k, vA); fn(k + .002, vB); vT.subVectors(vB, vA);
        vL.subVectors(camera.position, vA).cross(vT).setLength(ancho / 2);
        pos[i * 6] = vA.x + vL.x; pos[i * 6 + 1] = vA.y + vL.y; pos[i * 6 + 2] = vA.z + vL.z; pos[i * 6 + 3] = vA.x - vL.x; pos[i * 6 + 4] = vA.y - vL.y; pos[i * 6 + 5] = vA.z - vL.z;
      }
      g.attributes.position.needsUpdate = true;
    } };
  }

  if (await respiro()) return desarmar();
  // 1. Vibración: ondas desde el rodamiento y la señal con sus impactos
  const pRod = enMundo(bom, V3(.42, yE, 0)), pSens = enMundo(bom, SENS.clone().add(V3(0, .34, 0)));
  const gAro = new THREE.RingGeometry(.93, 1, 64), aros = [0, 1, 2].map(() => suelto(gAro, senal(TINTA.naranja, { depthTest: false }), 5));
  const onda = cinta(.034, TINTA.naranja);
  const impacto = (u) => { const f = u - floor(u); return exp(-f * 5.5) * sin(f * 38) * (.75 + .25 * sin(floor(u) * VUELTA * 8 / 22)); };

  if (await respiro()) return desarmar();
  // 2. Temperatura: lo caliente es el cople
  const uT = { uA: { value: 0 }, uB: { value: 0 }, uP: { value: 0 }, uCople: { value: enMundo(com, V3(.13, yC, 0)) } };
  const termica = suelto(gTerm, new THREE.ShaderMaterial({
    uniforms: uT, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    vertexShader: 'varying vec3 vP;varying vec3 vN;void main(){vec4 m=modelMatrix*vec4(position,1.);vP=m.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*m;}',
    fragmentShader: `uniform float uA,uB,uP;uniform vec3 uCople;varying vec3 vP;varying vec3 vN;
vec3 pal(float v){vec3 a=vec3(.05,.19,.31),b=vec3(.10,.36,.53),c=vec3(.18,.62,.62),d=vec3(.96,.82,.25),e=vec3(.98,.56,.05),f=vec3(.88,.17,.13);
v=clamp(v,0.,1.)*5.;return v<1.?mix(a,b,v):v<2.?mix(b,c,v-1.):v<3.?mix(c,d,v-2.):v<4.?mix(d,e,v-3.):mix(e,f,v-4.);}
void main(){ if(vP.x<uA||vP.x>uB) discard;
vec3 q=vP-uCople; float h=.16+.1*smoothstep(-.6,.1,q.y);
h+=(.76+.04*uP)*exp(-dot(q*vec3(1.9,1.7,1.5),q*vec3(1.9,1.7,1.5)));
h+=.3*exp(-dot((q-vec3(-.62,.05,0.))*vec3(1.6,2.,1.6),(q-vec3(-.62,.05,0.))*vec3(1.6,2.,1.6)));
h+=.26*exp(-dot((q-vec3(.7,0.,0.))*1.9,(q-vec3(.7,0.,0.))*1.9));
float l=.8+.26*dot(normalize(vN),normalize(vec3(.35,.8,.5)));
gl_FragColor=vec4(pal(h)*l,1.);
float b=min(abs(vP.x-uA),abs(vP.x-uB)); gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(1.),smoothstep(.05,.0,b)*.85);
}` }), 3), termEje = suelto(gEje, termica.material, 3);
  ejeCom.add(termEje);
  const XT = [.35 - 1.7, .35 + 1.75];

  if (await respiro()) return desarmar();
  // 3. Ultrasonido: receptor parabólico en su trípode y el haz desde la válvula
  const pVal = enMundo(vap, V3(.18, yV + .06, .24));
  const pPla = V3(2.5, 1.28, -.86), dir = pVal.clone().sub(pPla), largo = dir.length() - .12; dir.normalize();

  if (await respiro()) return desarmar();
  // 4. Aceite: frasco que se llena en la toma y sube
  const frasco = grupo(0, 0, 0, scene), pToma = enMundo(red, TOMA.clone().add(V3(0, -.44, 0)));
  const vidrio = pon(torno([[0, 0], [.13, 0], [.15, .03], [.15, .3], [.1, .37], [.1, .41]], 32), mat.vidrio(0x9db9c8, { opacity: .2, side: THREE.DoubleSide }), 0, 0, 0, frasco);
  const aceite = C(.132, .132, 1, 32, .004, mat.plastico(0xb86a00, { emissive: E.color(0xb86000), emissiveIntensity: .2, roughness: .3, envMapIntensity: .2 }), 0, 0, 0, frasco);
  const tapa = C(.115, .115, .08, 28, .012, M.marino, 0, .44, 0, frasco), chorro = suelto(cil(.012, .012, 1, 10, .001), senal(0xe08a12), 4);
  vidrio.renderOrder = 5; [vidrio, aceite, tapa].forEach((m) => { m.castShadow = false; });

  if (await respiro()) return desarmar();
  // 5. Energía: las tres fases corren por la charola, del tablero al motor
  const via = ruta([[-5.15, 2.6, -2.55], [-5.15, yCh + .26, -2.75], [-5.15, yCh + .26, zCh + .12], [xM, yCh + .26, zCh + .12], [xM, yCh + .2, -2.3], [xM, 1.55, -1.8]], 0, .25);
  const VIA = via.getSpacedPoints(120), enVia = (k, v) => { const f = lim(k) * 120, i = min(119, floor(f)); return v.copy(VIA[i]).lerp(VIA[i + 1], f - i); };
  const fases = [TINTA.marino, 0x4d86a8, TINTA.naranja].map((h) => cinta(.036, h));

  // Receptor
  (() => {
    const g = grupo(0, 0, 0, scene), cab = grupo(pPla.x, pPla.y, pPla.z, g); cab.lookAt(pVal);
    pon(torno([[.03, 0], [.16, .03], [.26, .09], [.33, .18], [.35, .18], [.27, .07], [.17, .005], [.03, -.03]], 40), M.marino, 0, 0, 0, cab, EN_Z);
    C(.045, .045, .14, 18, .01, M.naranja, 0, 0, .08, cab, EN_Z);
    P(.15, .17, .26, .03, M.naranja, 0, 0, -.16, cab); P(.11, .1, .01, .003, M.negro, 0, .0, -.293, cab);
    C(.05, .05, .12, 18, .01, M.oscuro, pPla.x, pPla.y - .14, pPla.z, g);
    [0, 1, 2].forEach((i) => { const a = i / 3 * VUELTA + .4; pon(E.tubo([[pPla.x, pPla.y - .17, pPla.z], [pPla.x + cos(a) * .17, pPla.y * .42, pPla.z + sin(a) * .17], [pPla.x + cos(a) * .34, .02, pPla.z + sin(a) * .34]], .024), M.oscuro, 0, 0, 0, g); });
    g.updateMatrixWorld(true); juntar(g);
    apoyo(.7, .7, pPla.x, pPla.z, .25);
  })();
  const haz = suelto((() => {
    const g = new THREE.CylinderGeometry(.31, .03, largo, 40, 1, true), n = g.attributes.position.count, c = new Float32Array(n * 4), k = E.color(TINTA.naranja);
    for (let i = 0; i < n; i++) c.set([k.r, k.g, k.b, g.attributes.position.getY(i) > 0 ? .12 : .6], i * 4);
    g.setAttribute('color', new BufferAttribute(c, 4)); return g;
  })(), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }), 4);
  haz.position.copy(pPla).lerp(pVal, .5); haz.quaternion.setFromUnitVectors(V3(0, -1, 0), dir);
  const gFrente = new TorusGeometry(1, .045, 8, 48), frentes = [0, 1, 2, 3].map(() => { const m = suelto(gFrente, senal(TINTA.naranja), 5); m.quaternion.setFromUnitVectors(V3(0, 0, 1), dir); return m; });

  if (await respiro()) return desarmar();
  // Rótulos y panel (html sobre el lienzo)
  const capa = document.createElement('div');
  capa.style.cssText = 'position:absolute;inset:0;pointer-events:none;line-height:1.2';
  capa.innerHTML = EQUIPOS.map((e) => `<div data-r style="position:absolute;left:0;top:0;display:flex;flex-direction:column;align-items:center">
<div style="display:flex;align-items:center;gap:.45em;background:#fff;border-radius:99px;padding:.32em .75em .34em .62em;font-weight:700;white-space:nowrap;box-shadow:0 3px 10px rgba(0,46,70,.24)"><i data-p style="width:.62em;height:.62em;border-radius:50%"></i>${e.tecnica}</div>
<div style="width:1.5px;height:1em;background:#002e46"></div><div style="width:5px;height:5px;margin-top:-1px;border-radius:50%;background:#002e46"></div></div>`).join('') +
    `<div style="position:absolute;right:2.1%;top:3.6%;background:#fff;border-radius:.8em;overflow:hidden;box-shadow:0 8px 26px rgba(0,46,70,.24)">
<div style="display:flex;align-items:center;justify-content:space-between;background:#002e46;color:#fff;padding:.42em .75em .46em;font-weight:800;letter-spacing:.04em"><span>IDAP</span><span style="display:flex;gap:.28em">${EQUIPOS.map(() => '<i data-seg style="width:1.05em;height:.3em;border-radius:2px;background:#fff"></i>').join('')}</span></div>
${EQUIPOS.slice().sort((a, b) => a.renglon - b.renglon).map((e) => `<div data-f style="display:flex;align-items:center;gap:.6em;padding:.3em .75em .34em;border-top:1px solid #e6edf1">
<i data-p style="flex:none;width:.8em;height:.8em;box-sizing:border-box;border-radius:50%"></i>
<span style="flex:1;white-space:nowrap"><b>${e.falla ? e.nombre.replace(/ .*/, '<span data-largo>$&</span>') : e.nombre}</b>${e.falla ? `<span data-falla style="display:flex;justify-content:space-between;gap:1em;position:relative;color:#4b6172"><span data-si>${e.falla}</span><b data-si style="color:#002e46">${e.cuando}</b><span data-no style="position:absolute;left:0;top:0">Por medir</span></span>` : ''}</span>
${e.cuando ? `<b data-si data-corto style="display:none;white-space:nowrap">${e.cuando}</b>` : `<svg data-si width="1.15em" height="1.15em" viewBox="0 0 16 16"><path d="M3 8.6l3.2 3.2L13 5" fill="none" stroke="#0b7f59" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`}
</div>`).join('')}
</div>`;
  marco.appendChild(capa);
  const panel = capa.lastElementChild, rotulos = [...capa.querySelectorAll('[data-r]')], segs = [...capa.querySelectorAll('[data-seg]')];
  const filas = [...capa.querySelectorAll('[data-f]')].map((f) => ({ f, p: f.querySelector('[data-p]'), si: [...f.querySelectorAll('[data-si]')], no: f.querySelector('[data-no]'), falla: f.querySelector('[data-falla]'), corto: f.querySelector('[data-corto]') }));
  // Punto que señala cada rótulo
  const ANCLA = [pSens, enMundo(com, V3(.13, yC + .3, 0)), enMundo(vap, V3(0, yV + 1.05, 0)), V3(), V3()];

  // Cámara: vista general y cinco paradas
  // foco, distancia, giro, altura y corrimiento en el cuadro
  const VISTAS = [
    { f: [-.5, .9, -.1], d: 19.5, a: 18, e: 26, x: -.02, y: .05 },
    { f: [-3.75, 1, 1.95], d: 9.4, a: 27, e: 23, x: -.12, y: .06 },
    { f: [.4, 1.15, 1.75], d: 8.4, a: 24, e: 21, x: -.13, y: .05 },
    { f: [1.4, 1.1, -1.3], d: 6.2, a: 14, e: 25, x: -.12, y: .05 },
    { f: [4, 1, 1.5], d: 7.9, a: 23, e: 21, x: -.07, y: .035 },
    { f: [-2.9, 1.62, -2], d: 11.9, a: 28, e: 24, x: -.12, y: .035 }
  ].map((v) => [...v.f, v.d, v.a, v.e, v.x, v.y]);
  const TRAMOS = [[0, INICIO, 0, 0]];
  for (let i = 0; i < 5; i++) TRAMOS.push([LLEGA(i) - VIAJE, LLEGA(i), i, i + 1]);
  TRAMOS.push([LLEGA(4) + PASO - VIAJE, CICLO - 1, 5, 0]);
  const estado = new Array(8);
  let ancho = 0, alto = 0, tope = 0, fondo = 0, medios = [];
  function mover(t) {
    let T = TRAMOS[0]; for (const q of TRAMOS) if (t >= q[0]) T = q;
    const k0 = lim((t - T[0]) / (T[1] - T[0])), k = k0 * k0 * k0 * (k0 * (k0 * 6 - 15) + 10), A = VISTAS[T[2]], B = VISTAS[T[3]];
    for (let i = 0; i < 8; i++) estado[i] = A[i] + (B[i] - A[i]) * k;
    const [fx, fy, fz, d, a, e, sx, sy] = estado, w = t / CICLO * VUELTA;
    // Deriva lenta y periódica
    const az = (a + sin(w * 3) * 1.6) * PI / 180, el = (e + sin(w * 2 + 1) * .5) * PI / 180, r = d * (1 + .05 * sin(k * PI));
    camera.position.set(fx + sin(az) * cos(el) * r, fy + sin(el) * r, fz + cos(az) * cos(el) * r);
    camera.lookAt(fx, fy, fz);
    camera.setViewOffset(ancho, alto, -sx * ancho, -sy * alto, ancho, alto);
    camera.updateMatrixWorld();
  }

  // Cada cuadro, a partir de t
  const v0 = V3(), v1 = V3(), der = V3(), arr = V3();
  const poner = (el, prop, v) => { const k = '_' + prop; if (el[k] !== v) { el[k] = v; el.style[prop] = v; } };
  function pintar(t) {
    mover(t);
    const w = t / CICLO, enGeneral = 1 - suave(INICIO, INICIO + .7, t) + suave(CICLO - 1.7, CICLO - 1, t);
    der.setFromMatrixColumn(camera.matrixWorld, 0); arr.setFromMatrixColumn(camera.matrixWorld, 1);
    giros.forEach((g) => { g.r.rotation[g.eje] = g.fase + w * g.vueltas * VUELTA; });

    // medida: ya hay lectura; ver: su señal en pantalla
    const medida = [], ver = [], turno = [];
    EQUIPOS.forEach((_, i) => {
      const fuera = 1 - suave(INICIO + .1 + i * .32, INICIO + .55 + i * .32, t);
      medida[i] = fuera + suave(LLEGA(i) + .45, LLEGA(i) + .85, t);
      const s = LLEGA(i) + PASO - VIAJE;
      turno[i] = max(enGeneral, suave(LLEGA(i) - .75, LLEGA(i) - .3, t) * (1 - suave(s + .05, s + .5, t)));
      ver[i] = min(turno[i], fuera + suave(LLEGA(i) - .7, LLEGA(i) + .2, t));
    });

    // Anillos del piso
    ANILLO.forEach((m, i) => {
      const golpe = exp(-pow((t - LLEGA(i) - .85) * 3.2, 2));
      m.forEach((q, j) => { q.material.color.copy(cNeutro).lerp(cCond[i], medida[i]); q.material.opacity = j ? .06 + .08 * medida[i] + .1 * golpe : .55 + .45 * medida[i]; });
    });

    // 1. Vibraciones
    aros.forEach((m, j) => { const f = (w * 22 / 1.1 + j / 3) % 1; m.visible = ver[0] > .01; m.position.copy(pRod); m.quaternion.copy(camera.quaternion); m.scale.setScalar(.34 + f * .62); m.material.opacity = ver[0] * (1 - f) * min(1, f * 6) * .9; });
    onda.m.visible = ver[0] > .01; onda.m.material.opacity = min(1, ver[0] * 1.6);
    if (onda.m.visible) onda.trazar((k, v) => { const s = impacto(k * 4.2 - w * 22) * .34 * min(1, k * 5); return v.copy(pSens).addScaledVector(der, .12 + k * 1.5).addScaledVector(arr, s - .12); });

    // 2. Temperatura: entra y sale barriendo
    const sale = suave(INICIO + .3, INICIO + 1.3, t), entra = suave(LLEGA(1) - .7, LLEGA(1) + .55, t), D = XT[1] - XT[0], esNuevo = t > INICIO + 1.5;
    uT.uA.value = esNuevo ? XT[0] : XT[0] + D * sale; uT.uB.value = esNuevo ? XT[0] + D * entra : XT[1]; uT.uP.value = sin(w * 11 * VUELTA);
    termica.visible = termEje.visible = esNuevo ? entra > 0 : sale < 1;

    // 3. Ultrasonido: los frentes van de la válvula al receptor
    haz.visible = ver[2] > .01; haz.material.opacity = ver[2] * .75;
    frentes.forEach((m, j) => { const f = (w * 22 / 2 + j / 4) % 1; m.visible = ver[2] > .01; m.position.copy(pVal).lerp(pPla, .06 + f * .86); m.scale.setScalar(.05 + .27 * f); m.material.opacity = ver[2] * min(1, f * 7, (1 - f) * 7); });

    // 4. Aceite: se llena bajo el grifo y sube junto al equipo
    const va = 1 - suave(INICIO + 1, INICIO + 1.5, t), a0 = LLEGA(3) - .7, lleno = esNuevo ? suave(a0 + .35, a0 + 1.05, t) : 1, sube = esNuevo ? suave(a0 + 1, a0 + 1.8, t) : 1, esc = esNuevo ? suave(a0, a0 + .35, t) : va;
    frasco.visible = esc > .01; frasco.scale.setScalar(max(.01, esc) * (1 + sube * .55));
    frasco.position.copy(pToma).addScaledVector(der, sube * .3).addScaledVector(arr, sube * .55); frasco.rotation.set(0, sube * .5, 0);
    aceite.scale.y = max(.004, .27 * lleno); aceite.position.y = .015 + .135 * lleno;
    tapa.visible = sube > 0; tapa.position.y = .44 + .3 * (1 - lim(sube * 3)); // se tapa ya lleno
    const cae = suave(a0 + .28, a0 + .36, t) * (1 - suave(a0 + .95, a0 + 1.02, t)); chorro.visible = esNuevo && cae > 0; chorro.material.opacity = cae; chorro.scale.y = .34; chorro.position.copy(pToma).add(v0.set(0, .18, 0));

    // 5. Energía: las tres fases avanzan del tablero al motor
    const largoF = esNuevo ? suave(LLEGA(4) - .7, LLEGA(4) + .6, t) : 1;
    fases.forEach((c, j) => {
      c.m.visible = ver[4] > .01; c.m.material.opacity = ver[4];
      if (c.m.visible) c.trazar((k, v) => { const u = k * largoF; v1.setFromMatrixColumn(camera.matrixWorld, 2).cross(enVia(u + .025, v0).sub(enVia(u - .025, v))).normalize(); return enVia(u, v).addScaledVector(v1, sin((u * 7 - w * 22) * VUELTA + j * VUELTA / 3) * .15 * min(1, u * 9, (1 - u) * 9)); });
    });

    // Energía: en la vista general señala la pinza del tablero; en su parada, el motor
    enGeneral > 0 ? ANCLA[4].set(-5.15, 2.78, -2.6) : ANCLA[4].set(xM, 1.62, -1.8);
    ANCLA[3].copy(frasco.position).addScaledVector(arr, .5 * (1 + sube * .55));

    // Rótulos: los cinco en la vista general; en la ronda, solo el del equipo en turno
    EQUIPOS.forEach((e, i) => {
      const o = turno[i], r = rotulos[i];
      poner(r, 'opacity', o.toFixed(2));
      if (o < .01) return;
      v0.copy(ANCLA[i]).project(camera);
      const x = (v0.x + 1) / 2 * ancho, y = (1 - v0.y) / 2 * alto;
      r.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`;
      // La pastilla se recorre; su punto se queda en el equipo
      poner(r.firstElementChild, 'transform', `translateX(${-(lim(x + medios[i] - tope, 0, medios[i] - 7) * suave(fondo + 50, fondo + 25, y)).toFixed(1)}px)`);
      const p = r._p || (r._p = r.querySelector('[data-p]'));
      poner(p, 'background', e.color); poner(p, 'opacity', max(.25, medida[i]).toFixed(2));
    });

    // Panel: cada renglón se renueva cuando le toca
    EQUIPOS.forEach((e, i) => {
      const q = filas[e.renglon], m = lim(medida[i]), golpe = exp(-pow((t - LLEGA(i) - .85) * 2.6, 2));
      q.si.forEach((s) => poner(s, 'opacity', m.toFixed(2)));
      if (q.no) poner(q.no, 'opacity', (1 - m).toFixed(2));
      poner(q.p, 'background', m > .5 ? e.color : '#fff'); poner(q.p, 'boxShadow', m > .5 ? 'none' : 'inset 0 0 0 1.5px #8fa3b0');
      poner(q.f, 'backgroundColor', `rgba(252,159,1,${(golpe * .2).toFixed(3)})`);
      poner(segs[i], 'opacity', (.25 + .75 * m).toFixed(2));
    });
    renderer.render(scene, camera);
  }

  if (await respiro()) return desarmar();
  // Tamaño
  let ahoraT = 0;
  function ajustar() {
    const w = marco.clientWidth, h = marco.clientHeight;
    if (!w || !h || (w === ancho && h === alto)) return;
    ancho = w; alto = h;
    renderer.setPixelRatio(min(devicePixelRatio || 1, 1.75)); renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    capa.style.fontSize = lim(10.5 + (w - 470) / 210, 10.5, 12) + 'px';
    const chico = w < 560;
    capa.querySelectorAll('[data-largo]').forEach((q) => { q.style.display = chico ? 'none' : ''; });
    filas.forEach((q) => { if (q.falla) { q.falla.style.display = chico ? 'none' : 'flex'; q.corto.style.display = chico ? 'inline' : 'none'; } });
    // Límite de los rótulos para no meterse bajo el panel
    tope = panel.offsetLeft - 6; fondo = panel.offsetTop + panel.offsetHeight; medios = rotulos.map((r) => r.offsetWidth / 2);
    pintar(ahoraT);
  }
  renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
  if (await compilarPorPartes(renderer, scene, camera, respiro)) return desarmar();
  ajustar();
  const obsTam = new ResizeObserver(ajustar);
  obsTam.observe(marco);

  // Reloj: se detiene fuera de pantalla y sigue donde iba
  let raf = 0, previo = null, enPantalla = true;
  const seVe = () => { const r = marco.getBoundingClientRect(); return r.bottom > 0 && r.top < window.innerHeight && r.width > 0; };
  function cuadro(ms) {
    raf = 0;
    if (!enPantalla || document.hidden) { previo = null; return; }
    if (previo !== null) ahoraT = (ahoraT + max(0, ms - previo) / 1000) % CICLO;
    previo = ms;
    pintar(ahoraT);
    raf = requestAnimationFrame(cuadro);
  }
  const seguir = () => { if (!raf && enPantalla && !document.hidden) { previo = null; raf = requestAnimationFrame(cuadro); } };
  const alCambiar = () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else seguir(); };
  const obsVer = new IntersectionObserver((e) => { enPantalla = e[e.length - 1].isIntersecting; if (enPantalla) seguir(); });
  let guardia = 0;
  if (!quieto) {
    obsVer.observe(marco);
    // Salvaguarda: si el observador se equivoca, la posición real manda
    guardia = setInterval(() => { if (!enPantalla && seVe()) { enPantalla = true; seguir(); } }, 1200);
    document.addEventListener('visibilitychange', alCambiar);
    seguir();
  }
  if (opciones.medir) window.__info = () => ({ llamadas: renderer.info.render.calls, triangulos: renderer.info.render.triangles });

  return () => {
    cancelAnimationFrame(raf); clearInterval(guardia);
    obsTam.disconnect(); obsVer.disconnect();
    document.removeEventListener('visibilitychange', alCambiar);
    if (opciones.medir) delete window.__info;
    E.limpiar();
    renderer.dispose();
    if (renderer.forceContextLoss) renderer.forceContextLoss();
    marco.remove();
  };
}

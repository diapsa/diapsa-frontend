/**
 * "La planta": una maqueta completa que se explora. Nueve
 * equipos; al elegir uno la cámara se acerca, los demás se quedan en gris
 * azulado, los que estorban se quitan, y sobre el equipo se dibuja la técnica
 * elegida.
 *
 * El motor, la bomba, el compresor, el reductor y el ventilador vienen de
 * lib/escena-hero-ronda.js, y el transformador de lib/escena-dga.js; el resto
 * (caldera, cuarto eléctrico, techo solar, dron, subestación y registro de
 * tierras) es de aquí.
 *
 * Recibe THREE (r128), el contenedor y { marcos, pines, rotulo, linea,
 * alElegir, alPasar }. `marcos` son dos elementos del DOM: el hueco donde va la planta
 * completa y el hueco donde va el equipo elegido. El lienzo ocupa todo el
 * contenedor y la cámara encuadra en esos huecos, así el diseño manda.
 *
 * Solo dibuja si está en pantalla. En reposo va a la mitad de cuadros, y con
 * movimiento reducido solo dibuja cuando algo cambia.
 */
/* eslint-disable */
import { crearEstudio, TINTA } from '@/lib/escena-estudio';
import { compilarPorPartes, crearRespiro } from '@/lib/respiro';

/** Encuadres: foco, distancia, giro y altura (grados). */
const VISTAS = {
  general: { f: [.25, .3, .1], d: 43.5, a: 27, e: 31 },
  bomba: { f: [-5.2, .95, 3.5], d: 13.2, a: 24, e: 21 },
  compresor: { f: [.15, 1.2, 3.9], d: 12.8, a: 26, e: 20 },
  reductor: { f: [4, .95, 3.0], d: 12.5, a: 34, e: 23 },
  ventilador: { f: [1.95, 1.55, -.6], d: 14.8, a: 24, e: 27 },
  vapor: { f: [-5.6, 1.35, -.6], d: 15, a: 22, e: 22 },
  tableros: { f: [-5.6, 1.6, -3.9], d: 15.5, a: 37, e: 21 },
  subestacion: { f: [5.8, 2.55, -3.7], d: 19.4, a: 30, e: 20 },
  solar: { f: [-5.5, 3.9, -3.9], d: 17.5, a: 30, e: 31 },
  tierras: { f: [7.5, -.1, 4.7], d: 12, a: 34, e: 17 }
};
/** Al acercarse a cada equipo, los vecinos que le quedarían encima o pegados. */
const ESTORBAN = {
  reductor: ['ventilador', 'tierras'],
  ventilador: ['compresor', 'reductor'],
  vapor: ['bomba', 'compresor'],
  tableros: ['vapor', 'bomba', 'compresor'],
  solar: ['vapor']
};
const REF = { general: 1.62, cerca: 1.18 };

/** Se arma por partes para no trabar la página; `op.cancelada` la detiene a medio armar y entonces regresa null. */
export async function montarPlanta(THREE, contenedor, op) {
  const respiro = crearRespiro(op.cancelada);
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const { Mesh, Group, BufferAttribute, BufferGeometry, BoxGeometry, TorusGeometry, Shape, Path, Matrix4 } = THREE;
  const { sin, cos, min, max, exp, floor, hypot, abs, sqrt, asin } = Math;
  const PI = Math.PI, PI2 = PI / 2, VUELTA = PI * 2;
  const lim = (x, a = 0, b = 1) => min(b, max(a, x));
  const suave = (a, b, x) => { const k = lim((x - a) / (b - a)); return k * k * (3 - 2 * k); };
  const mezcla = (a, b, k) => a + (b - a) * k;
  const par = (f) => [-1, 1].forEach(f);
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

  // ---------- Lienzo ----------
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  const lienzo = renderer.domElement;
  lienzo.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:pan-y';
  lienzo.setAttribute('aria-hidden', 'true');
  contenedor.appendChild(lienzo);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(20, 1.6, 2, 120);

  // ---------- Materiales y atajos ----------
  const E = crearEstudio(THREE, renderer, scene, { mitad: 11.5, alto: 15, foco: [0, 0, 0], mapa: 2048, sombra: .26, luz: 1.25 });
  const { mat, caja, cil, torno } = E;
  const desarmar = () => { E.limpiar(); renderer.dispose(); if (renderer.forceContextLoss) renderer.forceContextLoss(); lienzo.remove(); return null; };
  // La mancha de apoyo es del equipo que se está armando: se va con él
  const apoyo = (...q) => { const m = E.apoyo(...q); en.apoyos.push([m, m.material.opacity]); return m; };
  const EN_X = [0, 0, -PI2], EN_Z = [PI2, 0, 0];
  const M = {
    acero: mat.acero(), oscuro: mat.aceroOscuro(), laton: mat.laton(), cobre: mat.cobre(), hule: mat.hule(),
    marino: mat.pintura(0x0a3a56), medio: mat.pintura(TINTA.medio), gris: mat.pintura(0x9dabb6), claro: mat.pintura(0xa9b5be), blanco: mat.pintura(0xc9d2d8),
    tubo: mat.pintura(0x93a6b3), naranja: mat.pintura(TINTA.naranja), concreto: mat.mate(0xa3afb8), negro: mat.plastico(0x11191e), fondo: mat.mate(0x0d2331),
    porcelana: mat.porcelana(0xa79f94), celda: mat.pintura(0x0c3a5e, { roughness: .22, envMapIntensity: .9 }), verde: mat.pintura(0x3f7f78),
    aceite: mat.plastico(0xa85400, { emissive: E.color(0xb45f00), emissiveIntensity: .22, roughness: .35, envMapIntensity: .06 })
  };
  const LOSA = 0xa3adb5;

  // Cada equipo: su grupo, sus materiales propios (para poder apagarlo) y su tornillería
  const EQ = {};
  let en = null; // el equipo que se está armando
  function equipo(id, x, z) {
    const g = new Group(); g.position.set(x, 0, z); scene.add(g);
    en = EQ[id] = { id, g, mats: new Map(), tornillos: [], giros: [], apoyos: [], apaga: 0, oculta: 0 };
    return g;
  }
  const pon = (geo, mt, x, y, z, padre, giro) => E.pieza(geo, mt, x, y, z, padre || en.g, giro);
  const grupo = (x, y, z, padre, giro) => { const g = new Group(); g.position.set(x, y, z); if (giro) g.rotation.y = giro; (padre || en.g).add(g); return g; };
  const toro = (r, g, a, b, ...q) => pon(new TorusGeometry(r, g, a, b), ...q);
  const P = (w, h, d, r, ...q) => pon(caja(w, h, d, r), ...q), C = (a, b, h, s, c, ...q) => pon(cil(a, b, h, s, c), ...q);
  const B = (w, h, d, ...q) => pon(new BoxGeometry(w, h, d), ...q);
  const tornillo = (g, x, y, z, eje, s) => en.tornillos.push([g, x, y, z, eje || 'y', s || 1]);
  const corona = (g, n, r, x, y, z, eje, s) => { for (let i = 0; i < n; i++) { const a = (i + .5) / n * VUELTA, c = cos(a) * r, d = sin(a) * r; if (eje === 'x') tornillo(g, x, y + c, z + d, eje, s); else if (eje === 'z') tornillo(g, x + c, y + d, z, eje, s); else tornillo(g, x + c, y, z + d, eje, s); } };

  // Tubería con codos
  function ruta(puntos, giro) {
    const c = new THREE.CurvePath(), p = puntos.map((q) => V3(q[0], q[1], q[2]));
    let a = p[0];
    for (let i = 1; i < p.length; i++) {
      if (i === p.length - 1) { c.add(new THREE.LineCurve3(a, p[i])); break; }
      const e = p[i].clone().add(p[i - 1].clone().sub(p[i]).setLength(giro)), s = p[i].clone().add(p[i + 1].clone().sub(p[i]).setLength(giro));
      c.add(new THREE.LineCurve3(a, e)); c.add(new THREE.QuadraticBezierCurve3(e, p[i].clone(), s)); a = s;
    }
    return c;
  }
  const tubo = (puntos, radio, giro, mt, g) => { const c = ruta(puntos, giro); return pon(new THREE.TubeGeometry(c, Math.ceil(c.getLength() / .1), radio, 12, false), mt, 0, 0, 0, g); };
  const cable = (puntos, r, mt, g) => pon(E.tubo(puntos, r), mt, 0, 0, 0, g);
  const brida = (g, x, y, z, r, mt, giro) => C(r, r, .1, 28, .012, mt, x, y, z, g, giro);
  const alPiso = (g, x, z) => C(.28, .28, .05, 28, .01, M.oscuro, x, .025, z, g);

  // ---------- Piezas de La ronda ----------
  function motor(g, x, y, z, R, L, mt, base) {
    C(R * .9, R * .9, L, 36, .01, mt, x, y, z, g, EN_X);
    for (let i = 0; i < 28; i++) {
      const a = i / 28 * VUELTA; if (cos(a) > .94 || cos(a) < -.82) continue;
      B(L * .95, R * .2, R * .055, mt, x, y + cos(a) * R * .95, z + sin(a) * R * .95, g, [a, 0, 0]);
    }
    par((s) => C(R * 1.09, R * 1.09, R * .24, 36, .02, mt, x + s * L / 2, y, z, g, EN_X));
    pon(torno([[0, 0], [R, 0], [R * .78, R * .16], [R * .46, R * .2], [R * .42, R * .34], [0, R * .34]], 32), mt, x + L / 2 + R * .1, y, z, g, EN_X);
    pon(torno([[0, 0], [R * .7, 0], [R * .98, R * .14], [R * 1.03, R * .56], [0, R * .56]], 36), M.marino, x - L / 2 - R * .66, y, z, g, EN_X);
    [.3, .6].forEach((q) => toro(R * q, R * .03, 6, 24, M.oscuro, x - L / 2 - R * .67, y, z, g, [0, PI2, 0]));
    corona(g, 8, R * .95, x + L / 2 + R * .14, y, z, 'x', .8);
    P(R * .9, R * .34, R * .7, .02, mt, x, y + R * 1, z, g);
    P(R * 1.15, R * .5, R * 1, .03, M.claro, x, y + R * 1.36, z, g);
    P(R * 1.25, R * .1, R * 1.1, .012, M.claro, x, y + R * 1.64, z, g);
    par((s) => {
      P(R * .55, y - base, R * 1.7, .03, mt, x + s * L * .34, (y + base) / 2, z, g);
      P(R * .62, .06, R * 2.35, .015, mt, x + s * L * .34, base + .03, z, g);
      par((q) => tornillo(g, x + s * L * .34, base + .08, z + q * R * 1.03));
    });
    P(R * .85, R * .5, .015, .003, M.acero, x, y + R * .1, z + R * 1.06, g);
  }
  function base(g, w, d) {
    P(w + .24, .12, d + .24, .03, M.concreto, 0, .06, 0, g);
    P(w, .05, d, .012, M.oscuro, 0, .145, 0, g);
    P(w - .06, .12, d - .16, .01, M.oscuro, 0, .22, 0, g);
    P(w, .04, d, .012, M.oscuro, 0, .3, 0, g);
    for (let i = 0; i < 4; i++) par((s) => tornillo(g, (i / 3 - .5) * (w - .3), .19, s * (d / 2 - .045)));
    return .32;
  }
  function guarda(g, x0, x1, y, z, r, piso) {
    [x0, (x0 + x1) / 2, x1].forEach((x) => pon(new TorusGeometry(r, .022, 6, 22, PI), M.naranja, x, y, z, g, [0, PI2, 0]));
    for (let i = 0; i < 8; i++) { const a = i / 7 * PI; B(x1 - x0, .018, .018, M.naranja, (x0 + x1) / 2, y + sin(a) * r, z + cos(a) * r, g); }
    par((s) => P(x1 - x0 + .05, y - piso, .03, .003, M.naranja, (x0 + x1) / 2, (y + piso) / 2, z + s * r, g));
  }
  // Lo que gira, en vueltas por segundo
  const gira = (g, x, y, z, eje, vel, fase) => { const r = grupo(x, y, z, g); en.giros.push({ r, eje, vel, fase: fase || 0 }); return r; };
  function cople(g, x, y, z, vel) {
    const r = gira(g, x, y, z, 'x', vel);
    C(.07, .07, .66, 18, .01, M.acero, 0, 0, 0, r, EN_X);
    [-.1, .1].forEach((d) => C(.19, .19, .08, 28, .012, M.acero, d, 0, 0, r, EN_X));
    C(.15, .15, .13, 24, .02, M.marino, 0, 0, 0, r, EN_X);
    for (let i = 0; i < 6; i++) { const a = i / 6 * VUELTA; C(.028, .028, .34, 6, .004, M.laton, 0, cos(a) * .145, sin(a) * .145, r, EN_X); }
  }
  function armar(P, N, I) {
    const g = new BufferGeometry(); g.setIndex(I);
    return g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)).setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  }
  function voluta(r0, r1, alto, ancho, canto) {
    const c = [];
    for (let i = 0; i <= 48; i++) { const a = (42 + 318 * i / 48) * PI / 180, r = r0 + (r1 - r0) * i / 48; c.push([cos(a) * r, sin(a) * r]); }
    for (let i = 1; i <= 3; i++) c.push([r1, alto * i / 3]);
    for (let i = 0; i <= 2; i++) c.push([r1 * .5, alto - i * (alto - r0 * .75) / 3]);
    const n = c.length, P = [], N = [], I = [], sec = [];
    const nm = c.map((_, i) => { const a = c[(i + n - 1) % n], b = c[(i + 1) % n], l = hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; });
    for (let k = 0; k <= 5; k++) sec.push([-PI2 + k / 5 * PI2, canto - ancho / 2]);
    for (let k = 0; k <= 5; k++) sec.push([k / 5 * PI2, ancho / 2 - canto]);
    const enc = (i, f) => { const d = canto * (cos(f) - 1); return [c[i][0] + nm[i][0] * d, c[i][1] + nm[i][1] * d]; };
    sec.forEach(([f, z]) => c.forEach((_, i) => { const p = enc(i, f); P.push(p[0], p[1], z + canto * sin(f)); N.push(nm[i][0] * cos(f), nm[i][1] * cos(f), sin(f)); }));
    for (let k = 0; k < sec.length - 1; k++) for (let i = 0; i < n; i++) { const a = k * n + i, b = k * n + (i + 1) % n; I.push(a, b, a + n, b, b + n, a + n); }
    par((s) => {
      const b = P.length / 3, cara = c.map((_, i) => new THREE.Vector2(...enc(i, PI2)));
      cara.forEach((p) => { P.push(p.x, p.y, s * ancho / 2); N.push(0, 0, s); });
      THREE.ShapeUtils.triangulateShape(cara, []).forEach((t) => I.push(b + t[0], b + t[s > 0 ? 1 : 2], b + t[s > 0 ? 2 : 1]));
    });
    return armar(P, N, I);
  }
  const perfil = (w, h, r, hueco) => {
    const s = new Shape(), a = w / 2, b = h / 2;
    [[1, -1], [1, 1], [-1, 1], [-1, -1]].forEach(([p, q], i) => s.absarc(p * (a - r), q * (b - r), r, (i - 1) * PI2, i * PI2)); s.closePath();
    if (hueco) s.holes.push(hueco);
    return s;
  };

  if (await respiro()) return desarmar();
  // ---------- El terreno ----------
  equipo('entorno', 0, 0);
  const entorno = EQ.entorno;
  P(18.4, .22, 12.4, .05, mat.mate(LOSA, { envMapIntensity: .5 }), 0, -.11, 0).castShadow = false;
  const tierra = mat.mate(0x3f6076, { envMapIntensity: .35 }), tierra2 = mat.mate(0x2c4d63, { envMapIntensity: .35 });
  // Bajo la losa, el terreno; en la esquina de tierras se deja ver el corte
  [[15.3, 12.2, -1.45, 0], [2.95, 9.3, 7.68, -1.45]].forEach(([w, d, x, z]) => { B(w, .34, d, tierra, x, -.39, z); B(w - .02, .26, d - .02, tierra2, x, -.69, z); });
  const lineaPiso = mat.mate(TINTA.naranja), lineaClara = mat.mate(0xd4dbe0);
  const raya = (w, d, x, z, mt) => { const m = pon(new THREE.PlaneGeometry(w, d), mt || lineaPiso, x, .006, z, 0, [-PI2, 0, 0]); m.castShadow = false; return m; };
  // Pasillo entre las dos hileras
  raya(17.2, .07, -.1, 2.05); raya(12.1, .07, -2.65, 1.05);
  for (let i = 0; i < 9; i++) raya(.62, .05, -7.9 + i * 1.32, 1.55, lineaClara);
  // Ducto de barras: de la subestación al cuarto eléctrico
  P(5.9, .22, .34, .02, M.claro, .35, 2.35, -5.05); [-1.8, .1, 2].forEach((x) => { P(.1, 2.25, .1, .012, M.marino, x, 1.12, -5.05); P(.3, .04, .3, .01, M.oscuro, x, .02, -5.05); });
  for (let i = 0; i < 6; i++) P(.05, .28, .4, .01, M.oscuro, -2.2 + i * 1.02, 2.35, -5.05);

  if (await respiro()) return desarmar();
  // ---------- 1. Motor y bomba ----------
  const bom = equipo('bomba', -5.35, 3.75);
  const yB = base(bom, 3.7, 1.15), yE = .98;
  motor(bom, -1.05, yE, 0, .45, 1, M.medio, yB);
  cople(bom, -.02, yE, 0, .62); guarda(bom, -.24, .2, yE, 0, .29, yB);
  pon(torno([[0, 0], [.17, 0], [.19, .04], [.28, .05], [.31, .08], [.31, .22], [.28, .25], [.22, .28], [.22, .46], [.28, .5], [.31, .53], [.31, .67], [.28, .7], [0, .72]], 36), M.gris, .24, yE, 0, bom, EN_X);
  corona(bom, 6, .245, .285, yE, 0, 'x', .8);
  P(.28, .42, .26, .03, M.gris, .6, yB + .24, 0, bom); P(.36, .06, .74, .015, M.gris, .6, yB + .03, 0, bom);
  C(.06, .06, .05, 20, .008, M.laton, .6, yE - .03, .225, bom, EN_Z);
  [-.3, .3].forEach((z) => tornillo(bom, .6, yB + .08, z));
  pon(torno([[.22, 0], [.27, .02], [.42, .13], [.46, .14], [.46, .2], [0, .2]], 36), M.marino, .93, yE, 0, bom, EN_X);
  const xV = 1.33;
  pon(voluta(.48, .64, .86, .42, .12), M.marino, xV, yE, 0, bom, [0, PI2, 0]);
  P(.3, .3, .6, .03, M.marino, xV, yB + .15, 0, bom); P(.34, .06, .92, .015, M.marino, xV, yB + .03, 0, bom);
  [-.38, .38].forEach((z) => tornillo(bom, xV, yB + .08, z));
  pon(torno([[0, 0], [.4, 0], [.4, .05], [.3, .07], [.22, .14], [.2, .28], [0, .28]], 36), M.marino, xV + .2, yE, 0, bom, EN_X);
  corona(bom, 10, .35, xV + .265, yE, 0, 'x', .8);
  [[M.marino, 0], [M.tubo, .11]].forEach(([m, d]) => { brida(bom, xV + .5 + d, yE, 0, .28, m, EN_X); brida(bom, xV, yE + .88 + d, -.48, .27, m); });
  corona(bom, 8, .225, xV + .67, yE, 0, 'x', .8); corona(bom, 8, .215, xV, yE + 1.05, -.48, 'y', .8);
  C(.1, .11, .05, 6, .008, M.acero, .4, yE + .32, 0, bom); C(.1, .1, .17, 24, .014, M.naranja, .4, yE + .43, 0, bom);
  pon(torno([[0, 0], [.1, 0], [.1, .05], [.07, .1], [0, .12]], 24), M.claro, .4, yE + .52, 0, bom);
  tubo([[xV, yE + 1, -.48], [xV, yE + 1.45, -.48], [xV, yE + 1.45, -1.45], [xV, 0, -1.45]], .155, .34, M.tubo, bom); alPiso(bom, xV, -1.45);
  tubo([[xV + .6, yE, 0], [2.43, yE, 0], [2.43, 0, 0]], .17, .34, M.tubo, bom); alPiso(bom, 2.43, 0);
  apoyo(4, 1.5, -5.35, 3.75, .4);

  if (await respiro()) return desarmar();
  // ---------- 2. Compresor ----------
  const com = equipo('compresor', -.1, 3.95);
  const yT = .72, yP = 1.3, yC = yP + .44;
  pon(torno([[0, -1.3], [.2, -1.28], [.38, -1.2], [.47, -1.08], [.5, -.95], [.5, .95], [.47, 1.08], [.38, 1.2], [.2, 1.28], [0, 1.3]], 40), M.claro, 0, yT, 0, com, EN_X);
  [-.95, .95].forEach((x) => { C(.512, .512, .05, 40, .01, M.gris, x, yT, 0, com, EN_X); });
  [-.75, .75].forEach((x) => { P(.12, .5, .8, .02, M.marino, x, .27, 0, com); P(.3, .05, 1.05, .015, M.marino, x, .025, 0, com); [-.43, .43].forEach((z) => tornillo(com, x, .07, z)); P(.1, .24, .6, .01, M.marino, x, yP - .14, 0, com); });
  P(2.5, .07, .86, .02, M.marino, 0, yP - .035, 0, com);
  motor(com, -.64, yC, 0, .36, .78, M.medio, yP);
  cople(com, .12, yC, 0, .74); guarda(com, -.02, .28, yC, 0, .26, yP);
  P(.72, .66, .66, .09, M.gris, .72, yP + .36, 0, com);
  for (let i = 0; i < 6; i++) B(.05, .56, .72, M.gris, .5 + i * .09, yP + .38, 0, com);
  C(.24, .24, .06, 28, .012, M.gris, .35, yC, 0, com, EN_X);
  C(.2, .2, .3, 28, .03, M.negro, .72, yP + .92, 0, com); C(.23, .23, .05, 28, .015, M.naranja, .72, yP + 1.08, 0, com);
  pon(cil(.1, .1, .1, 18), M.gris, .72, yP + .73, 0, com);
  tubo([[1.05, yP + .4, 0], [1.42, yP + .4, 0], [1.42, yT + .1, 0], [1.2, yT + .1, 0]], .05, .12, M.acero, com);
  tubo([[-.2, yT, -.45], [-.2, yT, -.95], [-.2, 0, -.95]], .07, .16, M.acero, com);
  // Manómetro y válvula de seguridad del tanque
  C(.02, .02, .2, 10, .003, M.acero, -.2, yT + .22, .47, com, [.6, 0, 0]); C(.12, .12, .05, 26, .01, M.oscuro, -.2, yT + .3, .56, com, EN_Z); C(.1, .1, .01, 26, .002, M.blanco, -.2, yT + .3, .59, com, EN_Z); B(.012, .08, .008, M.naranja, -.18, yT + .32, .6, com, [0, 0, -.6]);
  apoyo(2.9, 1.2, -.1, 3.95, .4);

  if (await respiro()) return desarmar();
  // ---------- 3. Reductor, con ventana, y su motor atrás ----------
  const red = equipo('reductor', 4.15, 3.95);
  P(2.3, .16, 1.2, .03, M.concreto, 0, .08, 0, red);
  const yR = .98, GX = -.36, PX = .4;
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
  [-.55, .55].forEach((x) => toro(.075, .024, 8, 20, M.acero, x, yR + .8, 0, red));
  pon(cil(.07, .07, .1, 18), M.laton, 0, yR + .77, 0, red);
  const engrane = (z, r, mt, g) => {
    const s = new Shape(), h = .05;
    for (let i = 0; i < z; i++) [[-.29, -h], [-.13, h * .75], [.13, h * .75], [.29, -h]].forEach(([f, d], k) => { const a = (i + f) / z * VUELTA, q = r + d; s[i || k ? 'lineTo' : 'moveTo'](cos(a) * q, sin(a) * q); });
    s.closePath();
    [0, 1, 2, 3, 4, 5].forEach((i) => { if (z < 20) return; const p = new Path(), a = i / 6 * VUELTA; p.absarc(cos(a) * r * .58, sin(a) * r * .58, r * .17, 0, VUELTA); s.holes.push(p); });
    pon(alma(s, .16, .008), mt, 0, 0, 0, g); C(r * .3, r * .3, .24, 24, .015, M.oscuro, 0, 0, .01, g, EN_Z); C(r * .15, r * .15, .32, 18, .01, M.acero, 0, 0, .01, g, EN_Z);
  };
  const bano = new Shape(); bano.absarc(GX, 0, .53, PI + asin(.3 / .53), PI * 1.5); bano.absarc(PX, 0, .36, -PI2, -asin(.3 / .36)); bano.closePath();
  const charco = pon(alma(bano, .01), mat.vidrio(0xc77700, { opacity: .62 }), 0, yR, .38, scene);
  charco.castShadow = false; charco.position.add(red.position);
  // 30 y 18 dientes, con el piñón corrido medio diente
  engrane(30, .473, M.laton, gira(red, GX, yR, .24, 'z', .24));
  engrane(18, .284, M.acero, gira(red, PX, yR, .24, 'z', -.4, PI / 18));
  const mr = grupo(PX, 0, -.45, red, -PI2);
  P(1.5, .3, .95, .02, M.oscuro, -.95, .15, 0, mr); C(.3, .3, .3, 28, .02, M.marino, -.1, yR, 0, mr, EN_X);
  motor(mr, -.85, yR, 0, .42, .85, M.medio, .3);
  C(.045, .045, .26, 16, .006, M.laton, 1.05, .52, .2, red, EN_X); C(.035, .035, .14, 14, .006, M.laton, 1.18, .46, .2, red); P(.18, .025, .05, .006, M.naranja, 1.12, .59, .2, red);
  apoyo(2.3, 1.2, 4.15, 3.95, .4); apoyo(1.1, 1.6, 4.55, 2.6, .3);

  if (await respiro()) return desarmar();
  // ---------- 4. Ventilador centrífugo ----------
  const ven = equipo('ventilador', 1.35, -.75);
  const yF = 1.32;
  P(3.3, .16, 1.6, .03, M.concreto, .35, .08, 0, ven);
  pon(voluta(.78, 1.06, 1.24, .86, .05), M.tubo, 0, yF, 0, ven);
  P(.68, .07, 1, .012, M.gris, .79, yF + 1.23, 0, ven);
  pon(torno([[.3, 0], [.33, .04], [.3, .08], [.33, .12], [.3, .16]], 32), M.hule, .79, yF + 1.26, 0, ven);
  C(.29, .29, .54, 32, .005, M.claro, .79, yF + 1.68, 0, ven); C(.33, .33, .05, 32, .01, M.marino, .79, yF + 1.44, 0, ven);
  for (let i = 0; i < 4; i++) { const a = (i + .5) * PI2; pon(cil(.014, .014, .24, 8), M.acero, .79 + cos(a) * .27, yF + 2.02, sin(a) * .27, ven); par((s) => tornillo(ven, .55 + i * .16, yF + 1.28, s * .45, 'y', .7)); }
  pon(torno([[0, 0], [.44, 0], [.44, .03], [.06, .2], [0, .2]], 32), M.marino, .79, yF + 2.1, 0, ven);
  [-.55, .55].forEach((x) => { P(.1, .62, .8, .012, M.marino, x, .45, 0, ven); P(.28, .05, .98, .01, M.marino, x, .185, 0, ven); tornillo(ven, x, .23, .44); });
  pon(torno([[.5, 0], [.66, 0], [.66, .05], [.6, .07], [.57, .24], [.62, .3], [.55, .3], [.5, .2]], 40), M.marino, 0, yF, .42, ven, EN_Z);
  corona(ven, 12, .625, 0, yF, .485, 'z', .7);
  C(.54, .54, .02, 36, .002, M.fondo, 0, yF, .44, ven, EN_Z);
  const rod = gira(ven, 0, yF, .52, 'z', -.5);
  toro(.46, .03, 8, 36, M.acero, 0, 0, 0, rod);
  for (let i = 0; i < 9; i++) { const a = i / 9 * VUELTA; P(.34, .028, .13, .003, M.acero, cos(a) * .29, sin(a) * .29, 0, rod, [0, 0, a + .5]); }
  pon(torno([[0, 0], [.13, 0], [.12, .08], [.06, .14], [0, .15]], 24), M.naranja, 0, 0, .02, rod, EN_Z);
  [.2, .38].forEach((r) => toro(r, .01, 6, 32, M.oscuro, 0, yF, .72, ven)); [0, 1].forEach((i) => C(.01, .01, 1.14, 8, .002, M.oscuro, 0, yF, .72, ven, [0, 0, PI / 4 + i * PI2]));
  const mv = grupo(1.5, 0, -.1, ven, PI2);
  P(1.1, .22, .95, .02, M.oscuro, 0, .27, 0, mv);
  motor(mv, 0, .8, 0, .4, .75, M.medio, .38);
  const lb = hypot(1.5, yF - .8), ab = Math.atan2(.8 - yF, 1.5);
  P(lb + .62, .62, .2, .08, M.naranja, .75, (yF + .8) / 2, -.72, ven, [0, 0, ab]);
  apoyo(3.2, 1.7, 1.7, -.75, .4);

  if (await respiro()) return desarmar();
  // ---------- 5. Vapor: caldera, válvula y trampa ----------
  const vap = equipo('vapor', -4.6, -.55);
  const yV = .95, cx = -3;
  C(.98, .98, .16, 44, .02, M.concreto, cx, .08, 0, vap);
  pon(torno([[0, 0], [.72, 0], [.76, .04], [.76, 1.95], [.7, 2.12], [.5, 2.27], [.22, 2.34], [0, 2.35]], 48), M.blanco, cx, .3, 0, vap);
  [.55, 1.35, 2.1].forEach((y) => C(.772, .772, .05, 48, .006, M.acero, cx, y, 0, vap));
  for (let i = 0; i < 4; i++) { const a = i * PI2 + .4; P(.12, .3, .12, .01, M.marino, cx + cos(a) * .6, .22, sin(a) * .6, vap); }
  // Quemador, mirilla y chimenea
  C(.27, .27, .22, 32, .02, M.marino, cx + .2, .85, .8, vap, [PI2, 0, 0]); C(.2, .2, .3, 28, .03, M.naranja, cx + .2, .85, .98, vap, [PI2, 0, 0]); C(.1, .1, .05, 22, .01, M.negro, cx + .2, .85, 1.14, vap, [PI2, 0, 0]);
  [.18, -.02].forEach((d, i) => { C(.09, .09, .05, 24, .008, M.oscuro, cx - .28, 1.62 + (i ? -.3 : 0), .73, vap, [PI2, 0, 0]); C(.074, .074, .01, 24, .002, M.blanco, cx - .28, 1.62 + (i ? -.3 : 0), .76, vap, [PI2, 0, 0]); });
  C(.16, .18, .75, 28, .01, M.claro, cx - .2, 2.95, -.15, vap); C(.21, .21, .05, 28, .01, M.marino, cx - .2, 3.3, -.15, vap);
  // Línea aislada, con sus flejes, hasta la válvula de globo
  tubo([[cx, 2.6, 0], [cx, 3.02, 0], [-1.45, 3.02, 0], [-1.45, yV, 0], [-.5, yV, 0]], .15, .3, M.claro, vap);
  tubo([[.5, yV, 0], [1.45, yV, 0], [1.45, 0, 0]], .15, .3, M.claro, vap); alPiso(vap, 1.45, 0);
  [-2.55, -2].forEach((x) => C(.162, .162, .04, 24, .006, M.acero, x, 3.02, 0, vap, EN_X)); [1.4, 1.95, 2.5].forEach((y) => C(.162, .162, .04, 24, .006, M.acero, -1.45, y, 0, vap));
  P(.09, yV - .12, .09, .01, M.oscuro, -1, (yV - .12) / 2, 0, vap); P(.09, 2.86, .09, .01, M.oscuro, -1.95, 1.43, 0, vap); P(.3, .04, .3, .01, M.oscuro, -1.95, .02, 0, vap);
  par((s) => { brida(vap, s * .5, yV, 0, .27, M.claro, EN_X); brida(vap, s * .39, yV, 0, .27, M.marino, EN_X); corona(vap, 8, .215, s * .57, yV, 0, 'x', .8); });
  pon(new THREE.SphereGeometry(.29, 24, 18), M.marino, 0, yV, 0, vap); pon(cil(.17, .17, .8, 24), M.marino, 0, yV, 0, vap, EN_X);
  pon(cil(.17, .2, .24, 24), M.marino, 0, yV + .3, 0, vap); brida(vap, 0, yV + .43, 0, .23, M.marino); corona(vap, 8, .18, 0, yV + .5, 0, 'y', .75);
  [-.11, .11].forEach((x) => P(.045, .36, .07, .01, M.marino, x, yV + .66, 0, vap)); P(.3, .07, .12, .015, M.marino, 0, yV + .85, 0, vap);
  C(.028, .028, .62, 14, .004, M.acero, 0, yV + .76, 0, vap);
  toro(.29, .034, 10, 32, M.naranja, 0, yV + .98, 0, vap, [PI2, 0, 0]);
  [0, 1, 2].forEach((i) => C(.02, .02, .56, 10, .004, M.naranja, 0, yV + .98, 0, vap, [PI2, 0, i * PI / 3]));
  pon(cil(.055, .055, .07, 16), M.naranja, 0, yV + .98, 0, vap);
  // Trampa de vapor con su bypass
  C(.05, .05, .42, 14, .006, M.acero, .95, yV - .3, 0, vap); pon(torno([[0, 0], [.15, 0], [.17, .04], [.17, .16], [.12, .22], [.06, .24], [0, .24]], 26), M.laton, .95, .28, 0, vap); tubo([[.95, .34, .14], [.95, .34, .5], [.95, 0, .5]], .045, .1, M.acero, vap);
  apoyo(1.8, 1.8, -7.6, -.55, .4); apoyo(3.4, .6, -4.6, -.55, .3);

  if (await respiro()) return desarmar();
  // ---------- 6. Cuarto eléctrico y sus tableros ----------
  const tab = equipo('tableros', -5.65, -4);
  P(5.7, .1, 3, .02, M.concreto, 0, .05, 0, tab);
  P(5.6, 2.85, .12, .01, M.blanco, 0, 1.52, -1.42, tab); P(.12, 2.85, 2.9, .01, M.blanco, -2.74, 1.52, 0, tab);
  B(5.62, .16, .14, M.marino, 0, .18, -1.41, tab); B(.14, .16, 2.92, M.marino, -2.73, .18, 0, tab);
  [[-2.7, 1.38], [2.7, 1.38], [2.7, -1.38]].forEach(([x, z]) => { P(.16, 2.9, .16, .015, M.marino, x, 1.5, z, tab); P(.34, .04, .34, .01, M.oscuro, x, .12, z, tab); });
  const gab = grupo(.1, .1, -.72);
  [-1.42, .47].forEach((gx, n) => {
    P(1.86, .12, .86, .02, M.oscuro, gx, .06, 0, gab); P(1.84, 2.2, .8, .035, M.claro, gx, 1.22, 0, gab); P(1.9, .07, .9, .02, M.marino, gx, 2.35, 0, gab);
    [-.465, .465].forEach((d, i) => {
      const x = gx + d;
      P(.88, 2.04, .05, .02, M.gris, x, 1.2, .41, gab);
      P(.05, .3, .06, .015, M.negro, x + (i ? -.33 : .33), 1.15, .46, gab);
      for (let k = 0; k < 5; k++) B(.5, .025, .02, M.oscuro, x, .4 + k * .07, .44, gab);
      P(.5, .3, .03, .003, M.negro, x, 1.9, .44, gab);
      [0, 1, 2].forEach((k) => C(.045, .045, .05, 16, .01, k === 1 ? M.naranja : M.acero, x - .17 + k * .17, 1.6, .45, gab, EN_Z));
      // Su etiqueta de arco eléctrico
      if (i === n) { B(.24, .3, .006, M.blanco, x + (i ? .12 : -.12), 1.13, .44, gab); B(.24, .085, .008, M.naranja, x + (i ? .12 : -.12), 1.24, .441, gab); }
    });
  });
  P(.9, 1.9, .55, .03, M.medio, 1.98, 1.05, -.1, gab); P(.3, .22, .03, .003, M.negro, 1.98, 1.55, .18, gab); [0, 1].forEach((i) => C(.05, .05, .05, 16, .01, i ? M.naranja : M.acero, 1.88 + i * .2, 1.2, .19, gab, EN_Z));
  P(5.2, .08, .4, .01, M.acero, 0, 2.72, -.85, tab); [-1.5, .4, 1.9].forEach((x) => C(.07, .07, .34, 14, .006, M.hule, x, 2.6, -.85, tab));
  apoyo(5.7, 3, -5.65, -4, .35);

  if (await respiro()) return desarmar();
  // ---------- 7. Techo solar (se levanta al ver los tableros) ----------
  const sol = equipo('solar', -5.65, -4);
  P(6, .14, 3.3, .02, M.claro, 0, 3.03, 0, sol); P(6.06, .07, 3.36, .01, M.marino, 0, 2.97, 0, sol);
  for (let i = 0; i < 10; i++) B(.03, .03, 3.28, M.gris, -2.7 + i * .6, 3.11, 0, sol);
  const INC = .26;
  [[.86], [-.72]].forEach(([z]) => {
    [-2.2, -.75, .75, 2.2].forEach((x) => { P(.05, .5, .05, .005, M.oscuro, x, 3.33, z - .56, sol); P(.05, .16, .05, .005, M.oscuro, x, 3.17, z + .56, sol); });
    for (let i = 0; i < 5; i++) {
      const p = grupo(-2.24 + i * 1.12, 3.42, z, sol); p.rotation.x = INC;
      P(1.06, .05, 1.36, .008, M.acero, 0, 0, 0, p); B(1, .012, 1.3, M.celda, 0, .026, 0, p);
      for (let k = 1; k < 6; k++) B(.009, .004, 1.3, M.claro, -.5 + k / 6, .034, 0, p);
      for (let k = 1; k < 8; k++) B(1, .004, .009, M.claro, 0, .034, -.65 + k * 1.3 / 8, p);
    }
  });

  if (await respiro()) return desarmar();
  // ---------- 8. Subestación ----------
  const sub = equipo('subestacion', 5.9, -3.75);
  P(6, .08, 4.1, .02, mat.mate(0x84929c, { envMapIntensity: .4 }), 0, .04, 0, sub);
  // Transformador (de la escena de gases en línea), a escala
  const tr = grupo(-.55, .08, .15); tr.scale.setScalar(.88);
  const TT = 2.42;
  P(3.3, .12, 1.9, .03, M.concreto, 0, .02, .1, tr);
  [-.5, .5].forEach((z) => { P(3.1, .12, .1, .01, M.oscuro, 0, .19, z, tr); });
  P(3, 2.02, 1.5, .07, M.marino, 0, 1.27, 0, tr); P(3.14, .07, 1.64, .02, M.marino, 0, 2.29, 0, tr); P(3.14, .07, 1.64, .025, M.medio, 0, 2.385, 0, tr);
  for (let i = 0; i < 13; i++) [-.755, .755].forEach((z) => tornillo(tr, -1.44 + i * .24, TT + .018, z, 'y', .9));
  [-.68, .68].forEach((z) => P(.07, 1.9, .09, .015, M.marino, 1.52, 1.27, z, tr));
  [-.74, .74].forEach((bx) => {
    for (let i = 0; i < 8; i++) P(.05, 1.5, .44, .01, M.medio, bx - .525 + i * .15, 1.2, 1.12, tr);
    [1.86, .54].forEach((y) => { C(.062, .062, 1.3, 18, .02, M.medio, bx, y, 1.12, tr, [0, 0, PI2]); C(.055, .055, .42, 16, .01, M.medio, bx, y, .92, tr, EN_Z); });
    [1.6, .8].forEach((y) => B(1.12, .035, .02, M.acero, bx, y, 1.345, tr));
  });
  const boquilla = (x, z, r, h, n, g, y) => {
    C(r * 1.2, r * 1.32, .12, 26, .015, M.medio, x, y + .06, z, g); C(r * 1.36, r * 1.36, .035, 26, .008, M.acero, x, y + .135, z, g);
    pon(E.boquilla(r, h, n), M.porcelana, x, y + .15, z, g);
    C(r * .5, r * .56, .07, 20, .015, M.acero, x, y + .18 + h, z, g); C(.028, .028, .16, 12, .006, M.cobre, x, y + .28 + h, z, g);
  };
  const XB = [-.95, -.05, .85];
  XB.forEach((x) => boquilla(x, .06, .17, .92, 7, tr, TT)); [-1, -.4, .2, .8].forEach((x) => boquilla(x, .56, .105, .36, 3, tr, TT));
  const cyT = TT + .98, czT = -.5;
  pon(torno([[0, -1.2], [.12, -1.19], [.24, -1.15], [.32, -1.08], [.35, -1], [.35, 1], [.32, 1.08], [.24, 1.15], [.12, 1.19], [0, 1.2]], 40), M.marino, -.2, cyT, czT, tr, [0, 0, -PI2]);
  [-.95, .55].forEach((x) => P(.08, .72, .3, .015, M.medio, x, TT + .34, czT, tr));
  C(.2, .2, .05, 32, .012, M.acero, 1, cyT, czT, tr, [0, 0, PI2]); C(.17, .17, .02, 32, .004, M.blanco, 1.03, cyT, czT, tr, [0, 0, PI2]); B(.012, .13, .022, M.naranja, 1.045, cyT + .045, czT + .03, tr, [.6, 0, 0]);
  P(.02, .3, .4, .003, M.acero, 1.512, 1.92, .36, tr); C(.1, .1, .06, 26, .012, M.oscuro, 1.53, 1.95, -.2, tr, [0, 0, PI2]); C(.085, .085, .012, 26, .003, M.blanco, 1.565, 1.95, -.2, tr, [0, 0, PI2]);
  // Válvula de muestreo del aceite
  C(.05, .05, .2, 16, .006, M.laton, 1.6, .55, .35, tr, EN_X); C(.036, .036, .14, 14, .006, M.laton, 1.72, .5, .35, tr);
  // Pórtico: columnas en celosía, viga y cadenas de aisladores
  const ALTO = 5;
  const celosia = (x0, y0, x1, y1, z, n, a) => {
    const L = hypot(x1 - x0, y1 - y0), g = grupo((x0 + x1) / 2, (y0 + y1) / 2, z); g.rotation.z = Math.atan2(y1 - y0, x1 - x0);
    par((p) => par((q) => B(L, .05, .05, M.acero, 0, p * a, q * a, g)));
    for (let i = 0; i < n; i++) { const x = -L / 2 + (i + .5) * L / n, k = hypot(L / n, 2 * a), t = Math.atan2(2 * a, L / n) * (i % 2 ? 1 : -1); par((q) => { B(k, .026, .026, M.acero, x, 0, q * a, g, [0, 0, t]); B(k, .026, .026, M.acero, x, q * a, 0, g, [0, t, 0]); }); }
  };
  [-2.45, 1.75].forEach((x) => { celosia(x, .1, x, ALTO, -1.62, 9, .15); P(.55, .14, .55, .02, M.concreto, x, .1, -1.62, sub); });
  celosia(-2.65, ALTO, 1.95, ALTO, -1.62, 9, .15);
  const FASES_X = XB.map((x) => -.55 + x * .88);
  const yBoq = .08 + (TT + .36 + .92) * .88;
  FASES_X.forEach((x) => {
    pon(E.boquilla(.12, .85, 7), M.porcelana, x, ALTO - .2, -1.62, sub, [PI, 0, 0]); C(.03, .03, .1, 12, .004, M.acero, x, ALTO - 1.08, -1.62, sub);
    cable([[x, ALTO - 1.12, -1.62], [x, ALTO - 1.34, -1.1], [x, yBoq + .12, -.25], [x, yBoq, .2]], .022, M.cobre, sub);
  });
  // Tres apartarrayos a un lado
  P(.14, 1.5, .14, .01, M.oscuro, 2.05, .8, .55, sub); P(.14, 1.5, .14, .01, M.oscuro, 2.05, .8, -.75, sub); P(.2, .1, 1.7, .012, M.oscuro, 2.05, 1.58, -.1, sub);
  [-.75, -.1, .55].forEach((z) => boquilla(2.05, z, .13, .8, 6, sub, 1.62));
  // Cerca, abierta al frente
  const poste = (x, z) => P(.06, 1, .06, .008, M.claro, x, .55, z, sub);
  [-2.9, -1.6, 1.4, 2.9].forEach((x) => poste(x, 1.95)); [-1.6, -.4, .8].forEach((z) => poste(2.9, z)); [-.4, .8].forEach((z) => poste(-2.9, z));
  [.35, .65, .98].forEach((y) => { B(1.3, .025, .025, M.claro, -2.25, y, 1.95, sub); B(1.5, .025, .025, M.claro, 2.15, y, 1.95, sub); B(.025, .025, 3.6, M.claro, 2.9, y, .15, sub); B(.025, .025, 2.4, M.claro, -2.9, y, .75, sub); });
  B(.34, .28, .02, M.naranja, 2.15, .72, 1.98, sub);
  apoyo(3, 2.2, 5.35, -3.5, .35);

  if (await respiro()) return desarmar();
  // ---------- 9. Registro y red de tierras ----------
  const tie = equipo('tierras', 7.55, 4.6);
  [[1.06, .26, 0, .4], [1.06, .26, 0, -.4], [.26, .54, .4, 0], [.26, .54, -.4, 0]].forEach(([w, d, x, z]) => P(w, .2, d, .02, M.verde, x, .1, z, tie));
  C(.4, .4, .02, 32, .004, M.fondo, 0, .02, 0, tie);
  // La tapa, recargada a un lado
  P(.86, .09, .86, .02, M.verde, -1.08, .3, .02, tie, [0, 0, .62]);
  C(.05, .05, 2.05, 18, .006, M.cobre, 0, -.72, 0, tie); pon(cil(.002, .05, .16, 16, .001), M.cobre, 0, -1.8, 0, tie, [PI, 0, 0]);
  P(.13, .1, .13, .012, M.laton, 0, .2, 0, tie);
  // Conductor de la malla, bajo la losa y a la vista en el corte
  cable([[0, .2, 0], [.12, .16, -.2], [.1, -.1, -.34], [0, -.5, -.36], [0, -.55, -1.3]], .03, M.cobre, tie);
  tubo([[-1.32, -.55, 0], [1.38, -.55, 0]], .03, .1, M.cobre, tie); tubo([[0, -.55, -1.3], [0, -.55, 1.35]], .03, .1, M.cobre, tie);
  C(.03, .03, .8, 12, .004, M.cobre, .95, -.92, .85, tie); C(.03, .03, .8, 12, .004, M.cobre, -.95, -.92, -.85, tie);
  // El corte: el terreno, transparente
  const corte = (y, h, hex, o) => { const m = new Mesh(new BoxGeometry(2.92, h, 2.78), mat.vidrio(hex, { opacity: o, side: THREE.DoubleSide, roughness: .6 })); m.position.set(7.68, y, 4.72); m.renderOrder = 7; scene.add(m); };
  corte(-.52, .6, 0x9ab4c4, .2); corte(-1.42, 1.16, 0x5f8aa3, .26);

  if (await respiro()) return desarmar();
  // ---------- Dron ----------
  const dron = equipo('dron', 0, 0);
  P(.52, .15, .34, .05, M.claro, 0, 0, 0, dron); P(.34, .09, .26, .035, M.marino, 0, .1, 0, dron);
  const helices = [];
  [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([a, b], i) => {
    const g = grupo(0, 0, 0, dron, Math.atan2(-b * .8, a)); P(.66, .05, .06, .012, M.oscuro, .42, .03, 0, g);
    const x = .74 * cos(Math.atan2(b * .8, a)), z = .74 * sin(Math.atan2(b * .8, a));
    C(.055, .06, .13, 16, .01, M.marino, x, .08, z, dron);
    const h = gira(dron, x, .16, z, 'y', i % 2 ? 5.3 : -5.3, i); helices.push(h);
    par((s) => P(.36, .01, .045, .001, M.negro, s * .19, 0, 0, h));
  });
  par((s) => { tubo([[-.2, -.05, s * .12], [-.2, -.3, s * .24], [.2, -.3, s * .24], [.2, -.05, s * .12]], .016, .05, M.oscuro, dron); });
  P(.16, .14, .16, .03, M.naranja, .12, -.15, 0, dron); C(.055, .055, .08, 18, .008, M.negro, .12, -.24, 0, dron);

  if (await respiro()) return desarmar();
  // ---------- Juntar: una malla por material y por equipo ----------
  scene.updateMatrixWorld(true);
  const yeso = E.color(0x8ea5b5), pisoApagado = E.color(0x5f7f93);
  function propio(eq, mt) {
    if (!eq.mats.has(mt)) { const m = mt.clone(); eq.mats.set(mt, { m, c: mt.color.clone(), me: mt.metalness, ro: mt.roughness }); }
    return eq.mats.get(mt).m;
  }
  function fundir(raiz, eq, omitir) {
    raiz.updateWorldMatrix(true, true);
    const inv = new Matrix4().copy(raiz.matrixWorld).invert(), porMat = new Map(), m4 = new Matrix4(), nm = new THREE.Matrix3(), v = V3();
    raiz.traverse((o) => { if (!o.isMesh || omitir.some((x) => { let p = o; while (p) { if (p === x) return true; p = p.parent; } return false; })) return; if (!porMat.has(o.material)) porMat.set(o.material, []); porMat.get(o.material).push(o); });
    const hechas = [];
    porMat.forEach((mallas, mt) => {
      let nv = 0, ni = 0;
      mallas.forEach(({ geometry: g }) => { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; });
      const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), I = new Uint32Array(ni);
      let bv = 0, bi = 0;
      mallas.forEach((o) => {
        const g = o.geometry, p = g.attributes.position, n = g.attributes.normal;
        m4.multiplyMatrices(inv, o.matrixWorld); nm.getNormalMatrix(m4);
        for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m4).toArray(P, (bv + i) * 3); v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize().toArray(N, (bv + i) * 3); }
        if (g.index) for (let i = 0; i < g.index.count; i++) I[bi++] = bv + g.index.getX(i); else for (let i = 0; i < p.count; i++) I[bi++] = bv + i;
        bv += p.count;
      });
      const g = new BufferGeometry();
      g.setAttribute('position', new BufferAttribute(P, 3)); g.setAttribute('normal', new BufferAttribute(N, 3)); g.setIndex(new BufferAttribute(I, 1));
      hechas.push([g, mt, mallas]);
    });
    hechas.forEach(([g, mt, mallas]) => {
      const sombra = mallas.some((m) => m.castShadow);
      mallas.forEach((m) => { m.parent.remove(m); m.geometry.dispose(); });
      const m = new Mesh(g, propio(eq, mt)); m.castShadow = sombra; m.receiveShadow = true; raiz.add(m);
    });
  }
  const lista = Object.values(EQ);
  for (const eq of lista) {
    if (await respiro()) return desarmar();
    const giros = eq.giros.map((g) => g.r);
    fundir(eq.g, eq, giros); giros.forEach((r) => fundir(r, eq, []));
    if (eq.tornillos.length) {
      const im = new THREE.InstancedMesh(cil(.036, .036, .06, 6, .008), propio(eq, M.acero), eq.tornillos.length), o = new THREE.Object3D(), m4 = new Matrix4(), inv = new Matrix4().copy(eq.g.matrixWorld).invert();
      eq.tornillos.forEach(([g, x, y, z, eje, s], i) => { o.position.set(x, y, z); o.rotation.set(eje === 'z' ? PI2 : 0, 0, eje === 'x' ? PI2 : 0); o.scale.setScalar(s); o.updateMatrix(); im.setMatrixAt(i, m4.multiplyMatrices(inv, g.matrixWorld).multiply(o.matrix)); });
      im.receiveShadow = true; im.frustumCulled = false; eq.g.add(im);
    }
  }
  const reductorCharco = charco.material;

  if (await respiro()) return desarmar();
  // ---------- Dónde se toca, y su marca en el piso ----------
  // centro x, z, ancho, fondo, alto y desde qué altura
  const HUELLA = { bomba: [-5.05, 3.45, 5, 2.5, 2.6, 0], compresor: [0, 3.8, 3.4, 1.9, 2.6, 0], reductor: [4.35, 3.15, 2.7, 3.1, 2, 0], ventilador: [1.7, -.75, 3.7, 2.1, 3.6, 0], vapor: [-5.6, -.4, 5.6, 2.2, 3.4, 0], tableros: [-5.65, -4, 5.9, 3.2, 2.9, 0], solar: [-5.65, -4, 6.1, 3.4, 3.4, 2.95], subestacion: [5.9, -3.75, 6.1, 4.2, 5.2, 0], tierras: [7.5, 4.6, 2.9, 2.8, 2.4, -1.9] };
  const PIN = { bomba: [-6.4, 1.75, 3.75], compresor: [.55, 2.55, 3.95], reductor: [4.15, 1.95, 3.8], ventilador: [2.1, 3.75, -.75], vapor: [-7.8, 3.36, -.7], tableros: [-4.3, 1.7, -3.4], solar: [-7.4, 3.75, -4.4], subestacion: [6.8, 5.2, -5.3], tierras: [7.55, .35, 4.6] };
  const IDS = Object.keys(HUELLA);
  const cajas = IDS.map((id) => { const [x, z, w, d, h, y] = HUELLA[id]; return { id, b: new THREE.Box3(V3(x - w / 2, y, z - d / 2), V3(x + w / 2, y + h, z + d / 2)) }; });
  const senal = (hex, extra) => mat.luz(hex, Object.assign({ transparent: true, opacity: 0, depthWrite: false }, extra || {}));
  const suelto = (geo, mt, orden) => { const m = new Mesh(geo, mt); m.renderOrder = orden; scene.add(m); return m; };
  const anillos = {};
  IDS.forEach((id) => {
    const [x, z, w, d] = HUELLA[id], y = id === 'solar' ? 3.13 : id === 'tableros' ? .108 : id === 'subestacion' ? .086 : .012;
    const W = id === 'solar' ? 5.95 : w, D = id === 'solar' ? 3.25 : d, r = .3;
    const q = suelto(new THREE.ShapeGeometry(perfil(W, D, r, new Path(perfil(W - .16, D - .16, r - .05).getPoints(10))), 10), senal(TINTA.naranja), 2);
    q.rotation.x = -PI2; q.position.set(x, y, z); anillos[id] = q;
  });

  if (await respiro()) return desarmar();
  // ---------- Las técnicas ----------
  const der = V3(), arr = V3(), haciaCam = V3(), v0 = V3(), v1 = V3(), v2 = V3();
  const N_C = 120, vA = V3(), vB = V3(), vT = V3(), vL = V3();
  function cinta(ancho, hex) {
    const g = new BufferGeometry(), pos = new Float32Array(N_C * 6), col = new Float32Array(N_C * 8), I = [], c = E.color(hex);
    for (let i = 0; i < N_C; i++) { const k = i / (N_C - 1), a = min(1, k * 9, (1 - k) * 9); for (let q = 0; q < 2; q++) col.set([c.r, c.g, c.b, a], (i * 2 + q) * 4); if (i) I.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2); }
    g.setAttribute('position', new BufferAttribute(pos, 3)); g.setAttribute('color', new BufferAttribute(col, 4)); g.setIndex(I);
    const m = suelto(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, depthWrite: false, depthTest: false, side: THREE.DoubleSide }), 6);
    m.frustumCulled = false;
    return { m, trazar(o, fn) {
      m.visible = o > .01; m.material.opacity = o; if (!m.visible) return;
      for (let i = 0; i < N_C; i++) {
        const k = i / (N_C - 1); fn(k, vA); fn(k + .002, vB); vT.subVectors(vB, vA);
        vL.subVectors(camera.position, vA).cross(vT).setLength(ancho / 2);
        pos[i * 6] = vA.x + vL.x; pos[i * 6 + 1] = vA.y + vL.y; pos[i * 6 + 2] = vA.z + vL.z; pos[i * 6 + 3] = vA.x - vL.x; pos[i * 6 + 4] = vA.y - vL.y; pos[i * 6 + 5] = vA.z - vL.z;
      }
      g.attributes.position.needsUpdate = true;
    } };
  }
  const gAro = new THREE.RingGeometry(.93, 1, 56), gPunto = new THREE.CircleGeometry(1, 28);
  const aro = () => suelto(gAro, senal(TINTA.naranja, { depthTest: false }), 5);

  // Coordenadas de cada cruce, en el espacio de la planta
  const BX = -5.35, BZ = 3.75, CX = -.1, CZ = 3.95, RX = 4.15, RZ = 3.95, FX = 1.35, FZ = -.75, UX = -4.6, UZ = -.55, TX = -5.55, TZ = -4.3, SX = 5.35, SZ = -3.6;
  const DATOS = {
    'bomba/vibraciones-mecanicas': { p: [BX + .42, yE, BZ], alto: .7, r: 1 },
    'bomba/alineacion-balanceo': { a: [BX - 2.1, yE, BZ], m: [BX - .02, yE, BZ], b: [BX + 2.1, yE, BZ], alto: .5 },
    'bomba/analisis-de-ultrasonido': { p: [BX + .62, yE + .05, BZ + .3] },
    'bomba/analisis-de-aceite': { p: [BX + .6, yE - .35, BZ + .62] },
    'bomba/termografia-infrarroja': { x: [-7.6, -2.6], c: [[BX - .02, yE, BZ, 1.7, .95], [BX - 1.05, yE, BZ, 1.25, .5]], p: [BX, yE + .5, BZ] },
    'bomba/diagnostico-de-maquinaria': { ps: [[BX - 1.65, yE + .15, BZ + .4], [BX - .45, yE + .3, BZ + .4], [BX + .62, yE + .1, BZ + .3], [BX + 1.33, yE + .2, BZ + .55]] },
    'ventilador/vibraciones-mecanicas': { p: [FX + 1.5, .8, FZ + .55], alto: .75, r: 1.1 },
    'ventilador/alineacion-balanceo': { a: [FX - .75, yF + .26, FZ + .6], m: [FX + .75, yF - .26, FZ + .6], b: [FX + 2.25, .54, FZ + .6], alto: .6 },
    'ventilador/diagnostico-de-maquinaria': { ps: [[FX, yF, FZ + .8], [FX + .79, yF + 1.1, FZ + .5], [FX + 1.5, 1.35, FZ + .3], [FX + 1.5, .8, FZ + .75]] },
    'compresor/vibraciones-mecanicas': { p: [CX + .72, yP + .4, CZ + .2], alto: 1, r: 1 },
    'compresor/alineacion-balanceo': { a: [CX - 1.35, yC, CZ], m: [CX + .12, yC, CZ], b: [CX + 1.4, yC, CZ], alto: .5 },
    'compresor/analisis-de-ultrasonido': { p: [CX + .9, yP + .4, CZ + .38] },
    'compresor/analisis-de-aceite': { p: [CX + .72, yP + .08, CZ + .62] },
    'compresor/diagnostico-de-maquinaria': { ps: [[CX - 1.05, yC, CZ + .34], [CX + .12, yC + .28, CZ + .2], [CX + .72, yP + .45, CZ + .4], [CX, yT, CZ + .52]] },
    'reductor/vibraciones-mecanicas': { p: [RX + PX, yR, RZ + .45], alto: .85, r: 1 },
    'reductor/alineacion-balanceo': { a: [RX + PX, yR, RZ - 2.5], m: [RX + PX, yR, RZ - .5], b: [RX + PX, yR, RZ + 1.2], alto: .75 },
    'reductor/analisis-de-aceite': { p: [RX + 1.18, .4, RZ + .2] },
    'reductor/diagnostico-de-maquinaria': { ps: [[RX + PX, yR + .5, RZ - 1.3], [RX + PX, yR, RZ + .5], [RX + GX, yR, RZ + .5], [RX + 1.15, .55, RZ + .22]] },
    'vapor/analisis-de-ultrasonido': { p: [UX + .12, yV + .3, UZ + .28] },
    'vapor/termografia-infrarroja': { x: [-8.6, -2.8], c: [[UX + .95, .42, UZ, 2.4, 1], [UX - 3, 1, UZ + .3, .8, .72], [UX - 1.45, 2.4, UZ, 1.6, .5]], p: [UX + .95, .9, UZ + .1] },
    'tableros/termografia-infrarroja': { caja: [-7.98, .12, -5.25, -2.85, 2.56, -4.1], x: [-8.1, -2.9], c: [[TX - 1.1, 1.72, TZ, 2.2, 1], [TX + .9, 1.1, TZ, 1.5, .55]], p: [TX - 1.1, 1.9, TZ] },
    'tableros/calidad-de-energia': { a: [TX - 2.5, 1.45, TZ + .75], b: [TX + 2.6, 1.45, TZ + .75], alto: .55 },
    'tableros/arco-electrico': { p: [TX - .4, .115, TZ + .05], alto: 1.6 },
    'tableros/analisis-de-ultrasonido': { p: [TX + .95, 1.7, TZ + .02] },
    'subestacion/termografia-infrarroja': { caja: [3.4, .1, -4.75, 7.05, 4.35, -2.3], x: [3.3, 7.2], c: [[SX - .04, 3.35, SZ + .05, 2.5, .95], [SX + .3, 1.45, SZ + 1, .8, .45]], p: [SX, 4, SZ] },
    'subestacion/termografia-con-drones': { d: [SX - .3, 5.75, SZ + .5], suelo: 2.9 },
    'subestacion/analisis-de-ultrasonido': { p: [SX + .75, 3.1, SZ + .12] },
    'subestacion/calidad-de-energia': { a: [3, 2.35, -4.55], b: [-2.4, 2.35, -4.7], a2: [SX - 1.6, 3.25, SZ + .75], b2: [SX + 1.9, 3.25, SZ + .75], alto: .55 },
    'subestacion/tierras-fisicas': { p: [SX + 2.1, .09, SZ + 1.55], alto: .5 },
    'subestacion/arco-electrico': { p: [SX, .09, SZ + .6], alto: 2 },
    'subestacion/analisis-de-aceite': { p: [SX + 1.52, .42, SZ + .3] },
    'solar/termografia-con-drones': { d: [-5.65, 5.35, -3.9], suelo: 3.45, solar: true },
    'tierras/tierras-fisicas': { p: [7.55, .02, 4.6], alto: .55, rod: true }
  };

  /**
   * Dónde va el rótulo de cada cruce, en fracciones del cuadro del equipo
   * (x, y). Sin x, queda arriba del punto. En celular no hay rótulo: la
   * técnica elegida está marcada justo debajo de la maqueta.
   */
  const ROTULOS = {
    'tableros/arco-electrico': [.24, .97],
    'subestacion/arco-electrico': [.82, .98],
    'subestacion/tierras-fisicas': [.9, .98]
  };
  const ancla = V3(); // a qué apunta la línea del rótulo
  const FXS = {};

  // Vibraciones: ondas desde el rodamiento y la señal con sus impactos
  FXS['vibraciones-mecanicas'] = (() => {
    const aros = [aro(), aro(), aro()], onda = cinta(.036, TINTA.naranja), punto = suelto(gPunto, senal(TINTA.naranja, { depthTest: false }), 6);
    const impacto = (u) => { const f = u - floor(u); return exp(-f * 5.5) * sin(f * 38) * (.78 + .22 * sin(floor(u) * 2.3)); };
    return (o, t, d) => {
      v0.set(...d.p);
      aros.forEach((m, j) => { const f = (t * .8 + j / 3) % 1; m.visible = o > .01; m.position.copy(v0); m.quaternion.copy(camera.quaternion); m.scale.setScalar((.3 + f * .62) * d.r); m.material.opacity = o * (1 - f) * min(1, f * 6) * .95; });
      punto.visible = o > .01; punto.position.copy(v0); punto.quaternion.copy(camera.quaternion); punto.scale.setScalar(.075); punto.material.opacity = o;
      v1.copy(v0).addScaledVector(arr, d.alto + .35);
      onda.trazar(min(1, o * 1.5), (k, v) => v.copy(v1).addScaledVector(der, (k - .5) * 2.5).addScaledVector(arr, impacto(k * 5 - t * 1.05) * .32 * min(1, k * 6, (1 - k) * 6)));
      ancla.copy(v1).addScaledVector(arr, .3);
    };
  })();

  // Alineación: dos ejes que no coinciden y se corrigen hasta ser uno
  FXS['alineacion-balanceo'] = (() => {
    const e1 = cinta(.05, 0xef4444), e2 = cinta(.05, TINTA.naranja), cab = [0, 1].map(() => { const g = new Group(); scene.add(g); return g; });
    const mm = [mat.pintura(TINTA.naranja), mat.pintura(0x0a3a56), mat.acero()];
    cab.forEach((g) => { E.pieza(caja(.16, .24, .2, .03), mm[1], 0, .52, 0, g); E.pieza(caja(.168, .07, .12, .01), mm[0], 0, .56, 0, g); [-.05, .05].forEach((z) => E.pieza(cil(.012, .012, .5, 8, .002), mm[2], 0, .25, z, g)); g.traverse((o) => { if (o.isMesh) { o.castShadow = false; } }); });
    return (o, t, d) => {
      const f = quieto ? 1 : (t * .24) % 1, k = 1 - suave(.18, .5, f), z = sin(t * 9) * .01 * k;
      v0.set(...d.a); v1.set(...d.m); v2.set(...d.b);
      e1.trazar(o, (q, v) => { v.copy(v0).lerp(v1, q); v.y += (1 - q) * .32 * k + .1 * k + z; return v; });
      e2.trazar(o, (q, v) => v.copy(v1).lerp(v2, q));
      const dir = vT.copy(v2).sub(v0).normalize();
      cab.forEach((g, i) => { g.visible = o > .02; g.position.copy(v1).addScaledVector(dir, i ? .42 : -.42); g.position.y += i ? 0 : .2 * k; g.scale.setScalar(max(.01, o)); g.rotation.y = Math.atan2(-dir.z, dir.x); });
      e1.m.material.color.setRGB(1, 1, 1); ancla.copy(v1); ancla.y += .68;
    };
  })();

  // Ultrasonido: los frentes van del equipo al receptor
  FXS['analisis-de-ultrasonido'] = (() => {
    const cab = new Group(); scene.add(cab);
    const mn = mat.pintura(TINTA.naranja), mz = mat.pintura(0x0a3a56), ng = mat.plastico(0x11191e);
    E.pieza(torno([[.03, 0], [.16, .03], [.26, .09], [.33, .18], [.35, .18], [.27, .07], [.17, .005], [.03, -.03]], 36), mz, 0, 0, 0, cab, EN_Z);
    E.pieza(cil(.045, .045, .14, 16, .01), mn, 0, 0, .08, cab, EN_Z); E.pieza(caja(.15, .17, .26, .03), mn, 0, 0, -.16, cab); E.pieza(caja(.1, .26, .1, .02), ng, 0, -.2, -.18, cab); E.pieza(caja(.11, .1, .01, .001), ng, 0, .01, -.293, cab);
    cab.traverse((o) => { if (o.isMesh) o.castShadow = false; });
    const L = 1.75, haz = suelto((() => {
      const g = new THREE.CylinderGeometry(.31, .03, L - .12, 36, 1, true), n = g.attributes.position.count, c = new Float32Array(n * 4), k = E.color(TINTA.naranja);
      for (let i = 0; i < n; i++) c.set([k.r, k.g, k.b, g.attributes.position.getY(i) > 0 ? .1 : .6], i * 4);
      g.setAttribute('color', new BufferAttribute(c, 4)); return g;
    })(), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }), 4);
    const gF = new TorusGeometry(1, .045, 8, 40), frentes = [0, 1, 2, 3].map(() => suelto(gF, senal(TINTA.naranja), 5));
    const arriba = V3(0, 1, 0), eje = V3(0, 0, 1), dir = V3();
    return (o, t, d) => {
      v0.set(...d.p); dir.copy(der).multiplyScalar(.72).addScaledVector(arriba, .34).addScaledVector(haciaCam, .5).normalize();
      v1.copy(v0).addScaledVector(dir, L);
      cab.visible = haz.visible = o > .01; cab.position.copy(v1); cab.lookAt(v0); cab.scale.setScalar(max(.01, o));
      haz.position.copy(v0).lerp(v1, .48); haz.quaternion.setFromUnitVectors(arriba, dir); haz.material.opacity = o * .75;
      frentes.forEach((m, j) => { const f = (t * .5 + j / 4) % 1; m.visible = o > .01; m.quaternion.setFromUnitVectors(eje, dir); m.position.copy(v0).lerp(v1, .06 + f * .86); m.scale.setScalar(.05 + .27 * f); m.material.opacity = o * min(1, f * 7, (1 - f) * 7); });
      ancla.copy(v1); ancla.y += .3;
    };
  })();

  // Aceite: el frasco se llena bajo la toma
  FXS['analisis-de-aceite'] = (() => {
    const g = new Group(); scene.add(g);
    const vid = E.pieza(torno([[0, 0], [.13, 0], [.15, .03], [.15, .3], [.1, .37], [.1, .42], [.115, .42], [.115, .44]], 30), mat.vidrio(0x5d8297, { opacity: .5, envMapIntensity: .9, side: THREE.BackSide }), 0, 0, 0, g);
    const ac = E.pieza(cil(.132, .132, 1, 30, .004), M.aceite, 0, 0, 0, g), tapa = E.pieza(cil(.115, .115, .08, 26, .012), M.marino, 0, .44, 0, g), chorro = suelto(cil(.014, .014, 1, 10, .001), senal(0xb86a00), 4);
    vid.renderOrder = 3; [vid, ac, tapa].forEach((m) => { m.castShadow = false; });
    return (o, t, d) => {
      const f = quieto ? 1 : min(1, FX_T / 2.8), lleno = suave(.1, .48, f), sube = suave(.52, .9, f), e0 = d.e || 1.25, esc = mezcla(e0, 3.1, sube);
      v0.set(...d.p); g.visible = o > .01; g.scale.setScalar(max(.01, o) * esc);
      // Se llena bajo la toma y luego se acerca, para que se vea el color
      g.position.copy(v0); g.position.y = max(d.piso || .03, v0.y - .5 * e0);
      g.position.addScaledVector(der, sube * (d.dx === undefined ? 1.1 : d.dx)).addScaledVector(arr, sube * (d.dy || .1)).addScaledVector(haciaCam, sube * 1.5); g.rotation.y = t * .3 * sube;
      ac.scale.y = max(.004, .27 * lleno); ac.position.y = .015 + .135 * lleno; tapa.visible = sube > 0; tapa.position.y = .46 + .3 * (1 - lim(sube * 3));
      const boca = max(d.piso || .03, v0.y - .5 * e0) + .1 * e0, cae = suave(.05, .1, f) * (1 - suave(.46, .5, f)); chorro.visible = o > .01 && cae > 0; chorro.material.opacity = cae * o; chorro.scale.set(1.9, max(.05, v0.y - boca), 1.9); chorro.position.copy(v0); chorro.position.y = (v0.y + boca) / 2;
      ancla.copy(g.position); ancla.y += .46 * g.scale.y;
    };
  })();

  // Diagnóstico integral: una ruta de puntos sobre la misma máquina
  FXS['diagnostico-de-maquinaria'] = (() => {
    const pts = [0, 1, 2, 3].map(() => ({ a: aro(), b: suelto(gPunto, senal(0x002e46, { depthTest: false }), 7), c: suelto(gPunto, senal(TINTA.naranja, { depthTest: false }), 8) })), hilo = cinta(.03, TINTA.naranja);
    return (o, t, d) => {
      const n = d.ps.length, u = quieto ? .99 : (t * .22) % 1;
      pts.forEach((p, i) => {
        v0.set(...d.ps[i]); const f = lim((u * n - i) * 1.6), pulso = (t * .9 + i * .25) % 1;
        [p.a, p.b, p.c].forEach((m) => { m.visible = o > .01; m.position.copy(v0); m.quaternion.copy(camera.quaternion); });
        p.a.scale.setScalar(.16 + pulso * .34); p.a.material.opacity = o * (1 - pulso) * f; p.b.scale.setScalar(.15); p.b.material.opacity = o; p.c.scale.setScalar(.03 + .07 * f); p.c.material.opacity = o * (.35 + .65 * f);
      });
      hilo.trazar(o * .95, (k, v) => { const q = lim(k * u * 1.15) * (n - 1), i = min(n - 2, floor(q)); v0.set(...d.ps[i]); v1.set(...d.ps[i + 1]); return v.copy(v0).lerp(v1, q - i); });
      let alta = d.ps[0]; d.ps.forEach((p) => { if (p[1] > alta[1]) alta = p; }); ancla.set(...alta); ancla.y += .12;
    };
  })();

  // Termografía: el equipo se ve por la cámara térmica
  let geoTerm = null, termica = null, idTerm = null;
  const uT = { uA: { value: 0 }, uB: { value: 0 }, uP: { value: 0 }, uMin: { value: V3() }, uMax: { value: V3() }, uC: { value: [V3(), V3(), V3()] }, uK: { value: [new THREE.Vector2(), new THREE.Vector2(), new THREE.Vector2()] } };
  const matTerm = new THREE.ShaderMaterial({
    uniforms: uT, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    vertexShader: 'varying vec3 vP;varying vec3 vN;void main(){vec4 m=modelMatrix*vec4(position,1.);vP=m.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*m;}',
    fragmentShader: `uniform float uA,uB,uP;uniform vec3 uMin,uMax;uniform vec3 uC[3];uniform vec2 uK[3];varying vec3 vP;varying vec3 vN;
vec3 pal(float v){vec3 a=vec3(.05,.19,.31),b=vec3(.10,.36,.53),c=vec3(.18,.62,.62),d=vec3(.96,.82,.25),e=vec3(.98,.56,.05),f=vec3(.88,.17,.13);
v=clamp(v,0.,1.)*5.;return v<1.?mix(a,b,v):v<2.?mix(b,c,v-1.):v<3.?mix(c,d,v-2.):v<4.?mix(d,e,v-3.):mix(e,f,v-4.);}
void main(){ if(vP.x<uA||vP.x>uB) discard; if(vP.y<.13||any(lessThan(vP,uMin))||any(greaterThan(vP,uMax))) discard; float h=.21;
for(int i=0;i<3;i++){vec3 q=(vP-uC[i])*uK[i].x; h+=(uK[i].y+.03*uP)*exp(-dot(q,q));}
vec3 n=normalize(vN); float l=.72+.28*max(0.,dot(n,normalize(vec3(.35,.8,.5)))); gl_FragColor=vec4(pal(h)*l,1.);
float b=min(abs(vP.x-uA),abs(vP.x-uB)); gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(1.),smoothstep(.06,.0,b)*.85);}`
  });
  function armarTermica(id) {
    if (idTerm === id) return;
    if (termica) { scene.remove(termica); geoTerm.dispose(); }
    const eq = EQ[id], P = [], N = [], I = []; eq.g.updateWorldMatrix(true, true);
    eq.g.children.forEach((m) => { if (!m.isMesh || m.isInstancedMesh) return; const g = m.geometry, b = P.length / 3, p = g.attributes.position.array, n = g.attributes.normal.array, x = g.index.array; for (let i = 0; i < p.length; i += 1) { P.push(p[i]); N.push(n[i]); } for (let i = 0; i < x.length; i++) I.push(b + x[i]); });
    geoTerm = armar(P, N, I); termica = new Mesh(geoTerm, matTerm); termica.position.copy(eq.g.position); termica.renderOrder = 3; scene.add(termica); idTerm = id;
  }
  FXS['termografia-infrarroja'] = (o, t, d, id) => {
    if (o > .01) armarTermica(id);
    if (!termica) return;
    termica.visible = o > .01 && idTerm === id; if (!termica.visible) return;
    uT.uA.value = d.x[0]; uT.uB.value = mezcla(d.x[0], d.x[1], suave(0, 1, o)); uT.uP.value = sin(t * 3); const cj = d.caja || [-99, -99, -99, 99, 99, 99]; uT.uMin.value.set(cj[0], cj[1], cj[2]); uT.uMax.value.set(cj[3], cj[4], cj[5]);
    for (let i = 0; i < 3; i++) { const c = d.c[i] || [0, -90, 0, 1, 0]; uT.uC.value[i].set(c[0], c[1], c[2]); uT.uK.value[i].set(c[3], c[4]); }
    ancla.set(...d.p);
  };

  // Drones: vuela sobre lo que mide y barre con la cámara
  const cono = suelto((() => { const g = new THREE.ConeGeometry(1, 1, 4, 1, true); g.rotateY(PI / 4); g.translate(0, -.5, 0); return g; })(), senal(TINTA.naranja, { side: THREE.DoubleSide }), 6);
  const huella = suelto(new THREE.PlaneGeometry(1, 1), senal(TINTA.naranja, { side: THREE.DoubleSide }), 6), bordes = suelto(new THREE.RingGeometry(.66, .707, 4, 1, PI / 4), senal(TINTA.naranja, { side: THREE.DoubleSide }), 7);
  const calientes = [[-7.85, 3.52, -3.02], [-4.6, 3.5, -4.55], [-3.5, 3.5, -3.3]].map((p) => { const m = suelto(new THREE.PlaneGeometry(.17, .17), senal(0xef4444), 5); m.rotation.x = -PI2 + INC; m.position.set(...p); return m; });
  const DRON = V3(-4.7, 5.1, -3.5), dronMeta = V3();
  FXS['termografia-con-drones'] = (o, t, d) => {
    const ver = o > .01; cono.visible = huella.visible = bordes.visible = ver; calientes.forEach((m) => { m.visible = ver && !!d.solar; });
    if (!ver) return;
    const h = DRON.y - .3 - d.suelo, x = DRON.x, z = DRON.z;
    cono.position.set(x, DRON.y - .3, z); cono.scale.set(.95, h, .8); cono.material.opacity = o * .2;
    huella.rotation.x = bordes.rotation.x = -PI2; huella.position.set(x, d.suelo + .01, z); bordes.position.copy(huella.position); huella.scale.set(1.34, 1.13, 1); bordes.scale.set(1.34, 1.13, 1); huella.material.opacity = o * .22; bordes.material.opacity = o;
    calientes.forEach((m) => { const cerca = exp(-((m.position.x - x) ** 2) * 1.6); m.material.opacity = o * (.35 + .65 * cerca); });
    ancla.copy(DRON); ancla.y += .25;
  };

  // Calidad de energía: las tres fases corren frente al tablero
  FXS['calidad-de-energia'] = (() => {
    const fases = [TINTA.marino, 0x4d86a8, TINTA.naranja].map((h) => cinta(.045, h));
    return (o, t, d) => {
      v0.set(...(d.a2 || d.a)); v1.set(...(d.b2 || d.b));
      fases.forEach((c, j) => c.trazar(o, (k, v) => { v.copy(v0).lerp(v1, k * max(.02, o)); v.addScaledVector(arr, (sin(k * 15 - t * 3.2 + j * VUELTA / 3) + .22 * sin(k * 75 - t * 16 + j * 2)) * .34 * min(1, k * 8, (1 - k) * 8)); return v; }));
      ancla.copy(v0).lerp(v1, .5); ancla.y += .36;
    };
  })();

  // Tierras: la corriente baja por el electrodo y se reparte
  FXS['tierras-fisicas'] = (() => {
    const aros = [0, 1, 2, 3].map(() => { const m = suelto(gAro, senal(TINTA.naranja), 8); m.rotation.x = -PI2; return m; }), gota = [0, 1, 2].map(() => suelto(new THREE.SphereGeometry(.075, 16, 12), senal(TINTA.naranja, { depthTest: false }), 9));
    return (o, t, d) => {
      aros.forEach((m, j) => { const f = (t * .42 + j / 4) % 1; m.visible = o > .01; m.position.set(d.p[0], d.rod ? -.56 - (j % 2) * .85 : d.p[1] + .01, d.p[2]); m.scale.setScalar(.12 + f * (d.rod ? 1.2 : 1.1)); m.material.opacity = o * (1 - f) * min(1, f * 6); m.material.depthTest = !d.rod; });
      gota.forEach((m, j) => { const f = (t * .42 + j / 3) % 1; m.visible = o > .01 && !!d.rod; m.position.set(d.p[0], mezcla(.3, -1.7, f), d.p[2]); m.material.opacity = o * min(1, f * 6, (1 - f) * 6); });
      ancla.set(...d.p); if (d.rod) ancla.y += .3;
    };
  })();

  // Arco eléctrico: las fronteras frente al tablero
  FXS['arco-electrico'] = (() => {
    const F = [[.95, 0xef4444], [1.6, TINTA.naranja], [2.3, 0xf5c542]].map(([r, h]) => ({ r, a: suelto(new THREE.RingGeometry(r - .06, r, 60, 1, PI, PI), senal(h), 4), b: suelto(new THREE.RingGeometry(max(0, r - .67), r, 60, 1, PI, PI), senal(h), 3) }));
    return (o, t, d) => {
      F.forEach(({ r, a, b }, i) => { const k = suave(i * .22, i * .22 + .55, o); [a, b].forEach((m) => { m.visible = o > .01; m.rotation.x = -PI2; m.position.set(d.p[0], d.p[1] + .012 + i * .002, d.p[2] + .4); m.scale.setScalar(max(.01, k)); }); a.material.opacity = k; b.material.opacity = k * (.34 + .08 * sin(t * 2.2 - i)); });
      ancla.set(d.p[0] + 1.75, d.p[1], d.p[2] + 1.75);
    };
  })();

  if (await respiro()) return desarmar();
  // ---------- Estado ----------
  let elegido = null, tecnica = null, sobre = null, FX_T = 0, fxK = 0, fxId = null, fxTec = null;
  let W = 0, H = 0, reloj = 0, giroManual = 0, giroMeta = 0, techo = 0, tieneFoco = false;
  const marco = { g: null, c: null };
  const datosVista = (id) => { const v = VISTAS[id || 'general']; return [...v.f, v.d, v.a, v.e, id ? 1 : 0]; };
  let cam = datosVista(null), camDe = cam.slice(), camA = cam.slice(), camK = 1;
  const DURA = 1.15;

  function medirMarcos() {
    const c = contenedor.getBoundingClientRect();
    const r = (el) => { const q = el.getBoundingClientRect(); return { x: q.left - c.left, y: q.top - c.top, w: max(40, q.width), h: max(40, q.height) }; };
    marco.g = r(op.marcos.general); marco.c = r(op.marcos.cerca);
  }
  function encuadrar(vista, giro) {
    const [fx, fy, fz, d, a, e, k] = vista, g = marco.g, c = marco.c;
    const bx = mezcla(g.x, c.x, k), by = mezcla(g.y, c.y, k), bw = mezcla(g.w, c.w, k), bh = mezcla(g.h, c.h, k);
    const asp = bw / bh, lejos = d * max(1, mezcla(REF.general, REF.cerca, k) / asp);
    const az = (a + giro) * PI / 180, el = e * PI / 180;
    camera.aspect = asp; camera.position.set(fx + sin(az) * cos(el) * lejos, fy + sin(el) * lejos, fz + cos(az) * cos(el) * lejos); camera.lookAt(fx, fy, fz);
    camera.near = max(1, lejos - 24); camera.far = lejos + 40;
    camera.setViewOffset(bw, bh, -bx, -by, W, H);
    camera.updateMatrixWorld(true);
  }

  const poner = (el, prop, v) => { const k = '_' + prop; if (el[k] !== v) { el[k] = v; el.style[prop] = v; } };
  const proy = V3(), anchos = {}, tallos = {};
  function enPantallaXY(x, y, z) { proy.set(x, y, z).project(camera); return [(proy.x + 1) / 2 * W, (1 - proy.y) / 2 * H]; }

  /** Avanza el estado. Devuelve true si algo se está moviendo (fuera del reposo). */
  function avanzar(dt) {
    let mueve = false;
    if (camK < 1) { camK = min(1, camK + dt / DURA); const k = camK * camK * camK * (camK * (camK * 6 - 15) + 10); for (let i = 0; i < 7; i++) cam[i] = mezcla(camDe[i], camA[i], k); cam[3] *= 1 + .04 * sin(k * PI); mueve = true; }
    if (abs(giroMeta - giroManual) > .01) { giroManual += (giroMeta - giroManual) * (1 - exp(-dt * 11)); mueve = true; }
    lista.forEach((eq) => {
      const hermano = (elegido === 'solar' && eq.id === 'tableros') || (elegido === 'tableros' && eq.id === 'solar');
      const conDron = eq.id === 'dron' && (!elegido || tecnica === 'termografia-con-drones');
      // El piso solo baja un poco, para que el equipo elegido sea lo más claro
      const meta = !elegido || eq.id === elegido || conDron ? 0 : eq.id === 'entorno' ? .62 : hermano ? .8 : 1;
      const metaO = elegido && (ESTORBAN[elegido] || []).includes(eq.id) ? 1 : 0;
      if (abs(meta - eq.apaga) > .002) {
        eq.apaga = quieto ? meta : eq.apaga + (meta - eq.apaga) * (1 - exp(-dt * 5)); if (abs(meta - eq.apaga) < .004) eq.apaga = meta; mueve = true;
        const k = eq.apaga * .9, tono = eq.id === 'entorno' ? pisoApagado : yeso; eq.mats.forEach((b) => { b.m.color.copy(b.c).lerp(tono, k); b.m.metalness = b.me * (1 - eq.apaga); b.m.roughness = mezcla(b.ro, .85, eq.apaga); });
        if (eq.id === 'reductor') reductorCharco.opacity = .62 * (1 - eq.apaga);
      }
      if (abs(metaO - eq.oculta) > .002) {
        eq.oculta = quieto ? metaO : eq.oculta + (metaO - eq.oculta) * (1 - exp(-dt * 7)); if (abs(metaO - eq.oculta) < .01) eq.oculta = metaO; mueve = true;
        const o = 1 - eq.oculta, ver = o > 0;
        eq.mats.forEach((b) => { if (b.m.transparent !== o < 1) { b.m.transparent = o < 1; b.m.needsUpdate = true; } b.m.opacity = o; });
        eq.apoyos.forEach(([m, q]) => { m.material.opacity = q * o; });
        if (eq.g.visible !== ver) { eq.g.visible = ver; renderer.shadowMap.needsUpdate = true; }
      }
    });
    IDS.forEach((id) => { const q = anillos[id], meta = id === elegido ? 1 : id === sobre ? .95 : elegido ? 0 : 0; if (abs(q.material.opacity - meta) > .004) { q.material.opacity = quieto ? meta : q.material.opacity + (meta - q.material.opacity) * (1 - exp(-dt * 12)); mueve = true; } q.visible = q.material.opacity > .01; });
    // El techo se levanta para ver los tableros
    const techoMeta = elegido === 'tableros' ? 1 : 0;
    if (abs(techoMeta - techo) > .001) { techo = quieto ? techoMeta : techo + (techoMeta - techo) * (1 - exp(-dt * 4)); if (abs(techoMeta - techo) < .003) techo = techoMeta; EQ.solar.g.position.y = techo * 1.9; renderer.shadowMap.needsUpdate = true; mueve = true; }
    // La técnica entra cuando la cámara ya casi llegó
    const llave = elegido && tecnica ? elegido + '/' + tecnica : null, actual = fxId ? fxId + '/' + fxTec : null;
    if (llave !== actual) {
      fxK = quieto ? 0 : max(0, fxK - dt * 5); mueve = true;
      if (fxK === 0) { apagarTecnica(); fxId = llave ? elegido : null; fxTec = llave ? tecnica : null; FX_T = 0; }
    } else if (llave && fxK < 1 && (camK > .62 || quieto)) { fxK = quieto ? 1 : min(1, fxK + dt * 1.5); mueve = true; }
    if (fxId && fxK > 0) FX_T += dt;
    return mueve;
  }
  function apagarTecnica() { if (fxId) { const d = DATOS[fxId + '/' + fxTec]; if (d) FXS[fxTec](0, reloj, d, fxId); } }

  function pintar() {
    if (!W || !marco.g) return;
    // En reposo la planta respira: un giro muy lento, solo en la vista general
    const deriva = quieto ? 0 : sin(reloj * .16) * 2.4 * (1 - cam[6]);
    encuadrar(cam, giroManual + deriva);
    der.setFromMatrixColumn(camera.matrixWorld, 0); arr.setFromMatrixColumn(camera.matrixWorld, 1); haciaCam.setFromMatrixColumn(camera.matrixWorld, 2);
    lista.forEach((eq) => { if (elegido && eq.id !== elegido && eq.id !== 'dron' && eq.apaga > .98) return; eq.giros.forEach((g) => { g.r.rotation[g.eje] = g.fase + reloj * g.vel * VUELTA; }); });
    // Dron
    const d = fxId && fxTec === 'termografia-con-drones' ? DATOS[fxId + '/' + fxTec] : elegido && tecnica === 'termografia-con-drones' ? DATOS[elegido + '/' + tecnica] : null;
    if (d) dronMeta.set(d.d[0] + sin(reloj * .55) * (d.solar ? 1.9 : 1), d.d[1], d.d[2] + sin(reloj * 1.1) * .35); else dronMeta.set(-4.7 + sin(reloj * .35) * .7, 5.1 + techo * 1.9 + (elegido === 'tableros' ? 1.2 : 0), -3.5);
    DRON.lerp(dronMeta, quieto ? 1 : .07); dron.position.copy(DRON); dron.position.y += sin(reloj * 1.7) * .05; dron.rotation.set(sin(reloj * 1.3) * .03, .35, (dronMeta.x - DRON.x) * -.12); dron.scale.setScalar(1.15); dron.visible = !elegido || !!d || EQ.dron.apaga < .5;

    if (fxId) { const q = DATOS[fxId + '/' + fxTec]; if (q) FXS[fxTec](fxK, quieto ? 1.4 : reloj, q, fxId); }
    // Etiquetas de la planta y rótulo de la técnica
    const verPines = 1 - suave(0, .35, cam[6]);
    if (verPines > .02) {
      // De la más cercana a la más lejana: si dos chocan, la de atrás se sube
      const chico = W < 1024, puestas = [];
      IDS.map((id) => { const [x, y] = enPantallaXY(...PIN[id]); return { id, x, y: max(chico ? 40 : 54, y), z: proy.z }; }).sort((p, q) => p.z - q.z).forEach((p) => {
        if (!anchos[p.id] && op.pines[p.id]) anchos[p.id] = op.pines[p.id].firstElementChild.offsetWidth;
        const w = (anchos[p.id] || 24) / 2 + (chico ? 1 : 4), h = chico ? 25 : 33; let s = 0;
        while (s < 3 && p.y - (s + 1) * 28 > (chico ? 34 : 48) && puestas.some((q) => abs(q.x - p.x) < q.w + w && abs(q.y - (p.y - s * 28)) < h)) s++;
        puestas.push({ x: p.x, y: p.y - s * 28, w }); p.s = s;
        const el = op.pines[p.id], t = tallos[p.id] = tallos[p.id] === undefined || quieto ? s * 28 : tallos[p.id] + (s * 28 - tallos[p.id]) * .16;
        if (!el) return; poner(el, 'transform', `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)`);
        const v = t.toFixed(1) + 'px'; if (el._tallo !== v) { el._tallo = v; el.style.setProperty('--tallo', v); }
      });
    }
    IDS.forEach((id) => { const el = op.pines[id]; if (!el) return; poner(el, 'opacity', verPines.toFixed(2)); poner(el, 'visibility', verPines < .02 ? 'hidden' : 'visible'); });
    if (op.rotulo && W >= 1024) {
      const o = fxId ? suave(.35, 1, fxK) : 0; poner(op.rotulo, 'opacity', o.toFixed(2)); poner(op.linea, 'opacity', o.toFixed(2));
      if (o > .01) {
        // El rótulo va en un lugar libre del cuadro y una línea lo une a lo que se mide
        const [x, y] = enPantallaXY(ancla.x, ancla.y, ancla.z), c = marco.c, m = op.rotulo.firstElementChild.offsetWidth / 2 + 6, [fx, fy] = ROTULOS[fxId + '/' + fxTec] || [];
        const rx = lim(fx === undefined ? x : c.x + fx * c.w, c.x + m, c.x + c.w - m), ry = c.y + 30 + (fy || 0) * (c.h - 30);
        poner(op.rotulo, 'transform', `translate(${rx.toFixed(1)}px,${ry.toFixed(1)}px)`);
        // Sale del borde del rótulo que mira al punto
        const lado = abs(x - rx) > m && abs(y - ry + 15) < 40, sx = lado ? rx + (x > rx ? m - 6 : 6 - m) : lim(x, rx - m + 20, rx + m - 20), sy = lado ? ry - 15 : y > ry - 15 ? ry : ry - 30;
        poner(op.linea, 'width', hypot(x - sx, y - sy).toFixed(1) + 'px'); poner(op.linea, 'transform', `translate(${sx.toFixed(1)}px,${sy.toFixed(1)}px) rotate(${Math.atan2(y - sy, x - sx).toFixed(3)}rad)`);
      }
    }
    renderer.render(scene, camera);
  }

  // ---------- Tamaño ----------
  let escalaPx = 1;
  function ajustar() {
    const w = contenedor.clientWidth, h = contenedor.clientHeight; if (!w || !h) return;
    W = w; H = h; medirMarcos(); IDS.forEach((id) => { anchos[id] = 0; });
    // Tope de pixeles: en pantallas grandes baja la densidad, no la fluidez
    renderer.setPixelRatio(min(devicePixelRatio || 1, 2, sqrt(3.4e6 / (w * h))) * escalaPx); renderer.setSize(w, h, false);
    pedir(true);
  }

  // ---------- Reloj ----------
  let raf = 0, previo = null, ultimo = 0, visible = true, suma = 0, cuenta = 0;
  function cuadro(ms) {
    raf = 0;
    if (!visible || document.hidden) { previo = null; return; }
    const paso = previo === null ? 16 : ms - previo;
    // En reposo, a la mitad de cuadros
    if (previo !== null && !enMovimiento && paso < 30) { raf = requestAnimationFrame(cuadro); return; }
    previo = ms; const dt = min(.05, paso / 1000);
    if (!quieto) reloj += dt;
    enMovimiento = avanzar(quieto && camK < 1 ? DURA : dt) || arrastre !== null;
    pintar();
    // Si el equipo no alcanza, baja la resolución una o dos veces
    if (enMovimiento && paso < 200) { suma += paso; if (++cuenta >= 24) { if (suma / cuenta > 30 && escalaPx > .6) { escalaPx *= .8; ajustar(); } suma = cuenta = 0; } }
    if (!quieto || enMovimiento) raf = requestAnimationFrame(cuadro); else previo = null;
  }
  let enMovimiento = true, arrastre = null;
  function pedir(ya) { enMovimiento = enMovimiento || !!ya; if (!raf && visible && !document.hidden) { raf = requestAnimationFrame(cuadro); } }

  // ---------- Mano del visitante ----------
  const rayo = new THREE.Raycaster(), raton = new THREE.Vector2(), corteR = V3();
  function bajo(ev) {
    const c = lienzo.getBoundingClientRect(); raton.set((ev.clientX - c.left) / c.width * 2 - 1, 1 - (ev.clientY - c.top) / c.height * 2); rayo.setFromCamera(raton, camera);
    let mejor = null, d = Infinity; cajas.forEach(({ id, b }) => { if (EQ[id].oculta > .5) return; const p = rayo.ray.intersectBox(b, corteR); if (p) { const q = p.distanceTo(rayo.ray.origin); if (q < d) { d = q; mejor = id; } } }); return mejor;
  }
  const alBajar = (ev) => { if (ev.button) return; arrastre = { x: ev.clientX, y: ev.clientY, g: giroMeta, movio: false, id: ev.pointerId }; };
  const alMover = (ev) => {
    if (arrastre) {
      const dx = ev.clientX - arrastre.x;
      if (!arrastre.movio && abs(dx) > 7) { arrastre.movio = true; try { lienzo.setPointerCapture(arrastre.id); } catch (e) {} lienzo.style.cursor = 'grabbing'; op.alGirar && op.alGirar(); }
      if (arrastre.movio) { giroMeta = lim(arrastre.g - dx * .22, -45, 35); pedir(true); }
      return;
    }
    if (ev.pointerType === 'touch') return;
    const id = bajo(ev); lienzo.style.cursor = id ? 'pointer' : 'grab'; if (id !== sobre) { sobre = id; op.alPasar && op.alPasar(id); pedir(true); }
  };
  const alSoltar = (ev) => { const a = arrastre; arrastre = null; lienzo.style.cursor = 'grab'; if (!a || a.movio || ev.type === 'pointercancel') return; if (hypot(ev.clientX - a.x, ev.clientY - a.y) > 10) return; const id = bajo(ev); if (id) op.alElegir && op.alElegir(id); };
  const alSalir = () => { if (sobre && !arrastre) { sobre = null; op.alPasar && op.alPasar(null); pedir(true); } };
  lienzo.addEventListener('pointerdown', alBajar); lienzo.addEventListener('pointermove', alMover); lienzo.addEventListener('pointerup', alSoltar); lienzo.addEventListener('pointercancel', alSoltar); lienzo.addEventListener('pointerleave', alSalir);

  if (await respiro()) return desarmar();
  // ---------- Arranque ----------
  renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
  for (const k of Object.keys(DATOS)) { const [id, tec] = k.split('/'); if (tec !== 'termografia-infrarroja') FXS[tec](0, 0, DATOS[k], id); if (await respiro()) return desarmar(); }
  IDS.forEach((id) => { anillos[id].visible = false; });
  // Antes de ajustar(): ajustar pide el primer cuadro y compilaría todo de golpe
  if (await compilarPorPartes(renderer, scene, camera, respiro)) return desarmar();
  ajustar(); encuadrar(cam, 0);
  const obsTam = new ResizeObserver(ajustar); obsTam.observe(contenedor); obsTam.observe(op.marcos.general); obsTam.observe(op.marcos.cerca);
  const alCambiar = () => { if (!document.hidden) { previo = null; pedir(true); } };
  document.addEventListener('visibilitychange', alCambiar);
  const obsVer = new IntersectionObserver((e) => { visible = e[e.length - 1].isIntersecting; if (visible) { previo = null; pedir(true); } }); obsVer.observe(contenedor);
  pintar();

  return {
    /** Elige equipo y técnica; sin equipo, regresa a la vista general. */
    elegir(id, tec) {
      if (id !== elegido) { elegido = id; camDe = cam.slice(); camA = datosVista(id); camK = 0; giroMeta = 0; medirMarcos(); }
      tecnica = tec; pedir(true);
    },
    sobre(id) { sobre = id; pedir(true); },
    /** La imagen fija: la vista general sola, en PNG transparente. */
    foto(w, h) {
      const antes = [W, H, marco.g]; W = w; H = h; marco.g = { x: 0, y: 0, w, h };
      renderer.setPixelRatio(1); renderer.setSize(w, h, false); encuadrar(datosVista(null), 0); renderer.render(scene, camera); const url = lienzo.toDataURL('image/png');
      [W, H, marco.g] = antes; ajustar(); return url;
    },
    info: () => ({ llamadas: renderer.info.render.calls, triangulos: renderer.info.render.triangles, px: renderer.getPixelRatio(), escalaPx }),
    limpiar() {
      cancelAnimationFrame(raf); visible = false; obsTam.disconnect(); obsVer.disconnect(); document.removeEventListener('visibilitychange', alCambiar);
      E.limpiar(); matTerm.dispose(); if (geoTerm) geoTerm.dispose(); renderer.dispose(); if (renderer.forceContextLoss) renderer.forceContextLoss(); lienzo.remove();
    }
  };
}

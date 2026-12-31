/**
 * Lo que la planta de DIAPSA START no toma de lib/planta: la nave de día, el
 * escritorio con lo que cuenta cada caso, y su gente. Todo se arma con el mismo
 * taller, así que comparte luz, contorno y manera de deslavarse.
 */
import { BufferAttribute, BufferGeometry, CanvasTexture, DoubleSide, ExtrudeGeometry, Group, Mesh, MeshBasicMaterial, PlaneGeometry, Shape, TorusGeometry, sRGBEncoding } from "three";
import { analista } from "@/lib/planta/persona";
import { C, NARANJA, abre, acuesta, bola, caja, canto, cil, lineal, torno } from "@/lib/planta/taller";

const PI = Math.PI;
export const MURO = -5.6;

export const dibuja = (w, h, f) => {
  const l = document.createElement("canvas");
  l.width = w;
  l.height = h;
  f(l.getContext("2d"), w, h);
  const t = new CanvasTexture(l);
  t.encoding = sRGBEncoding;
  t.anisotropy = 4;
  return t;
};

/* ---------- la nave ---------- */
export function nave(res) {
  const t = abre(res);
  t.pon(caja(44, 0.2, 30), "hule", 0xaec0cc, 0, -0.1, 4);
  /* juntas del concreto y las dos rayas del pasillo */
  [-9.6, -6.4, -3.2, 0, 3.2, 6.4, 9.6].forEach((x) => t.pon(caja(0.03, 0.004, 26), "hule", 0x92a8b6, x + 1.1, 0.004, 4, undefined, true));
  [-3.2, 0.2, 3.6, 7].forEach((z) => t.pon(caja(44, 0.004, 0.03), "hule", 0x92a8b6, 0, 0.004, z, undefined, true));
  /* muro: zócalo pintado, lámina y ventanas arriba */
  t.pon(caja(44, 1.3, 0.3), "hule", 0x7fa0b4, 0, 0.65, MURO);
  t.pon(caja(44, 2.1, 0.24), "hule", 0xd3dfe6, 0, 2.35, MURO);
  t.pon(caja(44, 1.6, 0.24), "hule", 0xd3dfe6, 0, 7, MURO);
  for (let x = -21; x <= 21; x += 0.5) if (Math.abs(((x + 33) % 6.6) - 3.3) < 3) t.pon(caja(0.045, 2.06, 0.03), "hule", 0xbccdd7, x, 2.35, MURO + 0.13, undefined, true);
  t.pon(caja(44, 0.12, 0.4), "pintura", 0x7e9bad, 0, 3.44, MURO + 0.02);
  for (let x = -19.8; x <= 19.8; x += 1.1) t.pon(caja(0.07, 2.8, 0.14), "pintura", 0x7e9bad, x, 4.85, MURO + 0.04);
  t.pon(caja(44, 0.06, 0.14), "pintura", 0x7e9bad, 0, 4.7, MURO + 0.04);
  /* columnas y la charola de cables que corre por el muro */
  [-13.2, -6.6, 0, 6.6, 13.2].forEach((x) => {
    [-0.17, 0.17].forEach((d) => t.pon(caja(0.07, 8, 0.42), "pintura", 0x6f8fa3, x + d + 1.75, 4, MURO + 0.36));
    t.pon(caja(0.32, 8, 0.08), "pintura", 0x6f8fa3, x + 1.75, 4, MURO + 0.36);
  });
  t.pon(caja(44, 0.07, 0.3), "metal", C.medio, 0, 3.08, MURO + 0.42);
  t.pon(caja(44, 0.13, 0.03), "metal", C.medio, 0, 3.13, MURO + 0.57);
  [0, 0.09, 0.18].forEach((d, i) => t.pon(acuesta(cil(0.035, 44, 8)), "hule", [C.hule, C.marino, C.oscuro][i], 0, 3.15, MURO + 0.33 + d));
  const g = t.cierra();
  const cielo = new Mesh(new PlaneGeometry(44, 2.9), new MeshBasicMaterial({ map: dibuja(512, 64, (c, w, h) => {
    const d = c.createLinearGradient(0, 0, 0, h);
    d.addColorStop(0, "#cfe6f4");
    d.addColorStop(1, "#f7fbfd");
    c.fillStyle = d;
    c.fillRect(0, 0, w, h);
  }) }));
  cielo.position.set(0, 4.85, MURO + 0.01);
  g.add(cielo);
  return g;
}

/* ---------- el escritorio ---------- */
/** Altura de la cubierta y dónde queda la pantalla. */
export const MESA = { alto: 0.93, monitor: { x: 0.72, y: 1.6, z: -0.26, w: 1.5, h: 0.92 } };

export function mesa(res) {
  const t = abre(res);
  const m = MESA.monitor;
  t.pon(canto(3.3, 0.08, 1.24, 0.02), "pintura", 0xe3c79f, 0, MESA.alto - 0.04, 0);
  t.pon(canto(3.22, 0.05, 1.16, 0.015), "pintura", C.oscuro, 0, MESA.alto - 0.1, 0);
  [-1.5, 1.5].forEach((x) => [-0.5, 0.5].forEach((z) => t.pon(caja(0.08, 0.84, 0.08), "pintura", C.marino, x, 0.42, z)));
  [-1.5, 1.5].forEach((x) => t.pon(caja(0.05, 0.06, 0.94), "pintura", C.marino, x, 0.2, 0));
  /* cajonera */
  t.pon(canto(0.62, 0.72, 0.9, 0.02), "pintura", C.medio, 1.08, 0.44, -0.02);
  [0.22, 0.46, 0.68].forEach((y) => { t.pon(canto(0.56, 0.2, 0.03, 0.01), "pintura", C.claro, 1.08, y, 0.44); t.pon(caja(0.2, 0.025, 0.03), "metal", C.oscuro, 1.08, y + 0.04, 0.47); });
  /* pantalla, teclado y ratón */
  t.pon(canto(m.w + 0.09, m.h + 0.09, 0.07, 0.025), "hule", 0x16303f, m.x, m.y, m.z - 0.045);
  t.pon(canto(0.12, 0.34, 0.06, 0.01), "metal", C.oscuro, m.x, 1.08, m.z - 0.09);
  t.pon(canto(0.56, 0.03, 0.32, 0.01), "metal", C.oscuro, m.x, MESA.alto + 0.015, m.z - 0.02);
  t.pon(canto(0.66, 0.03, 0.22, 0.01), "hule", C.hule, m.x - 0.1, MESA.alto + 0.015, 0.3);
  t.pon(canto(0.09, 0.035, 0.14, 0.012), "hule", C.hule, m.x + 0.4, MESA.alto + 0.018, 0.3);
  return t.cierra();
}

/** Llave combinada: lo único que hay cuando no hay programa. */
export function llave(res) {
  const t = abre(res);
  const s = new Shape();
  /* mango */
  s.moveTo(-0.34, 0.045).lineTo(0.3, 0.05);
  /* boca abierta */
  s.quadraticCurveTo(0.37, 0.15, 0.5, 0.15).lineTo(0.62, 0.11).lineTo(0.5, 0.052).lineTo(0.47, 0).lineTo(0.5, -0.052).lineTo(0.62, -0.11).lineTo(0.5, -0.15);
  s.quadraticCurveTo(0.37, -0.15, 0.3, -0.05).lineTo(-0.34, -0.045);
  s.absarc(-0.44, 0, 0.12, -0.38, 0.38, true);
  const hueco = new Shape();
  for (let i = 0; i <= 12; i++) { const a = (i / 12) * PI * 2; hueco[i ? "lineTo" : "moveTo"](-0.44 + Math.cos(a) * 0.066, Math.sin(a) * 0.066); }
  s.holes.push(hueco);
  t.pon(new ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.01, bevelSegments: 2, curveSegments: 20 }).rotateX(-PI / 2), "metal", 0x8aa1af, 0, 0.014, 0);
  t.pon(caja(0.36, 0.01, 0.045), "metal", 0x6f8798, -0.02, 0.068, 0);
  return t.cierra();
}

/** La maleta del equipo. La tapa gira aparte. */
export function maleta(res) {
  const g = new Group();
  const [W, D] = [1.06, 0.74];
  const t = abre(res);
  t.pon(canto(W, 0.24, D, 0.045), "pintura", NARANJA, 0, 0.12, 0);
  t.pon(canto(W - 0.12, 0.02, D - 0.12, 0.02), "hule", 0x33414c, 0, 0.243, 0);
  /* espuma con los huecos de lo que ya anda en planta */
  t.pon(canto(0.3, 0.012, 0.4, 0.02), "hule", 0x141d24, -0.25, 0.25, 0.02);
  t.pon(cil(0.07, 0.012, 20), "hule", 0x141d24, 0.06, 0.25, -0.13);
  t.pon(new TorusGeometry(0.12, 0.022, 8, 30).rotateX(PI / 2), "hule", 0x5d7484, 0.27, 0.262, 0.08);
  t.pon(new TorusGeometry(0.085, 0.02, 8, 26).rotateX(PI / 2), "hule", 0x5d7484, 0.27, 0.275, 0.08);
  t.pon(cil(0.045, 0.1, 16), "metal", C.claro, 0.06, 0.28, 0.12);
  const asa = [[-0.19, 0.12], [-0.19, 0.19], [0.19, 0.19], [0.19, 0.12]];
  [0, 1, 2].forEach((i) => { const [a, b] = [asa[i], asa[i + 1]]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.05; t.pon(i === 1 ? caja(l, 0.05, 0.05) : caja(0.05, 0.05, l), "hule", C.hule, (a[0] + b[0]) / 2, 0.13, D / 2 - 0.12 + (a[1] + b[1]) / 2); });
  [-0.36, 0.36].forEach((x) => t.pon(canto(0.13, 0.16, 0.04, 0.012), "hule", C.hule, x, 0.2, D / 2 + 0.012));
  const abajo = t.cierra();
  const u = abre(res);
  const z = D / 2;
  u.pon(canto(W, 0.17, D, 0.045), "pintura", NARANJA, 0, 0.085, z);
  [-0.3, 0, 0.3].forEach((x) => u.pon(canto(0.13, 0.03, D - 0.16, 0.012), "pintura", 0xe08e02, x, 0.172, z));
  u.pon(canto(W - 0.12, 0.02, D - 0.12, 0.02), "hule", 0x33414c, 0, -0.004, z);
  const tapa = u.cierra();
  tapa.position.set(0, 0.245, -D / 2);
  /* el polvo: una capa pareja sobre la tapa, con la huella de una mano que solo la movió */
  const polvo = new Mesh(new PlaneGeometry(W - 0.03, D - 0.03), new MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, map: dibuja(256, 180, (c, w, h) => {
    c.fillStyle = "rgba(222,214,200,.74)";
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { c.fillStyle = i % 3 ? "rgba(255,250,240,.5)" : "rgba(150,138,118,.35)"; c.fillRect((i * 97.3) % w, (i * 53.7) % h, 1.6, 1.6); }
  }) }));
  polvo.rotation.x = -PI / 2;
  polvo.position.set(0, 0.192, z);
  polvo.renderOrder = 2;
  tapa.add(polvo);
  g.add(abajo, tapa);
  return Object.assign(g, { piezas: [abajo, tapa], tapa, polvo });
}

/** Reportes que nadie abre, uno sobre otro. */
export function reportes(res) {
  const t = abre(res);
  const azar = (i, k) => ((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1 - 0.5;
  let y = 0;
  for (let i = 0; i < 15; i++) {
    const carpeta = i % 4 === 2;
    const h = carpeta ? 0.035 : 0.05 + (azar(i, 1) + 0.5) * 0.025;
    const giro = { y: azar(i, 2) * 0.34 };
    const [x, z] = [azar(i, 3) * 0.09, azar(i, 4) * 0.07];
    t.pon(caja(0.62, h - 0.006, 0.82), "hule", carpeta ? [C.motor, NARANJA, C.motor][i % 3] : [0xffffff, 0xf3efe6, 0xfafafa][i % 3], x, y + h / 2, z, giro);
    /* hojas: rayitas al canto */
    if (!carpeta) [0.35, 0.68].forEach((k) => t.pon(caja(0.626, 0.004, 0.826), "hule", 0xb8c3ca, x, y + h * k, z, giro, true));
    y += h;
  }
  t.pon(caja(0.62, 0.012, 0.82), "hule", 0xffffff, 0.62, 0.006, 0.05, { y: -0.35 });
  const g = t.cierra();
  const hoja = new Mesh(new PlaneGeometry(0.6, 0.8), new MeshBasicMaterial({ map: dibuja(240, 320, (c, w, h) => {
    c.fillStyle = "#fff"; c.fillRect(0, 0, w, h);
    c.fillStyle = "#0b4a6b"; c.fillRect(0, 0, w, 42);
    c.fillStyle = "#c3d0d8"; [66, 88, 110].forEach((v) => c.fillRect(20, v, w - 40, 9));
    c.strokeStyle = "#e05a1f"; c.lineWidth = 7; c.beginPath(); [[20, 270], [70, 262], [115, 250], [160, 214], [214, 150]].forEach(([x, v], i) => (i ? c.lineTo(x, v) : c.moveTo(x, v))); c.stroke();
    c.strokeStyle = "#8fa5b3"; c.lineWidth = 3; c.strokeRect(20, 136, w - 40, 150);
  }) }));
  hoja.rotation.set(-PI / 2, 0, 0.12);
  hoja.position.set(0.02, y + 0.004, 0);
  g.add(hoja);
  return g;
}

/** Lo que dejó quien sabía: su casco y su libreta. */
export function casco(res) {
  const t = abre(res);
  const k = 2;
  const p = (xs) => xs.map(([x, y]) => [x * k, y * k]);
  t.pon(torno(p([[0.142, 0], [0.142, 0.04], [0.125, 0.1], [0.08, 0.148], [0, 0.165]]), 36), "pintura", 0xffffff, 0, 0.02, 0);
  t.pon(torno(p([[0, -0.004], [0.165, -0.004], [0.165, 0.01], [0, 0.01]]), 36).scale(0.94, 1, 1.14), "pintura", 0xffffff, 0, 0.02, 0.06);
  t.pon(torno([[0.285, 0], [0.292, 0], [0.292, 0.035], [0.285, 0.035]], 36), "hule", NARANJA, 0, 0.06, 0);
  const x = 0.62;
  t.pon(canto(0.42, 0.05, 0.56, 0.015), "hule", C.motor, x, 0.025, 0.06, { y: -0.25 });
  t.pon(caja(0.4, 0.035, 0.54), "hule", 0xffffff, x + 0.012, 0.026, 0.06, { y: -0.25 });
  t.pon(caja(0.05, 0.056, 0.565), "hule", NARANJA, x + 0.12, 0.027, 0.09, { y: -0.25 });
  t.pon(acuesta(cil(0.014, 0.34, 10)), "metal", C.hule, x - 0.04, 0.066, 0.06, { y: 0.7 });
  return t.cierra();
}

/** Planta nueva: planos y manuales. */
export function planos(res) {
  const t = abre(res);
  [[-0.5, C.motor], [-0.37, 0xffffff], [-0.24, NARANJA], [-0.11, C.marino]].forEach(([x, c], i) => {
    t.pon(canto(0.115, 0.56, 0.44, 0.012), "hule", c, x, 0.28, -0.33);
    t.pon(caja(0.07, 0.2, 0.006), "hule", i === 1 ? C.motor : 0xffffff, x, 0.36, -0.107, undefined, true);
  });
  [[0.16, 0.05, -0.42], [0.16, 0.05, -0.31], [0.16, 0.14, -0.365]].forEach(([x, y, z], i) => {
    t.pon(acuesta(cil(0.05, 0.96, 20)), "hule", i === 2 ? 0x2d7fb4 : 0xffffff, x + 0.1, y, z + 0.0);
    t.pon(acuesta(cil(0.052, 0.05, 20)), "hule", NARANJA, x + 0.1, y, z + 0.0);
  });
  const g = t.cierra();
  const plano = new Mesh(new PlaneGeometry(1.32, 0.62), new MeshBasicMaterial({ map: dibuja(660, 310, (c, w, h) => {
    c.fillStyle = "#1f6fa3"; c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(255,255,255,.2)"; c.lineWidth = 1.5;
    for (let x = 0; x < w; x += 30) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    for (let y = 0; y < h; y += 30) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    c.strokeStyle = "#fff"; c.lineWidth = 6; c.strokeRect(14, 14, w - 28, h - 28);
    c.lineWidth = 7;
    c.strokeRect(70, 110, 130, 80); c.strokeRect(200, 134, 60, 32);
    c.beginPath(); c.arc(320, 150, 58, 0, 7); c.stroke();
    c.beginPath(); c.moveTo(320, 92); c.lineTo(320, 50); c.lineTo(470, 50); c.lineTo(470, 220); c.stroke();
    c.strokeRect(430, 190, 90, 70);
    c.fillStyle = "#fff"; c.fillRect(556, 232, 76, 10); c.fillRect(556, 254, 54, 10);
  }) }));
  plano.rotation.x = -PI / 2;
  plano.position.set(0.02, 0.012, 0.24);
  g.add(plano);
  return g;
}

/* ---------- la gente ---------- */
const ROPA = { manga: 0x1d4a66, guante: 0x37474f };
/** Quien enseña va de casco blanco y chaleco naranja; la gente de la planta, de casco azul. */
const PLANTA = { 0xffffff: 0x2f86bd };
const MAESTRO = { 0xcfe04a: NARANJA };
const PIEL = { 0xc58f6c: 0x9a6a4c };

const pivote = (res, arma, x, y) => {
  const t = abre(res);
  arma(t);
  const g = t.cierra();
  g.position.set(x, y, 0);
  return g;
};
const manga = (largo, r1, r2) => torno([[0, 0.05], [r1 * 0.7, 0.045], [r1, 0], [r2, -largo], [0, -largo]], 16);

const EN_MANO = {
  colector: (t) => {
    t.pon(canto(0.27, 0.07, 0.36, 0.025).rotateX(0.75), "hule", 0x1c2a33, 0.14, -0.36, 0.08);
    t.pon(caja(0.2, 0.012, 0.19).rotateX(0.75), "pintura", 0x9fe0f2, 0.14, -0.315, 0.075);
  },
  tableta: (t) => {
    t.pon(canto(0.36, 0.03, 0.48, 0.015).rotateX(0.7), "hule", C.marino, 0.16, -0.36, 0.08);
    t.pon(caja(0.31, 0.012, 0.42).rotateX(0.7), "pintura", 0xffffff, 0.16, -0.34, 0.075);
  },
};
/** Una persona de pie. Cada brazo dice cuánto levanta el hombro y el codo, y qué lleva en la mano. */
export function persona(res, { brazos, maestro = false, morena = false }) {
  const r = { ...res, tonos: { ...res.tonos, ...(maestro ? MAESTRO : PLANTA), ...(morena ? PIEL : {}) } };
  const g = analista(r);
  const propios = g.children.slice(3);
  propios.forEach((b) => { g.remove(b); b.traverse((o) => o.geometry?.dispose()); });
  [-0.25, 0.25].forEach((x, i) => {
    const { hombro, codo, giro = 0, lleva } = brazos[i];
    const b = pivote(r, (t) => t.pon(manga(0.3, 0.068, 0.055), "hule", ROPA.manga), x, 1.45);
    b.rotation.set(hombro, 0, giro);
    const a = pivote(r, (t) => {
      t.pon(manga(0.26, 0.055, 0.045), "hule", ROPA.manga);
      t.pon(bola(0.055, 12), "hule", ROPA.guante, 0, -0.3, 0);
      EN_MANO[lleva]?.(t);
    }, 0, -0.29);
    a.rotation.x = codo;
    b.add(a);
    g.add(b);
  });
  return g;
}
/** La misma analista de siempre, midiendo, con la ropa de la planta. */
export const mide = (res) => analista({ ...res, tonos: { ...res.tonos, ...PLANTA } });
export const colorea = (res) => ({ ...res, tonos: { ...res.tonos, ...PLANTA } });

/* ---------- la ruta en el piso ---------- */
/** Una cinta pintada que se traza de principio a fin: `avanza(0..1)`. */
export function cinta(puntos, ancho, rc = 0.7) {
  const linea = [];
  puntos.forEach(([x, z], i) => {
    if (!i || i === puntos.length - 1) return linea.push([x, z]);
    const lado = ([a, b]) => { const l = Math.hypot(a - x, b - z); return [x + ((a - x) / l) * rc, z + ((b - z) / l) * rc]; };
    const [p, q] = [lado(puntos[i - 1]), lado(puntos[i + 1])];
    for (let k = 0; k <= 10; k++) { const u = k / 10; linea.push([(1 - u) ** 2 * p[0] + 2 * u * (1 - u) * x + u * u * q[0], (1 - u) ** 2 * p[1] + 2 * u * (1 - u) * z + u * u * q[1]]); }
  });
  /* pasos parejos, para que se trace a la misma velocidad */
  const fina = [linea[0]];
  for (let i = 1; i < linea.length; i++) {
    const [a, b] = [linea[i - 1], linea[i]];
    const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.06));
    for (let k = 1; k <= n; k++) fina.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]);
  }
  const v = [];
  fina.forEach(([x, z], i) => {
    const [a, b] = [fina[Math.max(0, i - 1)], fina[Math.min(fina.length - 1, i + 1)]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const [nx, nz] = [(-(b[1] - a[1]) / l) * (ancho / 2), ((b[0] - a[0]) / l) * (ancho / 2)];
    v.push(x + nx, 0, z + nz, x - nx, 0, z - nz);
  });
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(v), 3));
  const caras = [];
  for (let i = 0; i < fina.length - 1; i++) caras.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  g.setIndex(caras);
  const m = new Mesh(g, new MeshBasicMaterial({ color: lineal(NARANJA), side: DoubleSide, toneMapped: false }));
  m.position.y = 0.022;
  return Object.assign(m, { avanza: (k) => { g.setDrawRange(0, Math.round((fina.length - 1) * k) * 6); m.visible = k > 0; } });
}

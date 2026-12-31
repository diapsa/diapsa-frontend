/**
 * La estación de compresión del ducto de ejemplo: el gas sube del suelo, entra
 * a la unidad de compresión, pasa por el enfriador y vuelve a bajar. A un lado
 * están los equipos chicos que la pueden parar. Con esto se sacan las imágenes
 * fijas de la página; no se dibuja en vivo.
 */
import { DoubleSide, Group, Mesh, MeshBasicMaterial, Path, Shape, ShapeGeometry } from "three";
import { bomba, motor } from "../../../../lib/planta/maquinas";
import { analista } from "../../../../lib/planta/persona";
import { C, NARANJA, abre, acuesta, bola, caja, canto, cil, deFrente, lineal, torno, tubo } from "../../../../lib/planta/taller";
import { TUBO, cerca } from "./equipo";
import { DUCTO } from "./terreno";
import { perfil } from "./vehiculos";

const PI = Math.PI;
const vueltas = (n, f) => { for (let i = 0; i < n; i++) f((i / n) * PI * 2, i); };
const JUNTA = 0x41637b;
const ACERO = 0x9fb3c1;

/** La plancha de la estación y dónde va cada equipo, por su centro. */
export const SITIO = { x0: -27.7, x1: -14.2, z1: -5.2 };
export const PISO = 0.08;
export const EN = {
  unidad: [-22, -3.3],
  enfriador: [-17.3, -3],
  aceite: [-21.35, -1],
  aire: [-26, -1.4],
  tablero: [-26.3, -4.5],
  entra: -24.15,
  sale: -14.8,
};
/** De centro a centro de los tres ventiladores, y su motor respecto al centro del enfriador. */
const PASO = 1.32;
const MOTOR = { y: 1.14, z: 0.68, tam: 0.5 };
/** El motor de un ventilador: 1, 2 o 3. */
export const motorDe = (n) => [EN.enfriador[0] + (n - 2) * PASO, MOTOR.y, EN.enfriador[1] + MOTOR.z];

/** Por dónde corre el gas, de la entrada a la salida: para dibujar encima. */
export const GAS = {
  llega: [[EN.entra, DUCTO.y, 0], [EN.entra, 1.95, 0], [EN.entra, 1.95, -2.15], [-23.2, 1.95, -2.15]],
  cruza: [[-22.1, 0.6, -2.15], [-19.68, 0.6, -2.15], [-19.68, 2.17, -2.15], [-19.3, 2.17, -2.15]],
  baja: [[-15.3, 2.17, -2.15], [EN.sale, 2.17, -2.15], [EN.sale, 2.17, 0], [EN.sale, DUCTO.y, 0], [-13.9, DUCTO.y, 0]],
};

/** Brida doble con sus tornillos; `eje` es hacia dónde corre el tubo. */
function brida(t, r, x, y, z, eje = "x") {
  const pon = (g, color, d, u = 0, v = 0) => {
    if (eje === "x") t.pon(acuesta(g), "metal", color, x + d, y + u, z + v);
    else if (eje === "y") t.pon(g, "metal", color, x + u, y + d, z + v);
    else t.pon(deFrente(g), "metal", color, x + u, y + v, z + d);
  };
  [-0.04, 0.04].forEach((d) => pon(cil(r * 1.5, 0.065, 28), ACERO, d));
  vueltas(10, (a) => pon(cil(0.022, 0.2, 6), C.oscuro, 0, Math.cos(a) * r * 1.28, Math.sin(a) * r * 1.28));
}

/* ---------- la tubería del gas ---------- */
/** Todo el recorrido del gas dentro de la estación. `desde`: dónde empieza el ducto enterrado. */
export function tuberia(res, desde) {
  const t = abre(res);
  const { y, r } = DUCTO;
  const [a, b] = [EN.entra, EN.sale];
  const aro = (g, x, w, z) => t.pon(g, "pintura", JUNTA, x, w, z);
  /* llega enterrado y sube */
  t.pon(tubo([[desde - 0.18, y, 0], [a, y, 0], [a, 0.42, 0]], r, 0.72, 26), "pintura", TUBO);
  for (let x = desde + 2.4; x < a - 1; x += 3.3) aro(acuesta(cil(r * 1.045, 0.34, 28)), x, y, 0);
  aro(acuesta(cil(r * 1.03, 0.07, 28)), a - 0.72, y, 0);
  aro(cil(r * 1.03, 0.07, 28), a, y + 0.72, 0);
  t.pon(acuesta(cil(r * 0.86, 0.02, 26)), "hule", 0x17303f, desde - 0.19, y, 0);
  /* baja y se va enterrado */
  t.pon(tubo([[b, 0.42, 0], [b, y, 0], [-13.8, y, 0]], r, 0.72, 26), "pintura", TUBO);
  aro(cil(r * 1.03, 0.07, 28), b, y + 0.72, 0);
  /* arriba del suelo el tubo es más angosto: reducción y brida */
  const q = 0.27;
  [a, b].forEach((x) => {
    t.pon(torno([[r, 0], [r, 0.03], [q, 0.26], [q, 0.32]], 28), "pintura", TUBO, x, 0.42, 0);
    aro(cil(r * 1.03, 0.06, 28), x, 0.42, 0);
    brida(t, q, x, 0.82, 0, "y");
  });
  const fino = (p, w = q, rc = 0.42) => t.pon(tubo(p, w, rc, 24), "pintura", TUBO);
  fino([[a, 0.72, 0], ...GAS.llega.slice(1)]);
  const [c, d] = [GAS.cruza, GAS.baja];
  fino([[c[0][0] - 0.1, c[0][1], c[0][2]], ...c.slice(1)], 0.19, 0.34);
  fino([d[0], d[1], d[2], [b, 0.72, 0]]);
  brida(t, 0.19, -19.68, 1.4, -2.15, "y");
  brida(t, q, a, 1.95, -1.05, "z");
  brida(t, q, b, 2.17, -1.05, "z");
  /* apoyos del tramo que cruza */
  [-21.35, -20.35].forEach((x) => { t.pon(canto(0.1, 0.34, 0.26, 0.02), "metal", C.oscuro, x, 0.24, -2.15); t.pon(canto(0.26, 0.05, 0.4, 0.015), "metal", C.oscuro, x, 0.1, -2.15); });
  return t.cierra();
}

/* ---------- la unidad de compresión ---------- */
export function unidadDeCompresion(res) {
  const g = new Group();
  const t = abre(res);
  const y = 1.12;
  /* patín */
  t.pon(canto(3.95, 0.12, 1.75, 0.02), "hule", C.concreto, 0, PISO + 0.05, 0.05);
  [-0.55, 0.55].forEach((z) => t.pon(caja(3.8, 0.2, 0.14), "pintura", C.marino, 0, 0.29, z));
  t.pon(caja(3.8, 0.04, 1.3), "pintura", C.marino, 0, 0.4, 0);
  /* cárter, con sus tapas y su tapa de arriba */
  const xc = -0.92;
  t.pon(canto(1.62, 0.92, 0.9, 0.05), "pintura", 0x2a688d, xc, 0.88, -0.1);
  t.pon(canto(1.7, 0.09, 0.98, 0.02), "pintura", C.motor, xc, 1.38, -0.1);
  t.pon(canto(1.2, 0.16, 0.6, 0.04), "pintura", C.motor, xc, 1.5, -0.1);
  t.pon(canto(1.7, 0.08, 1.0, 0.02), "pintura", C.motor, xc, 0.46, -0.1);
  [-0.6, 0, 0.6].forEach((dx) => t.pon(cil(0.03, 0.08, 8), "metal", C.claro, xc + dx, 1.6, 0.1));
  /* los dos cilindros, de frente */
  const xs = [-1.33, -0.52];
  for (const x of xs) {
    t.pon(deFrente(cil(0.2, 0.36, 26)), "pintura", C.motor, x, y, 0.5);
    t.pon(deFrente(torno([[0, -0.3], [0.3, -0.3], [0.33, -0.27], [0.33, -0.21], [0.29, -0.19], [0.29, 0.19], [0.33, 0.21], [0.33, 0.28], [0, 0.28]], 32)), "pintura", C.claro, x, y, 0.98);
    t.pon(deFrente(torno([[0, 0], [0.29, 0], [0.29, 0.05], [0.17, 0.08], [0.15, 0.13], [0, 0.14]], 30)), "pintura", C.motor, x, y, 1.26);
    vueltas(10, (a) => t.pon(deFrente(cil(0.022, 0.05, 6)), "metal", C.oscuro, x + Math.cos(a) * 0.25, y + Math.sin(a) * 0.25, 1.32));
    /* cuellos hacia las dos botellas */
    t.pon(cil(0.13, 0.4, 22), "pintura", TUBO, x, 1.6, 1.0);
    t.pon(cil(0.19, 0.06, 22), "metal", ACERO, x, 1.5, 1.0);
    t.pon(cil(0.11, 0.3, 22), "pintura", TUBO, x, 0.76, 1.0);
  }
  /* las botellas: arriba entra el gas, abajo sale */
  const z = EN.unidad[1];
  const botella = (x0, x1, w, r) => t.pon(acuesta(torno([[0, x0], [r * 0.6, x0 + 0.02], [r * 0.92, x0 + 0.09], [r, x0 + 0.2], [r, x1 - 0.2], [r * 0.92, x1 - 0.09], [r * 0.6, x1 - 0.02], [0, x1]], 30)), "pintura", TUBO, 0, w, -2.15 - z);
  botella(-1.86, -0.02, 1.95, 0.29);
  botella(-1.76, 0.02, 0.6, 0.22);
  [-1.55, -0.3].forEach((x) => { t.pon(acuesta(cil(0.3, 0.05, 30)), "pintura", JUNTA, x, 1.95, -2.15 - z); });
  [-1.3, -0.4].forEach((x) => t.pon(canto(0.1, 0.34, 0.24, 0.02), "metal", C.oscuro, x, 0.25, -2.15 - z));
  /* cople, con su guarda */
  t.pon(acuesta(torno([[0, -0.16], [0.24, -0.16], [0.26, -0.13], [0.26, 0.13], [0.24, 0.16], [0, 0.16]], 28)), "pintura", NARANJA, 0.02, y, -0.05);
  t.pon(canto(0.28, 0.66, 0.34, 0.02), "pintura", C.medio, 0.02, 0.74, -0.05);
  t.pon(canto(1.5, 0.12, 0.98, 0.02), "pintura", C.oscuro, 1.02, 0.47, -0.05);
  /* el techo, inclinado hacia el frente */
  const [f, d] = [1.62, -1.3];
  const caida = 0.24 / (f - d);
  const alto = (w) => 2.86 - (w - d) * caida;
  [-2.02, 2.02].forEach((x) => {
    [f - 0.18, d + 0.18].forEach((w) => { t.pon(canto(0.13, alto(w) - PISO, 0.13, 0.01), "pintura", C.oscuro, x, (alto(w) + PISO) / 2, w); t.pon(canto(0.3, 0.05, 0.3, 0.01), "metal", C.oscuro, x, PISO + 0.02, w); });
    t.pon(canto(0.1, 0.16, f - d, 0.01), "pintura", C.oscuro, x, alto((f + d) / 2) - 0.03, (f + d) / 2, { x: Math.atan(caida) });
  });
  const lamina = { x: Math.atan(caida) };
  const zm = (f + d) / 2;
  t.pon(canto(4.5, 0.06, f - d + 0.35, 0.015), "pintura", 0xc3d1da, 0, alto(zm) + 0.09, zm, lamina);
  for (let i = 0; i <= 14; i++) t.pon(caja(0.05, 0.05, f - d + 0.35), "pintura", 0xa9bcc8, -2.2 + (i * 4.4) / 14, alto(zm) + 0.135, zm, lamina);
  g.add(t.cierra());
  /* el motor que la mueve */
  const m = abre(res);
  motor(m, 0, 0, 0.42);
  const mm = m.cierra();
  mm.scale.setScalar(1.22);
  mm.rotation.y = PI;
  mm.position.set(1.02, y, -0.05);
  g.add(mm);
  return g;
}

/* ---------- el enfriador ---------- */
/** Una banda abierta entre dos poleas acostadas, sobre el plano del piso. */
function transmision(t, x, y, z0, r0, z1, r1, h = 0.07) {
  const L = z1 - z0;
  const a = Math.asin((r0 - r1) / L);
  const w = L * Math.cos(a);
  [-1, 1].forEach((s) => {
    const [n0, n1] = [Math.cos(a), Math.sin(a)];
    const cx = s * n0 * ((r0 + r1) / 2);
    const cz = (z0 + n1 * r0 + z1 + n1 * r1) / 2;
    t.pon(caja(0.022, h, w), "hule", C.hule, x + cx, y, cz, { y: -s * a });
  });
  [[z0, r0], [z1, r1]].forEach(([z, r]) => {
    t.pon(torno([[0, -h * 0.75], [r + 0.03, -h * 0.75], [r + 0.03, -h * 0.5], [r, -h * 0.45], [r, h * 0.45], [r + 0.03, h * 0.5], [r + 0.03, h * 0.75], [0, h * 0.75]], 32), "metal", C.claro, x, y, z);
    t.pon(cil(r + 0.012, h, 32), "hule", C.hule, x, y, z);
    t.pon(cil(0.06, h * 2.2, 16), "metal", C.oscuro, x, y, z);
  });
}

/** El enfriador de gas: en alto, con tres ventiladores arriba y sus motores abajo. */
export function enfriador(res) {
  const g = new Group();
  const t = abre(res);
  const [W, D] = [4, 2.2];
  const [y0, y1, y2, y3] = [1.94, 2.4, 2.72, 3.08];
  /* patas, zapatas y tirantes */
  [-1, 1].forEach((s) => {
    [-D / 2 + 0.08, D / 2 - 0.08].forEach((z) => { t.pon(canto(0.14, y0 - PISO, 0.14, 0.01), "pintura", C.oscuro, s * (W / 2 - 0.09), (y0 + PISO) / 2, z); t.pon(canto(0.34, 0.06, 0.34, 0.01), "metal", C.oscuro, s * (W / 2 - 0.09), PISO + 0.03, z); });
    const largo = Math.hypot(D - 0.3, 1.3);
    [-1, 1].forEach((k) => t.pon(caja(0.045, largo, 0.045), "pintura", C.oscuro, s * (W / 2 - 0.09), 1.1, 0, { x: k * Math.atan2(D - 0.3, 1.3) }));
  });
  [-D / 2 + 0.08, D / 2 - 0.08].forEach((z) => t.pon(canto(W, 0.16, 0.12, 0.01), "pintura", C.oscuro, 0, y0 - 0.02, z));
  /* el haz: riel arriba, riel abajo y los tubos aletados a la vista */
  t.pon(caja(W - 0.5, y1 - y0 - 0.06, D - 0.22), "hule", C.oscuro, 0, (y0 + y1) / 2 + 0.02, 0);
  [y0 + 0.09, y1 - 0.03].forEach((y) => [-D / 2 + 0.05, D / 2 - 0.05].forEach((z) => t.pon(canto(W - 0.4, 0.07, 0.1, 0.01), "pintura", C.claro, 0, y, z)));
  [0, 1, 2, 3].forEach((k) => [-1, 1].forEach((s) => t.pon(acuesta(cil(0.036, W - 0.5, 12)), "metal", 0xdfe8ee, 0, y0 + 0.165 + k * 0.075, s * (D / 2 - 0.09))));
  [-0.5, 0.5].forEach((k) => [-1, 1].forEach((s) => t.pon(canto(0.09, y1 - y0 - 0.04, 0.12, 0.01), "pintura", C.claro, k * PASO, (y0 + y1) / 2 + 0.03, s * (D / 2 - 0.05))));
  /* los cabezales, con sus tapones */
  [-1, 1].forEach((s) => {
    t.pon(canto(0.26, y1 - y0 + 0.04, D - 0.02, 0.02), "pintura", TUBO, s * (W / 2 - 0.13), (y0 + y1) / 2 + 0.03, 0);
    for (let i = 0; i < 9; i++) [0.12, 0.27].forEach((k) => t.pon(acuesta(cil(0.032, 0.05, 6)), "metal", C.claro, s * (W / 2 + 0.005), y0 + 0.02 + k, -0.86 + i * 0.215));
    [-0.07, 0.07].forEach((dx) => t.pon(deFrente(cil(0.03, 0.05, 6)), "metal", C.claro, s * (W / 2 - 0.13) + dx, (y0 + y1) / 2 + 0.03, D / 2));
  });
  /* la caja que junta el aire, en tres tramos */
  t.pon(canto(W - 0.16, y2 - y1, D - 0.08, 0.02), "pintura", C.claro, 0, (y1 + y2) / 2, 0);
  [-0.5, 0.5].forEach((k) => t.pon(canto(0.05, y2 - y1 - 0.02, 0.03, 0.005), "pintura", C.medio, k * PASO, (y1 + y2) / 2, D / 2 - 0.035));
  t.pon(canto(W - 0.08, 0.05, D, 0.01), "pintura", C.medio, 0, y2, 0);
  const R = 0.57;
  [-1, 0, 1].forEach((k) => {
    const x = k * PASO;
    /* el aro, con el fondo oscuro para que se vean las aspas */
    t.pon(torno([[R, 0], [R + 0.07, 0], [R + 0.07, 0.06], [R + 0.03, 0.08], [R + 0.03, y3 - y2 - 0.06], [R + 0.08, y3 - y2 - 0.03], [R + 0.08, y3 - y2], [R, y3 - y2], [R, 0]], 48), "pintura", C.motor, x, y2, 0);
    t.pon(cil(R, 0.02, 40), "hule", 0x1a3040, x, y2 + 0.05, 0);
    /* seis aspas con su maza */
    vueltas(6, (a) => t.pon(perfil([[0.1, -0.05], [R - 0.05, -0.12], [R - 0.03, 0.1], [0.1, 0.06]], 0.025, 0.004).rotateX(PI / 2 + 0.32).rotateY(a + 0.3 + k * 0.35), "pintura", C.porcelana, x, y3 - 0.09, 0));
    t.pon(torno([[0, -0.08], [0.13, -0.08], [0.14, 0.02], [0.1, 0.07], [0, 0.08]], 24), "pintura", C.marino, x, y3 - 0.07, 0);
    /* flecha, apoyos y transmisión por banda */
    const yb = 1.6;
    t.pon(cil(0.045, 0.6, 14), "metal", C.claro, x, 1.72, 0);
    [-0.36, 0.36].forEach((dx) => t.pon(caja(0.08, 0.12, D - 0.2), "pintura", C.oscuro, x + dx, y0 - 0.1, 0));
    t.pon(caja(0.72, 0.05, 0.3), "pintura", C.oscuro, x, y0 - 0.14, 0);
    t.pon(cil(0.11, 0.14, 18), "pintura", C.marino, x, y0 - 0.2, 0);
    transmision(t, x, yb, 0, 0.3, MOTOR.z, 0.12);
    /* la placa donde se atornilla el motor */
    t.pon(canto(0.62, 0.82, 0.05, 0.01), "pintura", C.oscuro, x, 1.5 - 0.12, MOTOR.z - 0.3);
  });
  g.add(t.cierra());
  [-1, 0, 1].forEach((k) => {
    const m = abre(res);
    motor(m, 0, 0, 0.4);
    const mm = m.cierra();
    mm.scale.setScalar(MOTOR.tam);
    mm.rotation.set(PI / 2, 0, PI / 2, "ZYX");
    mm.position.set(k * PASO, MOTOR.y, MOTOR.z);
    g.add(mm);
  });
  return g;
}

/* ---------- los equipos chicos ---------- */
/** La bomba de lubricación con su depósito de aceite. */
export function bombaDeLubricacion(res) {
  const g = new Group();
  const b = bomba(res);
  const k = 0.56;
  b.scale.setScalar(k);
  b.position.y = PISO - 0.02;
  g.add(b);
  const t = abre(res);
  /* depósito, con su mirilla */
  t.pon(torno([[0, 0], [0.25, 0], [0.25, 0.66], [0.2, 0.74], [0, 0.78]], 28), "pintura", C.marino, 1.36, PISO + 0.08, 0);
  t.pon(torno([[0.2, 0], [0.29, 0], [0.29, 0.08], [0.2, 0.08]], 28), "metal", C.oscuro, 1.36, PISO, 0);
  t.pon(canto(0.06, 0.3, 0.02, 0.01), "metal", 0xe9c46a, 1.36, 0.5, 0.25);
  t.pon(cil(0.05, 0.08, 14), "metal", C.claro, 1.36, 0.88, 0);
  /* sube el aceite y va a la unidad */
  const [x, y, z] = [1.12 * k, 1.6 * k + PISO, -0.38 * k];
  t.pon(tubo([[x, y, z], [x, y + 0.2, z], [x, y + 0.2, -0.55], [x, 0.2, -0.55], [x, 0.2, -1.62]], 0.045, 0.1, 12), "pintura", 0xc9a13b);
  g.add(t.cierra());
  return g;
}

/** El compresor de aire de los instrumentos: tanque acostado, cabeza en V y motor. */
export function compresorDeAire(res) {
  const g = new Group();
  const t = abre(res);
  const y = 0.5;
  t.pon(acuesta(torno([[0, -0.78], [0.16, -0.77], [0.27, -0.71], [0.31, -0.6], [0.31, 0.6], [0.27, 0.71], [0.16, 0.77], [0, 0.78]], 34)), "pintura", C.claro, 0, y, 0);
  [-0.45, 0.45].forEach((x) => { t.pon(acuesta(cil(0.316, 0.05, 34)), "pintura", C.medio, x, y, 0); [-0.17, 0.17].forEach((z) => t.pon(canto(0.09, 0.26, 0.07, 0.01), "metal", C.oscuro, x, PISO + 0.12, z)); t.pon(canto(0.14, 0.03, 0.5, 0.01), "metal", C.oscuro, x, PISO + 0.015, 0); });
  t.pon(canto(1.36, 0.05, 0.5, 0.015), "pintura", C.oscuro, 0, 0.85, 0);
  [-0.5, 0.5].forEach((x) => t.pon(canto(0.08, 0.1, 0.4, 0.01), "pintura", C.oscuro, x, 0.8, 0));
  /* cabeza: cárter y dos cilindros con aletas */
  const [cx, cy] = [0.32, 1.08];
  t.pon(canto(0.3, 0.32, 0.3, 0.04), "pintura", C.marino, cx, 1.02, -0.06);
  [-1, 1].forEach((s) => {
    const giro = { z: -s * 0.62 };
    const sobre = (geo, ac, color, d) => t.pon(geo.translate(0, d, 0), ac, color, cx, cy, -0.06, giro);
    sobre(cil(0.085, 0.3, 20), "pintura", C.motor, 0.26);
    [0.17, 0.215, 0.26, 0.305, 0.35].forEach((d) => sobre(cil(0.135, 0.018, 24), "pintura", C.motor, d));
    sobre(canto(0.26, 0.09, 0.24, 0.02), "pintura", C.marino, 0.42);
  });
  t.pon(tubo([[cx + 0.3, 1.5, -0.06], [0.72, 1.5, -0.06], [0.72, 0.5, -0.06], [0.62, 0.5, -0.06]], 0.025, 0.08, 10), "metal", 0xc98a4b);
  /* el volante y la banda, de frente */
  const [mx, R, r, z] = [-0.38, 0.25, 0.085, 0.24];
  const [L, a] = [cx - mx, Math.asin((R - r) / (cx - mx))];
  [-1, 1].forEach((s) => t.pon(caja(L * Math.cos(a), 0.02, 0.055), "hule", C.hule, mx + L / 2 - Math.sin(a) * ((R + r) / 2), 1.08 + s * Math.cos(a) * ((R + r) / 2), z, { z: s * a }));
  [[cx, R], [mx, r]].forEach(([x, q]) => {
    t.pon(deFrente(torno([[q * 0.8, -0.04], [q, -0.04], [q, 0.04], [q * 0.8, 0.04], [q * 0.8, -0.04]], 34)), "metal", C.claro, x, 1.08, z);
    t.pon(deFrente(cil(q + 0.01, 0.055, 34)), "hule", C.hule, x, 1.08, z - 0.004);
    t.pon(deFrente(cil(q * 0.82, 0.02, 30)), "pintura", C.oscuro, x, 1.08, z + 0.026);
    t.pon(deFrente(cil(0.045, 0.14, 14)), "metal", C.claro, x, 1.08, z);
  });
  [0, 1, 2].forEach((i) => t.pon(canto(R * 1.6, 0.045, 0.02, 0.005), "metal", C.claro, cx, 1.08, z + 0.04, { z: (i * PI) / 3 }));
  /* manómetro, al frente del tanque */
  t.pon(deFrente(cil(0.02, 0.1, 8)), "metal", C.oscuro, -0.02, 0.58, 0.32);
  t.pon(deFrente(cil(0.075, 0.04, 22)), "metal", C.oscuro, -0.02, 0.58, 0.36);
  t.pon(deFrente(cil(0.06, 0.01, 22)), "pintura", 0xffffff, -0.02, 0.58, 0.384);
  t.pon(canto(0.012, 0.05, 0.006, 0.002), "hule", C.hule, -0.005, 0.595, 0.392, { z: -0.6 }, true);
  g.add(t.cierra());
  const m = abre(res);
  motor(m, 0, 0, 0.4);
  const mm = m.cierra();
  mm.scale.setScalar(0.4);
  mm.rotation.y = -PI / 2;
  mm.position.set(mx, 1.08, -0.1);
  g.add(mm);
  return g;
}

/** El tablero eléctrico: tres puertas y su charola de cables hacia la unidad. */
export function tableroDeEstacion(res) {
  const t = abre(res);
  const [W, H, D] = [1.86, 1.96, 0.62];
  const base = PISO + 0.12;
  t.pon(canto(W + 0.2, 0.12, D + 0.2, 0.02), "hule", C.concreto, 0, PISO + 0.06, 0);
  t.pon(caja(W, 0.1, D - 0.04), "pintura", C.marino, 0, base + 0.05, 0);
  t.pon(canto(W, H - 0.1, D, 0.03), "pintura", C.tablero, 0, base + 0.1 + (H - 0.1) / 2, 0);
  t.pon(canto(W + 0.1, 0.07, D + 0.16, 0.02), "pintura", C.medio, 0, base + H + 0.03, 0.03);
  const z = D / 2;
  for (const i of [-1, 0, 1]) {
    const x = i * 0.61;
    t.pon(canto(0.57, H - 0.26, 0.05, 0.02), "pintura", 0xe6edf1, x, base + 0.1 + (H - 0.1) / 2, z + 0.015);
    t.pon(canto(0.045, 0.22, 0.05, 0.012), "metal", C.oscuro, x + 0.22, 1.08, z + 0.06);
    t.pon(canto(0.24, 0.17, 0.03, 0.012), "hule", C.hule, x, 1.76, z + 0.045);
    t.pon(caja(0.19, 0.11, 0.01), "pintura", 0xa9d3e0, x, 1.765, z + 0.062);
    [-0.08, 0.08].forEach((dx) => t.pon(deFrente(cil(0.03, 0.045, 14)), "pintura", dx < 0 ? 0x3aa66a : 0xc9d3da, x + dx, 1.55, z + 0.05));
    [0, 1, 2].forEach((k) => t.pon(caja(0.32, 0.02, 0.02), "hule", C.oscuro, x, 0.48 + k * 0.055, z + 0.045));
    const tri = perfil([[0, 0.1], [-0.095, -0.065], [0.095, -0.065]], 0.02, 0);
    t.pon(tri, "pintura", 0xf4c430, x - 0.04, 1.2, z + 0.05);
  }
  /* los cables salen por arriba y bajan junto a la cerca */
  [-0.62, -0.42].forEach((x, i) => {
    const arriba = base + H + 0.3 + i * 0.13;
    t.pon(tubo([[x, base + H, -0.1], [x, arriba, -0.1], [W / 2 + 0.32 + i * 0.16, arriba, -0.1], [W / 2 + 0.32 + i * 0.16, PISO, -0.1]], 0.045, 0.12, 12), "metal", C.medio);
  });
  return t.cierra();
}

/* ---------- todo junto ---------- */
/** La estación completa, en su lugar sobre el trazo. */
export function estacionDeCompresion(res, desde) {
  const g = new Group();
  const { x0, x1, z1 } = SITIO;
  const t = abre(res);
  t.pon(canto(x1 - x0, 0.12, -z1, 0.02), "hule", 0xb9c4cc, (x0 + x1) / 2, 0.02, z1 / 2 - 0.01);
  g.add(t.cierra(), tuberia(res, desde), cerca(res, SITIO, 9));
  const pon = (que, [x, z]) => { que.position.set(x, 0, z); g.add(que); };
  pon(unidadDeCompresion(res), EN.unidad);
  pon(enfriador(res), EN.enfriador);
  pon(bombaDeLubricacion(res), EN.aceite);
  pon(compresorDeAire(res), EN.aire);
  pon(tableroDeEstacion(res), EN.tablero);
  return g;
}

/* ---------- la gente ---------- */
/** Un brazo de la analista en otra postura: cuánto levanta el hombro y cuánto dobla el codo. */
const mueve = (brazo, hombro, codo, giro = brazo.rotation.z) => {
  brazo.rotation.set(hombro, 0, giro);
  brazo.children[brazo.children.length - 1].rotation.x = codo;
};

/**
 * Quien mide, con la punta del sensor en `toca`. `giro` es hacia dónde mira:
 * 0 al frente, PI hacia atrás. Con `zurda` mide con la otra mano, para que el
 * brazo no quede tapado por el cuerpo.
 */
export function quienMide(res, [tx, ty, tz], giro, zurda = false) {
  const g = analista(res);
  const brazo = g.children[g.children.length - 1];
  /* se busca la postura que deja la mano a esa altura, con el brazo casi estirado */
  const [B, A] = [0.29, 0.47];
  let hombro = -1;
  const codo = -0.35;
  for (let i = 0; i < 40; i++) {
    const y = PISO + 1.45 - B * Math.cos(hombro) - A * Math.cos(hombro + codo);
    hombro += (ty - y) * -1.2;
  }
  hombro = Math.min(-0.15, Math.max(-1.9, hombro));
  mueve(brazo, hombro, codo, 0.02);
  const frente = -B * Math.sin(hombro) - A * Math.sin(hombro + codo);
  const [s, c] = [Math.sin(giro), Math.cos(giro)];
  g.rotation.y = giro;
  const lado = zurda ? -0.255 : 0.255;
  if (zurda) g.scale.x = -1;
  g.position.set(tx - frente * s - lado * c, PISO, tz - frente * c + lado * s);
  return g;
}

/** Quien mira con una cámara en las manos. `mano`: naranja para calor, marina para gas. */
export function quienMira(res, [x, z], giro, { y = PISO, inclina = 0 } = {}) {
  const g = analista(res);
  const [izq, der] = g.children.slice(-2);
  g.remove(izq, der);
  [izq, der].forEach((b) => b.traverse((o) => o.geometry?.dispose()));
  /* los dos brazos se cierran sobre la cámara */
  const ropa = 0x1d4a66;
  const manga = (l, r1, r2) => torno([[0, 0.05], [r1 * 0.7, 0.045], [r1, 0], [r2, -l], [0, -l]], 16);
  const pieza = (arma) => { const t = abre(res); arma(t); return t.cierra(); };
  [-1, 1].forEach((s) => {
    const b = pieza((t) => t.pon(manga(0.3, 0.068, 0.055), "hule", ropa));
    b.position.set(s * 0.25, 1.45, 0);
    b.rotation.set(-0.62, 0, -s * 0.12);
    const a = pieza((t) => { t.pon(manga(0.27, 0.055, 0.045), "hule", ropa); t.pon(bola(0.055, 12), "hule", 0x37474f, 0, -0.3, 0); });
    a.position.y = -0.29;
    a.rotation.set(-1.28, 0, -s * 0.5);
    b.add(a);
    g.add(b);
  });
  const camara = pieza((t) => {
    t.pon(canto(0.2, 0.19, 0.3, 0.035), "pintura", NARANJA, 0, 0, 0);
    t.pon(deFrente(torno([[0, 0], [0.075, 0], [0.085, 0.05], [0.085, 0.13], [0.065, 0.14], [0.06, 0.09], [0, 0.09]], 22)), "hule", C.hule, 0, 0, 0.14);
    t.pon(canto(0.24, 0.17, 0.03, 0.015), "hule", C.hule, 0, 0.05, -0.18);
    t.pon(caja(0.2, 0.13, 0.01), "pintura", 0x9fe0f2, 0, 0.05, -0.2);
    t.pon(canto(0.07, 0.17, 0.09, 0.02), "hule", C.hule, 0, -0.16, -0.02);
  });
  camara.position.set(0, 1.43, 0.47);
  camara.rotation.x = inclina;
  g.add(camara);
  g.rotation.y = giro;
  g.position.set(x, y, z);
  return g;
}

/** El marco naranja en el piso, alrededor de un equipo. */
export function marco([x0, x1], [z0, z1], ancho = 0.15, r = 0.28) {
  const traza = (s, a, b, c, d, q) => {
    s.moveTo(a + q, c);
    s.lineTo(b - q, c).quadraticCurveTo(b, c, b, c + q);
    s.lineTo(b, d - q).quadraticCurveTo(b, d, b - q, d);
    s.lineTo(a + q, d).quadraticCurveTo(a, d, a, d - q);
    s.lineTo(a, c + q).quadraticCurveTo(a, c, a + q, c);
    return s;
  };
  const s = traza(new Shape(), x0, x1, -z1, -z0, r);
  s.holes.push(traza(new Path(), x0 + ancho, x1 - ancho, -z1 + ancho, -z0 - ancho, r - ancho * 0.7));
  const m = new Mesh(new ShapeGeometry(s, 10), new MeshBasicMaterial({ color: lineal(NARANJA), side: DoubleSide, toneMapped: false }));
  m.rotation.x = -PI / 2;
  m.position.y = PISO + 0.012;
  return m;
}

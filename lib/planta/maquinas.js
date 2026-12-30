/**
 * Las máquinas de la planta 3D. Cada función recibe un taller abierto y
 * regresa la máquina armada en su propio origen, parada sobre el piso.
 * Las flechas de motores y bombas corren sobre X; lo que se ve queda hacia +Z.
 */
import { ExtrudeGeometry, IcosahedronGeometry, Shape, TorusGeometry } from "three";
import { C, abre, acuesta, bola, caja, canto, cil, deFrente, torno, tubo } from "./taller";

const PI = Math.PI;
const vueltas = (n, f) => { for (let i = 0; i < n; i++) f((i / n) * PI * 2, i); };

/** Brida con sus tornillos. `eje`: hacia dónde corre el tubo. */
function brida(t, r, x, y, z, eje = "x", doble = true) {
  const pone = (dx) => {
    const g = cil(r * 1.62, 0.05, 28);
    const p = eje === "x" ? [x + dx, y, z] : eje === "y" ? [x, y + dx, z] : [x, y, z + dx];
    t.pon(eje === "x" ? acuesta(g) : eje === "z" ? deFrente(g) : g, "metal", C.medio, ...p);
  };
  if (doble) { pone(-0.03); pone(0.03); } else pone(0);
  vueltas(8, (a) => {
    const [u, v] = [Math.cos(a + 0.39) * r * 1.33, Math.sin(a + 0.39) * r * 1.33];
    const g = cil(0.018, doble ? 0.17 : 0.1, 6);
    if (eje === "x") t.pon(acuesta(g), "metal", C.oscuro, x, y + u, z + v);
    else if (eje === "y") t.pon(g, "metal", C.oscuro, x + u, y, z + v);
    else t.pon(deFrente(g), "metal", C.oscuro, x + u, y + v, z);
  });
}

/** Motor cerrado con aletas, tapas, cubierta del ventilador y caja de conexiones. */
export function motor(t, x, y, r = 0.4) {
  const L = 1.02;
  t.pon(acuesta(cil(r * 0.86, L, 32)), "pintura", C.motor, x, y, 0);
  vueltas(30, (a) => {
    if (Math.sin(a) < -0.82) return;
    const g = caja(L * 0.94, r * 0.17, 0.016).translate(0, r * 0.93, 0).rotateX(PI / 2 - a);
    t.pon(g, "pintura", C.motor, x, y, 0);
  });
  /* tapas de los rodamientos */
  t.pon(acuesta(torno([[0, 0.2], [0.1, 0.2], [0.13, 0.16], [0.17, 0.13], [r * 0.95, 0.07], [r, 0.03], [r, -0.03], [0, -0.03]])), "pintura", C.motor, x + L / 2 + 0.03, y, 0);
  t.pon(acuesta(torno([[0, -0.03], [r, -0.03], [r, 0.04], [0, 0.04]])), "pintura", C.motor, x - L / 2 - 0.03, y, 0);
  /* cubierta del ventilador, con su rejilla */
  t.pon(acuesta(torno([[0, -0.3], [r * 0.8, -0.3], [r * 0.99, -0.22], [r * 1.02, -0.14], [r * 1.02, 0.02], [0, 0.02]])), "pintura", 0x2a688d, x - L / 2 - 0.08, y, 0);
  t.pon(acuesta(cil(r * 0.72, 0.012, 28)), "hule", C.hule, x - L / 2 - 0.385, y, 0);
  [0.24, 0.42, 0.6].forEach((k) => t.pon(new TorusGeometry(r * k, 0.011, 6, 28).rotateY(PI / 2), "metal", C.medio, x - L / 2 - 0.394, y, 0));
  /* patas */
  [-0.34, 0.34].forEach((dx) => {
    t.pon(canto(0.2, 0.26, r * 1.5, 0.03), "pintura", C.motor, x + dx, y - r * 0.92, 0);
    [-1, 1].forEach((s) => {
      t.pon(canto(0.24, 0.06, 0.2, 0.02), "pintura", C.motor, x + dx, y - r - 0.13, s * r * 0.88);
      t.pon(cil(0.03, 0.06, 6), "metal", C.oscuro, x + dx, y - r - 0.08, s * r * 0.98);
    });
  });
  /* caja de conexiones y su tubo */
  t.pon(canto(0.36, 0.2, 0.3, 0.03), "pintura", 0x2a688d, x - 0.1, y + r + 0.08, 0);
  t.pon(canto(0.38, 0.04, 0.32, 0.015), "pintura", C.motor, x - 0.1, y + r + 0.19, 0);
  t.pon(new TorusGeometry(0.05, 0.016, 8, 16), "metal", C.medio, x + 0.33, y + r + 0.05, 0);
}

/** El caracol de la bomba: crece hasta la descarga, que sale hacia arriba y atrás. */
function caracol(ancho) {
  const s = new Shape();
  const [chico, grande, cuello] = [0.36, 0.5, 0.24];
  s.moveTo(grande, 0).lineTo(grande, 0.6).lineTo(grande - cuello, 0.6).lineTo(grande - cuello, 0.26);
  for (let i = 0; i <= 44; i++) {
    const u = i / 44;
    const a = 0.8 + u * (PI * 2 - 0.8);
    const r = chico + (grande - chico) * u;
    s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  return new ExtrudeGeometry(s, { depth: ancho - 0.1, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.045, bevelOffset: -0.045, bevelSegments: 3, steps: 1 }).translate(0, 0, -(ancho - 0.1) / 2).rotateY(PI / 2);
}

/** Dónde quedan los rodamientos que se vigilan y por dónde sale el agua. */
export const EN_BOMBA = { y: 0.94, motor: [-0.27, 1.32], bomba: [0.6, 1.17], descarga: [1.12, 1.54, -0.38], succion: [1.72, 0.94, 0] };

export function bomba(res, { sola = false } = {}) {
  const t = abre(res);
  const y = EN_BOMBA.y;
  t.pon(canto(3.5, 0.24, 1.36, 0.03), "hule", C.concreto, 0, 0.12, 0);
  /* bastidor de acero */
  [-0.4, 0.4].forEach((z) => t.pon(caja(3.24, 0.13, 0.1), "pintura", C.marino, 0, 0.305, z));
  t.pon(caja(3.24, 0.035, 0.94), "pintura", C.marino, 0, 0.385, 0);
  [-1.5, -0.5, 0.5, 1.5].forEach((x) => [-0.54, 0.54].forEach((z) => t.pon(cil(0.035, 0.09, 6), "metal", C.medio, x, 0.27, z)));
  motor(t, -0.95, y);
  /* cople con su guarda */
  t.pon(acuesta(cil(0.05, 1.7, 14)), "metal", C.claro, 0.35, y, 0);
  t.pon(acuesta(torno([[0, -0.19], [0.21, -0.19], [0.23, -0.17], [0.23, 0.17], [0.21, 0.19], [0, 0.19]], 28)), "pintura", C.medio, 0.02, y, 0);
  t.pon(canto(0.34, 0.42, 0.3, 0.02), "pintura", C.medio, 0.02, 0.6, 0);
  [-0.09, 0, 0.09].forEach((dx) => [0.35, 0.8, 1.25, 1.7, 2.15, 2.6].forEach((a) => t.pon(caja(0.045, 0.008, 0.075).translate(0, 0.231, 0).rotateX(a - PI / 2), "hule", C.oscuro, 0.02 + dx, y, 0)));
  /* caja de rodamientos de la bomba */
  t.pon(acuesta(torno([[0, -0.3], [0.13, -0.3], [0.2, -0.27], [0.2, -0.16], [0.155, -0.12], [0.155, 0.12], [0.2, 0.16], [0.2, 0.26], [0.24, 0.3], [0.24, 0.34], [0, 0.34]], 28)), "pintura", C.claro, 0.6, y, 0);
  t.pon(canto(0.16, 0.4, 0.34, 0.03), "pintura", C.claro, 0.55, 0.6, 0);
  t.pon(canto(0.24, 0.05, 0.46, 0.02), "pintura", C.claro, 0.55, 0.425, 0);
  t.pon(cil(0.035, 0.1, 10), "metal", C.claro, 0.6, y - 0.02, 0.19);
  t.pon(bola(0.05, 12), "metal", C.porcelana, 0.6, y + 0.05, 0.19);
  /* voluta, tapa y tornillos */
  t.pon(caracol(0.34), "pintura", C.claro, 1.12, y, 0);
  t.pon(acuesta(torno([[0, 0], [0.33, 0], [0.33, 0.045], [0.24, 0.09], [0.17, 0.12], [0.17, 0.42], [0, 0.42]], 32)), "pintura", C.claro, 1.28, y, 0);
  vueltas(12, (a) => t.pon(acuesta(cil(0.02, 0.06, 6)), "metal", C.oscuro, 1.33, y + Math.cos(a) * 0.29, Math.sin(a) * 0.29));
  t.pon(canto(0.26, 0.5, 0.36, 0.03), "pintura", C.oscuro, 1.12, 0.6, 0.02);
  brida(t, 0.15, 1.7, y, 0, "x");
  brida(t, 0.12, 1.12, 1.57, -0.38, "y");
  if (sola) {
    /* tubería propia: entra del piso y se va por atrás */
    t.pon(tubo([[1.73, y, 0], [2.35, y, 0], [2.35, 0, 0]], 0.15, 0.3, 20), "metal", C.medio);
    t.pon(cil(0.24, 0.06, 24), "metal", C.medio, 2.35, 0.03, 0);
    t.pon(tubo([[1.12, 1.6, -0.38], [1.12, 2.1, -0.38], [1.12, 2.1, -1.5], [1.12, 0, -1.5]], 0.12, 0.26, 20), "metal", C.medio);
    brida(t, 0.12, 1.12, 2.1, -1.0, "z");
    t.pon(cil(0.2, 0.06, 24), "metal", C.medio, 1.12, 0.03, -1.5);
  }
  return t.cierra();
}

/** La tubería común de las dos bombas con respaldo, cada una con su válvula. */
export function cabezal(res, zs) {
  const t = abre(res);
  const [x, , dz] = EN_BOMBA.descarga;
  const alto = 2.55;
  const orden = [...zs].sort((a, b) => a - b);
  const [z0, z1] = [orden[0] + dz, orden[orden.length - 1] + dz];
  t.pon(deFrente(cil(0.17, z1 - z0 + 1.3, 24)), "metal", C.medio, x, alto, (z0 + z1) / 2);
  [z0 - 0.65, z1 + 0.65].forEach((z, i) => brida(t, 0.17, x, alto, z, "z", !i));
  for (const zb of zs) {
    const z = zb + dz;
    t.pon(cil(0.12, alto - 1.55, 20), "metal", C.medio, x, (alto + 1.6) / 2, z);
    /* válvula de compuerta con su volante */
    t.pon(torno([[0.12, -0.2], [0.17, -0.19], [0.17, -0.13], [0.2, -0.08], [0.21, 0], [0.2, 0.08], [0.17, 0.13], [0.17, 0.19], [0.12, 0.2]], 24), "pintura", C.marino, x, 1.94, z);
    t.pon(acuesta(torno([[0, 0], [0.12, 0], [0.12, 0.05], [0.08, 0.08], [0.05, 0.24], [0, 0.24]], 20)), "pintura", C.marino, x + 0.17, 1.94, z);
    t.pon(acuesta(cil(0.018, 0.2, 8)), "metal", C.claro, x + 0.46, 1.94, z);
    t.pon(new TorusGeometry(0.17, 0.022, 8, 28).rotateY(PI / 2), "pintura", C.motor, x + 0.52, 1.94, z);
    [0, PI / 3, (2 * PI) / 3].forEach((a) => t.pon(caja(0.02, 0.33, 0.025).rotateX(a), "pintura", C.motor, x + 0.52, 1.94, z));
    /* succión de cada una */
    t.pon(tubo([[1.73, 0.94, zb], [2.2, 0.94, zb], [2.2, 0, zb]], 0.15, 0.3, 20), "metal", C.medio);
    t.pon(cil(0.24, 0.06, 24), "metal", C.medio, 2.2, 0.03, zb);
  }
  /* el cabezal baja atrás */
  t.pon(tubo([[x, alto, z0 - 0.65], [x, alto, z0 - 1.05], [x, 0, z0 - 1.05]], 0.17, 0.3, 20), "metal", C.medio);
  t.pon(cil(0.27, 0.06, 24), "metal", C.medio, x, 0.03, z0 - 1.05);
  return t.cierra();
}

/** Ventana infrarroja: al centro de la puerta de en medio. */
export const VENTANA = { x: 0, y: 1.38, z: 0.46, w: 0.62, h: 0.62 };

export function tablero(res) {
  const t = abre(res);
  const [W, H, D] = [2.76, 2.1, 0.86];
  t.pon(canto(W + 0.24, 0.12, D + 0.24, 0.02), "hule", C.concreto, 0, 0.06, 0);
  t.pon(caja(W, 0.12, D - 0.06), "pintura", C.marino, 0, 0.18, 0);
  t.pon(canto(W, H, D, 0.03), "pintura", C.tablero, 0, 0.24 + H / 2, 0);
  t.pon(canto(W + 0.08, 0.06, D + 0.08, 0.02), "pintura", C.medio, 0, 0.26 + H, 0);
  const z = D / 2;
  for (const i of [-1, 0, 1]) {
    const x = i * 0.91;
    t.pon(canto(0.86, H - 0.14, 0.05, 0.02), "pintura", 0xe6edf1, x, 0.24 + H / 2, z + 0.015);
    /* manija y bisagras */
    t.pon(canto(0.05, 0.26, 0.05, 0.015), "metal", C.oscuro, x + 0.35, 1.2, z + 0.065);
    [0.55, 2.0].forEach((y) => t.pon(cil(0.022, 0.14, 8), "metal", C.oscuro, x - 0.42, y, z + 0.045));
    /* rejillas */
    [0, 1, 2, 3].forEach((k) => t.pon(caja(0.44, 0.022, 0.02), "hule", C.oscuro, x, 0.46 + k * 0.06, z + 0.045));
    if (i) {
      /* medidor y luces */
      t.pon(canto(0.26, 0.2, 0.03, 0.015), "hule", C.hule, x, 1.86, z + 0.045);
      t.pon(caja(0.2, 0.12, 0.01), "pintura", 0xa9d3e0, x, 1.87, z + 0.062);
      [-0.09, 0.09].forEach((dx) => t.pon(deFrente(cil(0.032, 0.05, 14)), "pintura", 0x3aa66a, x + dx, 1.64, z + 0.05));
    }
  }
  /* aviso de riesgo eléctrico */
  const tri = new Shape();
  tri.moveTo(0, 0.12).lineTo(-0.115, -0.08).lineTo(0.115, -0.08).lineTo(0, 0.12);
  [-0.91, 0.91].forEach((x) => t.pon(new ExtrudeGeometry(tri, { depth: 0.012, bevelEnabled: false }), "pintura", 0xf4c430, x, 1.02, z + 0.04));
  /* marco de la ventana, con sus tornillos */
  const v = VENTANA;
  [[0, v.h / 2 + 0.04, v.w + 0.16, 0.08], [0, -v.h / 2 - 0.04, v.w + 0.16, 0.08], [v.w / 2 + 0.04, 0, 0.08, v.h], [-v.w / 2 - 0.04, 0, 0.08, v.h]].forEach(([x, y, w, h]) => t.pon(canto(w, h, 0.07, 0.015), "metal", C.oscuro, v.x + x, v.y + y, v.z + 0.02));
  [-1, 1].forEach((a) => [-1, 1].forEach((b) => t.pon(deFrente(cil(0.02, 0.02, 6)), "metal", C.claro, v.x + a * (v.w / 2 + 0.04), v.y + b * (v.h / 2 + 0.04), v.z + 0.06)));
  /* tubos de los cables, por arriba */
  [-0.95, -0.7, 0.75, 1.0].forEach((x, i) => {
    t.pon(cil(0.055, 0.6, 14), "metal", C.medio, x, 0.26 + H + 0.3, -0.12);
    t.pon(cil(0.085, 0.06, 14), "metal", C.oscuro, x, 0.26 + H + 0.05, -0.12);
    t.pon(bola(0.055, 12), "metal", C.medio, x, 0.26 + H + 0.6, -0.12);
    t.pon(acuesta(cil(0.055, i < 2 ? 1.2 + x + 0.95 : 0.001, 14)), "metal", C.medio, x - (i < 2 ? (1.2 + x + 0.95) / 2 : 0), 0.26 + H + 0.6, -0.12);
  });
  return t.cierra();
}

/** Dónde se montan los dos sensores del transformador. */
export const EN_TRAFO = { gases: [-1.22, 0, 1.32], acustico: [0.44, 1.12, 0.64], toma: [-0.36, 0.86, 0.63] };

export function transformador(res) {
  const t = abre(res);
  const azul = 0xa9c0cf;
  t.pon(canto(3.9, 0.14, 2.7, 0.03), "hule", C.concreto, 0, 0.07, 0.12);
  [-0.42, 0.42].forEach((z) => t.pon(caja(2.0, 0.14, 0.16), "pintura", C.marino, 0, 0.21, z));
  /* tanque con refuerzos y tapa atornillada */
  t.pon(canto(1.86, 1.36, 1.14, 0.05), "pintura", azul, 0, 0.96, 0);
  [-0.78, 0.0, 0.78].forEach((x) => t.pon(caja(0.07, 1.3, 0.07), "pintura", azul, x, 0.95, 0.6));
  t.pon(canto(2.02, 0.07, 1.3, 0.02), "pintura", C.medio, 0, 1.67, 0);
  t.pon(canto(1.96, 0.06, 1.24, 0.02), "pintura", azul, 0, 1.73, 0);
  for (let i = 0; i < 11; i++) [-0.62, 0.62].forEach((z) => t.pon(cil(0.02, 0.17, 6), "metal", C.oscuro, -0.93 + i * 0.186, 1.7, z));
  /* radiadores a los dos lados, con sus cabezales */
  for (const s of [-1, 1]) {
    for (let i = 0; i < 9; i++) t.pon(canto(0.5, 1.08, 0.045, 0.02), "pintura", azul, s * 1.33, 0.94, -0.44 + i * 0.11);
    [0.5, 1.38].forEach((y) => {
      t.pon(deFrente(cil(0.05, 0.98, 12)), "pintura", C.medio, s * 1.33, y, 0);
      t.pon(acuesta(cil(0.05, 0.5, 12)), "pintura", C.medio, s * 1.1, y, 0);
    });
  }
  /* boquillas de alta, con sus campanas */
  for (const x of [-0.56, 0, 0.56]) {
    const perfil = [[0, 0], [0.14, 0], [0.14, 0.05], [0.085, 0.09]];
    for (let k = 0; k < 6; k++) perfil.push([0.075, 0.12 + k * 0.1], [0.15 - k * 0.006, 0.14 + k * 0.1], [0.145 - k * 0.006, 0.165 + k * 0.1], [0.075, 0.185 + k * 0.1]);
    perfil.push([0.05, 0.74], [0.05, 0.8], [0, 0.8]);
    t.pon(torno(perfil, 22), "pintura", C.porcelana, x, 1.76, -0.12);
    t.pon(cil(0.032, 0.14, 10), "metal", C.oscuro, x, 2.62, -0.12);
    t.pon(bola(0.05, 12), "metal", C.medio, x, 2.7, -0.12);
  }
  /* boquillas de baja */
  [-0.45, -0.15, 0.15, 0.45].forEach((x) => { t.pon(torno([[0, 0], [0.07, 0], [0.05, 0.05], [0.075, 0.09], [0.05, 0.13], [0.07, 0.17], [0.03, 0.22], [0, 0.22]], 16), "pintura", C.porcelana, x - 0.1, 1.76, 0.38); });
  /* conservador de aceite, con su nivel */
  t.pon(deFrente(torno([[0, -0.72], [0.2, -0.72], [0.25, -0.67], [0.25, 0.67], [0.2, 0.72], [0, 0.72]], 28)), "pintura", azul, 1.16, 2.28, 0);
  [-0.4, 0.4].forEach((z) => { t.pon(caja(0.07, 0.42, 0.07), "pintura", C.oscuro, 0.94, 1.94, z); t.pon(caja(0.36, 0.05, 0.07), "pintura", C.oscuro, 1.06, 2.07, z); });
  t.pon(tubo([[1.16, 2.08, 0.18], [1.16, 1.88, 0.18], [0.8, 1.88, 0.18], [0.8, 1.74, 0.18]], 0.04, 0.09, 10), "metal", C.oscuro);
  t.pon(deFrente(cil(0.09, 0.03, 18)), "pintura", C.porcelana, 1.16, 2.28, 0.74);
  t.pon(caja(0.02, 0.09, 0.01), "pintura", 0xc0392b, 1.16, 2.3, 0.76);
  /* placa, termómetro y válvula de muestreo */
  t.pon(caja(0.3, 0.2, 0.02), "metal", C.porcelana, -0.4, 1.34, 0.58);
  t.pon(deFrente(cil(0.075, 0.05, 18)), "pintura", C.porcelana, -0.12, 1.36, 0.6);
  t.pon(deFrente(cil(0.05, 0.16, 12)), "metal", C.oscuro, EN_TRAFO.toma[0], EN_TRAFO.toma[1], 0.62);
  t.pon(canto(0.16, 0.05, 0.03, 0.01), "pintura", 0xc0392b, EN_TRAFO.toma[0], EN_TRAFO.toma[1] + 0.09, 0.68);
  return t.cierra();
}

/** La banda: largo, altura de las dos puntas y dónde queda la polea de la cabeza. */
export const BANDA = (() => {
  const [L, y0, y1] = [11.4, 1.02, 2.0];
  const a = Math.atan2(y1 - y0, L);
  return { L, y0, y1, a, medio: (y0 + y1) / 2, cabeza: [(L / 2) * Math.cos(a) + 0.1, y1 - 0.02, 0], r: 0.27, ancho: 0.94 };
})();

export function banda(res) {
  const t = abre(res);
  const { L, a, medio, r, ancho } = BANDA;
  const inc = { z: a };
  /* todo lo que va sobre el bastidor se arma derecho y se inclina junto */
  const sobre = (g, ac, c, x, y, z) => t.pon(Array.isArray(g) ? g.map((q) => q.translate(x, y, z)) : g.translate(x, y, z), ac, c, 0, medio, 0, inc);
  /* lona: arriba en artesa, abajo de regreso, y sus vueltas en las poleas */
  const lona = new Shape();
  const e = 0.035;
  lona.moveTo(-L / 2, r).lineTo(L / 2, r).absarc(L / 2, 0, r, PI / 2, -PI / 2, true).lineTo(-L / 2, -r).absarc(-L / 2, 0, r, -PI / 2, -PI * 1.5, true);
  const hueco = new Shape();
  const q = r - e;
  hueco.moveTo(-L / 2, q).lineTo(L / 2, q).absarc(L / 2, 0, q, PI / 2, -PI / 2, true).lineTo(-L / 2, -q).absarc(-L / 2, 0, q, -PI / 2, -PI * 1.5, true);
  lona.holes.push(hueco);
  sobre(new ExtrudeGeometry(lona, { depth: ancho - 0.2, bevelEnabled: false, curveSegments: 14 }).translate(0, 0, -(ancho - 0.2) / 2), "hule", C.hule, 0, 0, 0);
  /* las orillas levantadas */
  [-1, 1].forEach((s) => sobre(caja(L - 1.5, e, 0.2).translate(0, 0, s * 0.09).rotateX(-s * 0.42).translate(0, r - e / 2, s * (ancho / 2 - 0.1)), "hule", C.hule, 0, 0, 0));
  /* largueros, rodillos y retorno */
  [-1, 1].forEach((s) => {
    sobre(caja(L - 0.1, 0.13, 0.06), "pintura", C.motor, 0, 0, s * 0.62);
    sobre(caja(L - 0.1, 0.025, 0.13), "pintura", C.motor, 0, 0.07, s * 0.62);
  });
  for (let i = 0; i < 13; i++) {
    const x = -L / 2 + 0.72 + (i * (L - 1.44)) / 12;
    sobre(deFrente(cil(0.06, 0.42, 14)), "metal", C.claro, x, r - 0.1, 0);
    [-1, 1].forEach((s) => {
      sobre(deFrente(cil(0.06, 0.32, 14)).rotateX(-s * 0.42), "metal", C.claro, x, r - 0.03, s * 0.36);
      sobre(caja(0.04, 0.26, 0.05), "pintura", C.oscuro, x, 0.17, s * 0.58);
    });
    if (i % 2) sobre(deFrente(cil(0.05, 1.2, 12)), "metal", C.claro, x, -r - 0.06, 0);
  }
  /* las dos poleas, sus flechas y sus chumaceras */
  [-1, 1].forEach((s) => {
    sobre(deFrente(cil(r - e, ancho + 0.04, 30)), "metal", C.medio, (s * L) / 2, 0, 0);
    sobre(deFrente(cil(0.055, 1.62, 16)), "metal", C.claro, (s * L) / 2, 0, 0);
    [-1, 1].forEach((k) => {
      if (s > 0 && k > 0) return; /* la que se calienta va aparte */
      sobre(chumacera(), "pintura", C.marino, (s * L) / 2, 0, k * 0.7);
    });
    [-1, 1].forEach((k) => sobre(caja(0.62, 0.06, 0.16), "pintura", C.motor, (s * L) / 2 - s * 0.1, -0.16, k * 0.69));
  });
  /* motorreductor de la cabeza, del otro lado */
  sobre(canto(0.4, 0.4, 0.34, 0.04), "pintura", C.motor, L / 2, 0, -1.0);
  sobre(deFrente(cil(0.17, 0.5, 22)), "pintura", C.motor, L / 2, 0, -1.4);
  /* patas con sus tirantes */
  for (let i = 0; i < 6; i++) {
    const x = -L / 2 + 0.75 + (i * (L - 1.7)) / 5;
    const h = medio + x * Math.tan(a) - 0.06;
    [-0.62, 0.62].forEach((z) => {
      t.pon(caja(0.1, h, 0.1), "pintura", C.oscuro, x, h / 2, z);
      t.pon(canto(0.26, 0.05, 0.26, 0.01), "hule", C.concreto, x, 0.03, z);
    });
    const d = Math.hypot(1.24, h * 0.62);
    t.pon(caja(0.045, d, 0.045).rotateX(Math.atan2(1.24, h * 0.62)), "pintura", C.oscuro, x, h * 0.45, 0);
  }
  /* silo que la alimenta */
  const xs = -L / 2 + 1.15;
  t.pon(torno([[0.2, 1.62], [0.24, 1.62], [0.86, 2.4], [0.86, 4.0], [0.8, 4.04], [0, 4.3]], 40), "pintura", C.claro, xs, 0, 0);
  [2.44, 3.2, 3.96].forEach((y) => t.pon(torno([[0.855, -0.035], [0.9, -0.035], [0.9, 0.035], [0.855, 0.035]], 40), "pintura", C.medio, xs, y, 0));
  vueltas(4, (g) => { const u = g + PI / 4; t.pon(caja(0.11, 2.6, 0.11), "pintura", C.oscuro, xs + Math.cos(u) * 0.86, 1.3, Math.sin(u) * 0.86); });
  /* tolva de recibo */
  const xr = L / 2 + 0.72;
  const pared = new Shape();
  pared.moveTo(-0.3, 0).lineTo(0.3, 0).lineTo(0.62, 0.9).lineTo(-0.62, 0.9).lineTo(-0.3, 0);
  [-0.56, 0.56].forEach((z) => t.pon(new ExtrudeGeometry(pared, { depth: 0.05, bevelEnabled: false }), "pintura", C.claro, xr, 0.1, z - 0.025));
  [-1, 1].forEach((s) => t.pon(caja(0.05, 0.96, 1.12).rotateZ(-s * 0.34), "pintura", C.claro, xr + s * 0.46, 0.55, 0));
  return t.cierra();
}

/** Chumacera de pared: soporte, caja y grasera. */
export function chumacera() {
  return [canto(0.36, 0.07, 0.17, 0.02).translate(0, -0.13, 0), deFrente(cil(0.145, 0.17, 24)), deFrente(cil(0.08, 0.21, 18))];
}

/** Material sobre la banda: terrones de varios tamaños. */
export function terrones(res, n, paso) {
  const t = abre(res);
  const tono = [0x6d5a45, 0x7d684f, 0x5d4c3b];
  for (let i = 0; i < n; i++)
    [-1, 0, 1].forEach((k) => {
      const v = ((i * 37 + k * 53 + 71) % 17) / 17;
      const g = new IcosahedronGeometry(0.1 + v * 0.055, 0).rotateX(i * 1.3 + k).rotateY(i * 2.1 + v * 3);
      t.pon(g, "hule", tono[(i + k + 3) % 3], i * paso + v * 0.12, (k ? 0.09 : 0.06) + v * 0.03, k * 0.2 + (v - 0.5) * 0.1);
    });
  return t.cierra();
}

export function monton(res) {
  const t = abre(res);
  for (let i = 0; i < 26; i++) {
    const a = i * 2.4;
    const d = Math.sqrt(i / 26) * 0.5;
    t.pon(new IcosahedronGeometry(0.13, 0).rotateX(i).rotateY(i * 2), "hule", [0x6d5a45, 0x7d684f, 0x5d4c3b][i % 3], Math.cos(a) * d * 1.02, 0.2 - d * 0.35, Math.sin(a) * d * 0.9);
  }
  return t.cierra();
}

/* ---------- lo que se queda puesto: siempre en naranja ---------- */

/** Sensor inalámbrico de vibración: base, cuerpo y tapa. */
export function sensorVibracion(res) {
  const t = abre(res);
  t.pon(cil(0.075, 0.05, 6), "metal", C.oscuro, 0, 0.025, 0);
  t.pon(torno([[0, 0.05], [0.1, 0.05], [0.112, 0.07], [0.112, 0.2], [0.1, 0.235], [0.05, 0.25], [0, 0.25]], 26), "pintura", C.sensor);
  t.pon(torno([[0.111, 0.1], [0.118, 0.1], [0.118, 0.125], [0.111, 0.125]], 26), "hule", C.hule);
  return t.cierra();
}

/** Cámara térmica fija, viendo hacia +Z. */
export function camaraTermica(res) {
  const t = abre(res);
  t.pon(canto(0.3, 0.27, 0.52, 0.05), "pintura", C.sensor, 0, 0, 0);
  t.pon(canto(0.36, 0.03, 0.66, 0.012), "pintura", C.sensor, 0, 0.165, 0.05);
  t.pon(deFrente(torno([[0, 0], [0.105, 0], [0.105, 0.1], [0.085, 0.11], [0.085, 0.06], [0, 0.06]], 24)), "hule", C.hule, 0, -0.005, 0.25);
  t.pon(deFrente(cil(0.08, 0.02, 20)), "metal", 0x6b4fa0, 0, -0.005, 0.32);
  t.pon(canto(0.1, 0.12, 0.12, 0.02), "metal", C.oscuro, 0, -0.18, 0);
  return t.cierra();
}

export function poste(res, alto) {
  const t = abre(res);
  t.pon(canto(0.36, 0.05, 0.36, 0.015), "metal", C.oscuro, 0, 0.025, 0);
  t.pon(cil(0.05, alto, 14), "metal", C.oscuro, 0, alto / 2, 0);
  t.pon(canto(0.2, 0.28, 0.12, 0.02), "pintura", C.claro, 0, alto * 0.5, 0.08);
  return t.cierra();
}

/** Gabinete que mide los gases del aceite. Sus tubos llegan al tanque. */
export function gabineteGases(res) {
  const t = abre(res);
  [-0.17, 0.17].forEach((x) => t.pon(caja(0.05, 0.62, 0.05), "metal", C.oscuro, x, 0.31, 0));
  t.pon(canto(0.46, 0.05, 0.3, 0.01), "metal", C.oscuro, 0, 0.17, 0);
  t.pon(canto(0.54, 0.74, 0.34, 0.04), "pintura", C.sensor, 0, 0.94, 0);
  t.pon(canto(0.44, 0.62, 0.02, 0.02), "pintura", 0xffb633, 0, 0.94, 0.17);
  t.pon(canto(0.28, 0.2, 0.02, 0.01), "hule", C.hule, 0, 1.08, 0.185);
  t.pon(caja(0.23, 0.15, 0.01), "pintura", 0xa9d3e0, 0, 1.08, 0.197);
  t.pon(canto(0.035, 0.13, 0.03, 0.01), "metal", C.oscuro, 0.17, 0.84, 0.19);
  t.pon(canto(0.6, 0.03, 0.42, 0.01), "pintura", C.sensor, 0, 1.335, 0.02);
  return t.cierra();
}

/** Sensor acústico: se pega a la pared y mira hacia +Z. */
export function sensorAcustico(res) {
  const t = abre(res);
  t.pon(deFrente(cil(0.2, 0.04, 28)), "hule", C.hule, 0, 0, 0.02);
  t.pon(deFrente(torno([[0, 0.04], [0.175, 0.04], [0.185, 0.06], [0.185, 0.16], [0.16, 0.2], [0, 0.2]], 30)), "pintura", C.sensor);
  t.pon(deFrente(torno([[0, 0.2], [0.07, 0.2], [0.07, 0.225], [0, 0.225]], 20)), "hule", C.hule);
  t.pon(cil(0.025, 0.12, 10), "metal", C.oscuro, 0, -0.22, 0.1);
  t.pon(tubo([[0, -0.24, 0.1], [0, -0.62, 0.1], [0.36, -0.62, 0.1]], 0.016, 0.08, 8), "hule", C.hule);
  return t.cierra();
}

/** Antena que junta las lecturas. */
export function antena(res) {
  const t = abre(res);
  t.pon(canto(0.8, 0.14, 0.8, 0.03), "hule", C.concreto, 0, 0.07, 0);
  t.pon(cil(0.06, 2.5, 16), "metal", C.oscuro, 0, 1.35, 0);
  t.pon(canto(0.46, 0.62, 0.28, 0.03), "pintura", C.tablero, 0, 1.35, 0.17);
  t.pon(canto(0.38, 0.54, 0.02, 0.01), "pintura", 0xe6edf1, 0, 1.35, 0.31);
  t.pon(caja(0.74, 0.05, 0.05), "metal", C.oscuro, 0, 2.56, 0);
  [-0.34, 0.34].forEach((x) => { t.pon(cil(0.038, 0.7, 14), "pintura", C.sensor, x, 2.92, 0); t.pon(bola(0.038, 12), "pintura", C.sensor, x, 3.27, 0); t.pon(cil(0.055, 0.1, 12), "hule", C.hule, x, 2.56, 0); });
  return t.cierra();
}

/** Escritorio con su pantalla grande. La imagen de la pantalla se pone aparte. */
export const PANTALLA = { x: 0.1, y: 1.62, z: -0.1, w: 1.5, h: 0.9 };
export function escritorio(res) {
  const t = abre(res);
  t.pon(canto(2.3, 0.07, 0.92, 0.02), "pintura", C.porcelana, 0, 0.94, 0.1);
  [-1.02, 1.02].forEach((x) => { t.pon(canto(0.07, 0.9, 0.8, 0.02), "pintura", C.oscuro, x, 0.46, 0.1); });
  t.pon(canto(2.0, 0.46, 0.04, 0.01), "pintura", C.medio, 0, 0.66, -0.24);
  const p = PANTALLA;
  t.pon(canto(p.w + 0.1, p.h + 0.1, 0.07, 0.025), "hule", 0x16303f, p.x, p.y, p.z - 0.04);
  t.pon(canto(0.1, 0.3, 0.06, 0.01), "metal", C.oscuro, p.x, 1.1, p.z - 0.08);
  t.pon(canto(0.5, 0.03, 0.3, 0.01), "metal", C.oscuro, p.x, 0.985, p.z - 0.04);
  t.pon(canto(0.62, 0.025, 0.2, 0.01), "hule", C.hule, 0.05, 0.985, 0.36);
  t.pon(canto(0.09, 0.03, 0.13, 0.012), "hule", C.hule, 0.52, 0.985, 0.36);
  return t.cierra();
}

export function silla(res) {
  const t = abre(res);
  vueltas(5, (a) => t.pon(caja(0.34, 0.04, 0.05).translate(0.17, 0, 0).rotateY(a), "hule", C.hule, 0, 0.07, 0));
  t.pon(cil(0.035, 0.46, 12), "metal", C.oscuro, 0, 0.3, 0);
  t.pon(canto(0.56, 0.09, 0.54, 0.04), "hule", C.marino, 0, 0.56, 0);
  t.pon(canto(0.5, 0.56, 0.08, 0.035), "hule", C.marino, 0, 1.06, 0.29);
  t.pon(caja(0.07, 0.4, 0.04), "metal", C.oscuro, 0, 0.76, 0.32);
  return t.cierra();
}

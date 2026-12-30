/**
 * Ventilador de extracción de la planta 3D, con su motor acoplado directo:
 * así el rodamiento del lado del cople queda a la vista. La flecha corre sobre
 * X, con el motor hacia -X, y el aire sale hacia arriba.
 */
import { ExtrudeGeometry, Shape, TorusGeometry } from "three";
import { motor } from "./maquinas";
import { C, abre, acuesta, caja, canto, cil, torno, tubo } from "./taller";

const PI = Math.PI;
const vueltas = (n, f) => { for (let i = 0; i < n; i++) f((i / n) * PI * 2, i); };

/** Altura de la flecha, el rodamiento que se vigila, dónde se monta su sensor y dónde queda el caracol. */
export const EN_VENTILADOR = { y: 1.24, rodamiento: -0.86, sensor: [-0.98, 1.67], caracol: 1.42 };

/** La carcasa: una espiral que crece hasta la descarga. */
function carcasa(ancho) {
  const s = new Shape();
  const [chico, grande, alto, cuello] = [0.7, 0.96, 1.3, 0.62];
  s.moveTo(grande, 0).lineTo(grande, alto).lineTo(grande - cuello, alto).lineTo(grande - cuello, 0.62);
  for (let i = 0; i <= 60; i++) {
    const u = i / 60;
    const a = 1.12 + u * (PI * 2 - 1.12);
    const r = chico + (grande - chico) * u;
    s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  return new ExtrudeGeometry(s, { depth: ancho - 0.06, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.025, bevelOffset: -0.025, bevelSegments: 2, steps: 1 }).translate(0, 0, -(ancho - 0.06) / 2).rotateY(PI / 2);
}

export function ventilador(res) {
  const t = abre(res);
  const { y, caracol: xc } = EN_VENTILADOR;
  t.pon(canto(4.5, 0.24, 2.3, 0.03), "hule", C.concreto, 0, 0.12, 0);
  /* bastidor y pedestal del motor y de los rodamientos */
  [-0.42, 0.42].forEach((z) => t.pon(caja(2.66, 0.14, 0.12), "pintura", C.marino, -0.7, 0.31, z));
  t.pon(caja(2.66, 0.04, 1.0), "pintura", C.marino, -0.7, 0.4, 0);
  t.pon(canto(1.12, 0.28, 0.84, 0.02), "pintura", C.oscuro, -1.4, 0.55, 0);
  t.pon(canto(0.7, 0.5, 0.52, 0.02), "pintura", C.oscuro, 0.22, 0.66, 0);
  t.pon(caja(0.8, 0.04, 0.62), "pintura", C.oscuro, 0.22, 0.92, 0);
  [-1.95, -1.15, -0.3, 0.5].forEach((x) => [-0.56, 0.56].forEach((z) => t.pon(cil(0.035, 0.1, 6), "metal", C.medio, x, 0.27, z)));
  motor(t, -1.4, y, 0.42);
  /* flecha, cople con su guarda y las dos chumaceras */
  t.pon(acuesta(cil(0.055, 1.9, 16)), "metal", C.claro, 0.1, y, 0);
  t.pon(acuesta(torno([[0, -0.17], [0.22, -0.17], [0.24, -0.15], [0.24, 0.15], [0.22, 0.17], [0, 0.17]], 28)), "pintura", C.medio, -0.42, y, 0);
  t.pon(canto(0.3, 0.7, 0.32, 0.02), "pintura", C.medio, -0.42, 0.74, 0);
  [-0.07, 0.07].forEach((dx) => [0.35, 0.8, 1.25, 1.7, 2.15, 2.6].forEach((a) => t.pon(caja(0.05, 0.008, 0.08).translate(0, 0.241, 0).rotateX(a - PI / 2), "hule", C.oscuro, -0.42 + dx, y, 0)));
  [0.02, 0.44].forEach((x) => {
    t.pon(acuesta(torno([[0, -0.09], [0.15, -0.09], [0.18, -0.06], [0.18, 0.06], [0.15, 0.09], [0, 0.09]], 26)), "pintura", C.claro, x, y, 0);
    t.pon(canto(0.17, 0.22, 0.42, 0.02), "pintura", C.claro, x, 1.05, 0);
    t.pon(cil(0.016, 0.06, 8), "metal", C.oscuro, x, y + 0.2, 0);
  });
  /* carcasa, con sus refuerzos y su pie */
  const ancho = 0.86;
  t.pon(carcasa(ancho), "pintura", C.claro, xc, y, 0);
  t.pon(canto(0.72, 0.4, 1.5, 0.02), "pintura", C.marino, xc, 0.4, 0);
  const cara = xc - ancho / 2;
  t.pon(acuesta(torno([[0.3, 0], [0.42, 0], [0.42, 0.05], [0.3, 0.05]], 36)), "pintura", C.medio, cara - 0.04, y, 0);
  t.pon(acuesta(cil(0.3, 0.03, 30)), "pintura", C.oscuro, cara - 0.01, y, 0);
  vueltas(10, (a) => t.pon(acuesta(cil(0.018, 0.05, 6)), "metal", C.oscuro, cara - 0.05, y + Math.cos(a) * 0.36, Math.sin(a) * 0.36));
  [0.55, 1.7, 2.6, 3.7, 4.6, 5.5].forEach((a) => t.pon(caja(0.045, 0.3, 0.045).translate(0, 0.58, 0).rotateX(a), "pintura", C.medio, cara - 0.02, y, 0));
  /* succión del otro lado */
  t.pon(acuesta(torno([[0.4, 0], [0.5, 0], [0.5, 0.06], [0.42, 0.08], [0.42, 0.3], [0.56, 0.42], [0.5, 0.42], [0.36, 0.28]], 40)), "pintura", C.marino, xc + ancho / 2, y, 0);
  /* descarga: brida, junta flexible y la chimenea que se pierde arriba */
  const z = -0.65;
  t.pon(canto(ancho + 0.14, 0.07, 0.78, 0.015), "metal", C.medio, xc, y + 1.31, z);
  t.pon(canto(ancho - 0.04, 0.2, 0.6, 0.04), "hule", C.hule, xc, y + 1.43, z);
  t.pon(canto(ancho + 0.14, 0.07, 0.78, 0.015), "metal", C.medio, xc, y + 1.56, z);
  t.pon(cil(0.42, 0.42, 4, 0.36).rotateY(PI / 4).scale(1.12, 1, 0.9), "pintura", C.claro, xc, y + 1.8, z);
  t.pon(cil(0.33, 4.2, 32), "pintura", C.claro, xc, y + 4.05, z);
  [2.05, 3.5, 5.0].forEach((h) => t.pon(torno([[0.32, -0.04], [0.4, -0.04], [0.4, 0.04], [0.32, 0.04]], 32), "metal", C.medio, xc, y + h, z));
  /* el tubo que alimenta al motor */
  t.pon(tubo([[-1.5, y + 0.6, 0], [-1.5, y + 0.6, -0.95], [-1.5, 0, -0.95]], 0.04, 0.12, 12), "metal", C.medio);
  t.pon(new TorusGeometry(0.05, 0.018, 8, 16), "metal", C.medio, -1.4, y + 0.66, 0);
  return t.cierra();
}

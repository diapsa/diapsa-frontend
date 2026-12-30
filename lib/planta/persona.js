/** Las personas de la planta: la analista de la ruta y quien lee la pantalla. */
import { Group } from "three";
import { C, abre, bola, caja, canto, cil, torno } from "./taller";

const ROPA = { marino: 0x1d4a66, bota: 0x26333d, piel: 0xc58f6c, chaleco: 0xcfe04a, cinta: 0xf4f7f8, casco: 0xffffff, guante: 0x37474f };

/** Un miembro que gira desde arriba: la pieza cuelga de su origen. */
const pivote = (res, arma, x, y, z = 0) => {
  const t = abre(res);
  arma(t);
  const g = t.cierra();
  g.position.set(x, y, z);
  return g;
};
const manga = (largo, r1, r2) => torno([[0, 0.05], [r1 * 0.7, 0.045], [r1, 0], [r2, -largo], [0, -largo]], 16);

function tronco(res) {
  const t = abre(res);
  const plano = (g) => g.scale(1, 1, 0.68);
  t.pon(plano(torno([[0, 0], [0.17, 0], [0.185, 0.06], [0.2, 0.4], [0.215, 0.55], [0.17, 0.64], [0.07, 0.68], [0, 0.68]], 24)), "hule", ROPA.marino);
  t.pon(plano(torno([[0.2, 0.08], [0.215, 0.1], [0.232, 0.5], [0.2, 0.62], [0.16, 0.655], [0.15, 0.63]], 24)), "hule", ROPA.chaleco);
  [0.18, 0.34].forEach((y) => t.pon(plano(torno([[0.222, 0], [0.236, 0], [0.238, 0.05], [0.224, 0.05]], 24)), "hule", ROPA.cinta, 0, y, 0));
  t.pon(cil(0.055, 0.12, 14), "hule", ROPA.piel, 0, 0.7, 0);
  t.pon(bola(0.115, 20).scale(0.92, 1.12, 1), "hule", ROPA.piel, 0, 0.84, 0.01);
  /* casco con visera */
  t.pon(torno([[0.142, 0], [0.142, 0.04], [0.125, 0.1], [0.08, 0.148], [0, 0.165]], 24), "pintura", ROPA.casco, 0, 0.88, 0);
  t.pon(torno([[0, -0.004], [0.165, -0.004], [0.165, 0.01], [0, 0.01]], 24).scale(0.94, 1, 1.12), "pintura", ROPA.casco, 0, 0.88, 0.03);
  /* lentes */
  t.pon(canto(0.17, 0.04, 0.03, 0.012), "metal", C.hule, 0, 0.85, 0.108);
  return t.cierra();
}
const pierna = (res, x, y) =>
  pivote(res, (t) => {
    t.pon(manga(0.8, 0.098, 0.068), "hule", ROPA.marino);
    t.pon(canto(0.13, 0.12, 0.27, 0.04), "hule", ROPA.bota, 0, -0.84, 0.045);
  }, x, y);

/** De pie, midiendo: una mano con el equipo y la otra con el sensor hacia la máquina. */
export function analista(res) {
  const g = new Group();
  const cuerpo = tronco(res);
  cuerpo.position.y = 0.9;
  const piernas = [-0.095, 0.095].map((x) => pierna(res, x, 0.9));
  const brazo = (x, hombro, codo, giro, mano) => {
    const b = pivote(res, (t) => t.pon(manga(0.3, 0.068, 0.055), "hule", ROPA.marino), x, 1.45);
    b.rotation.set(hombro, 0, giro);
    const a = pivote(res, (t) => {
      t.pon(manga(0.26, 0.055, 0.045), "hule", ROPA.marino);
      t.pon(bola(0.052, 12), "hule", ROPA.guante, 0, -0.3, 0);
      mano(t);
    }, 0, -0.29);
    a.rotation.x = codo;
    b.add(a);
    return b;
  };
  g.add(
    cuerpo,
    ...piernas,
    /* el colector, con su pantalla hacia la persona */
    brazo(-0.25, -0.35, -1.25, -0.02, (t) => {
      t.pon(canto(0.2, 0.05, 0.28, 0.02).rotateX(0.5), "hule", C.hule, 0.07, -0.36, 0.06);
      t.pon(caja(0.15, 0.012, 0.15).rotateX(0.5), "pintura", 0xa9d3e0, 0.07, -0.318, 0.045);
    }),
    brazo(0.25, -1.0, -0.3, 0.06, (t) => {
      t.pon(cil(0.03, 0.14, 12), "metal", C.claro, 0, -0.38, 0);
      t.pon(cil(0.045, 0.05, 14), "metal", C.oscuro, 0, -0.46, 0);
    }),
  );
  return Object.assign(g, { piernas, partes: g.children });
}

/** Sentada frente a su pantalla, de espaldas a quien mira. */
export function sentada(res) {
  const g = new Group();
  const cuerpo = tronco(res);
  cuerpo.position.y = 0.62;
  cuerpo.rotation.x = 0.06;
  const pone = (arma, x, y, z, rx) => {
    const p = pivote(res, arma, x, y, z);
    p.rotation.x = rx;
    return p;
  };
  [-0.1, 0.1].forEach((x) => {
    g.add(pone((t) => t.pon(manga(0.42, 0.095, 0.075), "hule", ROPA.marino), x, 0.68, 0.02, -1.5));
    g.add(pone((t) => { t.pon(manga(0.44, 0.075, 0.06), "hule", ROPA.marino); t.pon(canto(0.12, 0.1, 0.25, 0.035), "hule", ROPA.bota, 0, -0.5, 0.05); }, x, 0.66, 0.44, 0.05));
  });
  [-1, 1].forEach((s) => {
    const b = pone((t) => t.pon(manga(0.28, 0.066, 0.054), "hule", ROPA.marino), s * 0.24, 1.18, 0, -0.62);
    const a = pone((t) => { t.pon(manga(0.25, 0.054, 0.044), "hule", ROPA.marino); t.pon(bola(0.05, 12), "hule", ROPA.piel, 0, -0.28, 0); }, 0, -0.27, 0, -0.85);
    b.add(a);
    g.add(b);
  });
  g.add(cuerpo);
  return g;
}

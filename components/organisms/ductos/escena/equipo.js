/** Lo que está puesto en el trazo: ducto, postes, estación, matorral y lo que vigila. */
import { CanvasTexture, DoubleSide, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, RepeatWrapping } from "three";
import { C, NARANJA, abre, acuesta, bola, canto, cil, deFrente, torno, tubo } from "../../../../lib/planta/taller";
import { CAMINO, DUCTO, FIBRA, PLANCHA, SUELO, alto, dado } from "./terreno";

export const TUBO = 0x5b7f98;
/** Dónde está cada cosa de la estación. */
export const ESTACION = { sube: 9.55, baja: 13.45, y: 1.0, z: -2.0, valvula: 11.2, monitor: 12.55 };

/**
 * El ducto: corre enterrado, sale en la estación, pasa por la válvula y regresa.
 * `x0` es dónde empieza.
 */
export function ducto(res, x0 = SUELO.x0) {
  const t = abre(res);
  const { y, r } = DUCTO;
  const e = ESTACION;
  t.pon(tubo([[x0 - 0.18, y, 0], [e.sube, y, 0], [e.sube, e.y, 0], [e.sube, e.y, e.z], [e.baja, e.y, e.z], [e.baja, e.y, 0], [e.baja, y, 0], [SUELO.x1 + 0.18, y, 0]], r, 0.72, 26), "pintura", TUBO);
  /* las uniones entre un tramo y otro */
  for (let x = x0 + 3.2; x < e.sube - 0.8; x += 3.3) t.pon(acuesta(cil(r * 1.045, 0.34, 28)), "pintura", 0x41637b, x, y, 0);
  /* cordones de soldadura donde empieza y termina cada codo */
  const K = 0.72;
  const cordon = (g, x, w, z) => t.pon(g, "pintura", 0x41637b, x, w, z);
  [e.sube, e.baja].forEach((x, i) => {
    const s = i ? 1 : -1;
    const aro = () => cil(r * 1.03, 0.07, 28);
    cordon(acuesta(aro()), x + s * K, y, 0);
    cordon(aro(), x, y + K, 0);
    cordon(aro(), x, e.y - K, 0);
    cordon(deFrente(aro()), x, e.y, -K);
    cordon(deFrente(aro()), x, e.y, e.z + K);
    cordon(acuesta(aro()), x - s * K, e.y, e.z);
  });
  [x0 - 0.19, SUELO.x1 + 0.19].forEach((x) => t.pon(acuesta(cil(r * 0.86, 0.02, 26)), "hule", 0x17303f, x, y, 0));
  return t.cierra();
}

/** La fibra: un cable delgado junto al ducto, de un extremo al otro. */
export function fibra(res) {
  const t = abre(res);
  t.pon(tubo([[SUELO.x0 - 0.1, FIBRA.y, FIBRA.z], [SUELO.x1 + 0.1, FIBRA.y, FIBRA.z]], 0.055, 0.1, 10), "pintura", NARANJA);
  return t.cierra();
}

/** Poste marcador del ducto, con su letrero sin letras. */
export function posteMarcador(res) {
  const t = abre(res);
  t.pon(cil(0.075, 2.3, 18), "pintura", 0xf4f7f9, 0, 1.12, 0);
  t.pon(cil(0.082, 0.3, 18), "pintura", 0x0b4a6b, 0, 1.0, 0);
  t.pon(torno([[0, 0.1], [0.05, 0.09], [0.08, 0.04], [0.085, 0]], 18), "pintura", 0x0b4a6b, 0, 2.26, 0);
  t.pon(canto(0.5, 0.36, 0.03, 0.015), "pintura", 0xffffff, 0, 1.52, 0.09);
  t.pon(canto(0.5, 0.11, 0.012, 0.005), "pintura", 0x0b4a6b, 0, 1.645, 0.108, undefined, true);
  [0.34, 0.26].forEach((w, i) => t.pon(canto(w, 0.03, 0.012, 0.004), "pintura", 0x8aa0ae, 0, 1.54 - i * 0.08, 0.108, undefined, true));
  t.pon(torno([[0, 0.09], [0.15, 0.08], [0.24, 0]], 16), "hule", 0xb9ac88, 0, 0, 0);
  return t.cierra();
}

/** El centinela: caja con dos lentes, panel solar y antena, abrazado al poste. */
export function centinela(res) {
  const t = abre(res);
  t.pon(canto(0.5, 0.54, 0.3, 0.05), "pintura", NARANJA, 0, 0, 0.2);
  t.pon(canto(0.36, 0.24, 0.02, 0.02), "hule", C.hule, 0, 0.08, 0.355);
  [-0.085, 0.085].forEach((x) => { t.pon(deFrente(torno([[0, 0.0], [0.07, 0.0], [0.08, 0.05], [0.05, 0.06], [0, 0.04]], 20)), "metal", 0xc7d6df, x, 0.09, 0.36); t.pon(deFrente(cil(0.045, 0.02, 18)), "hule", 0x0e2a3a, x, 0.09, 0.415); });
  [-0.17, 0.02].forEach((y) => t.pon(canto(0.2, 0.07, 0.2, 0.02), "metal", C.oscuro, 0, y - 0.02, 0.02));
  t.pon(cil(0.022, 0.55, 10), "hule", C.hule, 0.31, 0.06, 0.12);
  t.pon(bola(0.032, 10), "hule", C.hule, 0.31, 0.35, 0.12);
  /* el panel */
  t.pon(cil(0.035, 0.36, 12), "metal", C.oscuro, -0.04, 0.42, 0.04);
  const panel = { x: 0.62 };
  t.pon(canto(0.92, 0.05, 0.62, 0.015), "metal", 0xdfe8ee, -0.06, 0.66, 0.08, panel);
  t.pon(canto(0.84, 0.012, 0.54, 0.004), "pintura", 0x123f5a, -0.06, 0.688, 0.097, panel, true);
  return t.cierra();
}

/** La estación: plancha, válvula con volante, manómetro, soportes y gabinete. */
export function estacion(res) {
  const t = abre(res);
  const e = ESTACION;
  const { x0, x1, z1 } = PLANCHA;
  t.pon(canto(x1 - x0, 0.12, -z1, 0.02), "hule", 0xb9c4cc, (x0 + x1) / 2, 0.02, z1 / 2 - 0.01);
  /* soportes */
  [e.valvula - 1.05, e.valvula + 1.2].forEach((x) => { t.pon(canto(0.34, 0.14, 0.7, 0.02), "hule", C.concreto, x, 0.15, e.z); t.pon(canto(0.12, 0.5, 0.4, 0.02), "metal", C.oscuro, x, 0.42, e.z); t.pon(acuesta(cil(DUCTO.r * 1.05, 0.1, 26)), "metal", C.oscuro, x, e.y, e.z); });
  /* bridas */
  const brida = (x) => { [-0.055, 0.055].forEach((d) => t.pon(acuesta(cil(0.62, 0.09, 30)), "metal", 0x9fb3c1, x + d, e.y, e.z)); for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; t.pon(acuesta(cil(0.035, 0.28, 8)), "metal", C.oscuro, x, e.y + Math.sin(a) * 0.53, e.z + Math.cos(a) * 0.53); } };
  brida(e.valvula - 0.62);
  brida(e.valvula + 0.62);
  /* cuerpo de la válvula */
  t.pon(acuesta(torno([[0.42, -0.56], [0.46, -0.4], [0.6, -0.26], [0.64, 0], [0.6, 0.26], [0.46, 0.4], [0.42, 0.56]], 30)), "pintura", C.motor, e.valvula, e.y, e.z);
  t.pon(torno([[0.36, 0], [0.34, 0.45], [0.5, 0.47], [0.5, 0.6], [0.34, 0.62], [0.24, 0.72], [0.12, 0.74]], 28), "pintura", C.motor, e.valvula, e.y + 0.3, e.z);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283; t.pon(cil(0.035, 0.24, 8), "metal", C.oscuro, e.valvula + Math.sin(a) * 0.43, e.y + 0.83, e.z + Math.cos(a) * 0.43); }
  [-0.17, 0.17].forEach((x) => t.pon(canto(0.07, 0.62, 0.16, 0.02), "pintura", C.motor, e.valvula + x, e.y + 1.28, e.z));
  t.pon(canto(0.46, 0.1, 0.24, 0.03), "pintura", C.motor, e.valvula, e.y + 1.6, e.z);
  t.pon(cil(0.05, 1.3, 12), "metal", 0xdfe8ee, e.valvula, e.y + 1.5, e.z);
  const V = [e.valvula, e.y + 1.78, e.z];
  t.pon(tubo(Array.from({ length: 29 }, (_, i) => { const a = (i / 28) * 6.283; return [Math.cos(a) * 0.5, 0, Math.sin(a) * 0.5]; }), 0.05, 0.02, 10), "pintura", C.marino, ...V);
  [0, 1, 2].forEach((i) => t.pon(canto(0.96, 0.05, 0.06, 0.02), "pintura", C.marino, ...V, { y: (i * Math.PI) / 3 }));
  t.pon(cil(0.1, 0.12, 16), "pintura", C.marino, ...V);
  /* manómetro */
  const m = e.valvula - 1.45;
  t.pon(cil(0.035, 0.4, 10), "metal", C.oscuro, m, e.y + 0.58, e.z);
  t.pon(deFrente(cil(0.17, 0.09, 26)), "metal", C.oscuro, m, e.y + 0.88, e.z);
  t.pon(deFrente(cil(0.145, 0.02, 26)), "pintura", 0xffffff, m, e.y + 0.88, e.z + 0.05);
  t.pon(canto(0.02, 0.12, 0.01, 0.004), "hule", C.hule, m + 0.03, e.y + 0.91, e.z + 0.065, { z: -0.6 }, true);
  /* gabinete */
  t.pon(canto(0.72, 1.15, 0.42, 0.03), "pintura", C.tablero, x0 + 0.62, 0.68, z1 + 0.75);
  t.pon(canto(0.6, 1.0, 0.02, 0.01), "pintura", 0xeef2f4, x0 + 0.62, 0.7, z1 + 0.97);
  t.pon(canto(0.03, 0.16, 0.03, 0.01), "hule", C.hule, x0 + 0.84, 0.72, z1 + 0.99);
  return t.cierra();
}

/** La cerca, por atrás y a los lados: el frente es el corte. `vanos`: cuántos tramos lleva atrás. */
export function cerca(res, { x0, x1, z1 } = PLANCHA, vanos = 5) {
  const grupo = new Group();
  const [a, b, z] = [x0 - 0.35, x1 + 0.45, z1 - 0.35];
  const H = 1.9;
  const t = abre(res);
  const postes = [];
  for (let i = 0; i <= vanos; i++) postes.push([a + ((b - a) * i) / vanos, z]);
  for (let i = 1; i <= 3; i++) postes.push([a, z * (1 - i / 3.3)], [b, z * (1 - i / 3.3)]);
  postes.forEach(([x, w]) => { t.pon(cil(0.045, H, 12), "metal", 0x8fa3b0, x, H / 2, w); t.pon(bola(0.06, 10), "metal", 0x8fa3b0, x, H, w); });
  const fin = z * (1 - 3 / 3.3);
  t.pon(tubo([[a, H - 0.06, fin], [a, H - 0.06, z], [b, H - 0.06, z], [b, H - 0.06, fin]], 0.026, 0.05, 8), "metal", 0x8fa3b0);
  grupo.add(t.cierra());
  const l = document.createElement("canvas");
  l.width = l.height = 64;
  const c = l.getContext("2d");
  c.strokeStyle = "#7d929f";
  c.lineWidth = 5;
  [[0, 0, 64, 64], [64, 0, 0, 64]].forEach(([p, q, r, s]) => { c.beginPath(); c.moveTo(p, q); c.lineTo(r, s); c.stroke(); });
  const malla = (w) => {
    const tex = new CanvasTexture(l);
    tex.wrapS = tex.wrapT = RepeatWrapping;
    tex.repeat.set(w / 0.19, H / 0.19);
    tex.anisotropy = 8;
    return new Mesh(new PlaneGeometry(w, H - 0.12), new MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.62, side: DoubleSide, depthWrite: false }));
  };
  const atras = malla(b - a);
  atras.position.set((a + b) / 2, H / 2, z);
  grupo.add(atras);
  [a, b].forEach((x) => { const m = malla(fin - z); m.rotation.y = Math.PI / 2; m.position.set(x, H / 2, (z + fin) / 2); grupo.add(m); });
  return grupo;
}

/** El monitor acústico en su soporte, viendo hacia la válvula. */
export function monitor(res) {
  const t = abre(res);
  t.pon(canto(0.46, 0.07, 0.46, 0.02), "metal", C.oscuro, 0, 0.12, 0);
  t.pon(cil(0.06, 1.9, 14), "metal", C.oscuro, 0, 1.05, 0);
  t.pon(canto(0.34, 0.56, 0.34, 0.05), "pintura", NARANJA, 0.02, 2.12, 0);
  /* la bocina que escucha, hacia la válvula */
  t.pon(acuesta(torno([[0.0, 0], [0.12, 0], [0.13, -0.08], [0.24, -0.24], [0.2, -0.24], [0.1, -0.09], [0, -0.08]], 26)), "pintura", NARANJA, -0.14, 2.14, 0);
  t.pon(acuesta(cil(0.13, 0.02, 20)), "hule", C.hule, -0.25, 2.14, 0);
  t.pon(cil(0.02, 0.42, 10), "hule", C.hule, 0.1, 2.56, -0.06);
  return t.cierra();
}

/** Matas bajas y piedras fuera de la franja, desde `x0` y sin meterse en `sitio`. */
export function matorral(res, zs = [-4.3, SUELO.z1 + 0.5], { x0 = SUELO.x0, sitio } = {}) {
  const t = abre(res);
  const azar = dado(97);
  const veces = (SUELO.x1 - x0) / (SUELO.x1 - SUELO.x0);
  const libre = (x) => (!sitio || x < sitio.x0 - 0.9 || x > sitio.x1 + 0.9) && Math.abs(x - CAMINO.x) > CAMINO.medio + 0.9 && (x < PLANCHA.x0 - 0.9 || x > PLANCHA.x1 + 0.9);
  const verdes = [0x728a5e, 0x82986b, 0x647d56, 0x8b9c72];
  for (let i = 0; i < 84 * veces; i++) {
    const x = x0 + 0.6 + azar() * (SUELO.x1 - x0 - 1.2);
    const z = zs[0] + azar() * (zs[1] - zs[0]);
    const s = 0.16 + azar() * 0.34;
    if (!libre(x)) continue;
    const y = alto(x, z, sitio);
    const n = 3 + Math.floor(azar() * 3);
    for (let k = 0; k < n; k++) {
      const g = bola(s * (0.6 + azar() * 0.5), 16);
      const p = g.attributes.position;
      for (let v = 0; v < p.count; v++) { const q = 1 + 0.1 * Math.sin((p.getX(v) / s) * 4 + k) * Math.cos((p.getY(v) / s) * 4 + (p.getZ(v) / s) * 3); p.setXYZ(v, p.getX(v) * q, p.getY(v) * q * 0.86, p.getZ(v) * q); }
      t.pon(g, "hule", verdes[(i + k) % 4], x + (azar() - 0.5) * s * 2.2, y + s * (0.3 + azar() * 0.45), z + (azar() - 0.5) * s * 1.4);
    }
  }
  for (let i = 0; i < 35 * veces; i++) {
    const [x, z] = [x0 + azar() * (SUELO.x1 - x0), -3.7 - azar() * 3.8];
    if (libre(x)) t.pon(canto(0.16 + azar() * 0.22, 0.14 + azar() * 0.1, 0.16 + azar() * 0.14, 0.05), "hule", 0xb8b6a8, x, alto(x, z, sitio) + 0.05, z, { y: azar() * 3 });
  }
  return t.cierra();
}

/** Las huellas de llanta que quedan en la franja, de un extremo a otro del camino que siguió. */
export function huellas(puntos) {
  const l = document.createElement("canvas");
  l.width = 64;
  l.height = 32;
  const c = l.getContext("2d");
  c.fillStyle = "rgba(84,68,42,.72)";
  c.fillRect(0, 2, 64, 28);
  c.fillStyle = "rgba(48,38,22,.85)";
  for (let i = 0; i < 4; i++) { c.save(); c.translate(i * 16 + 4, 3); c.transform(1, 0, 0.5, 1, 0, 0); c.fillRect(0, 0, 7, 12); c.restore(); c.save(); c.translate(i * 16 + 10, 17); c.transform(1, 0, -0.5, 1, 0, 0); c.fillRect(0, 0, 7, 12); c.restore(); }
  const tex = new CanvasTexture(l);
  tex.wrapS = RepeatWrapping;
  tex.anisotropy = 8;
  const mat = new MeshStandardMaterial({ map: tex, transparent: true, depthWrite: false, roughness: 1, envMapIntensity: 0.5, polygonOffset: true, polygonOffsetFactor: -2, side: DoubleSide });
  return [-0.78, 0.78].map((lado) => {
    const n = puntos.length;
    const g = new PlaneGeometry(1, 1, n - 1, 1);
    const [p, u] = [g.attributes.position, g.attributes.uv];
    let largo = 0;
    puntos.forEach(([x, z], i) => {
      const [ax, az] = puntos[Math.max(0, i - 1)];
      const [bx, bz] = puntos[Math.min(n - 1, i + 1)];
      const d = Math.hypot(bx - ax, bz - az);
      const [nx, nz] = [-(bz - az) / d, (bx - ax) / d];
      if (i) largo += Math.hypot(x - ax, z - az);
      [0.17, -0.17].forEach((k, j) => { p.setXYZ(i + j * n, x + nx * (lado + k), 0.014, z + nz * (lado + k)); u.setXY(i + j * n, largo / 0.6, j); });
    });
    g.computeVertexNormals();
    const m = new Mesh(g, mat);
    m.receiveShadow = true;
    return m;
  });
}

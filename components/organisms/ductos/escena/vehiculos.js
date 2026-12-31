/** La excavadora y la camioneta del trazo. Sin marcas y sin nadie dentro. */
import { ExtrudeGeometry, Group, Shape } from "three";
import { C, abre, acuesta, bola, caja, canto, cil, deFrente, torno, tubo } from "../../../../lib/planta/taller";

const VIDRIO = 0x2f5b75;
const HULE = 0x26343f;

/** Una silueta de perfil (x, y) con grueso `w` a lo ancho, centrada. */
export function perfil(puntos, w, canteo = 0.03, huecos = []) {
  const traza = (q) => {
    const s = new Shape();
    q.forEach((p, i) => (i ? (p.length > 2 ? s.quadraticCurveTo(...p) : s.lineTo(...p)) : s.moveTo(...p)));
    return s;
  };
  const s = traza(puntos);
  huecos.forEach((h) => s.holes.push(traza(h)));
  const g = new ExtrudeGeometry(s, { depth: w - canteo * 2, bevelEnabled: canteo > 0, bevelSize: canteo, bevelThickness: canteo, bevelSegments: 2, curveSegments: 7 });
  return g.translate(0, 0, -w / 2 + canteo);
}

/* ---------- la excavadora ---------- */
const [L1, L2] = [3.15, 2.0];
const PIVOTE = [0.62, 1.42];

/** Un gato hidráulico: camisa y vástago que se estiran entre dos puntos. */
function gato(res, largo, grueso) {
  const [t, v] = [abre(res), abre(res)];
  t.pon(acuesta(cil(grueso, largo, 14)), "pintura", 0x8a3b2c, largo / 2, 0, 0);
  t.pon(acuesta(cil(grueso * 1.18, 0.1, 14)), "metal", C.oscuro, largo, 0, 0);
  v.pon(acuesta(cil(grueso * 0.5, largo, 12)), "metal", 0xdfe8ee, -largo / 2, 0, 0);
  const [camisa, vastago] = [t.cierra(), v.cierra()];
  return {
    piezas: [camisa, vastago],
    entre([ax, ay], [bx, by]) {
      const a = Math.atan2(by - ay, bx - ax);
      camisa.position.set(ax, ay, 0);
      vastago.position.set(bx, by, 0);
      camisa.rotation.z = vastago.rotation.z = a;
    },
  };
}

/**
 * La excavadora, viendo hacia +x. `mueve([r, y], cuchara)` lleva el perno del
 * cucharón a ese punto del plano del brazo y le da su giro.
 */
export function excavadora(res, color = 0xc4553d) {
  const todo = new Group();
  const base = abre(res);
  /* orugas */
  [-0.86, 0.86].forEach((z) => {
    base.pon(perfil([[-1.45, 0.02], [1.45, 0.02], [1.85, 0.1, 1.83, 0.42], [1.82, 0.74, 1.45, 0.76], [-1.45, 0.76], [-1.82, 0.74, -1.83, 0.42], [-1.85, 0.1, -1.45, 0.02]], 0.52, 0.02), "hule", HULE, 0, 0, z);
    for (let x = -1.45; x <= 1.46; x += 0.242) [0.005, 0.775].forEach((y) => base.pon(caja(0.13, 0.05, 0.56), "hule", 0x3b4a55, x, y, z));
    const cara = z + Math.sign(z) * 0.255;
    base.pon(canto(2.5, 0.2, 0.06, 0.02), "pintura", 0x475a67, 0, 0.42, cara);
    [-1.42, 1.42].forEach((x) => { base.pon(deFrente(cil(0.27, 0.07, 22)), "metal", 0x7d909d, x, 0.4, cara); base.pon(deFrente(cil(0.1, 0.1, 14)), "metal", C.oscuro, x, 0.4, cara); });
    [-0.9, -0.45, 0, 0.45, 0.9].forEach((x) => base.pon(deFrente(cil(0.13, 0.08, 16)), "metal", 0x7d909d, x, 0.19, cara));
  });
  base.pon(canto(1.7, 0.34, 1.3, 0.04), "pintura", 0x475a67, 0, 0.5, 0);
  base.pon(cil(0.62, 0.22, 30), "metal", C.oscuro, 0, 0.8, 0);
  todo.add(base.cierra());

  const torre = new Group();
  torre.position.y = 0.9;
  todo.add(torre);
  const t = abre(res);
  t.pon(canto(2.9, 0.2, 1.9, 0.05), "pintura", 0x475a67, -0.3, 0.1, 0);
  /* contrapeso, cofre y cabina */
  t.pon(perfil([[-1.98, 0.22], [-1.98, 0.85, -1.82, 1.1], [-1.2, 1.12], [-1.2, 0.2]], 1.92, 0.07), "pintura", color, 0, 0, 0);
  t.pon(canto(1.35, 0.86, 1.86, 0.07), "pintura", color, -0.62, 0.63, 0);
  t.pon(canto(1.0, 0.62, 0.8, 0.05), "pintura", color, 0.52, 0.5, -0.54);
  t.pon(canto(1.1, 0.03, 0.02, 0.01), "hule", HULE, -0.66, 0.9, 0.935);
  [0.42, 0.52, 0.62, 0.72].forEach((y) => t.pon(canto(0.62, 0.035, 0.02, 0.01), "hule", 0x6e2f24, -0.86, y, 0.935));
  t.pon(canto(0.5, 0.42, 0.02, 0.01), "hule", 0x6e2f24, -1.55, 0.6, 0.965);
  t.pon(cil(0.06, 0.36, 14), "metal", C.oscuro, -1.0, 1.24, -0.5);
  /* barandal del cofre */
  t.pon(tubo([[-1.1, 1.06, -0.82], [-1.1, 1.36, -0.82], [-0.15, 1.36, -0.82], [-0.15, 1.06, -0.82]], 0.022, 0.08, 8), "hule", HULE);
  /* cabina: marco y vidrios */
  const cab = [[0.05, 0.2], [0.05, 1.72], [0.1, 1.84, 0.24, 1.84], [0.86, 1.84], [1.0, 1.82, 1.08, 1.6], [1.2, 0.95], [1.2, 0.2]];
  t.pon(perfil(cab, 0.86, 0.04), "pintura", 0xeef2f4, 0, 0, 0.5);
  t.pon(perfil([[0.13, 0.92], [0.13, 1.66], [0.56, 1.66], [0.56, 0.92]], 0.9, 0.005), "metal", VIDRIO, 0, 0, 0.5);
  t.pon(perfil([[0.64, 0.5], [0.64, 1.66], [0.92, 1.66], [1.1, 0.95], [1.1, 0.5]], 0.9, 0.005), "metal", VIDRIO, 0, 0, 0.5);
  t.pon(perfil([[1.0, 1.66], [1.14, 1.6], [1.265, 0.95], [1.265, 0.42], [1.1, 0.42]], 0.68, 0.005), "metal", VIDRIO, 0, 0, 0.5);
  t.pon(canto(1.0, 0.07, 0.96, 0.03), "pintura", 0xdbe4ea, 0.56, 1.88, 0.5);
  t.pon(caja(0.03, 1.2, 0.03), "hule", HULE, 0.6, 1.1, 0.97);
  /* orejas del brazo */
  [-0.17, 0.17].forEach((z) => t.pon(perfil([[0.2, 0.2], [0.42, 0.74], [0.74, 0.74], [1.12, 0.2]], 0.06, 0.01), "pintura", 0x8a3b2c, 0, 0, z - 0.06));
  torre.add(t.cierra());

  const plano = new Group();
  plano.position.z = -0.06;
  torre.add(plano);
  const b1 = abre(res);
  b1.pon(perfil([[-0.16, -0.12], [0.1, -0.2], [1.25, 0.34], [1.55, 0.42, 1.9, 0.3], [L1 + 0.1, -0.12], [L1 + 0.12, 0.1], [L1 - 0.1, 0.16], [2.0, 0.66], [1.6, 0.86, 1.2, 0.72], [-0.16, 0.12]], 0.36, 0.03), "pintura", color);
  b1.pon(deFrente(cil(0.13, 0.46, 18)), "metal", C.oscuro);
  b1.pon(deFrente(cil(0.11, 0.44, 18)), "metal", C.oscuro, L1, 0, 0);
  b1.pon(tubo([[0.3, 0.42, 0.2], [1.35, 0.9, 0.2], [2.3, 0.6, 0.2], [2.9, 0.32, 0.2]], 0.025, 0.2, 8), "hule", HULE);
  b1.pon(perfil([[1.45, 0.76], [1.62, 1.0], [1.78, 0.74]], 0.12, 0.01), "pintura", 0x8a3b2c);
  const brazo = b1.cierra();
  const b2 = abre(res);
  b2.pon(perfil([[-0.52, 0.06], [-0.44, 0.24], [0, 0.22], [L2, 0.09], [L2 + 0.08, 0], [L2, -0.09], [0.2, -0.17], [-0.12, -0.13]], 0.28, 0.02), "pintura", color);
  b2.pon(deFrente(cil(0.085, 0.4, 16)), "metal", C.oscuro, L2, 0, 0);
  b2.pon(perfil([[0.25, 0.2], [0.4, 0.4], [0.55, 0.19]], 0.12, 0.01), "pintura", 0x8a3b2c);
  const vara = b2.cierra();
  const b3 = abre(res);
  /* el cucharón, abierto hacia la máquina */
  b3.pon(perfil([[-0.1, 0.1], [0.16, 0.12], [0.3, 0.04, 0.42, -0.2], [0.55, -0.55, 0.36, -0.84], [0.16, -1.02, -0.2, -0.98], [-0.2, -0.92], [0.12, -0.92, 0.27, -0.74], [0.42, -0.5, 0.28, -0.2], [0.18, -0.06, -0.1, -0.08]], 0.78, 0.015), "pintura", 0x56646e);
  [-0.38, 0.38].forEach((z) => b3.pon(perfil([[-0.1, 0.05], [0.18, 0.08], [0.4, -0.24], [0.5, -0.55, 0.34, -0.82], [0.14, -0.99, -0.18, -0.95], [-0.16, -0.5]], 0.04, 0.005), "pintura", 0x6d7c86, 0, 0, z));
  [-0.3, -0.1, 0.1, 0.3].forEach((z) => b3.pon(perfil([[-0.14, -1.0], [-0.42, -0.95], [-0.14, -0.89]], 0.09, 0.005), "metal", 0xaebbc4, 0, 0, z));
  b3.pon(deFrente(cil(0.07, 0.86, 14)), "metal", C.oscuro);
  const cucharon = b3.cierra();
  const [g1, g2, g3] = [gato(res, 1.05, 0.1), gato(res, 1.0, 0.085), gato(res, 0.85, 0.07)];
  plano.add(brazo, vara, cucharon, ...g1.piezas, ...g2.piezas, ...g3.piezas);

  const gira = ([x, y], a, [ox, oy]) => [ox + x * Math.cos(a) - y * Math.sin(a), oy + x * Math.sin(a) + y * Math.cos(a)];
  const mueve = ([r, y], cuchara) => {
    const [px, py] = PIVOTE;
    const Y = y - 0.9;
    const [dx, dy] = [r - px, Y - (py - 0.9)];
    const d = Math.min(L1 + L2 - 0.02, Math.hypot(dx, dy));
    const a = Math.atan2(dy, dx) + Math.acos((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d));
    const codo = gira([L1, 0], a, [px, py - 0.9]);
    const b = Math.atan2(Y - codo[1], r - codo[0]);
    brazo.position.set(px, py - 0.9, 0);
    brazo.rotation.z = a;
    vara.position.set(...codo, 0);
    vara.rotation.z = b;
    cucharon.position.set(r, Y, 0);
    cucharon.rotation.z = cuchara;
    g1.entre([1.0, 0.24], gira([1.45, 0.42], a, [px, py - 0.9]));
    g2.entre(gira([1.62, 0.94], a, [px, py - 0.9]), gira([-0.46, 0.16], b, codo));
    g3.entre(gira([0.4, 0.34], b, codo), gira([0.24, 0.06], cuchara, [r, Y]));
  };
  mueve([3.6, 0.6], 0);
  return Object.assign(todo, { torre, mueve });
}

/* ---------- la camioneta ---------- */
/** Camioneta de caja, viendo hacia +x. La de la patrulla lleva franja marina y torreta. */
export function camioneta(res, { patrulla = false } = {}) {
  const t = abre(res);
  const pintura = patrulla ? 0xf2f5f7 : 0x7f8c96;
  const arco = (x) => { const p = []; for (let i = 0; i <= 10; i++) { const a = Math.PI - (i / 10) * Math.PI; p.push([x + 0.47 * Math.cos(a), 0.42 + 0.47 * Math.sin(a)]); } return p; };
  const abajo = [[-2.42, 0.42], [-2.42, 0.62], [-0.56, 0.62], [-0.56, 1.06], [1.05, 1.08], [2.08, 1.04], [2.36, 1.02, 2.39, 0.84], [2.4, 0.42], ...arco(1.5).reverse().map((p) => p), ...arco(-1.42).reverse()];
  t.pon(perfil(abajo, 1.84, 0.05), "pintura", pintura);
  t.pon(canto(4.0, 0.2, 1.5, 0.03), "hule", HULE, 0, 0.42, 0);
  /* la cabina, más angosta arriba */
  const cabina = perfil([[-0.52, 1.02], [-0.44, 1.62], [-0.38, 1.74, -0.24, 1.75], [0.5, 1.75], [0.62, 1.74, 0.7, 1.66], [1.2, 1.02]], 1.7, 0.06);
  const p = cabina.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) * (1 - 0.16 * Math.max(0, (p.getY(i) - 1.02) / 0.73)));
  t.pon(cabina, "pintura", pintura);
  const vidrio = (q, w, k = 0.16) => {
    const g = perfil(q, w, 0.005);
    const v = g.attributes.position;
    for (let i = 0; i < v.count; i++) v.setZ(i, v.getZ(i) * (1 - k * Math.max(0, (v.getY(i) - 1.02) / 0.73)));
    t.pon(g, "metal", VIDRIO, 0, 0, 0, undefined, true);
  };
  vidrio([[-0.38, 1.1], [-0.33, 1.6], [0.12, 1.63], [0.12, 1.1]], 1.725);
  vidrio([[0.2, 1.1], [0.2, 1.63], [0.54, 1.63], [0.98, 1.1]], 1.725);
  vidrio([[0.66, 1.68], [0.69, 1.68], [1.17, 1.07], [1.1, 1.07]], 1.46);
  vidrio([[-0.47, 1.12], [-0.5, 1.12], [-0.44, 1.6], [-0.4, 1.6]], 1.4);
  /* la caja, abierta */
  t.pon(canto(1.76, 0.03, 1.6, 0.01), "hule", HULE, -1.46, 0.66, 0);
  const costado = [[-2.42, 0.44], [-2.42, 1.04], [-2.36, 1.1], [-0.6, 1.1], [-0.6, 0.44], ...arco(-1.42).reverse()];
  [-0.87, 0.87].forEach((z) => t.pon(perfil(costado, 0.1, 0.02), "pintura", pintura, 0, 0, z));
  t.pon(canto(0.09, 0.62, 1.7, 0.03), "pintura", pintura, -2.4, 0.78, 0);
  [-0.72, 0.72].forEach((z) => t.pon(canto(1.02, 0.5, 0.24, 0.05), "pintura", pintura, -1.42, 0.68, z));
  t.pon(tubo([[-0.62, 1.06, 0.7], [-0.62, 1.66, 0.62], [-0.62, 1.66, -0.62], [-0.62, 1.06, -0.7]], 0.035, 0.1, 10), "hule", HULE);
  /* defensas, parrilla, faros y calaveras */
  t.pon(canto(0.16, 0.2, 1.8, 0.05), "hule", 0x3b4a55, 2.4, 0.46, 0);
  t.pon(canto(0.14, 0.18, 1.8, 0.05), "hule", 0x3b4a55, -2.46, 0.5, 0);
  t.pon(canto(0.03, 0.22, 0.98, 0.01), "hule", HULE, 2.375, 0.74, 0);
  [-0.68, 0.68].forEach((z) => { t.pon(canto(0.05, 0.19, 0.32, 0.02), "metal", 0xf4f8fa, 2.365, 0.77, z); t.pon(canto(0.03, 0.34, 0.14, 0.01), "pintura", 0xa63a34, -2.435, 0.86, z * 1.2); });
  t.pon(canto(0.02, 0.05, 0.4, 0.01), "hule", HULE, -2.44, 0.86, 0);
  [-0.96, 0.96].forEach((z) => t.pon(canto(0.12, 0.13, 0.12, 0.03), "hule", HULE, 0.94, 1.14, z));
  /* puertas */
  [-1, 1].forEach((s) => {
    [0.16, 1.0, -0.42].forEach((x) => t.pon(caja(0.014, 0.52, 0.01), "hule", HULE, x, 0.78, s * 0.922, undefined, true));
    [0.02, -0.4 + 0.98].forEach((x) => t.pon(canto(0.14, 0.03, 0.02, 0.005), "hule", HULE, x - (x > 0.3 ? 0.36 : 0.08), 0.93, s * 0.925, undefined, true));
    if (patrulla) t.pon(canto(4.55, 0.17, 0.014, 0.005), "pintura", 0x0b4a6b, -0.06, 0.73, s * 0.925, undefined, true);
  });
  if (patrulla) { t.pon(canto(0.24, 0.1, 1.02, 0.03), "pintura", 0x0b4a6b, 0.12, 1.8, 0); [-0.32, 0.32].forEach((z) => t.pon(canto(0.2, 0.08, 0.3, 0.03), "metal", 0x9fd0ea, 0.12, 1.86, z)); }
  /* llantas */
  [-1.42, 1.5].forEach((x) => [-0.8, 0.8].forEach((z) => {
    t.pon(deFrente(cil(0.4, 0.26, 28)), "hule", HULE, x, 0.4, z);
    t.pon(deFrente(torno([[0, -0.02], [0.23, -0.02], [0.25, 0.02], [0.2, 0.03], [0.17, 0.0], [0, 0.0]].map(([a, b]) => [a, b * Math.sign(z)]), 24)), "metal", 0xb9c6cf, x, 0.4, z + Math.sign(z) * 0.135);
    t.pon(bola(0.06, 10), "metal", C.oscuro, x, 0.4, z + Math.sign(z) * 0.14);
  }));
  return t.cierra();
}

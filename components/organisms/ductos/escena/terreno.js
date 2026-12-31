/**
 * El terreno cortado de /servicios/seguridad-de-ductos: superficie, corte con
 * sus capas y el hoyo de la excavación, que se puede hacer más hondo o menos.
 * El corte pasa por el eje del ducto (z = 0); el terreno queda hacia atrás.
 */
import { BufferAttribute, BufferGeometry, CanvasTexture, DoubleSide, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, sRGBEncoding } from "three";
import { lineal } from "../../../../lib/planta/taller";

export const SUELO = { x0: -22.1, x1: 25, z1: -8, y0: -7.6 };
export const DUCTO = { y: -1.95, r: 0.42 };
export const FIBRA = { y: -1.3, z: 0.05 };
export const CAMINO = { x: -11.6, medio: 1.7 };
export const HOYO = { x: -3.3 };
export const PLANCHA = { x0: 8.6, x1: 14.4, z1: -4.4 };

const entre = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Un azar que siempre sale igual. */
export const dado = (s) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;

/** Lo hondo del hoyo en un punto; `D` es su profundidad al centro. */
const hueco = (x, z, D) => {
  const w = 0.72 + 0.4 * D;
  const f = 1.15 + 0.4 * D;
  return D * (1 - entre(w * 0.45, w, Math.abs(x - HOYO.x))) * (1 - entre(f * 0.5, f, -z));
};
/** La tierra que sale del hoyo, amontonada a un lado. */
const monton = (x, z, D) => {
  const k = Math.min(1, D / 1.7);
  const d = Math.hypot((x - HOYO.x - 0.7) / (0.75 + 0.75 * k), (z + 3.75) / (0.5 + 0.55 * k));
  return 1.15 * k * Math.exp(-d * d * 1.5) * (1 + 0.09 * Math.sin(x * 9) * Math.cos(z * 8));
};
/**
 * El relieve: parejo en la franja, el camino y la plancha, con lomas suaves
 * atrás. `sitio` es otra plancha que también pide el suelo parejo.
 */
export const alto = (x, z, sitio) => {
  const lejos = (sitio ? 1 - entre(sitio.x0 - 2.4, sitio.x0 - 0.6, x) * (1 - entre(sitio.x1 + 0.4, sitio.x1 + 1.4, x)) : 1) * entre(-4.4, -7.5, z) * entre(CAMINO.medio, CAMINO.medio + 2.5, Math.abs(x - CAMINO.x)) * (1 - entre(PLANCHA.x0 - 2, PLANCHA.x0, x));
  return lejos * (0.32 + 0.26 * Math.sin(x * 0.9 + 1) + 0.12 * Math.sin(x * 2.3 + z));
};

const lienzo = (w, h, f) => {
  const l = document.createElement("canvas");
  l.width = w;
  l.height = h;
  f(l.getContext("2d"), w, h);
  const t = new CanvasTexture(l);
  t.encoding = sRGBEncoding;
  t.anisotropy = 8;
  return t;
};

/** Las capas del corte. */
function capas(ppu, x0, sitio) {
  const { x1, y0 } = SUELO;
  const veces = (x1 - x0) / (x1 - SUELO.x0);
  return lienzo(Math.round((x1 - x0) * ppu), Math.round(-y0 * ppu), (c, w, h) => {
    const azar = dado(7);
    const X = (x) => (x - x0) * ppu;
    const Y = (y) => -y * ppu;
    const capa = (y, ola, color) => {
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(0, h);
      for (let x = 0; x <= w; x += 6) c.lineTo(x, Y(y) + ola * ppu * (Math.sin(x / (ppu * 1.7) + y * 5) + 0.5 * Math.sin(x / (ppu * 0.6) + y * 3)));
      c.lineTo(w, h);
      c.fill();
    };
    c.fillStyle = "#6f6350";
    c.fillRect(0, 0, w, h);
    capa(-0.32, 0.035, "#a08a6d");
    capa(-1.02, 0.04, "#ae9879");
    capa(-1.2, 0.02, "#cdbf9b");
    capa(-2.62, 0.02, "#95805f");
    capa(-2.95, 0.05, "#7d6f5f");
    capa(-4.1, 0.05, "#6c6055");
    /* grano y piedras */
    for (let i = 0; i < 30000 * veces; i++) {
      const [x, y] = [azar() * w, azar() * h];
      c.fillStyle = azar() > 0.5 ? "rgba(255,246,222,.16)" : "rgba(52,38,22,.15)";
      const r = (0.008 + azar() * 0.02) * ppu;
      c.fillRect(x, y, r * 1.5, r);
    }
    for (let i = 0; i < 960 * veces; i++) {
      const [x, y] = [azar() * w, azar() * h];
      const v = -y / ppu;
      if (v > -0.42 || (v < -1.1 && v > -2.72)) continue;
      const r = (0.025 + azar() * azar() * 0.1) * ppu;
      c.beginPath();
      c.ellipse(x, y, r, r * (0.55 + azar() * 0.3), azar() * 3, 0, 7);
      c.fillStyle = ["#c4b69c", "#8b7c68", "#b3a48b", "#9b9184"][i % 4];
      c.fill();
      c.lineWidth = 0.012 * ppu;
      c.strokeStyle = "rgba(48,38,26,.5)";
      c.stroke();
    }
    /* raíces en la tierra de arriba */
    c.strokeStyle = "rgba(48,40,26,.45)";
    for (let i = 0; i < 350 * veces; i++) {
      const x = azar() * w;
      c.lineWidth = (0.008 + azar() * 0.012) * ppu;
      c.beginPath();
      c.moveTo(x, 0);
      c.quadraticCurveTo(x + (azar() - 0.5) * 0.2 * ppu, 0.12 * ppu, x + (azar() - 0.5) * 0.4 * ppu, (0.16 + azar() * 0.2) * ppu);
      c.stroke();
    }
    /* el pasto visto de canto */
    c.fillStyle = "#8f9d72";
    c.fillRect(0, 0, w, 0.06 * ppu);
    /* el camino: carpeta y base de grava */
    const [a, b] = [X(CAMINO.x - CAMINO.medio), X(CAMINO.x + CAMINO.medio)];
    c.fillStyle = "#b9b4a8";
    c.beginPath();
    c.moveTo(a - 0.35 * ppu, 0);
    c.lineTo(b + 0.35 * ppu, 0);
    c.lineTo(b - 0.05 * ppu, 0.5 * ppu);
    c.lineTo(a + 0.05 * ppu, 0.5 * ppu);
    c.fill();
    for (let i = 0; i < 500; i++) {
      c.fillStyle = ["#8f8b82", "#d9d4c8", "#a39e93"][i % 3];
      c.beginPath();
      c.arc(a + azar() * (b - a), (0.2 + azar() * 0.27) * ppu, (0.02 + azar() * 0.025) * ppu, 0, 7);
      c.fill();
    }
    c.fillStyle = "#5d6b76";
    c.fillRect(a, 0, b - a, 0.17 * ppu);
    /* las planchas de concreto */
    c.fillStyle = "#c9d2d8";
    [PLANCHA, sitio].forEach((p) => p && c.fillRect(X(p.x0), 0, (p.x1 - p.x0) * ppu, 0.26 * ppu));
  });
}

/** La superficie vista desde arriba. */
function superficie(ppu, x0) {
  const { x1, z1 } = SUELO;
  const veces = (x1 - x0) / (x1 - SUELO.x0);
  return lienzo(Math.round((x1 - x0) * ppu), Math.round(-z1 * ppu), (c, w, h) => {
    const azar = dado(31);
    const X = (x) => (x - x0) * ppu;
    const Z = (z) => h + z * ppu;
    c.fillStyle = "#93a27b";
    c.fillRect(0, 0, w, h);
    const motas = (n, za, zb, tonos) => {
      for (let i = 0; i < n; i++) {
        const [x, y] = [azar() * w, Z(za + azar() * (zb - za))];
        c.fillStyle = tonos[i % tonos.length];
        const r = (0.04 + azar() * 0.16) * ppu;
        c.beginPath();
        c.ellipse(x, y, r, r * 0.45, 0, 0, 7);
        c.fill();
      }
    };
    motas(3500 * veces, SUELO.z1, -3.7, ["rgba(126,144,100,.34)", "rgba(186,196,156,.36)", "rgba(196,186,146,.34)"]);
    /* la franja del derecho de vía, despejada y más clara */
    c.fillStyle = "#c2bd9b";
    c.beginPath();
    c.moveTo(0, h);
    for (let x = 0; x <= w; x += 8) c.lineTo(x, Z(-3.55) + 0.09 * ppu * (Math.sin(x / (ppu * 0.7)) + Math.sin(x / (ppu * 0.27))));
    c.lineTo(w, h);
    c.fill();
    motas(2000 * veces, -3.4, 0, ["rgba(236,231,205,.32)", "rgba(150,143,104,.22)", "rgba(150,158,112,.2)"]);
    /* el camino */
    const [a, b] = [X(CAMINO.x - CAMINO.medio), X(CAMINO.x + CAMINO.medio)];
    c.fillStyle = "#b3ae9c";
    c.fillRect(a - 0.4 * ppu, 0, b - a + 0.8 * ppu, h);
    c.fillStyle = "#76858f";
    c.fillRect(a, 0, b - a, h);
    for (let i = 0; i < 1400; i++) {
      c.fillStyle = i % 2 ? "rgba(255,255,255,.07)" : "rgba(20,34,44,.09)";
      c.fillRect(a + azar() * (b - a), azar() * h, 0.05 * ppu, 0.05 * ppu);
    }
    c.fillStyle = "#eef2f4";
    [a + 0.12 * ppu, b - 0.18 * ppu].forEach((x) => c.fillRect(x, 0, 0.07 * ppu, h));
    for (let z = 0; z > z1; z -= 1.3) c.fillRect((a + b) / 2 - 0.045 * ppu, Z(z - 0.75), 0.09 * ppu, 0.7 * ppu);
  });
}

/**
 * Arma el terreno. `hoyo(D)` cambia lo hondo de la excavación y mueve con ella
 * el montón de tierra; con 0 no hay hoyo. `x0` es dónde empieza el suelo,
 * `sitio` una segunda plancha y `tierra` cuánta queda amontonada.
 */
export function terreno({ fino = true, x0 = SUELO.x0, sitio, tierra = 1 } = {}) {
  const { x1, z1, y0 } = SUELO;
  const xs = [];
  for (let x = x0; x < HOYO.x - 2.2; x += 0.42) xs.push(x);
  for (let x = HOYO.x - 2.2; x < HOYO.x + 2.6; x += 0.08) xs.push(x);
  for (let x = HOYO.x + 2.6; x < x1; x += 0.42) xs.push(x);
  xs.push(x1);
  const zs = [];
  for (let z = 0; z > -5.2; z -= 0.12) zs.push(z);
  for (let z = -5.2; z > z1; z -= 0.4) zs.push(z);
  zs.push(z1);
  const [nx, nz] = [xs.length, zs.length];

  const g = new BufferGeometry();
  const pos = new Float32Array(nx * nz * 3);
  const uv = new Float32Array(nx * nz * 2);
  const tinte = new Float32Array(nx * nz * 3).fill(1);
  const idx = [];
  for (let j = 0; j < nz; j++)
    for (let i = 0; i < nx; i++) {
      const k = j * nx + i;
      pos.set([xs[i], alto(xs[i], zs[j], sitio), zs[j]], k * 3);
      uv.set([(xs[i] - x0) / (x1 - x0), zs[j] / z1], k * 2);
      if (i < nx - 1 && j < nz - 1) idx.push(k, k + 1, k + nx, k + 1, k + nx + 1, k + nx);
    }
  g.setAttribute("position", new BufferAttribute(pos, 3));
  g.setAttribute("uv", new BufferAttribute(uv, 2));
  g.setAttribute("color", new BufferAttribute(tinte, 3));
  g.setIndex(idx);

  /* el corte de enfrente y los de los lados */
  const f = new BufferGeometry();
  const fp = new Float32Array(nx * 6);
  const fu = new Float32Array(nx * 4);
  const fi = [];
  xs.forEach((x, i) => {
    fp.set([x, 0, 0, x, y0, 0], i * 6);
    const u = (x - x0) / (x1 - x0);
    fu.set([u, 1, u, 0], i * 4);
    if (i < nx - 1) fi.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  });
  f.setAttribute("position", new BufferAttribute(fp, 3));
  f.setAttribute("uv", new BufferAttribute(fu, 2));
  f.setIndex(fi);
  f.computeVertexNormals();
  const lado = (x, u) => {
    const l = new BufferGeometry();
    const p = [];
    const q = [];
    const n = [];
    zs.forEach((z, i) => {
      p.push(x, alto(x, z, sitio), z, x, y0, z);
      const s = u + (x < 0 ? 1 : -1) * (-z / (x1 - x0));
      q.push(s, 1, s, 0);
      if (i < nz - 1) n.push(...(x < 0 ? [0, 2, 1, 1, 2, 3] : [0, 1, 2, 1, 3, 2]).map((v) => i * 2 + v));
    });
    l.setAttribute("position", new BufferAttribute(new Float32Array(p), 3));
    l.setAttribute("uv", new BufferAttribute(new Float32Array(q), 2));
    l.setIndex(n);
    l.computeVertexNormals();
    return l;
  };

  /* la orilla del corte, repasada en tinta */
  const o = new BufferGeometry();
  const op = new Float32Array(nx * 6);
  o.setAttribute("position", new BufferAttribute(op, 3));
  o.setIndex(fi);

  const barro = (map, extra) => new MeshStandardMaterial({ map, roughness: 1, metalness: 0, envMapIntensity: 0.42, ...extra });
  const cortes = barro(capas(fino ? 86 : 52, x0, sitio), { side: DoubleSide });
  const arriba = new Mesh(g, barro(superficie(fino ? 64 : 40, x0), { vertexColors: true }));
  const frente = new Mesh(f, cortes);
  const costados = [lado(x0, 0.86), lado(x1, 0.93)].map((l) => new Mesh(l, cortes));
  const orilla = new Mesh(o, new MeshBasicMaterial({ color: lineal(0x3b3527), side: DoubleSide }));
  orilla.position.z = 0.006;
  const grupo = new Group();
  [arriba, frente, ...costados].forEach((m) => { m.receiveShadow = true; grupo.add(m); });
  arriba.castShadow = true;
  grupo.add(orilla);

  let puesto = -1;
  const hoyo = (D) => {
    if (Math.abs(D - puesto) < 1e-4) return;
    puesto = D;
    for (let j = 0; j < nz; j++)
      for (let i = 0; i < nx; i++) {
        const k = j * nx + i;
        const [x, z] = [xs[i], zs[j]];
        const quita = D > 0 ? hueco(x, z, D) : 0;
        const pone = D > 0 ? tierra * monton(x, z, D) : 0;
        pos[k * 3 + 1] = alto(x, z, sitio) - quita + pone + (quita > 0.05 ? 0.03 * Math.sin(x * 13 + z * 7) : 0);
        const t = Math.min(1, Math.max(quita * 5, pone * 9));
        tinte.set([1 - 0.42 * t, 1 - 0.56 * t, 1 - 0.62 * t], k * 3);
      }
    for (let i = 0; i < nx; i++) {
      const y = pos[i * 3 + 1];
      fp[i * 6 + 1] = y;
      fu[i * 4 + 1] = 1 - y / y0;
      op.set([xs[i], y + 0.012, 0, xs[i], y - 0.022, 0], i * 6);
    }
    [g.attributes.position, g.attributes.color, f.attributes.position, f.attributes.uv, o.attributes.position].forEach((a) => (a.needsUpdate = true));
    g.computeVertexNormals();
  };
  hoyo(0);
  return { grupo, hoyo };
}

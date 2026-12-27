import { tono, type P3 } from "../refaccion/impulsor";
import { ACERO, AZUL, HIERRO, MARINO, NARANJA, vista } from "../balanceo/solidos";
import { Bloque, Brasa, Caras, OJO, PISO, Raya, Tubo, alFondo, cae, color, type Capa, type Cuadro } from "./trazos";

/** Lo que se cuida es el material: pilas en almacén y producto en la línea. */

const l = vista(OJO);

/* ---------- almacén ---------- */

export const CUADRO_ALMACEN: Cuadro = { c: [-0.46, -0.6, 0.34], u: [0, 0, 0.82], v: [0.38, 0.6, 0] };
const FOCO_ALMACEN: P3 = [-0.56, -0.62, 0.4];

/** Relieve suave y siempre igual, para que la pila no parezca un cono. */
const relieve = (a: number, h: number, s: number) => 1 + 0.05 * Math.sin(3 * a + s) + 0.035 * Math.sin(7 * a + 2 * s + 4 * h) + 0.02 * Math.sin(13 * a + 9 * h);

/** Pila de material: muchas caras chicas, juntas por tono para que pese poco. */
function Pila({ c, en: [px, py, pz], r, alto, s, foco }: { c: Capa; en: P3; r: number; alto: number; s: number; foco?: P3 }) {
  const [N, M] = [34, 11];
  /* cada punto se corre un poco: material suelto, no una campana */
  const punto = (i: number, j: number, liso = false): P3 => {
    const a = (i / N) * 2 * Math.PI;
    const h = j / M;
    const azar = (k: number) => (liso || !j || j === M ? 0 : Math.sin((i % N) * 12.9898 + j * 78.233 + s * 37 + k * 5.1));
    const R = r * (1 - h ** 1.3) ** 0.95 * relieve(a, 0, s) + 0.03 * azar(1);
    return [px + R * Math.cos(a), py + alto * h + 0.02 * azar(2), pz + R * Math.sin(a)];
  };
  const grupos = new Map<string, string>();
  for (let j = 0; j < M; j++)
    for (let i = 0; i < N; i++) {
      const cara = (liso?: boolean): P3[] => [punto(i + 1, j, liso), punto(i, j, liso), punto(i, j + 1, liso), punto(i + 1, j + 1, liso)];
      const pts = cara();
      if (!l.alFrente(pts) || !cae(c, l, pts)) continue;
      const m = pts.reduce((t, p) => [t[0] + p[0] / 4, t[1] + p[1] / 4, t[2] + p[2] / 4] as P3, [0, 0, 0] as P3);
      const grano = 0.075 * Math.sin(i * 47.9 + j * 27.3 + s * 11);
      const fill = c.termica
        ? color(Math.round((0.3 + grano * 0.12 + (foco ? 0.62 * Math.exp(-((Math.hypot(m[0] - foco[0], (m[1] - foco[1]) * 1.1, m[2] - foco[2]) / 0.46) ** 2)) : 0)) * 40) / 40)
        : tono(MARINO, Math.round(Math.max(0.04, Math.min(1, (l.luz(cara(true)) - 0.2) * 0.95 + grano)) * 16) / 16);
      grupos.set(fill, (grupos.get(fill) ?? "") + l.linea(pts, true));
    }
  const orilla = Array.from({ length: 60 }, (_, k) => {
    const a = (k / 60) * 2 * Math.PI;
    const R = r * relieve(a, 0, s) * 1.05;
    return [px + R * Math.cos(a), py + 0.005, pz + R * Math.sin(a)] as P3;
  });
  return (
    <>
      <path d={l.linea(orilla, true)} fill={c.termica ? color(0.14) : tono(MARINO, 0.12)} opacity={c.termica ? 1 : 0.55} />
      {[...grupos].map(([fill, d]) => (
        <path key={fill} d={d} fill={fill} stroke={fill} strokeWidth=".8" strokeLinejoin="round" />
      ))}
    </>
  );
}

export function Almacen({ c }: { c: Capa }) {
  const muro = (z0: number, z1: number, n: number) =>
    Array.from({ length: n }, (_, i) => z0 + ((z1 - z0) * i) / n).map((z) => (
      <Bloque key={z} c={c} l={l} t={HIERRO} q={0.12} x={[1.22, 1.42]} y={[PISO, 0.46]} z={[z, z + (z1 - z0) / n]} luz={-0.06} />
    ));
  return (
    <>
      {muro(-1.65, 2.55, 6)}
      <Bloque c={c} l={l} t={HIERRO} q={0.12} x={[-0.2, 1.22]} y={[PISO, 0.46]} z={[-1.65, -1.5]} luz={0.02} />
      <Pila c={c} en={[0.62, PISO, 1.72]} r={0.86} alto={1.16} s={2.2} />
      <Pila c={c} en={[0.1, PISO, 0.16]} r={1.46} alto={1.88} s={0.4} foco={FOCO_ALMACEN} />
      <Brasa c={c} id="al" en={l.xy(FOCO_ALMACEN)} rx={44} ry={34} giro={14} tope={0.98} />
    </>
  );
}

/* ---------- producto en la línea ---------- */

export const CUADRO_LINEA: Cuadro = { c: [-0.14, 0.24, 0.3], u: [0, 0, 0.6], v: [0, 0.78, 0] };

/** Bolsa parada con su sello arriba; en una, un tramo del sello quedó frío. */
function Bolsa({ c, z, mala }: { c: Capa; z: number; mala: boolean }) {
  const [a, b] = [z - 0.41, z + 0.41];
  const base = -0.44;
  const [y1, y2] = [0.58, 0.82];
  const [f, m] = [0.25, 0.03];
  const cuerpo: P3[][] = [
    [[-f, base, a], [-f, base, b], [-m, y1, b], [-m, y1, a]],
    [[-f, base, b], [f, base, b], [m, y1, b], [-m, y1, b]],
  ];
  const enSello = (z0: number, z1: number) => l.linea([[-m, y1 + 0.03, z0], [-m, y1 + 0.03, z1], [-m, y2 - 0.02, z1], [-m, y2 - 0.02, z0]], true);
  const etiqueta = (z0: number, z1: number, h0: number, h1: number) => {
    const x = (h: number) => -f + ((f - m) * (h - base)) / (y1 - base);
    return l.linea([[x(h0), h0, z0], [x(h0), h0, z1], [x(h1), h1, z1], [x(h1), h1, z0]], true);
  };
  return (
    <>
      <Caras c={c} l={l} t={HIERRO} q={0.36} caras={cuerpo} luz={0.06} />
      <Raya c={c} q={0.32} relleno={tono(ACERO, 0.4)} d={etiqueta(z - 0.25, z + 0.25, -0.24, 0.24)} />
      <Raya c={c} q={0.36} ancho={2.4} luz={0.75} d={l.linea([[-0.16, 0.1, z - 0.15], [-0.16, 0.1, z + 0.15]]) + l.linea([[-0.18, -0.02, z - 0.15], [-0.18, -0.02, z + 0.04]])} />
      <Bloque c={c} l={l} t={ACERO} q={0.8} x={[-m, m]} y={[y1, y2]} z={[a, b]} luz={0.06} />
      {c.termica ? (
        <>
          <path d={enSello(a + 0.02, b - 0.02)} fill={color(0.93)} />
          {mala && <path d={enSello(z - 0.06, z + 0.24)} fill={color(0.14)} stroke={color(0.5)} strokeWidth="2.4" />}
        </>
      ) : (
        <Raya c={c} ancho={1.3} d={[0.06, 0.12, 0.18].map((h) => l.linea([[-m, y1 + h, a + 0.03], [-m, y1 + h, b - 0.03]])).join("")} />
      )}
    </>
  );
}

export function Linea({ c }: { c: Capa }) {
  const [z0, z1] = [-2.15, 2.5];
  const y = -0.46;
  return (
    <>
      {[-1.75, 0.2, 2.1].flatMap((z) => [0.42, -0.5].map((x) => <Bloque key={`${z}${x}`} c={c} l={l} t={MARINO} x={[x, x + 0.09]} y={[PISO, y - 0.2]} z={[z - 0.05, z + 0.05]} />))}
      <Tubo c={c} id="l1" l={alFondo(OJO, [-0.46, y - 0.12, z1])} t={HIERRO} r={0.12} de={0} a={0.92} />
      <Bloque c={c} l={l} t={MARINO} q={0.2} x={[-0.42, 0.46]} y={[y - 0.1, y]} z={[z0, z1]} luz={-0.32} />
      <Bloque c={c} l={l} t={ACERO} q={0.16} x={[-0.54, -0.42]} y={[y - 0.24, y + 0.03]} z={[z0, z1]} luz={0.02} />
      <Bloque c={c} l={l} t={MARINO} x={[-0.56, -0.42]} y={[y - 0.28, y + 0.07]} z={[z1 - 0.2, z1 + 0.08]} />
      {/* control de la línea: recibe la señal */}
      <Bloque c={c} l={l} t={MARINO} x={[-0.6, -0.32]} y={[PISO, PISO + 0.06]} z={[1.1, 1.58]} />
      <Bloque c={c} l={l} t={ACERO} x={[-0.62, -0.3]} y={[PISO + 0.06, PISO + 0.86]} z={[1.08, 1.6]} luz={0.05} />
      {!c.termica && <circle cx={l.xy([-0.62, PISO + 0.66, 1.46])[0]} cy={l.xy([-0.62, PISO + 0.66, 1.46])[1]} r="5" fill={NARANJA} stroke={AZUL} />}
      <Raya c={c} ancho={2} d={l.linea([[-0.62, PISO + 0.62, 1.16], [-0.62, PISO + 0.62, 1.34]]) + l.linea([[-0.62, PISO + 0.5, 1.16], [-0.62, PISO + 0.5, 1.5]]) + l.linea([[-0.62, PISO + 0.4, 1.16], [-0.62, PISO + 0.4, 1.5]])} />
      {[-1.62, -0.66, 0.3, 1.26, 2.12].map((z) => (
        <Bolsa key={z} c={c} z={z} mala={z === 0.3} />
      ))}
    </>
  );
}


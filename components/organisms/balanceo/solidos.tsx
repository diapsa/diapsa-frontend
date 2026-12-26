import { Lienzo, tono, type P3, type Tono } from "../refaccion/impulsor";

/**
 * Cuerpos sencillos en perspectiva para los dibujos de Alineación y Balanceo:
 * cilindros sobre un eje horizontal y cajas. Todo se calcula en el servidor y
 * al navegador solo llegan trazos SVG.
 *
 * Ejes de la pieza: z a lo largo de la flecha (z mayor queda más cerca de quien
 * mira), y hacia arriba, x hacia el fondo. Para que nada se encime mal, los
 * cuerpos se dibujan en orden de z.
 */

export const AZUL = "var(--primary)";
export const NARANJA = "var(--secondary)";

export const ACERO: Tono = { sombra: [22, 74, 106], claro: [228, 241, 250] };
export const MARINO: Tono = { sombra: [0, 26, 42], claro: [84, 138, 172] };
export const HIERRO: Tono = { sombra: [120, 152, 176], claro: [248, 251, 254] };
export const PRUEBA: Tono = { sombra: [186, 92, 0], claro: [255, 224, 160] };

export interface Ojo {
  /** Cuánto se asoma la cara de la derecha, en grados. */
  giro: number;
  elevacion: number;
  escala: number;
  cx: number;
  cy: number;
}

/** Vista con la flecha a lo ancho. `en` recorre el origen y `t` cambia el tamaño. */
export function vista({ giro, ...cam }: Ojo, en: P3 = [0, 0, 0], t = 1): Lienzo {
  const g = (giro * Math.PI) / 180;
  const [s, c] = [Math.sin(g), Math.cos(g)];
  return new Lienzo(cam, ([x0, y0, z0]) => {
    const [x, y, z] = [x0 * t + en[0], y0 * t + en[1], z0 * t + en[2]];
    return [x * s + z * c, x * c - z * s, y];
  });
}

const red = (v: number) => Math.round(v * 10) / 10;

/** Los dos cantos de un cilindro en pantalla: el de arriba y el de abajo. */
export function cantosCil(l: Lienzo, r: number, z: number): [[number, number], [number, number]] {
  const [ox, oy] = l.xy([0, 0, 0]);
  const [ax, ay] = l.xy([0, 0, 1]);
  const n = Math.hypot(ax - ox, ay - oy) || 1;
  const [nx, ny] = [(ay - oy) / n, -(ax - ox) / n];
  let [arriba, abajo] = [l.xy([0, r, z]), l.xy([0, -r, z])];
  let [M, m] = [-Infinity, Infinity];
  for (const p of l.circulo(r, z, 40)) {
    const q = l.xy(p);
    const d = q[0] * nx + q[1] * ny;
    if (d > M) [M, arriba] = [d, q];
    if (d < m) [m, abajo] = [d, q];
  }
  return [arriba, abajo];
}

interface CilProps {
  id: string;
  l: Lienzo;
  t: Tono;
  /** Radio al inicio y, si es cono, al final. */
  r: number;
  r2?: number;
  de: number;
  a: number;
  /** Luz de la cara; con false no se dibuja. */
  cara?: number | false;
  borde?: string;
  grueso?: number;
}

/** Cilindro o cono con luz de arriba, y su cara de la derecha. */
export function Cil({ id, l, t, r, r2 = r, de, a, cara = 0.78, borde = AZUL, grueso = 1.1 }: CilProps) {
  const [p, q] = cantosCil(l, Math.max(r, r2), de);
  const linea = { stroke: borde, strokeWidth: grueso, strokeLinejoin: "round" } as const;
  return (
    <>
      <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={red(p[0])} y1={red(p[1])} x2={red(q[0])} y2={red(q[1])}>
        <stop offset="0" stopColor={tono(t, 0.55)} />
        <stop offset=".24" stopColor={tono(t, 0.96)} />
        <stop offset=".62" stopColor={tono(t, 0.42)} />
        <stop offset="1" stopColor={tono(t, 0.04)} />
      </linearGradient>
      <path d={l.pared(r, r2, de, a, 44)} fill={`url(#${id})`} {...linea} />
      {cara !== false && <path d={l.linea(l.circulo(r2, a, 44), true)} fill={tono(t, cara)} {...linea} />}
    </>
  );
}

/** Lo que se ve del fondo de un hueco redondo: recorte de un círculo por otro. */
function recorte(sujeto: [number, number][], marco: [number, number][]): [number, number][] {
  const area = marco.reduce((s, [x, y], i) => {
    const [x2, y2] = marco[(i + 1) % marco.length];
    return s + x * y2 - x2 * y;
  }, 0);
  const lado = Math.sign(area);
  let sal = sujeto;
  marco.forEach((A, i) => {
    const B = marco[(i + 1) % marco.length];
    const d = ([x, y]: [number, number]) => lado * ((B[0] - A[0]) * (y - A[1]) - (B[1] - A[1]) * (x - A[0]));
    const ent = sal;
    sal = [];
    ent.forEach((P, k) => {
      const Q = ent[(k + 1) % ent.length];
      const [dp, dq] = [d(P), d(Q)];
      if (dp >= 0) sal.push(P);
      if (dp >= 0 !== dq >= 0) {
        const u = dp / (dp - dq);
        sal.push([P[0] + (Q[0] - P[0]) * u, P[1] + (Q[1] - P[1]) * u]);
      }
    });
  });
  return sal;
}

const trazo = (pts: [number, number][]) => (pts.length ? `M${pts.map(([x, y]) => `${red(x)} ${red(y)}`).join("L")}z` : "");

/** Hueco redondo en la cara `z`, con su fondo a `hondo` de distancia. */
export function Hueco({ l, t, r, z, hondo, fondo = 0.6 }: { l: Lienzo; t: Tono; r: number; z: number; hondo: number; fondo?: number }) {
  const boca = l.circulo(r, z, 40).map((p) => l.xy(p));
  const piso = l.circulo(r, z - hondo, 40).map((p) => l.xy(p));
  return (
    <>
      <path d={trazo(boca)} fill={tono(t, 0.16)} stroke={AZUL} strokeWidth="1" />
      <path d={trazo(recorte(piso, boca))} fill={tono(t, fondo)} stroke={AZUL} strokeWidth=".7" />
    </>
  );
}

/** Círculos repartidos en una cara: tornillos o barrenos. */
export function barrenos(l: Lienzo, n: number, enR: number, r: number, z: number, desfase = 0): string {
  return Array.from({ length: n }, (_, k) => {
    const a = ((k + desfase) / n) * 2 * Math.PI;
    return l.linea(l.circulo(r, z, 14).map(([x, y]) => [x + enR * Math.cos(a), y + enR * Math.sin(a), z] as P3), true);
  }).join("");
}

/** Rayas a lo largo del cilindro, solo las que quedan de este lado. */
export function rayas(l: Lienzo, n: number, r: number, de: number, a: number, torcido = 0): string {
  return Array.from({ length: n }, (_, k) => (k / n) * 2 * Math.PI)
    .filter((g) => {
      const v = (h: number) => {
        const e = 0.03;
        return l.alFrente([[r * Math.cos(h), r * Math.sin(h), de], [r * Math.cos(h + e), r * Math.sin(h + e), de], [r * Math.cos(h + e), r * Math.sin(h + e), a], [r * Math.cos(h), r * Math.sin(h), a]]);
      };
      return v(g) && v(g + torcido);
    })
    .map((g) => l.linea([[r * Math.cos(g), r * Math.sin(g), de], [r * Math.cos(g + torcido), r * Math.sin(g + torcido), a]]))
    .join("");
}

/** Arco visible de una vuelta completa alrededor de la pieza, en el corte `z`. */
export function vuelta(l: Lienzo, r: number, z: number): string {
  const n = 96;
  const e = 0.02;
  const pts = Array.from({ length: n }, (_, k) => (k / n) * 2 * Math.PI);
  const ve = pts.map((g) => l.alFrente([[r * Math.cos(g), r * Math.sin(g), z - e], [r * Math.cos(g + e), r * Math.sin(g + e), z - e], [r * Math.cos(g + e), r * Math.sin(g + e), z + e], [r * Math.cos(g), r * Math.sin(g), z + e]]));
  const ini = ve.findIndex((v, k) => v && !ve[(k - 1 + n) % n]);
  const arco: P3[] = [];
  for (let k = 0; k < n && ve[(ini + k) % n]; k++) arco.push([r * Math.cos(pts[(ini + k) % n]), r * Math.sin(pts[(ini + k) % n]), z]);
  return l.linea(arco);
}

interface CajaProps {
  l: Lienzo;
  x: [number, number];
  y: [number, number];
  z: [number, number];
  t: Tono;
  /** Cuánto se angosta arriba, en x. */
  angosta?: number;
  luces?: [number, number, number];
}

/** Caja: tapa, frente y costado derecho. */
export function Caja({ l, x: [x0, x1], y: [y0, y1], z: [z0, z1], t, angosta = 0, luces = [0.92, 0.5, 0.22] }: CajaProps) {
  const [a0, a1] = [x0 + angosta, x1 - angosta];
  const linea = { stroke: AZUL, strokeWidth: 1.1, strokeLinejoin: "round" } as const;
  return (
    <>
      <path d={l.linea([[a0, y1, z0], [a0, y1, z1], [a1, y1, z1], [a1, y1, z0]], true)} fill={tono(t, luces[0])} {...linea} />
      <path d={l.linea([[x0, y0, z0], [x0, y0, z1], [a0, y1, z1], [a0, y1, z0]], true)} fill={tono(t, luces[1])} {...linea} />
      <path d={l.linea([[x0, y0, z1], [x1, y0, z1], [a1, y1, z1], [a0, y1, z1]], true)} fill={tono(t, luces[2])} {...linea} />
    </>
  );
}

/**
 * Todas las cuentas de Calidad de Energía. Los dibujos y los números de la
 * página salen de aquí: ninguna onda se pinta a mano y el porcentaje que se
 * lee es el de la onda que se ve.
 */

/** Los dos colores de la marca. Aquí, para que el navegador no cargue con los cuerpos en volumen. */
export const AZUL = "var(--primary)";
export const NARANJA = "#fc9f01";

export const r1 = (v: number) => Math.round(v * 10 + 1e-7) / 10;
const RAD = Math.PI / 180;
/** Un ciclo a 60 Hz, en milisegundos. */
export const CICLO_MS = 1000 / 60;

/* ---------- el recibo y el Código de Red ---------- */

export type Planta = "media" | "media1mw" | "alta";

/** Mínimo de factor de potencia del recibo, en centésimas. Acuerdo de tarifas 2026, 5.5.3 y 5.5.4. */
export const varaDelRecibo = (p: Planta) => (p === "media" ? 90 : 97);
/** Si el Código de Red le pide factor de potencia a esa planta. */
export const pideFactor = (p: Planta) => p !== "media";

/** Recargo (positivo) o bonificación (negativa), en %, con un decimal y sus topes. */
export function cargo(p: Planta, fp: number): number {
  const [f, vara] = [Math.round(fp * 100), varaDelRecibo(p)];
  if (f < vara) return Math.min(120, r1((3 / 5) * (vara / f - 1) * 100));
  return -Math.min(2.5, r1((1 / 4) * (1 - vara / f) * 100)) || 0;
}

export type Estado = "bien" | "mal" | "duda" | "aparte";

/** Las dos respuestas de la apertura. Del Código nunca se dice "cumples": el promedio no alcanza para saberlo. */
export function respuestas(p: Planta, fp: number): { recibo: { estado: Estado; clave: "recargo" | "igual" | "bonificacion"; porciento: number }; codigo: { estado: Estado; clave: "mala" | "duda" | "noPide" } } {
  const c = cargo(p, fp);
  return {
    recibo: { estado: c > 0 ? "mal" : "bien", clave: c > 0 ? "recargo" : c < 0 ? "bonificacion" : "igual", porciento: Math.abs(c) },
    codigo: !pideFactor(p) ? { estado: "aparte", clave: "noPide" } : c > 0 ? { estado: "mal", clave: "mala" } : { estado: "duda", clave: "duda" },
  };
}

/* ---------- el mes por hora ---------- */

export const DIAS = 30;
export const HORAS_DIA = 16;
export const HORAS_NOCHE = 8;
/** Potencia y factor de cada tramo del ejemplo. */
export const TRAMOS = { dia: { kw: 1200, fp: 0.98 }, noche: { kw: 200, fp: 0.98 }, mala: { kw: 200, fp: 0.85 } };
/** Lo que pide el Código: al menos este porcentaje del tiempo. */
export const TIEMPO_MINIMO = 95;

const reactiva = (kwh: number, fp: number) => kwh * Math.tan(Math.acos(fp));

/** Factor de potencia del recibo y tiempo dentro del rango, con tantas noches malas en `dias` días. */
export function mes(malas: number, dias = DIAS): { fp: number; dentro: number; cumple: boolean } {
  const tramo = ({ kw, fp }: { kw: number; fp: number }, h: number): [number, number] => [kw * h, reactiva(kw * h, fp)];
  const partes = [tramo(TRAMOS.dia, dias * HORAS_DIA), tramo(TRAMOS.noche, (dias - malas) * HORAS_NOCHE), tramo(TRAMOS.mala, malas * HORAS_NOCHE)];
  const [kwh, kvarh] = [0, 1].map((k) => partes.reduce((s, p) => s + p[k], 0));
  const dentro = 100 * (1 - (malas * HORAS_NOCHE) / (dias * 24));
  return { fp: kwh / Math.hypot(kwh, kvarh), dentro, cumple: dentro >= TIEMPO_MINIMO };
}

/** En qué orden se van echando a perder las noches: salteadas, como en un mes de verdad. */
export const ORDEN_NOCHES = Array.from({ length: DIAS }, (_, k) => (k * 11 + 3) % DIAS);

/* ---------- armónicos ---------- */

/** Corriente de una carga con variadores de seis pulsos: cada armónico contra la fundamental, con su signo. */
export const ARMONICOS = [
  { h: 5, a: 0.158, s: -1 },
  { h: 7, a: 0.08, s: 1 },
  { h: 11, a: 0.041, s: -1 },
  { h: 13, a: 0.03, s: 1 },
] as const;

export const thd = (as: number[]) => 100 * Math.sqrt(as.reduce((s, a) => s + a * a, 0));
export const THD_CARGA = thd(ARMONICOS.map((k) => k.a));

/* ---------- resonancia ---------- */

/** Banco: sin él, con capacitores solos o con reactor en serie. */
export type Banco = "sin" | "solo" | "reactor";

/** La planta del ejemplo: 480 V, transformador de 1,500 kVA, 25 MVA de corto circuito. */
const SB = 1000;
const XCC = SB / 25000;
const RCC = XCC / 6;
const AMORTIGUA = 600 / SB;
const KW = 1200;
const FI = Math.acos(0.86);
export const KVAR = 500;
const P_REACTOR = 0.07;

type Z = [number, number];
const mul = ([a, b]: Z, [c, d]: Z): Z => [a * c - b * d, a * d + b * c];
const inv = ([a, b]: Z): Z => [a / (a * a + b * b), -b / (a * a + b * b)];
const mas = (...z: Z[]): Z => [z.reduce((s, q) => s + q[0], 0), z.reduce((s, q) => s + q[1], 0)];

/** Qué parte de la corriente armónica `h` se va al transformador. Más de 1: creció. */
function respuesta(h: number, kvar: number, p: number): Z {
  const zs: Z = [RCC, h * XCC];
  const y: Z[] = [inv(zs), [AMORTIGUA, 0]];
  if (kvar) {
    const xc = SB / kvar;
    y.push(inv([0.0005 * xc + (p ? 0.003 * xc : 0), h * p * xc - xc / h]));
  }
  return mul(inv(mas(...y)), inv(zs));
}

/** Cuántas veces crece el orden `h`. */
export const veces = (h: number, banco: Banco, kvar = KVAR) => Math.hypot(...respuesta(h, banco === "sin" ? 0 : kvar, banco === "reactor" ? P_REACTOR : 0));

export interface Corriente {
  /** Atraso de la corriente, en radianes y en milisegundos. */
  atraso: number;
  tarde: number;
  /** Fundamental contra la de "sin banco". */
  a1: number;
  /** Armónicos en la misma medida que a1, con su fase. */
  arm: { h: number; a: number; fase: number }[];
  /** Distorsión en %, contra su fundamental. */
  thd: number;
}

/** La corriente que va al transformador, con cada banco. */
export function corriente(banco: Banco, kvar = KVAR): Corriente {
  const q0 = KW * Math.tan(FI);
  const s0 = Math.hypot(KW, q0);
  const q = q0 - (banco === "sin" ? 0 : banco === "solo" ? kvar : kvar / (1 - P_REACTOR));
  const [a1, atraso] = [Math.hypot(KW, q) / s0, Math.atan2(q, KW)];
  const arm = ARMONICOS.map(({ h, a, s }) => {
    const z = respuesta(h, banco === "sin" ? 0 : kvar, banco === "reactor" ? P_REACTOR : 0);
    return { h, a: a * Math.hypot(...z), fase: Math.atan2(z[1], z[0]) + (s < 0 ? Math.PI : 0) - h * FI };
  });
  return { atraso, tarde: (atraso / (2 * Math.PI)) * CICLO_MS, a1, arm, thd: thd(arm.map((k) => k.a / a1)) };
}

/** Valor de una corriente en el ángulo x; la tensión es cos(x). */
export const valor = (c: Pick<Corriente, "a1" | "atraso" | "arm">, x: number) => c.a1 * Math.cos(x - c.atraso) + c.arm.reduce((s, k) => s + k.a * Math.cos(k.h * x + k.fase), 0);

/** A medio camino entre dos corrientes: así una onda se vuelve la otra. */
export function entre(a: Corriente, b: Corriente, t: number): Pick<Corriente, "a1" | "atraso" | "arm"> {
  const m = (p: number, q: number) => p + (q - p) * t;
  return {
    a1: m(a.a1, b.a1),
    atraso: m(a.atraso, b.atraso),
    arm: a.arm.map((k, i) => {
      /* se mezclan como vectores, sin dar vueltas de más */
      const [x, y] = [m(k.a * Math.cos(k.fase), b.arm[i].a * Math.cos(b.arm[i].fase)), m(k.a * Math.sin(k.fase), b.arm[i].a * Math.sin(b.arm[i].fase))];
      return { h: k.h, a: Math.hypot(x, y), fase: Math.atan2(y, x) };
    }),
  };
}

/* ---------- los cuatro problemas ---------- */

export type Problema = "armonicos" | "potencia" | "desbalance" | "caida";
export const PROBLEMAS: Problema[] = ["armonicos", "potencia", "desbalance", "caida"];

export const TARDE_EJEMPLO = (FI / (2 * Math.PI)) * CICLO_MS;
export const FASES = [100, 80, 75];
/** La caída: hasta dónde baja, cuándo empieza y cuánto dura, en ciclos. */
export const CAIDA = { a: 0.6, de: 3, ciclos: 5, total: 11 };

/** Las líneas de cada problema, en función del ángulo. `t`: 0 limpia, 1 como en el ejemplo. */
export function lineas(p: Problema, t = 1): ((x: number) => number)[] {
  if (p === "armonicos") return [(x) => Math.cos(x) + t * ARMONICOS.reduce((s, k) => s + k.s * k.a * Math.cos(k.h * x), 0)];
  if (p === "potencia") return [(x) => Math.cos(x - t * FI)];
  if (p === "desbalance") return FASES.map((a, k) => (x) => (1 - t * (1 - a / 100)) * Math.cos(x - k * 120 * RAD));
  return [
    (x) => {
      const c = x / (2 * Math.PI);
      return (c >= CAIDA.de && c < CAIDA.de + CAIDA.ciclos ? 1 - t * (1 - CAIDA.a) : 1) * Math.sin(x);
    },
  ];
}

/** Trazo de una función entre dos ángulos, dentro de un ancho. */
export function trazo(f: (x: number) => number, { de = 0, a, x0, x1, y, alto, n }: { de?: number; a: number; x0: number; x1: number; y: number; alto: number; n: number }): string {
  return `M${Array.from({ length: n + 1 }, (_, k) => `${r1(x0 + ((x1 - x0) * k) / n)} ${r1(y - alto * f(de + ((a - de) * k) / n))}`).join("L")}`;
}

/** El número grande de cada problema, a medio camino o completo: sale de la misma cuenta que la onda. */
export function cifra(p: Problema, t = 1): string {
  if (p === "armonicos") return `${(THD_CARGA * t).toFixed(1)} %`;
  if (p === "potencia") return Math.cos(t * FI).toFixed(2);
  if (p === "caida") return `${Math.round(100 * (1 - t * (1 - CAIDA.a)))} %`;
  const f = FASES.map((a) => 100 - t * (100 - a));
  const m = f.reduce((s, a) => s + a, 0) / 3;
  return `${((100 * Math.max(...f.map((a) => Math.abs(a - m)))) / m).toFixed(1)} %`;
}

/** Milésimas de segundo que llega tarde, con un decimal, y distorsión redonda: los números de cada banco. */
export function lecturas(banco: Banco) {
  const c = corriente(banco);
  return { tarde: c.tarde.toFixed(1), distorsion: Math.round(c.thd) };
}

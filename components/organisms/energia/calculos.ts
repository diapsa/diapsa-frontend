/**
 * Todas las cuentas de Calidad de Energía. Los dibujos y los números de la
 * página salen de aquí: ni las ondas se pintan a mano.
 */

/** Los dos colores de la marca. Aquí, para que el navegador no cargue con los cuerpos en volumen. */
export const AZUL = "var(--primary)";
export const NARANJA = "#fc9f01";

export const r1 = (v: number) => Math.round(v * 10 + 1e-7) / 10;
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

/* ---------- la onda ---------- */

/** Corriente de una carga con variadores de seis pulsos: cada armónico contra la fundamental, con su signo. */
const ARMONICOS = [
  { h: 5, a: -0.158 },
  { h: 7, a: 0.08 },
  { h: 11, a: -0.041 },
  { h: 13, a: 0.03 },
];
/** Un ciclo de corriente limpia y uno con armónicos. */
export const ONDAS = {
  limpia: Math.cos,
  sucia: (x: number) => Math.cos(x) + ARMONICOS.reduce((s, { h, a }) => s + a * Math.cos(h * x), 0),
};

/** Trazo de una función entre dos ángulos, dentro de un ancho. */
export function trazo(f: (x: number) => number, { de = 0, a, x0, x1, y, alto, n }: { de?: number; a: number; x0: number; x1: number; y: number; alto: number; n: number }): string {
  return `M${Array.from({ length: n + 1 }, (_, k) => `${r1(x0 + ((x1 - x0) * k) / n)} ${r1(y - alto * f(de + ((a - de) * k) / n))}`).join("L")}`;
}

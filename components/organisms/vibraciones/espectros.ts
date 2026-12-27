/**
 * Los espectros de Análisis de Vibraciones, calculados. Es un ejemplo con datos
 * ilustrativos: un motor de 75 kW a 1,780 vueltas por minuto sobre base
 * flexible. De aquí salen la gráfica, los botones, la carátula, las barras de
 * dirección, la zona ISO y la hoja del informe.
 *
 * El eje va en múltiplos del giro: 1X es una vez por vuelta. Cada pico trae su
 * valor RMS. El nivel global nunca se escribe a mano: es la raíz de la suma de
 * cuadrados de los picos y del fondo, como lo calcula un analizador.
 */

export type ClaveFalla = "desbalance" | "desalineacion" | "holgura" | "rodamiento" | "bandas" | "engranes" | "cavitacion";
/** La misma máquina sin falla: motor con ventilador, por bandas, reductor o bomba. */
export type ClaveSana = "sana" | "sanaBandas" | "sanaEngranes" | "sanaBomba";
export type ClaveEspectro = ClaveFalla | ClaveSana | "informe";
/** radial: de lado y de arriba abajo. axial: a lo largo de la flecha. */
export type Direccion = "radial" | "axial";
export type Zona = "A" | "B" | "C" | "D";

export const RPM = 1780;
/** Rodamiento de 9 bolas, con bola de 0.2 veces el diámetro de paso. */
export const BOLAS = 9;
const RELACION = 0.2;
/** Golpes por vuelta con daño en la pista externa: 3.6. */
export const PISTA_EXTERNA = (BOLAS / 2) * (1 - RELACION);
/** Lo que avanza el juego de bolas por cada vuelta de la flecha: 0.4. */
export const JAULA = (1 - RELACION) / 2;
/** Vueltas de la banda por cada vuelta del motor: polea de 200 mm y banda de 1,600 mm. */
export const BANDA = (Math.PI * 200) / 1600;
/** Giro del equipo movido: su polea mide 315 mm. */
export const MOVIDO = 200 / 315;
/** Dientes del piñón. */
export const DIENTES = 13;
/** Álabes del impulsor de la bomba. */
export const ALABES = 5;

/** [múltiplo del giro, mm/s RMS] */
type Pico = [number, number];

interface Espectro {
  radial: Pico[];
  axial: Pico[];
  /** Hasta dónde llega el eje, en múltiplos del giro. */
  hasta: number;
  /** En qué dirección se ve mejor. */
  dominante: Direccion;
  /** Picos que llevan su nombre en la gráfica. */
  nombra: number[];
  /** Sube el fondo en alta frecuencia. */
  fondo?: number;
  /** La zona de la ISO 10816-3 no aplica a bombas ni a reductores. */
  sinZona?: boolean;
  /** Con cuál se confunde y en qué parte del eje se distinguen. */
  parecida?: { es: ClaveFalla; en: [number, number] | "alta" };
  /** Contra qué se compara: la misma máquina, sana. */
  sana: ClaveSana;
  /** Un pico que existe aunque la máquina esté bien, y cómo se llama. */
  normal?: [number, string];
}

const E: Record<ClaveEspectro, Espectro> = {
  sana: { radial: [[1, 0.9], [2, 0.3], [3, 0.15]], axial: [[1, 0.5], [2, 0.2]], hasta: 12, dominante: "radial", nombra: [1], sana: "sana" },
  sanaBandas: { radial: [[MOVIDO, 0.45], [2 * BANDA, 0.2], [1, 0.9], [2, 0.3]], axial: [[MOVIDO, 0.2], [1, 0.5], [2, 0.2]], hasta: 4, dominante: "radial", nombra: [], sana: "sanaBandas" },
  /* que haya pico en los dientes es normal; importa cuánto crece y si le salen vecinos */
  sanaEngranes: { radial: [[1, 0.8], [2, 0.3], [DIENTES - 1, 0.08], [DIENTES, 0.5], [DIENTES + 1, 0.08]], axial: [[1, 0.5], [DIENTES, 0.3]], hasta: 16, dominante: "radial", nombra: [], sinZona: true, sana: "sanaEngranes" },
  sanaBomba: { radial: [[1, 0.9], [2, 0.3], [ALABES, 0.5]], axial: [[1, 0.6], [ALABES, 0.35]], hasta: 12, dominante: "radial", nombra: [], sinZona: true, sana: "sanaBomba" },
  desbalance: {
    radial: [[1, 5.55], [2, 0.45], [3, 0.2]],
    axial: [[1, 0.95], [2, 0.2]],
    hasta: 12,
    dominante: "radial",
    nombra: [1],
    parecida: { es: "desalineacion", en: [2, 2] },
    sana: "sana",
  },
  desalineacion: {
    radial: [[1, 2.4], [2, 2.6], [3, 0.8]],
    axial: [[1, 4.1], [2, 3.6], [3, 1.2], [4, 0.3]],
    hasta: 12,
    dominante: "axial",
    nombra: [1, 2, 3],
    parecida: { es: "desbalance", en: [2, 2] },
    sana: "sana",
  },
  holgura: {
    radial: [[0.5, 0.9], [1, 3.15], [1.5, 0.8], [2, 2.6], [2.5, 0.6], [3, 2.2], [4, 1.8], [5, 1.4], [6, 1.1], [7, 0.8], [8, 0.6], [9, 0.5], [10, 0.4]],
    axial: [[1, 1.2], [2, 0.8], [3, 0.6], [4, 0.4]],
    hasta: 12,
    dominante: "radial",
    nombra: [0.5, 1, 2, 3, 4, 5],
    parecida: { es: "desalineacion", en: [4, 10] },
    sana: "sana",
  },
  rodamiento: {
    radial: [[1, 1], [2, 0.3], [PISTA_EXTERNA, 1.6], [2 * PISTA_EXTERNA, 1.3], [3 * PISTA_EXTERNA, 0.9]],
    axial: [[1, 0.5], [2, 0.2], [PISTA_EXTERNA, 0.6], [2 * PISTA_EXTERNA, 0.4]],
    hasta: 12,
    dominante: "radial",
    nombra: [PISTA_EXTERNA, 2 * PISTA_EXTERNA, 3 * PISTA_EXTERNA],
    parecida: { es: "holgura", en: [3, 4] },
    sana: "sana",
  },
  bandas: {
    /* el giro del equipo movido se queda como en la sana: no es de la banda */
    radial: [[BANDA, 1.6], [MOVIDO, 0.45], [2 * BANDA, 4.5], [1, 2.1], [3 * BANDA, 1.4], [4 * BANDA, 1.3], [2, 0.3]],
    axial: [[MOVIDO, 0.2], [2 * BANDA, 0.9], [1, 0.9], [2, 0.3]],
    hasta: 4,
    dominante: "radial",
    nombra: [BANDA, 2 * BANDA],
    parecida: { es: "holgura", en: [0.3, 0.88] },
    sana: "sanaBandas",
  },
  engranes: {
    radial: [[1, 0.8], [2, 0.3], [DIENTES - 2, 0.4], [DIENTES - 1, 0.9], [DIENTES, 2], [DIENTES + 1, 0.8], [DIENTES + 2, 0.35]],
    axial: [[1, 0.5], [DIENTES - 1, 0.5], [DIENTES, 1.3], [DIENTES + 1, 0.5]],
    hasta: 16,
    dominante: "radial",
    nombra: [DIENTES],
    sinZona: true,
    parecida: { es: "rodamiento", en: [DIENTES, DIENTES] },
    sana: "sanaEngranes",
    normal: [DIENTES, "los dientes: normal"],
  },
  cavitacion: {
    /* el paso de álabes, igual que en la bomba sana */
    radial: [[1, 0.9], [2, 0.3], [ALABES, 0.5]],
    axial: [[1, 0.6], [ALABES, 0.35]],
    hasta: 12,
    dominante: "radial",
    nombra: [],
    fondo: 0.056,
    sinZona: true,
    parecida: { es: "rodamiento", en: "alta" },
    sana: "sanaBomba",
    normal: [ALABES, "los álabes: normal"],
  },
  /* el Motor 4 del informe, como se encontró */
  informe: {
    radial: [[1, 1.2], [2, 0.4], [PISTA_EXTERNA, 4.3], [2 * PISTA_EXTERNA, 2.8], [3 * PISTA_EXTERNA, 1.8]],
    axial: [[1, 0.6], [PISTA_EXTERNA, 1.4]],
    hasta: 12,
    dominante: "radial",
    nombra: [PISTA_EXTERNA, 2 * PISTA_EXTERNA, 3 * PISTA_EXTERNA],
    sana: "sana",
  },
};

export const espectroDe = (id: ClaveEspectro) => E[id];

/* ---------- fondo y nivel global ---------- */

/** Las líneas del analizador, en múltiplos del giro, y el ancho de banda de su ventana (Hanning). */
const LINEA = 0.05;
const VENTANA = 1.5;
/** De 10 a 1,000 Hz, el rango en que se califica la norma. */
const RANGO: [number, number] = [(10 * 60) / RPM, (1000 * 60) / RPM];

/** Ruido repetible: el dibujo no cambia de una carga a otra. */
const ruido = (x: number) => {
  const s = Math.sin(x * 127.1 + 11.7) * 43758.5453;
  return s - Math.floor(s);
};

/** El fondo entre picos, en mm/s por línea. Con cavitación sube desde 4X. */
export function fondo(id: ClaveEspectro, x: number): number {
  const sube = E[id].fondo ?? 0;
  const rampa = Math.max(0, Math.min(1, (x - 3) / 4));
  return (0.012 + sube * rampa) * (0.6 + 0.8 * ruido(x));
}

const redondo = (v: number) => Math.round(v * 10) / 10;

/** Nivel global en mm/s RMS, ya redondeado a una décima como se lee en pantalla. */
export function nivel(id: ClaveEspectro, direccion: Direccion = E[id].dominante): number {
  const picos = E[id][direccion].reduce((s, [, v]) => s + v * v, 0);
  let base = 0;
  for (let x = RANGO[0]; x <= RANGO[1]; x += LINEA) base += fondo(id, x) ** 2 / VENTANA;
  return redondo(Math.sqrt(picos + base));
}

/** Límites de la ISO 10816-3 para 15 a 300 kW con base flexible, en mm/s. */
export const LIMITES: [number, number, number] = [2.3, 4.5, 7.1];
export const zonaDe = (v: number): Zona => (v <= LIMITES[0] ? "A" : v <= LIMITES[1] ? "B" : v <= LIMITES[2] ? "C" : "D");
/** Zona de una falla, o null si esa máquina se califica con otra norma. */
export const zona = (id: ClaveEspectro, direccion?: Direccion): Zona | null => (E[id].sinZona ? null : zonaDe(nivel(id, direccion)));

/* ---------- curvas para dibujar ---------- */

/** Forma de un pico con ventana Hanning, a medias líneas de su centro. */
const LOBULO: [number, number][] = [[-2, 0], [-1.5, 0.17], [-1, 0.5], [-0.5, 0.849], [0, 1], [0.5, 0.849], [1, 0.5], [1.5, 0.17], [2, 0]];
const lobulo = (d: number) => {
  const a = Math.abs(d);
  if (a >= 2) return 0;
  const i = Math.floor(a * 2);
  const [y0, y1] = [LOBULO[4 + i][1], LOBULO[5 + i][1]];
  return y0 + (y1 - y0) * (a * 2 - i);
};

/** La curva de velocidad de 0 a `hasta`, en [múltiplo, mm/s]. */
export function curva(id: ClaveEspectro, direccion: Direccion, hasta: number): Pico[] {
  const linea = hasta / 200;
  const picos = E[id][direccion].filter(([x]) => x < hasta);
  const xs = new Set<number>();
  for (let x = 0; x <= hasta; x += linea * 4) xs.add(x);
  for (const [x0] of picos) for (const [d] of LOBULO) xs.add(x0 + d * linea);
  xs.add(hasta);
  return [...xs]
    .filter((x) => x >= 0 && x <= hasta)
    .sort((a, b) => a - b)
    .map((x) => [x, Math.hypot(fondo(id, x), ...picos.map(([x0, v]) => v * lobulo((x - x0) / linea)))] as Pico);
}

/** Alta frecuencia: de 2 a 5 kHz, en g RMS por línea. */
export const ALTA: [number, number] = [2, 5];
export const TOPE_ALTA = 0.4;

/**
 * El rodamiento golpea a ritmo fijo: sus picos salen parejos, separados por su
 * frecuencia de falla. La cavitación no tiene ritmo: sube todo.
 */
export function curvaAlta(id: ClaveEspectro): Pico[] {
  const paso = (PISTA_EXTERNA * RPM) / 60 / 1000;
  const sano = (k: number) => 0.012 + 0.012 * ruido(k * 3.1);
  const pts: Pico[] = [];
  if (id === "rodamiento" || id === "informe") {
    for (let k = 0; ALTA[0] + k * (paso / 2) <= ALTA[1]; k++) {
      const x = ALTA[0] + k * (paso / 2);
      const joroba = Math.exp(-(((x - 3.35) / 0.62) ** 2));
      pts.push([x, k % 2 ? sano(k) + (0.05 + 0.26 * joroba) : sano(k) + 0.02 * joroba]);
    }
    return pts;
  }
  for (let k = 0; k <= 70; k++) {
    const x = ALTA[0] + (k / 70) * (ALTA[1] - ALTA[0]);
    pts.push([x, id === "cavitacion" ? 0.17 + 0.1 * ruido(k * 1.7) + 0.03 * Math.sin(k / 11) : sano(k)]);
  }
  return pts;
}

/* ---------- la carátula: cuándo empuja en cada vuelta ---------- */

export interface Empujones {
  /** Lo que se lee al centro. */
  dice: string;
  /** En qué momento llega cada uno, contado en vueltas. */
  golpes: number[];
  /** Vueltas hasta que se repite. */
  ciclo: number;
}

const parejos = (n: number, ciclo: number) => Array.from({ length: Math.round(n * ciclo) }, (_, k) => k / n);

export const EMPUJONES: Record<ClaveFalla | "sana", Empujones> = {
  sana: { dice: "1", golpes: [0], ciclo: 1 },
  desbalance: { dice: "1", golpes: [0], ciclo: 1 },
  desalineacion: { dice: "1 y 2", golpes: [0, 0.5], ciclo: 1 },
  holgura: { dice: "muchos", golpes: [0, 0.14, 0.33, 0.47, 0.71, 0.86, 1.06, 1.24, 1.4, 1.59, 1.78, 1.93], ciclo: 2 },
  rodamiento: { dice: redondo(PISTA_EXTERNA).toString(), golpes: parejos(PISTA_EXTERNA, 5), ciclo: 5 },
  bandas: { dice: redondo(2 * BANDA).toString(), golpes: parejos(11 / 14, 14), ciclo: 14 },
  engranes: { dice: DIENTES.toString(), golpes: parejos(DIENTES, 1), ciclo: 1 },
  cavitacion: { dice: "sin ritmo", golpes: Array.from({ length: 46 }, (_, k) => 2 * ruido(k * 2.3 + 5)).sort((a, b) => a - b), ciclo: 2 },
};

/** "3.6X": cómo se nombra un pico. La mitad se escribe ½X. */
export const nombrePico = (x: number) => (x === 0.5 ? "½X" : `${redondo(x)}X`);

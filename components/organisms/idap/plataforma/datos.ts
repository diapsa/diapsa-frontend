import type { Estado } from "../datos";
import textos from "./textos.json";

/** Los textos viven en textos.json; aquí van los números del ejemplo, con los que cuadran todas las pantallas. */
export const P = textos.plataforma;
export const C = textos.confiabilidad;

export type CapituloId = "historial" | "rutas" | "salud" | "comparar";
export type Componente = "bomba" | "motor";
type Lectura = [number, Estado];

const B = "bueno";
const O = "observacion";
const PR = "precaucion";
const A = "alarma";

/* ---------- historial: vibración, temperatura y ultrasonido de cada fecha ---------- */
const reparacion = null;
const LECTURAS: Record<Componente, (Lectura[] | null)[]> = {
  bomba: [
    [[2.4, B], [52, B], [24, B]],
    [[2.5, B], [53, B], [24, B]],
    [[3.4, O], [57, B], [32, O]],
    reparacion,
    [[5.1, PR], [66, O], [40, PR]],
    [[7.6, A], [78, PR], [52, A]],
    reparacion,
    [[2.2, B], [50, B], [23, B]],
    [[2.2, B], [51, B], [23, B]],
  ],
  motor: [
    [[1.9, B], [54, B], [20, B]],
    [[1.9, B], [54, B], [20, B]],
    [[2, B], [55, B], [21, B]],
    reparacion,
    [[2.3, B], [56, B], [21, B]],
    [[2.6, B], [57, B], [22, B]],
    reparacion,
    [[1.9, B], [54, B], [20, B]],
    [[1.9, B], [54, B], [20, B]],
  ],
};
const GRAVEDAD: Estado[] = [B, O, PR, A];
const peor = (l: Lectura[]) => l.map(([, e]) => e).sort((x, y) => GRAVEDAD.indexOf(y) - GRAVEDAD.indexOf(x))[0];

export const FECHAS = P.historial.fechas.map((f, i) => {
  const lecturas = { bomba: LECTURAS.bomba[i], motor: LECTURAS.motor[i] };
  return { ...f, lecturas, estado: lecturas.bomba && { bomba: peor(lecturas.bomba), motor: peor(lecturas.motor!) } };
});

/* ---------- la planta: 40 equipos en seis zonas, en el orden de la lista ---------- */
export type Hallazgo = { equipo: string; estado: Estado; falla: number; despues: Estado; lugar: number };
const h = (equipo: string, estado: Estado, falla: number, despues: Estado, lugar: number): Hallazgo => ({ equipo, estado, falla, despues, lugar });

export const ZONAS: { zona: string; equipos: number; hallazgos: Hallazgo[] }[] = [
  { zona: "Compresores", equipos: 5, hallazgos: [h("Compresor de aire 2", O, 0, O, 1)] },
  { zona: "Cuarto de bombas", equipos: 8, hallazgos: [h("Bomba de alimentación B", A, 3, B, 1)] },
  { zona: "Línea 1", equipos: 9, hallazgos: [h("Motor de banda 1", O, 0, O, 2), h("Reductor de banda 2", O, 4, O, 5)] },
  { zona: "Línea 2", equipos: 8, hallazgos: [h("Motor de banda 4", PR, 0, B, 3), h("Tablero de línea 2", O, 2, O, 6)] },
  { zona: "Subestación", equipos: 4, hallazgos: [h("Tablero principal", PR, 2, PR, 0)] },
  { zona: "Torre de enfriamiento", equipos: 6, hallazgos: [h("Bomba de torre 1", O, 5, B, 0), h("Ventilador de torre 1", O, 1, O, 2), h("Ventilador de torre 2", PR, 1, PR, 4)] },
];
export const cuantos = (falla: number) => ZONAS.reduce((n, z) => n + z.hallazgos.filter((x) => x.falla === falla).length, 0);

/* ---------- el programa de junio a diciembre ---------- */
type Mes = { tocan: number[]; faltan?: Record<number, string[]>; ademas?: Record<number, string[]>; futuro?: boolean };
export const PROGRAMA: Mes[] = [
  { tocan: [5, 8, 9, 8, 4, 6] },
  { tocan: [2, 3, 1, 1, 2, 1] },
  { tocan: [4, 7, 6, 5, 3, 5], faltan: { 2: ["Reductor de banda 1", "Mezclador 1"] } },
  { tocan: [3, 4, 4, 4, 3, 2], ademas: { 2: ["Reductor de banda 1", "Mezclador 1"] } },
  { tocan: [4, 7, 6, 5, 3, 5], ademas: { 1: ["Bomba de alimentación B"] } },
  { tocan: [2, 3, 1, 1, 2, 1], ademas: { 2: ["Motor de banda 1", "Reductor de banda 2"], 3: ["Tablero de línea 2"], 5: ["Bomba de torre 1", "Ventilador de torre 1"] } },
  { tocan: [5, 8, 9, 8, 4, 6], futuro: true },
];
const suma = (l: number[]) => l.reduce((a, b) => a + b, 0);
const juntos = (r?: Record<number, string[]>) => suma(Object.values(r ?? {}).map((l) => l.length));
export const total = (m: Mes) => ({ tocan: suma(m.tocan), faltan: juntos(m.faltan), ademas: juntos(m.ademas) });

/* ---------- las dos bombas, punto por punto: [A, B] en octubre y en noviembre ---------- */
export const PUNTOS: [number, number][][] = [
  [[1.8, 2.1], [1.9, 2.6], [2.2, 7.6], [2, 3.2]],
  [[1.8, 1.8], [1.9, 1.9], [2.1, 2.2], [2, 2]],
];
export const LIMITES: [number, Estado][] = [[4.5, PR], [7.1, A]];
export const TOPE = 10;
export const estadoDe = (v: number): Estado => (v >= LIMITES[1][0] ? A : v >= LIMITES[0][0] ? PR : B);

/* ---------- confiabilidad por trimestre ---------- */
export const TRIMESTRES = [
  { fallas: 4, reparacion: 40, mtbf: "533.5", mttr: 10, disponible: 98.2, correctivo: 80 },
  { fallas: 4, reparacion: 36, mtbf: "540", mttr: 9, disponible: 98.4, correctivo: 75 },
  { fallas: 3, reparacion: 27, mtbf: "721", mttr: 9, disponible: 98.8, correctivo: 60 },
  { fallas: 2, reparacion: 16, mtbf: "1,060", mttr: 8, disponible: 99.3, correctivo: 40 },
  { fallas: 2, reparacion: 14, mtbf: "1,072", mttr: 7, disponible: 99.4, correctivo: 35 },
  { fallas: 1, reparacion: 6, mtbf: "2,178", mttr: 6, disponible: 99.7, correctivo: 20 },
];

export const llena = (t: string, v: Record<string, string | number>) => t.replace(/\{(\w+)\}/g, (_, k: string) => String(v[k]));

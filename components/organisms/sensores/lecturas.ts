/**
 * Una semana del Ventilador 2, una lectura por hora. Es un ejemplo con datos
 * ilustrativos, y es el mismo en toda la página: la pantalla llena de alarmas,
 * la gráfica del límite y el recorte de la oferta salen de aquí.
 *
 * Ningún aviso está escrito a mano: se compara cada lectura con el límite.
 */

/** paro: sin lectura. arranque: la primera hora después de un paro. */
export type Regimen = "paro" | "arranque" | "baja" | "alta";
export type Causa = "arranque" | "carga" | "falla";

export interface Lectura {
  /** Horas desde el lunes a las 00:00. */
  h: number;
  /** Vibración en mm/s; null si el equipo está parado. */
  v: number | null;
  regimen: Regimen;
  /** La falla ya empezó. */
  falla: boolean;
}

export interface Aviso {
  h: number;
  v: number;
  causa: Causa;
}

/** Un límite en mm/s para cada lectura; null: esa lectura se mide aparte. */
export type Limite = (l: Lectura) => number | null;

export const HORAS = 168;
export const DIAS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];

const h = (dia: number, hora: number) => dia * 24 + hora;
const PAROS = [[h(0, 0), h(0, 6)], [h(2, 1), h(2, 6)], [h(4, 0), h(4, 6)]];
/** Cuando el proceso pide más carga; el ventilador vibra más y está sano. */
export const CARGAS_ALTAS = [[h(0, 14), h(0, 20)], [h(1, 10), h(1, 18)], [h(3, 12), h(3, 18)]];
const ARRANQUES: Record<number, number> = { [h(0, 6)]: 6, [h(2, 6)]: 5.8, [h(4, 6)]: 6.1 };
/** El material se empieza a pegar en el rodete el viernes a mediodía. */
export const NACE = h(4, 12);

const SANA = 1.3;
const CON_CARGA = 3.4;
/** Lo que sube la falla de su inicio al fin de la semana. */
const SUBE = 1.32;

const dentro = (tramos: number[][], x: number) => tramos.some(([a, b]) => x >= a && x < b);
/** Lo que varía una máquina sana de una lectura a otra. Siempre igual, para que el dibujo no cambie. */
const varia = (x: number) => 0.045 * Math.sin(x * 1.9) + 0.03 * Math.sin(x * 4.7 + 1);

export const SEMANA: Lectura[] = Array.from({ length: HORAS }, (_, x) => {
  const falla = x >= NACE;
  if (dentro(PAROS, x)) return { h: x, v: null, regimen: "paro", falla };
  if (ARRANQUES[x]) return { h: x, v: ARRANQUES[x], regimen: "arranque", falla };
  const alta = dentro(CARGAS_ALTAS, x);
  /* el material se pega poco a poco: sube sin brincos */
  const avance = falla ? SUBE * ((x - NACE) / (HORAS - 1 - NACE)) ** 1.08 : 0;
  return { h: x, v: (alta ? CON_CARGA : SANA) + avance + varia(x), regimen: alta ? "alta" : "baja", falla };
});

/* ---------- límites ---------- */

/** El de fábrica: el mismo para todas las máquinas. */
export const DE_FABRICA = 2.8;
/** Hasta dónde se deja mover en la página. */
export const RANGO: [number, number] = [1.6, 6.6];
/** El del Ventilador 2, según su línea base en cada carga. */
export const PROPIO = { baja: 2, alta: 4.2 };

export const parejo = (mm: number): Limite => () => mm;
export const configurado: Limite = (l) => (l.regimen === "baja" || l.regimen === "alta" ? PROPIO[l.regimen] : null);

/* ---------- avisos ---------- */

const CAUSAS: Record<Regimen, Causa> = { paro: "arranque", arranque: "arranque", alta: "carga", baja: "falla" };

/**
 * Una alarma por cada vez que la vibración pasa el límite. No vuelve a sonar
 * hasta que la lectura baja otra vez, un 10 % por debajo.
 */
export function avisos(limite: Limite): Aviso[] {
  const sal: Aviso[] = [];
  let lista = true;
  for (const l of SEMANA) {
    const tope = limite(l);
    if (l.v === null) lista = true;
    if (l.v === null || tope === null) continue;
    if (l.v >= tope) {
      if (lista) sal.push({ h: l.h, v: l.v, causa: CAUSAS[l.regimen] });
      lista = false;
    } else if (l.v < tope * 0.9) lista = true;
  }
  return sal;
}

export const hora = (x: number) => `${String(x % 24).padStart(2, "0")}:00`;
export const dia = (x: number) => DIAS[Math.floor(x / 24)];

/** Lo que se lee junto a la gráfica, según dónde quedó el límite parejo. */
export function resumen(lista: Aviso[]): { cuenta: string; dice: string } {
  const n = lista.length;
  if (!n) return { cuenta: "Silencio", dice: "La falla también quedó callada." };
  const cuenta = `${n} ${n === 1 ? "alarma" : "alarmas"}`;
  if (lista.some((a) => a.causa === "falla")) return { cuenta, dice: "Una sí es la falla. ¿Cuál?" };
  return { cuenta, dice: n === 1 ? "No es la falla." : "Ninguna es la falla." };
}

import type { SuccessCase } from "@/types/post";

/**
 * Ayudas para presentar los casos de éxito del CMS (ficha del caso y listado).
 * Aquí no se escribe ningún dato de un caso: todo sale del CMS. Solo se decide
 * qué cifra va primero y cómo se parte un texto largo para que se lea.
 */

type Cifra = { label: string; number: string };

/** Orden de las cifras: dinero, porcentaje, lo demás. */
export const pesoCifra = (numero: string) => (/USD|MXN|\$/i.test(numero) ? 0 : numero.includes("%") ? 1 : 2);

/** Las cifras que más dicen de un caso: primero la de dinero y la de porcentaje. */
export function cifrasClave(caso: SuccessCase, cuantas = 2): Cifra[] {
  const todas = caso.success_case?.metrics ?? [];
  // sort es estable: entre cifras del mismo tipo se conserva el orden del CMS
  return [...todas].sort((a, b) => pesoCifra(a.number) - pesoCifra(b.number)).slice(0, cuantas);
}

/** Separa la unidad ("12,251,300 USD") para escribirla más chica que la cifra. */
export function partirCifra(numero: string): { valor: string; unidad?: string } {
  const m = numero.trim().match(/^(.*\d%?)\s+([A-Za-z]{2,5})$/);
  return m ? { valor: m[1], unidad: m[2] } : { valor: numero.trim() };
}

/** Las oraciones de un texto del CMS (respeta los saltos de línea que traiga). */
export function oraciones(texto: string | null | undefined): string[] {
  return (texto ?? "")
    .split(/\n+/)
    .flatMap((bloque) => bloque.trim().split(/(?<=[.!?])\s+(?=[A-ZÁÉÍÓÚÑ¿¡])/))
    .map((o) => o.trim())
    .filter(Boolean);
}

/**
 * Un texto largo en párrafos cortos. En el CMS cada campo es un solo bloque y
 * la introducción de un caso llega a mil caracteres seguidos; en pantalla eso
 * es un muro de texto. Se agrupan las oraciones de dos en dos.
 */
export function enParrafos(lista: string[], porParrafo = 2): string[] {
  const salida: string[] = [];
  for (let i = 0; i < lista.length; i += porParrafo) salida.push(lista.slice(i, i + porParrafo).join(" "));
  return salida;
}

/**
 * Ahorro promedio por hallazgo crítico (Emiliano, 2026-12-22: "sube el costo
 * de los hallazgos críticos"). No es un dato del CMS: es la cifra de dinero
 * del caso dividida entre sus hallazgos críticos, y en pantalla se escribe la
 * división completa para que se vea de dónde sale.
 *
 * Solo para los casos de esta lista: atribuir todo el ahorro a los hallazgos
 * críticos es una decisión de quien conoce el caso, no una regla general. Si
 * al caso le cambian o le quitan alguna de las dos cifras en el CMS, el
 * promedio se recalcula o deja de salir.
 */
const CON_PROMEDIO_POR_CRITICO = new Set(["vision-predictiva-y-ahorros-millonarios-en-industria-alimenticia"]);

const aNumero = (texto: string) => Number(texto.replace(/[^\d.]/g, ""));

export function promedioPorHallazgoCritico(
  caso: SuccessCase,
): { valor: string; unidad?: string; total: string; hallazgos: string } | null {
  if (!CON_PROMEDIO_POR_CRITICO.has(caso.slug)) return null;
  const cifras = caso.success_case?.metrics ?? [];
  const dinero = cifras.find((m) => pesoCifra(m.number) === 0);
  const criticos = cifras.find((m) => /hallazgos cr[ií]ticos/i.test(m.label) && /^[\d,.\s]+$/.test(m.number));
  if (!dinero || !criticos) return null;
  const { valor: totalTexto, unidad } = partirCifra(dinero.number);
  const total = aNumero(totalTexto.replace(/,/g, ""));
  const cuantos = aNumero(criticos.number.replace(/,/g, ""));
  if (!Number.isFinite(total) || !Number.isFinite(cuantos) || cuantos <= 0 || total <= 0) return null;
  return {
    valor: Math.round(total / cuantos).toLocaleString("en-US"),
    unidad,
    total: dinero.number,
    hallazgos: criticos.number,
  };
}

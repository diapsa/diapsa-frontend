import datos from "@/data/casos-extra.json";

/**
 * Lo que ilustra la ficha de un caso y no está en el CMS: la foto de cada
 * etapa y, donde el caso las tiene, sus cifras por año y por área. El porqué
 * y el origen de cada dato están en la nota de data/casos-extra.json.
 */

export type FotoEtapa = { src: string; alt: string };
export type AnioEvolucion = { anio: number; alarma: number; precaucion: number; bueno: number };
export type AntesDespues = { nombre: string; antes: number; despues: number; desde: string; hasta: string };
export type AreaCaso = { nombre: string; dato: string; antes?: string; despues: string; detalle?: string };

export type CasoExtra = {
  fotosEtapas?: FotoEtapa[];
  evolucion?: { titulo: string; nota?: string; anios: AnioEvolucion[] };
  antesDespues?: AntesDespues[];
  areas?: AreaCaso[];
  valuacion?: { texto: string; valores: { valor: string; texto: string }[] };
};

const CASOS = datos.casos as Record<string, CasoExtra>;

export function extraDelCaso(slug: string): CasoExtra {
  return CASOS[slug] ?? {};
}

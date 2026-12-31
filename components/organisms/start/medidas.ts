import datos from "@/data/diapsa-start.json";

export type CasoId = "nada" | "guardado" | "reporte" | "sefue" | "nueva";
export type MesId = "1" | "3" | "6" | "12";
/** Hoy es "0": la planta como está, antes de empezar. */
export type Momento = "0" | MesId;

export type Caso = {
  id: CasoId;
  nombre: string;
  grande: string;
  texto: string;
  sobra: string;
  enlace?: { texto: string; href: string };
  meses: Record<MesId, string>;
  lector: string;
  mensaje: string;
  whatsapp: string;
};
export type Mes = { id: MesId; mes: string; etapa: string; titulo: string; texto: string; letras?: string[][]; lector: string };

export const CASOS = datos.anio.casos as Caso[];
export const MESES = datos.anio.meses as Mes[];

/**
 * Lugares sobre el dibujo, en por ciento de su caja de 8:5. Valen igual para la
 * escena 3D y para sus imágenes fijas. Si se mueve una vista en escena.js, se
 * vuelven a sacar. Las letras apuntan a su equipo y van en el orden de `letras`;
 * los puntos, en el de la ruta.
 */
type Lugar = [number, number];
const ABIERTA = { letras: [[14.5, 36], [47.5, 20], [68, 30.5], [76.1, 54.8]] as Lugar[], puntos: [[21, 62], [51.2, 48], [70.7, 53]] as Lugar[] };
export const LUGARES: Partial<Record<Momento, { letras: Lugar[]; puntos: Lugar[] }>> = {
  3: ABIERTA,
  6: ABIERTA,
  12: { letras: [[12.4, 36], [46.5, 20.5], [68.6, 29.5], [76.5, 52]], puntos: [[17.8, 58.9], [50.8, 48.4], [70.9, 53.1]] },
};
export const LETRERO: Lugar = [18.6, 25];

/** La imagen fija de cada estado. */
export const cartel = (caso: CasoId, mes: Momento) => `/images/diapsa-start/anio-${mes === "0" ? caso : `mes-${mes}`}.webp`;

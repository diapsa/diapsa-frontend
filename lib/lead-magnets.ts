import catalogo from "@/data/lead-magnets.json";

/**
 * Lead magnets (2026-12-15): las descargas que se piden con un formulario y
 * que el CMS manda por correo. El catálogo vive en data/lead-magnets.json;
 * aquí solo se lee. El sitio nunca abre ni descarga el archivo: manda el slug
 * al CMS (custom_fields.lead_magnet) y el CMS sabe qué PDF le toca.
 *
 * Todo lo que regresa este archivo ya pasó por los dos interruptores: el
 * "activo" general del catálogo y el de cada recurso. Si regresa null o una
 * lista vacía, la página no muestra el bloque (o, en la ficha de curso y en el
 * diplomado, deja la descarga como estaba antes).
 */

export type LineaLeadMagnet = "cursos" | "servicios";

export type LeadMagnet = {
  /** Lo que recibe el CMS en custom_fields.lead_magnet. */
  slug: string;
  titulo: string;
  /** Una línea: qué trae el documento. */
  descripcion: string;
  /** "cursos" ofrece la casilla de llamada; "servicios" no. */
  linea: LineaLeadMagnet;
};

type Entrada = LeadMagnet & { paginas: string[]; activo: boolean; apagados?: string[] };

const ENTRADAS = catalogo.recursos as Entrada[];
const ENCENDIDO = catalogo.activo === true;
const esPlantilla = (e: Entrada) => e.slug.includes("*");
const limpio = ({ slug, titulo, descripcion, linea }: Entrada): LeadMagnet => ({ slug, titulo, descripcion, linea });

/** Un recurso por su slug exacto, si está encendido. */
export function leadMagnet(slug: string): LeadMagnet | null {
  if (!ENCENDIDO) return null;
  const e = ENTRADAS.find((r) => r.slug === slug && !esPlantilla(r));
  return e && e.activo ? limpio(e) : null;
}

/**
 * El temario de un curso: sale de la entrada "temario-*" del catálogo, con el
 * slug y el nombre del curso de la ficha.
 */
export function temarioDe(cursoSlug: string, nombre: string): LeadMagnet | null {
  if (!ENCENDIDO) return null;
  const e = ENTRADAS.find((r) => r.slug === "temario-*");
  if (!e || !e.activo || (e.apagados ?? []).includes(cursoSlug)) return null;
  return { ...limpio(e), slug: `temario-${cursoSlug}`, titulo: e.titulo.replace("{nombre}", nombre) };
}

/**
 * Los recursos encendidos que van en una ruta (sin contar el temario, que la
 * ficha de curso coloca por su cuenta junto a la inscripción).
 */
export function leadMagnetsDe(ruta: string): LeadMagnet[] {
  if (!ENCENDIDO) return [];
  return ENTRADAS.filter((e) => e.activo && !esPlantilla(e) && e.paginas.includes(ruta)).map(limpio);
}

import servicios from "@/data/servicios.json";

type Entrada = { label: string; href: string; children?: { label: string; href: string }[] };

/** Etiqueta del menú de cada servicio por su ruta. La usan el formulario (para marcarlo solo) y WhatsApp. */
export const SERVICIO_POR_RUTA: Record<string, string> = Object.fromEntries(
  (servicios as Entrada[]).flatMap((e) => (e.children ? e.children.map((c) => [c.href, c.label]) : [[e.href, e.label.replace("Conoce ", "")]])),
);

/** Las portadas de cada familia también dicen de qué tratan. */
const FAMILIAS: Record<string, string> = Object.fromEntries(
  (servicios as Entrada[]).filter((e) => e.children).map((e) => [e.href, e.label]),
);

/**
 * Mensaje con el que se abre WhatsApp desde una página de servicio: quien
 * contesta sabe de qué le hablan sin preguntarlo. Corto a propósito: entre
 * más largo, más gente lo borra. En las demás páginas devuelve null y cada
 * botón usa su texto de siempre.
 */
export function mensajeWhatsApp(pathname: string): string | null {
  const ruta = pathname.replace(/\/$/, "");
  const servicio = SERVICIO_POR_RUTA[ruta] ?? FAMILIAS[ruta];
  return servicio ? `Hola, necesito información de ${servicio} para mi planta.` : null;
}

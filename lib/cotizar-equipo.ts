import { SITE_CONFIG } from "@/lib/constants";

/**
 * Nombre con el que se cotiza. En el CMS hay equipos distintos que se llaman
 * igual ("Cámara acústica de mano" son tres), así que se agregan marca y
 * modelo cuando el nombre no trae ya el modelo.
 */
export function nombreEquipo(p: { name: string; model?: string | null; brand?: { name: string } | null }) {
  const nombre = p.name.replace(/\s+/g, " ").trim();
  const modelo = (p.model ?? "").trim();
  if (!modelo || nombre.toLowerCase().includes(modelo.toLowerCase())) return nombre;
  const marca = p.brand?.name ?? "";
  return [nombre, nombre.toLowerCase().includes(marca.toLowerCase()) ? "" : marca, modelo].filter(Boolean).join(" ");
}

/** WhatsApp con el equipo ya escrito, para la ficha y su formulario. */
export function whatsappEquipo(nombre: string) {
  return `https://wa.me/${SITE_CONFIG.contact.whatsapp}?text=${encodeURIComponent(`Hola, quiero cotizar este equipo: ${nombre}`)}`;
}

/**
 * El interés que llega en la dirección de /contacto lo puede escribir
 * cualquiera: sin caracteres de control ni comas (el CMS separa con comas la
 * lista de lo que se pide), corto y sin medio emoji al final, que deja
 * ilegible la solicitud.
 */
export function limpiarInteres(v: string | null | undefined) {
  return (v ?? "").replace(/[\u0000-\u001f\u007f,<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, 80).replace(/[\uD800-\uDBFF]$/, "").trim();
}

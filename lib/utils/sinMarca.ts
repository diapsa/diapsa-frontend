/**
 * Quita "| DIAPSA" o "| Grupo DIAPSA" del final de un título. El layout raíz ya
 * agrega la marca ("%s | DIAPSA"), y algunos títulos del CMS la traen puesta:
 * dos guías salían en Google como "... | DIAPSA | DIAPSA" (2026-12-23).
 */
export function sinMarca(titulo: string): string {
  return titulo.replace(/(?:\s*\|\s*(?:Grupo\s+)?DIAPSA)+\s*$/i, "").trim() || titulo;
}

import { proximosGrupos, type Grupo } from "@/lib/cursos";

/**
 * El curso que se anuncia dentro de cada guía de termografía o de vibraciones
 * (2026-12-23). En diciembre la ficha del curso de termografía fue la página
 * que más solicitudes trajo y ninguna de estas guías llevaba a un curso. La
 * fecha sale de data/cursos-extra.json: cuando un grupo empieza se anuncia el
 * siguiente, y si no hay ninguno por empezar, el aviso no sale. Sin precio.
 */

export type CursoDeGuia = { slug: string; titulo: string; texto: string; grupo: Grupo };

const TERMOGRAFIA = {
  slug: "termografia-infrarroja-curso-de-certificacion",
  titulo: "Curso de certificación en termografía infrarroja",
  texto: "Aprende a adquirir datos con la cámara, a procesar las imágenes y a documentar lo que encuentras, con más de 100 ejercicios con imágenes reales.",
};
const VIBRACIONES = {
  slug: "vibraciones-mecanicas-curso-de-certificacion",
  titulo: "Curso de certificación en vibraciones mecánicas",
  texto: "Aprende dónde y cómo medir en motores, bombas, turbinas, ventiladores y transmisiones, con casos de equipos inspeccionados y casos de los propios participantes.",
};

const POR_GUIA: Record<string, typeof TERMOGRAFIA> = {
  "tabla-neta-termografia-como-se-califica-un-punto-caliente": TERMOGRAFIA,
  "termografia-industrial-una-herramienta-clave-para-el-mantenimiento-predictivo": TERMOGRAFIA,
  "termografia-en-tableros-electricos-como-se-hace-y-que-buscar": TERMOGRAFIA,
  "termografia-en-motores-electricos-que-revisa-y-como-interpretarla": TERMOGRAFIA,
  "fallas-en-bandas-transportadoras-como-inspeccionarlas": TERMOGRAFIA,
  "tabla-iso-10816-3-y-20816-3-limites-de-vibracion": VIBRACIONES,
  "analisis-de-vibraciones-guia-completa-de-fallas-parametros-y-normas-iso": VIBRACIONES,
  "analisis-de-vibraciones-en-motores-y-bombas-centrifugas": VIBRACIONES,
  "diferencia-entre-desbalance-y-desalineacion": VIBRACIONES,
  "frecuencia-de-banda-en-el-espectro-de-vibraciones-fallas-de-bandas-y-poleas": VIBRACIONES,
  "frecuencias-de-falla-de-rodamientos-bpfo-bpfi-bsf-ftf": VIBRACIONES,
  "holgura-mecanica-tipos-y-como-se-ve-en-el-espectro-de-vibracion": VIBRACIONES,
  "vibraciones-en-turbinas-de-vapor-gas-e-hidraulicas": VIBRACIONES,
  "certificacion-iso-18436-2-categorias-de-analista-de-vibraciones": VIBRACIONES,
  "procedimiento-de-alineacion-y-balanceo-industrial-en-sitio": VIBRACIONES,
};

/** Hoy en México, AAAA-MM-DD: el servidor corre en otra hora. */
function hoyEnMexico(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Monterrey", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}

export function cursoDeGuia(slug: string, hoy = hoyEnMexico()): CursoDeGuia | null {
  const curso = POR_GUIA[slug];
  if (!curso) return null;
  const grupo = proximosGrupos(curso.slug).find((g) => g.inicio > hoy);
  return grupo ? { ...curso, grupo } : null;
}

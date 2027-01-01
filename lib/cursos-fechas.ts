/**
 * Fechas y lugares de los grupos, sin los datos: esto es lo que usan los
 * componentes del navegador, que reciben sus grupos ya hechos desde el
 * servidor. Quien necesite data/cursos-extra.json entra por lib/cursos.ts,
 * que también exporta todo lo de aquí.
 */

export type Grupo = {
  curso: string;
  /** Fecha de inicio, AAAA-MM-DD. */
  inicio: string;
  fin?: string;
  horario?: string;
  sede?: string;
  modalidad?: string;
  duracion?: string;
  cupo?: string;
  precio?: string;
  /** "Categoría I", cuando el curso tiene grupos de más de un nivel. */
  nivel?: string;
  /** Lugares del grupo y cuántos van confirmados; se capturan a mano. */
  cupoMax?: number;
  inscritos?: number;
};

function hoy() {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

/** Los grupos que no han terminado. */
export function porVenir(grupos: Grupo[]): Grupo[] {
  const h = hoy();
  return grupos.filter((g) => new Date(`${g.fin ?? g.inicio}T00:00:00`).getTime() >= h);
}

const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

/** "20 de octubre de 2026", o "20 al 24 de octubre de 2026" si trae fin. */
export function fechaGrupo(g: Grupo): string {
  const [a, m, d] = g.inicio.split("-").map(Number);
  if (!g.fin) return `${d} de ${MESES[m - 1]} de ${a}`;
  const [a2, m2, d2] = g.fin.split("-").map(Number);
  if (m === m2 && a === a2) return `${d} al ${d2} de ${MESES[m - 1]} de ${a}`;
  return `${d} de ${MESES[m - 1]} al ${d2} de ${MESES[m2 - 1]} de ${a2}`;
}

/**
 * Lugares del grupo para el calendario: cupo, inscritos confirmados y los
 * que quedan. Null si el grupo no tiene cupo capturado. Los inscritos nunca
 * pasan del cupo, para que la barra no se desborde.
 */
export function lugaresDe(g: Grupo): { cupo: number; inscritos: number; libres: number; lleno: boolean; texto: string } | null {
  if (!g.cupoMax || g.cupoMax <= 0) return null;
  const inscritos = Math.min(Math.max(g.inscritos ?? 0, 0), g.cupoMax);
  const libres = g.cupoMax - inscritos;
  const texto =
    libres === 0
      ? `Grupo lleno: ${g.cupoMax} de ${g.cupoMax} lugares`
      : inscritos === 0
        ? `${g.cupoMax} lugares disponibles`
        : `${inscritos} ${inscritos === 1 ? "inscrito" : "inscritos"} · ${libres === 1 ? "queda 1 lugar" : `quedan ${libres} lugares`} de ${g.cupoMax}`;
  return { cupo: g.cupoMax, inscritos, libres, lleno: libres === 0, texto };
}

/** "Enero de 2027", para agrupar el calendario por mes. */
export function mesGrupo(g: Grupo): string {
  const [a, m] = g.inicio.split("-").map(Number);
  return `${MESES[m - 1][0].toUpperCase()}${MESES[m - 1].slice(1)} de ${a}`;
}

/** La fecha con su nivel: "12 al 15 de abril de 2027 (Categoría I)". */
export function fechaConNivel(g: Grupo): string {
  return g.nivel ? `${fechaGrupo(g)} (${g.nivel})` : fechaGrupo(g);
}

/** Día y mes cortos para la tarjeta de fecha. */
export function diaMes(g: Grupo): { dia: string; mes: string } {
  const [, m, d] = g.inicio.split("-").map(Number);
  return { dia: String(d), mes: MESES[m - 1].slice(0, 3) };
}

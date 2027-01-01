import { lugaresDe, type Grupo } from "@/lib/cursos-fechas";

/**
 * LugaresGrupo
 * La barra de ocupación de un grupo: cuántos van inscritos y cuántos lugares
 * quedan. No pinta nada si el grupo no tiene cupo capturado. "oscuro" es
 * para el calendario, que va sobre fondo azul.
 */
export default function LugaresGrupo({ grupo, oscuro = false }: { grupo: Grupo; oscuro?: boolean }) {
  const l = lugaresDe(grupo);
  if (!l) return null;
  const avance = Math.round((l.inscritos / l.cupo) * 100);
  return (
    <div className="mt-2">
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={l.cupo}
        aria-valuenow={l.inscritos}
        aria-label={l.texto}
        className={`h-1.5 w-full overflow-hidden rounded-full ${oscuro ? "bg-white/15" : "bg-gray-200"}`}
      >
        <div className={`h-full rounded-full ${l.lleno ? "bg-red-500" : "bg-secondary"}`} style={{ width: `${Math.max(avance, l.inscritos ? 6 : 0)}%` }} />
      </div>
      <p className={`mt-1 text-xs font-bold ${oscuro ? "text-white/80" : "text-primary"}`}>{l.texto}</p>
    </div>
  );
}

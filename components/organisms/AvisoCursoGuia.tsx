import Link from "next/link";
import { diaMes, fechaGrupo } from "@/lib/cursos";
import type { CursoDeGuia } from "@/lib/cursos-guias";

/**
 * AvisoCursoGuia
 * El próximo curso del tema, dentro de la guía (2026-12-23). Es más ligero que
 * OfertaGuia, que va antes y vende el servicio: aquí solo la fecha, de qué
 * trata y el enlace a la ficha, donde se elige el grupo.
 */
export default function AvisoCursoGuia({ curso }: { curso: CursoDeGuia }) {
  const { grupo } = curso;
  const { dia, mes } = diaMes(grupo);
  return (
    <aside aria-label="Próximo curso" className="my-10 rounded-sm bg-gray-50 p-5 ring-1 ring-black/10 lg:p-6">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <div className="flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-sm bg-primary text-white" aria-hidden="true">
          <span className="text-3xl font-extrabold leading-none">{dia}</span>
          <span className="mt-1 text-xs font-bold uppercase tracking-widest text-secondary">{mes}</span>
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold uppercase tracking-widest text-tertiary">Próximo curso</p>
          <p className="mt-1 text-xl font-extrabold leading-snug text-primary">
            {curso.titulo}
            {grupo.nivel ? `, ${grupo.nivel}` : ""}
          </p>
          <p className="mt-1 text-sm font-bold text-primary">{[fechaGrupo(grupo), grupo.horario].filter(Boolean).join(" · ")}</p>
          <p className="mt-2 text-justify text-sm leading-relaxed text-tertiary">{curso.texto}</p>
        </div>
      </div>
      <Link
        href={`/cursos/${curso.slug}`}
        prefetch={false}
        className="mt-5 inline-flex w-full items-center justify-center rounded-xs bg-primary px-5 py-3 font-bold text-white transition-colors hover:bg-secondary hover:text-primary sm:w-auto"
      >
        Ver el curso y sus fechas
      </Link>
    </aside>
  );
}

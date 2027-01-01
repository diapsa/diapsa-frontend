import Link from "next/link";
import LugaresGrupo from "@/components/molecules/LugaresGrupo";
import { TECNICAS, diaMes, extraDe, fechaGrupo, lugaresDe, mesGrupo, type Grupo } from "@/lib/cursos";

/**
 * CalendarioCursos
 * El calendario de cursos al inicio de /cursos (Emiliano, 2026-12-04): cada
 * grupo con fecha, por mes, con sus inscritos y los lugares que quedan, y los
 * tres pasos para inscribirse. El botón lleva a la inscripción corta de la
 * ficha del curso. Los grupos, el cupo y los inscritos se capturan en
 * data/cursos-extra.json; un grupo se cae solo del calendario cuando termina.
 * Sin grupos, la sección se queda con los pasos y manda a la lista de espera.
 */

const PASOS = [
  { n: "1", t: "Elige tu fecha", d: "Revisa el calendario y abre el grupo que te acomode." },
  { n: "2", t: "Aparta tu lugar", d: "Deja tu nombre, correo y WhatsApp en la ficha del curso." },
  { n: "3", t: "Recibe tu confirmación", d: "Te escribimos con el temario, la inversión y los datos de pago." },
];

type Props = { grupos: Grupo[]; cursos: { slug: string; nombre: string }[] };

export default function CalendarioCursos({ grupos, cursos }: Props) {
  const nombre = new Map(cursos.map((c) => [c.slug, c.nombre]));
  const meses: { mes: string; grupos: Grupo[] }[] = [];
  for (const g of grupos) {
    const mes = mesGrupo(g);
    const ultimo = meses[meses.length - 1];
    if (ultimo?.mes === mes) ultimo.grupos.push(g);
    else meses.push({ mes, grupos: [g] });
  }

  return (
    <section id="calendario" className="w-full scroll-mt-28 bg-[#00202f] py-12 text-white lg:py-16">
      <div className="mx-auto max-w-7xl px-6">
        <p className="text-[11px] font-bold uppercase tracking-widest text-secondary">{grupos.length > 0 ? "Inscripciones abiertas" : "Calendario"}</p>
        <h2 className="mt-2 text-3xl font-extrabold leading-tight lg:text-4xl">Calendario de cursos</h2>

        {/* Cómo inscribirse, en tres pasos */}
        <ol className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {PASOS.map((p) => (
            <li key={p.n} className="flex gap-3 rounded-sm bg-white/[0.06] p-4 ring-1 ring-white/10">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary text-sm font-extrabold text-primary">{p.n}</span>
              <span>
                <span className="block font-extrabold leading-snug">{p.t}</span>
                <span className="mt-0.5 block text-sm leading-relaxed text-white/70">{p.d}</span>
              </span>
            </li>
          ))}
        </ol>

        {meses.length > 0 ? (
          <div className="mt-10 space-y-8">
            {meses.map((m) => (
              <div key={m.mes}>
                <h3 className="border-b border-white/15 pb-2 text-sm font-bold uppercase tracking-widest text-secondary">{m.mes}</h3>
                <ul className="mt-4 space-y-3">
                  {m.grupos.map((g) => {
                    const { dia, mes } = diaMes(g);
                    const tecnica = TECNICAS.find((t) => t.clave === extraDe(g.curso)?.tecnica)?.nombre;
                    const lleno = lugaresDe(g)?.lleno ?? false;
                    return (
                      <li key={`${g.curso}-${g.inicio}-${g.nivel ?? ""}`} className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-3 rounded-sm bg-white/[0.06] p-4 ring-1 ring-white/10 lg:grid-cols-[auto_minmax(0,1.4fr)_minmax(0,1fr)_auto] lg:gap-x-6 lg:p-5">
                        <span className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-sm bg-secondary text-primary">
                          <span className="text-2xl font-extrabold leading-none">{dia}</span>
                          <span className="text-xs font-bold uppercase">{mes}</span>
                        </span>
                        <div className="min-w-0">
                          {tecnica && <p className="text-[11px] font-bold uppercase tracking-widest text-white/50">{tecnica}</p>}
                          <p className="font-extrabold leading-snug">{[nombre.get(g.curso), g.nivel].filter(Boolean).join(" · ")}</p>
                          <p className="mt-1 text-sm text-white/70">{[fechaGrupo(g), g.horario, g.modalidad, g.sede, g.duracion].filter(Boolean).join(" · ")}</p>
                        </div>
                        <div className="col-span-2 lg:col-span-1">
                          <LugaresGrupo grupo={g} oscuro />
                        </div>
                        <Link prefetch={false}
                          href={`/cursos/${g.curso}?grupo=${g.inicio}#grupos`}
                          className={`col-span-2 inline-flex items-center justify-center rounded-xs px-5 py-2.5 text-sm font-bold transition-colors lg:col-span-1 ${
                            lleno ? "border-2 border-white/40 text-white hover:bg-white hover:text-primary" : "bg-secondary text-primary hover:bg-white"
                          }`}
                        >
                          {lleno ? "Lista de espera" : "Apartar mi lugar"}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
            <p className="text-sm leading-relaxed text-white/60">
              ¿Son varios en tu equipo o no te acomoda ninguna fecha? Armamos el grupo en tu planta.{" "}
              <Link href="/contacto" prefetch={false} className="font-bold text-secondary underline underline-offset-4">Pide tu fecha</Link>.
            </p>
          </div>
        ) : (
          <div className="mt-8 rounded-sm bg-white/[0.06] p-6 ring-1 ring-white/10">
            <p className="text-lg font-extrabold">Estamos cerrando las fechas de los próximos grupos</p>
            <p className="mt-2 text-justify leading-relaxed text-white/70">
              Elige el curso que te interesa y anótate en su lista de espera: te avisamos en cuanto abra su grupo. Si son varios en tu equipo, lo armamos en tu planta en la fecha que te acomode.
            </p>
            <a href="#catalogo" className="mt-5 inline-flex items-center justify-center rounded-xs bg-secondary px-6 py-3 text-sm font-bold text-primary transition-colors hover:bg-white">
              Ver capacitaciones
            </a>
          </div>
        )}
      </div>
    </section>
  );
}

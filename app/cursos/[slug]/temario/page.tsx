import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import Image from "next/image";
import BotonImprimir from "@/components/atoms/BotonImprimir";
import { getCourseBySlug } from "@/lib/api/courses";
import { esNoEncontrado } from "@/lib/api/config";
import { FORMATOS, TECNICAS, extraDe, fechaGrupo, proximosGrupos } from "@/lib/cursos";
import { SITE_CONFIG } from "@/lib/constants";

/**
 * Hoja del temario de un curso, para imprimir o guardar como PDF
 * (Emiliano, 2026-10-04). Se abre desde la ficha del curso. Trae los datos
 * del curso, las próximas fechas, el temario, lo que se aprende, los
 * requisitos y el contacto. No se indexa.
 *
 * Rehecha el 2026-12-18: el menú fijo tapaba el encabezado y el logo blanco
 * no se veía sobre la hoja blanca. Ahora es una hoja con encabezado oscuro,
 * separada del menú, y al imprimir sale sola, sin menú ni pie.
 */

interface Props {
  params: Promise<{ slug: string }>;
}

// Desde el caché, rehecho cada hora, como la ficha del curso (2026-11-15). []
// para no pedirle cada curso al CMS en el build; se genera con el primer
// visitante.
export const revalidate = 3600;

export function generateStaticParams() {
  return [];
}

function lista(v: unknown): string[] {
  if (Array.isArray(v)) return v.filter((x): x is string => typeof x === "string" && x.trim() !== "");
  if (typeof v === "string" && v.trim()) return v.split(/\n+/).map((x) => x.trim()).filter(Boolean);
  return [];
}

/**
 * Separa un tema en título y detalle. Acepta "Título: detalle" (como se
 * escribe en data/cursos-extra.json) y "Título (detalle)." (como viene del
 * CMS). Si no trae ninguno de los dos, todo es título.
 */
function tema(texto: string): { titulo: string; detalle?: string } {
  const limpio = texto.trim();
  const dosPuntos = limpio.match(/^([^:.]{3,70}):\s+(.+)$/);
  if (dosPuntos) return { titulo: dosPuntos[1], detalle: dosPuntos[2] };
  const parentesis = limpio.replace(/\.$/, "").match(/^([^(]{3,70}?)\s*\((.+)\)$/);
  if (parentesis) {
    const d = parentesis[2];
    return { titulo: parentesis[1], detalle: `${d.charAt(0).toUpperCase()}${d.slice(1)}.` };
  }
  return { titulo: limpio.replace(/\.$/, "") };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  try {
    const curso = await getCourseBySlug(slug);
    return { title: `Temario de ${curso.name}`, robots: { index: false, follow: false } };
  } catch (error) {
    // Un fallo pasajero del CMS se relanza para no guardar en caché un título
    // genérico (2026-11-15); solo el 404 real cae aquí.
    if (!esNoEncontrado(error)) throw error;
    return { title: "Temario", robots: { index: false, follow: false } };
  }
}

const TITULO = "text-xs font-bold uppercase tracking-[0.18em] text-secondary-dark";

export default async function TemarioPage({ params }: Props) {
  const { slug } = await params;
  let curso;
  try {
    curso = await getCourseBySlug(slug);
  } catch (error) {
    // notFound() solo con un 404 real del CMS (2026-11-15); timeout, 429 o red
    // se relanzan para no dar un 404 falso.
    if (!esNoEncontrado(error)) throw error;
    notFound();
  }
  const x = extraDe(curso.slug);
  const formato = x ? FORMATOS[x.formato] : null;
  const tecnica = x ? TECNICAS.find((t) => t.clave === x.tecnica) : null;
  const temario = (x?.temario?.length ? x.temario : lista(curso.syllabus)).map(tema);
  const aprenderas = x?.aprenderas?.length ? x.aprenderas : lista(curso.specific_objectives);
  const podras = x?.podras ?? [];
  const requisitos = lista(curso.requirements);
  const grupos = proximosGrupos(curso.slug).slice(0, 4);
  const norma = curso.reference_norm ? `ISO ${curso.reference_norm.replace(/^ISO\s*/i, "")}` : "";
  const datos = [
    ["Formato", formato?.nombre ?? curso.category?.name ?? ""],
    ["Técnica", tecnica?.nombre ?? ""],
    ["Norma", norma],
    ["Categoría", x?.nivel ?? ""],
    ["Modalidad", x?.modalidad || curso.modality || ""],
    ["Duración", x?.duracion || (curso.duration ? `${curso.duration} horas` : "")],
  ].filter((d) => d[1]);
  const whatsapp = `https://wa.me/${SITE_CONFIG.contact.whatsapp}?text=${encodeURIComponent(`Hola, me interesa el curso ${curso.name}.`)}`;

  return (
    <main className="temario bg-slate-100 px-4 pt-36 pb-16 text-primary sm:pt-40 print:bg-white print:p-0">
      {/* Al imprimir, solo la hoja: el menú, el pie y el botón de WhatsApp del layout se ocultan */}
      <style>{`@page { size: A4; margin: 10mm 0; } @page :first { margin-top: 0; } @media print { body * { visibility: hidden; } .hoja-temario, .hoja-temario * { visibility: visible; } .hoja-temario { position: absolute; left: 0; top: 0; width: 100%; -webkit-print-color-adjust: exact; print-color-adjust: exact; } .hoja-temario .no-partir { break-inside: avoid; } }`}</style>

      <div className="mx-auto mb-5 flex max-w-4xl flex-wrap items-center justify-between gap-3 print:hidden">
        <Link prefetch={false} href={`/cursos/${curso.slug}`} className="text-sm font-bold text-primary underline-offset-4 hover:underline">
          Volver a la ficha del curso
        </Link>
        <BotonImprimir />
      </div>

      <article className="hoja-temario mx-auto max-w-4xl overflow-hidden rounded-sm bg-white shadow-xl print:max-w-none print:rounded-none print:shadow-none">
        <header className="relative overflow-hidden bg-primary px-7 pt-7 pb-9 text-white sm:px-12 sm:pt-9 sm:pb-11">
          <div aria-hidden className="pointer-events-none absolute -top-24 -right-20 h-72 w-72 rounded-full border-[28px] border-white/5" />
          <div aria-hidden className="pointer-events-none absolute -right-4 -bottom-32 h-64 w-64 rounded-full border-[22px] border-secondary/15" />
          <div className="relative flex items-center justify-between gap-6">
            <Image src="/images/logo-diapsa.webp" alt="Grupo DIAPSA" width={160} height={48} className="h-10 w-auto sm:h-11" />
            <p className="shrink-0 rounded-full border border-white/25 px-4 py-1.5 text-[11px] font-bold tracking-[0.2em] uppercase">
              Temario{formato && <span className="hidden sm:inline"> · {formato.nombre}</span>}
            </p>
          </div>
          <h1 className="relative mt-9 max-w-2xl text-3xl leading-tight font-extrabold sm:text-4xl">{curso.name}</h1>
          <div aria-hidden className="relative mt-5 h-1 w-16 bg-secondary" />
          {curso.objective && <p className="relative mt-5 max-w-2xl text-base leading-relaxed text-white/85">{curso.objective}</p>}
        </header>

        {datos.length > 0 && (
          <dl className="grid grid-cols-2 bg-slate-50 sm:grid-cols-3">
            {datos.map(([k, v]) => (
              <div key={k} className="border-r border-b border-slate-200 px-7 py-4 sm:px-8">
                <dt className="text-[11px] font-bold tracking-widest text-tertiary uppercase">{k}</dt>
                <dd className="mt-0.5 font-bold">{v}</dd>
              </div>
            ))}
          </dl>
        )}

        <div className="space-y-10 px-7 py-9 sm:px-12 sm:py-11">
          {grupos.length > 0 && (
            <section className="no-partir">
              <h2 className={TITULO}>{grupos.length > 1 ? "Próximas fechas" : "Próxima fecha"}</h2>
              <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                {grupos.map((g) => (
                  <li key={`${g.inicio}-${g.nivel ?? ""}`} className="rounded-sm border-l-4 border-secondary bg-primary px-5 py-4 text-white">
                    {g.nivel && <p className="text-[11px] font-bold tracking-widest text-secondary uppercase">{g.nivel}</p>}
                    <p className="text-lg leading-snug font-extrabold">{fechaGrupo(g)}</p>
                    <p className="mt-0.5 text-sm text-white/80">{[g.horario, g.modalidad, g.sede].filter(Boolean).join(" · ")}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {curso.description && (
            <section className="no-partir">
              <h2 className={TITULO}>De qué se trata</h2>
              <p className="mt-3 text-justify leading-relaxed text-slate-700">{curso.description}</p>
            </section>
          )}

          {temario.length > 0 && (
            <section>
              <h2 className={TITULO}>Contenido</h2>
              <ol className="mt-3 grid gap-3 sm:grid-cols-2">
                {temario.map((t, i) => (
                  <li key={`${i}-${t.titulo}`} className="no-partir flex gap-4 rounded-sm border border-slate-200 bg-slate-50 px-5 py-4">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-extrabold text-secondary">{i + 1}</span>
                    <div>
                      <h3 className="leading-snug font-bold">{t.titulo}</h3>
                      {t.detalle && <p className="mt-1 text-sm leading-relaxed text-slate-600">{t.detalle}</p>}
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {(aprenderas.length > 0 || podras.length > 0) && (
            <div className="grid gap-8 sm:grid-cols-2">
              {[
                { titulo: "Qué vas a aprender", items: aprenderas },
                { titulo: "Al terminar podrás", items: podras },
              ]
                .filter((b) => b.items.length > 0)
                .map((b) => (
                  <section key={b.titulo} className="no-partir">
                    <h2 className={TITULO}>{b.titulo}</h2>
                    <ul className="mt-3 space-y-2.5">
                      {b.items.map((a) => (
                        <li key={a} className="flex gap-3 text-sm leading-relaxed text-slate-700">
                          <span aria-hidden className="mt-[0.45rem] h-2 w-2 shrink-0 rounded-full bg-secondary" />
                          <span>{a}</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
            </div>
          )}

          {curso.methodology && (
            <section className="no-partir">
              <h2 className={TITULO}>Cómo se imparte</h2>
              <p className="mt-3 text-justify leading-relaxed text-slate-700">{curso.methodology}</p>
            </section>
          )}

          {(requisitos.length > 0 || curso.certification) && (
            <section className="no-partir rounded-sm border border-slate-200 px-5 py-5">
              <h2 className={TITULO}>Requisitos y certificación</h2>
              {requisitos.length > 0 && (
                <ul className="mt-3 space-y-2">
                  {requisitos.map((r) => (
                    <li key={r} className="flex gap-3 text-sm leading-relaxed text-slate-700">
                      <span aria-hidden className="mt-[0.45rem] h-2 w-2 shrink-0 rounded-full bg-secondary" />
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              )}
              {curso.certification && <p className="mt-3 text-sm leading-relaxed text-slate-700">{curso.certification}</p>}
            </section>
          )}
        </div>

        <footer className="no-partir bg-primary px-7 py-7 text-white sm:px-12">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="text-xl font-extrabold">Aparta tu lugar o pídelo para tu equipo</p>
              <p className="mt-1 text-sm text-white/80">Fechas, costo e inscripción, o el curso en tu planta.</p>
            </div>
            <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="rounded-xs bg-secondary px-5 py-2.5 font-bold text-primary transition-colors hover:bg-white print:hidden">
              Escribir por WhatsApp
            </a>
          </div>
          <p className="mt-5 border-t border-white/15 pt-4 text-sm leading-relaxed text-white/85">
            <span className="font-bold text-white">{SITE_CONFIG.contact.phone}</span> · {SITE_CONFIG.contact.email} · {SITE_CONFIG.baseUrl.replace(/^https?:\/\//, "")}/cursos/{curso.slug}
          </p>
        </footer>
      </article>
    </main>
  );
}

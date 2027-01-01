import { notFound } from "next/navigation";
import { PORTADAS_CASOS } from "@/lib/portadas-casos";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import JsonLd, { createBreadcrumbSchema } from "@/components/atoms/JsonLd";
import { esNoEncontrado, getStorageUrl } from "@/lib/api/config";
import { getSuccessCaseBySlug, getSuccessCases } from "@/lib/api/posts";
import { cifrasClave, enParrafos, oraciones, partirCifra, promedioPorHallazgoCritico } from "@/lib/casos";
import { extraDelCaso } from "@/lib/casos-extra";
import { AreasDelCaso, BarraReduccion, BarraReparto, BarrasAntesDespues, EvolucionAnual } from "@/components/organisms/CasoGraficas";
import CasoPlanta3D from "@/components/organisms/CasoPlanta3D";
import type { SuccessCase } from "@/types/post";
import { formatDate } from "@/lib/utils/formatDate";
import ContactForm from "@/components/organisms/ContactForm";
import { SITE_CONFIG } from "@/lib/constants";

interface SuccessCasePageProps {
    params: Promise<{ slug: string }>;
}

// El caso se sirve desde el caché y se rehace cada hora, como la portada y
// /servicios (2026-11-15): sin generateStaticParams Next lo marcaba dinámico
// (ƒ) y cada visita tardaba 0.6 a 1.2 s. Devuelve [] para no pedirle cada caso
// al CMS en el build (limita peticiones, 429); se genera con el primer
// visitante y las siguientes visitas salen del caché.
export const revalidate = 3600;

export function generateStaticParams() {
    return [];
}

/**
 * Ficha de un caso de éxito, rehecha el 2026-12-22 a petición de Emiliano
 * ("mejorar el diseño y cuerpo de los casos de éxito").
 *
 * Cómo estaba: un encabezado genérico de media pantalla, una franja de
 * "contáctanos" antes de haber leído nada, las cifras hasta el fondo y cada
 * campo del CMS como un bloque de texto del mismo peso. Cómo queda: la foto y
 * el título arriba, las cifras del caso en una franja justo debajo (es lo que
 * la gente viene a ver), la historia en cuatro pasos numerados y, a un lado,
 * la ficha técnica con el botón de contacto siempre a la vista.
 *
 * Todo el texto y todas las cifras salen del CMS: aquí solo se ordenan y se
 * parten los textos largos en párrafos (lib/casos.ts). Si un campo viene
 * vacío, su parte no se dibuja.
 */

const COLUMNAS_CIFRAS: Record<number, string> = {
    1: "lg:grid-cols-1",
    2: "lg:grid-cols-2",
    3: "lg:grid-cols-3",
    4: "lg:grid-cols-4",
};

function Flecha() {
    return (
        <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
    );
}

/** Una cifra del caso, con la unidad (USD) más chica que el número. */
function Cifra({ numero, grande = false }: { numero: string; grande?: boolean }) {
    const { valor, unidad } = partirCifra(numero);
    return (
        <span className={`font-extrabold leading-none text-secondary ${grande ? "text-2xl sm:text-3xl" : "text-2xl"}`}>
            {valor}
            {/* El espacio deja que la unidad baje de renglón si la cifra es larga y la columna angosta */}
            {unidad && <> <span className={`font-bold ${grande ? "text-sm sm:text-base" : "text-sm"}`}>{unidad}</span></>}
        </span>
    );
}

/** Un paso de la historia: número, nombre corto y título. */
function Paso({
    id,
    numero,
    antetitulo,
    titulo,
    children,
}: {
    id: string;
    numero: string;
    antetitulo: string;
    titulo: string;
    children: ReactNode;
}) {
    return (
        <section id={id} className="scroll-mt-28 border-t border-gray-200 pt-8 first:border-t-0 first:pt-0 lg:pt-10">
            <p className="flex items-center gap-3 text-xs font-bold uppercase tracking-widest text-secondary-dark">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-[11px] text-white">{numero}</span>
                {antetitulo}
            </p>
            <h2 className="mt-3 text-2xl font-extrabold leading-tight text-primary lg:text-3xl">{titulo}</h2>
            <div className="mt-5">{children}</div>
        </section>
    );
}

/** Otro caso, al pie de la ficha. */
function OtroCaso({ caso }: { caso: SuccessCase }) {
    const portada = (PORTADAS_CASOS[caso.slug]?.src ?? getStorageUrl(caso.cover_image)) || "/images/fondo-mantenimiento.webp";
    const cifras = cifrasClave(caso, 2);
    return (
        <Link
            prefetch={false}
            href={`/casos-exito/${caso.slug}`}
            className="group grid overflow-hidden rounded-sm bg-white shadow-sm ring-1 ring-black/5 transition-shadow hover:shadow-xl sm:grid-cols-[11rem_minmax(0,1fr)]"
        >
            <div className="relative min-h-40 bg-gray-100">
                <Image
                    src={portada}
                    alt=""
                    fill
                    sizes="(min-width: 640px) 176px, 100vw"
                    className={`object-cover transition-transform duration-500 group-hover:scale-105 ${PORTADAS_CASOS[caso.slug]?.posicion ?? ""}`}
                />
            </div>
            <div className="flex flex-col p-5">
                <p className="text-[11px] font-bold uppercase tracking-widest text-secondary-dark">{caso.success_case.industry}</p>
                <h3 className="mt-1.5 text-lg font-extrabold leading-snug text-primary">{caso.title}</h3>
                {cifras.length > 0 && (
                    <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-3">
                        {cifras.map((m) => (
                            <div key={m.label} className="flex flex-col-reverse">
                                <dt className="mt-1 text-xs leading-snug text-tertiary">{m.label}</dt>
                                <dd><Cifra numero={m.number} /></dd>
                            </div>
                        ))}
                    </dl>
                )}
                <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-bold text-primary group-hover:text-secondary-dark">
                    Ver el caso <Flecha />
                </span>
            </div>
        </Link>
    );
}

export async function generateMetadata({
    params,
}: SuccessCasePageProps): Promise<Metadata> {
    const { slug } = await params;

    try {
        const caso = await getSuccessCaseBySlug(slug);

        const keywords = [
            caso.success_case.industry,
            caso.success_case.service,
            "caso de exito",
            "mantenimiento predictivo",
            "monitoreo de condicion",
            "servicios de mantenimiento",
            "confiabilidad industrial",
            "mantenimiento predictivo Latinoamérica",
            "DIAPSA",
            "resultados",
        ];

        return {
            title: caso.seo.title,
            description: caso.seo.description,
            keywords,
            alternates: { canonical: `${SITE_CONFIG.baseUrl}/casos-exito/${slug}` },
            openGraph: {
                title: caso.seo.title,
                description: caso.seo.description,
                url: `${SITE_CONFIG.baseUrl}/casos-exito/${slug}`,
                type: "article",
            },
        };
    } catch (error) {
        // Solo un 404 real del CMS es "no encontrado" (2026-11-15); un timeout o
        // un 429 se relanza para que ese título no se quede guardado en caché.
        if (!esNoEncontrado(error)) throw error;
        return {
            title: "Caso de éxito no encontrado"
        };
    }
}

export default async function CasoExitoDetailPage({
    params,
}: SuccessCasePageProps) {
    const { slug } = await params;

    let caso;
    try {
        caso = await getSuccessCaseBySlug(slug);
    } catch (error) {
        // notFound() solo si el CMS dice 404 (2026-11-15); con cualquier otro
        // error Next sigue sirviendo la versión en caché o da un 5xx que Google
        // reintenta, nunca un 404 falso.
        if (!esNoEncontrado(error)) throw error;
        notFound();
    }

    const sc = caso.success_case;
    const coverImage = (PORTADAS_CASOS[caso.slug]?.src ?? getStorageUrl(caso.cover_image)) || "/images/fondo-mantenimiento.webp";
    const posicionPortada = PORTADAS_CASOS[caso.slug]?.posicion ?? "";
    const publishedAt = formatDate(caso.published_at);
    const metricas = (sc.metrics ?? []).slice(0, 4);
    const etapas = sc.stages ?? [];
    const porCritico = promedioPorHallazgoCritico(caso);

    // Lo que ilustra el caso (fotos de las etapas y gráficas). Las cifras del
    // CMS se dibujan solas: el reparto de hallazgos y cada porcentaje de
    // reducción. Si el caso trae sus cifras por año, esas mandan.
    const extra = extraDelCaso(caso.slug);
    const entero = (texto: string) => Number(texto.replace(/,/g, ""));
    const soloNumero = (m: { number: string }) => /^[\d,]+$/.test(m.number.trim());
    const totalHallazgos = metricas.find((m) => /hallazgos totales/i.test(m.label) && soloNumero(m));
    const hallazgosCriticos = metricas.find((m) => /hallazgos cr[ií]ticos/i.test(m.label) && soloNumero(m));
    const reducciones = extra.antesDespues
        ? []
        : metricas
              .filter((m) => /reducci[oó]n/i.test(m.label) && /^\d+(\.\d+)?\s*%$/.test(m.number.trim()))
              .map((m) => ({ etiqueta: m.label, porcentaje: parseFloat(m.number) }));
    const hayGraficas = Boolean(extra.evolucion || extra.antesDespues || (totalHallazgos && hallazgosCriticos) || reducciones.length);

    // La introducción: la primera oración en grande y el resto en párrafos.
    const [entrada, ...restoIntro] = oraciones(sc.introduction);
    const parrafosIntro = enParrafos(restoIntro);
    const parrafosConclusion = enParrafos(oraciones(sc.conclusion));

    // Los otros casos, al pie. Si el CMS no responde, la ficha sale sin ellos.
    const otros = (
        await getSuccessCases({ limit: 6 }).catch((error) => {
            console.error("[casos-exito] No se pudieron cargar los otros casos:", error);
            return [] as SuccessCase[];
        })
    )
        .filter((c) => c.slug !== caso.slug)
        .slice(0, 2);

    const whatsapp = `https://wa.me/${SITE_CONFIG.contact.whatsapp}?text=${encodeURIComponent(
        `Hola, vi en su sitio el caso de ${sc.industry.toLowerCase()} y quiero revisar algo parecido en mi planta`,
    )}`;

    const ficha = [
        { dato: "Industria", valor: sc.industry },
        { dato: "Servicio", valor: sc.service },
        { dato: "Metodología", valor: sc.methodology_name },
        { dato: "Publicado", valor: publishedAt },
    ].filter((f): f is { dato: string; valor: string } => Boolean(f.valor));

    const breadcrumbItems = [
        { name: "Inicio", url: "/" },
        { name: "Casos de éxito", url: "/casos-exito" },
        { name: caso.title, url: `/casos-exito/${slug}` },
    ];
    const breadcrumbJsonLd = createBreadcrumbSchema(breadcrumbItems);
    const caseStudyJsonLd = {
        "@context": "https://schema.org",
        "@type": "Article",
        headline: caso.title,
        description: caso.seo.description,
        articleSection: "Casos de exito",
        keywords: [
            caso.success_case.industry,
            caso.success_case.service,
            "mantenimiento predictivo",
            "monitoreo de condicion",
            "servicios de mantenimiento",
            "confiabilidad industrial",
        ],
        author: {
            "@type": "Organization",
            name: "Grupo DIAPSA",
            url: "https://grupodiapsa.com",
        },
        publisher: {
            "@type": "Organization",
            name: "Grupo DIAPSA",
            logo: {
                "@type": "ImageObject",
                url: "https://grupodiapsa.com/images/logo-diapsa.webp",
            },
        },
        mainEntityOfPage: {
            "@type": "WebPage",
            "@id": `https://grupodiapsa.com/casos-exito/${slug}`,
        },
        inLanguage: "es-MX",
        about: [
            {
                "@type": "Thing",
                name: "Mantenimiento predictivo",
            },
            {
                "@type": "Thing",
                name: "Monitoreo de condición",
            },
            {
                "@type": "Thing",
                name: caso.title,
            },
        ],
    };

    return (
        <main className="bg-gray-50 text-primary">
            <JsonLd data={breadcrumbJsonLd} />
            <JsonLd data={caseStudyJsonLd} />

            {/* Encabezado: qué caso es y su foto. El menú flota encima, por eso el margen de arriba. */}
            <header className="relative overflow-hidden bg-primary text-white">
                <div
                    className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,255,255,0.10),transparent_60%)]"
                    aria-hidden="true"
                />
                <div className="relative mx-auto grid max-w-6xl grid-cols-1 gap-8 px-6 pb-24 pt-32 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:items-center lg:gap-12 lg:px-8 lg:pb-28 lg:pt-44">
                    <div>
                        <nav aria-label="Ruta de navegación">
                            <ol className="flex flex-wrap items-center gap-x-2 text-xs text-white/60">
                                <li><Link prefetch={false} href="/" className="hover:text-secondary">Inicio</Link></li>
                                <li aria-hidden="true">/</li>
                                <li><Link prefetch={false} href="/casos-exito" className="hover:text-secondary">Casos de éxito</Link></li>
                            </ol>
                        </nav>
                        <p className="mt-5 flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-widest">
                            <span className="rounded-full bg-secondary px-3 py-1 text-primary">{sc.industry}</span>
                            <span className="text-white/75">{sc.service}</span>
                        </p>
                        <h1 className="mt-4 text-3xl font-extrabold leading-tight sm:text-4xl lg:text-[2.6rem]">{caso.title}</h1>
                        {sc.challenge && (
                            <p className="mt-5 max-w-xl border-l-2 border-secondary pl-4 text-base leading-relaxed text-white/80 lg:text-lg">
                                {sc.challenge}
                            </p>
                        )}
                    </div>
                    <div className="relative aspect-[16/10] overflow-hidden rounded-sm shadow-2xl ring-1 ring-white/15 lg:aspect-[4/3]">
                        <Image
                            src={coverImage}
                            alt={`Trabajo de campo del caso: ${caso.title}`}
                            fill
                            priority
                            sizes="(min-width: 1024px) 416px, 100vw"
                            className={`object-cover ${posicionPortada}`}
                        />
                    </div>
                </div>
            </header>

            {/* Las cifras del caso, montadas sobre el borde del encabezado */}
            {metricas.length > 0 && (
                <section aria-label="Resultados en cifras" className="relative z-10 mx-auto -mt-14 max-w-6xl px-6 lg:px-8">
                    <dl
                        className={`grid grid-cols-2 gap-px overflow-hidden rounded-sm bg-gray-200 shadow-xl ring-1 ring-black/5 ${COLUMNAS_CIFRAS[metricas.length] ?? "lg:grid-cols-4"}`}
                    >
                        {metricas.map((m) => (
                            <div key={m.label} className="flex flex-col-reverse justify-end bg-white px-4 py-6 sm:px-6 lg:py-7">
                                <dt className="mt-2 text-sm leading-snug text-tertiary">{m.label}</dt>
                                <dd><Cifra numero={m.number} grande /></dd>
                            </div>
                        ))}
                    </dl>
                </section>
            )}

            <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-6 py-12 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start lg:gap-14 lg:px-8 lg:py-16">
                <article className="flex flex-col gap-8 lg:gap-10">
                    {entrada && (
                        <Paso id="punto-de-partida" numero="1" antetitulo="Punto de partida" titulo="Dónde estaba la planta">
                            <p className="text-lg font-semibold leading-relaxed text-primary lg:text-xl">{entrada}</p>
                            {parrafosIntro.map((t) => (
                                <p key={t.slice(0, 40)} className="mt-4 text-base leading-8 text-tertiary">{t}</p>
                            ))}
                        </Paso>
                    )}

                    {etapas.length > 0 && (
                        <Paso
                            id="que-hicimos"
                            numero="2"
                            antetitulo="Qué hicimos"
                            titulo={sc.methodology_name || sc.service}
                        >
                            <ol className={`grid grid-cols-1 gap-4 ${etapas.length > 1 ? "sm:grid-cols-2" : ""}`}>
                                {etapas.map((etapa, index) => (
                                    <li
                                        key={etapa.id || index}
                                        className="relative overflow-hidden rounded-sm bg-white p-6 shadow-sm ring-1 ring-black/5"
                                    >
                                        {extra.fotosEtapas?.[index] && (
                                            <div className="relative -mx-6 -mt-6 mb-5 aspect-[16/9] bg-gray-100">
                                                <Image
                                                    src={extra.fotosEtapas[index].src}
                                                    alt={extra.fotosEtapas[index].alt}
                                                    fill
                                                    sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
                                                    className="object-cover"
                                                />
                                                <span className="absolute left-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-secondary text-xs font-extrabold text-primary shadow">
                                                    {index + 1}
                                                </span>
                                            </div>
                                        )}
                                        {!extra.fotosEtapas?.[index] && (
                                            <span className="absolute right-4 top-2 text-5xl font-extrabold leading-none text-primary/5" aria-hidden="true">
                                                {String(index + 1).padStart(2, "0")}
                                            </span>
                                        )}
                                        <p className="text-[11px] font-bold uppercase tracking-widest text-secondary-dark">{etapa.stage_label}</p>
                                        <h3 className="mt-1.5 text-lg font-extrabold leading-snug text-primary">{etapa.title}</h3>
                                        <p className="mt-2 text-sm leading-7 text-tertiary">{etapa.description}</p>
                                    </li>
                                ))}
                            </ol>
                            {extra.fotosEtapas && (
                                <p className="mt-3 text-xs text-tertiary">
                                    Fotos de trabajo de campo de DIAPSA: muestran la técnica, no la planta de este caso.
                                </p>
                            )}
                        </Paso>
                    )}

                    {(sc.results || sc.economic_impact) && (
                        <Paso id="resultados" numero="3" antetitulo="Qué se logró" titulo="Resultados">
                            {sc.results && <p className="text-lg font-semibold leading-relaxed text-primary lg:text-xl">{sc.results}</p>}
                            {hayGraficas && (
                                <div className="mt-6 flex flex-col gap-4">
                                    {/* La planta en 3D, año por año. Debajo, plegada, la gráfica de
                                        columnas con el porcentaje de cada año (también es el respaldo
                                        si el navegador no puede con el 3D). */}
                                    {extra.evolucion && (
                                        <>
                                            <CasoPlanta3D {...extra.evolucion} respaldo={<EvolucionAnual {...extra.evolucion} />} />
                                            <details className="group rounded-sm bg-white shadow-sm ring-1 ring-black/5">
                                                <summary className="cursor-pointer list-none px-5 py-3 text-sm font-bold text-primary marker:hidden sm:px-6">
                                                    Ver el porcentaje de cada año en una gráfica
                                                    <span className="ml-1.5 inline-block transition-transform group-open:rotate-90" aria-hidden="true">›</span>
                                                </summary>
                                                <div className="px-1 pb-1">
                                                    <EvolucionAnual {...extra.evolucion} />
                                                </div>
                                            </details>
                                        </>
                                    )}
                                    {extra.antesDespues && (
                                        <BarrasAntesDespues titulo="Cuántas condiciones había y cuántas quedaron" items={extra.antesDespues} />
                                    )}
                                    {totalHallazgos && hallazgosCriticos && (
                                        <BarraReparto total={entero(totalHallazgos.number)} criticos={entero(hallazgosCriticos.number)} />
                                    )}
                                    {reducciones.map((r) => (
                                        <BarraReduccion key={r.etiqueta} {...r} />
                                    ))}
                                </div>
                            )}
                            {extra.areas && (
                                <div className="mt-6">
                                    <h3 className="mb-3 text-base font-extrabold text-primary">Cómo quedó cada área</h3>
                                    <AreasDelCaso areas={extra.areas} />
                                </div>
                            )}
                            {sc.economic_impact && (
                                <div className="mt-6 rounded-sm bg-primary p-6 text-white lg:p-7">
                                    <p className="text-[11px] font-bold uppercase tracking-widest text-secondary">Impacto económico</p>
                                    <p className="mt-2 text-base leading-relaxed lg:text-lg">{sc.economic_impact}</p>
                                    {/* Con qué valor por falla se estimó el ahorro (texto original del caso) */}
                                    {extra.valuacion && (
                                        <div className="mt-5 border-t border-white/15 pt-5">
                                            <p className="text-sm leading-relaxed text-white/75">{extra.valuacion.texto}</p>
                                            <dl className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                                                {extra.valuacion.valores.map((v) => (
                                                    <div key={v.texto} className="flex flex-col-reverse rounded-sm border border-white/10 bg-white/5 p-4">
                                                        <dt className="mt-1.5 text-sm leading-snug text-white/80">{v.texto}</dt>
                                                        <dd><Cifra numero={v.valor} grande /></dd>
                                                    </div>
                                                ))}
                                            </dl>
                                        </div>
                                    )}
                                    {/* Cuánto vale en promedio cada hallazgo crítico, con la división a la vista */}
                                    {porCritico && (
                                        <div className="mt-5 flex flex-wrap items-end gap-x-6 gap-y-2 border-t border-white/15 pt-5">
                                            <p className="flex flex-col-reverse">
                                                <span className="mt-1.5 text-sm font-bold text-white">Ahorro promedio por hallazgo crítico</span>
                                                <Cifra numero={[porCritico.valor, porCritico.unidad].filter(Boolean).join(" ")} grande />
                                            </p>
                                            <p className="text-xs leading-relaxed text-white/60">
                                                {porCritico.total} entre {porCritico.hallazgos} hallazgos críticos
                                            </p>
                                        </div>
                                    )}
                                </div>
                            )}
                        </Paso>
                    )}

                    {parrafosConclusion.length > 0 && (
                        <Paso id="conclusion" numero="4" antetitulo="Conclusión" titulo="Qué deja este caso">
                            {parrafosConclusion.map((t, n) => (
                                <p key={t.slice(0, 40)} className={`text-base leading-8 text-tertiary ${n > 0 ? "mt-4" : ""}`}>{t}</p>
                            ))}
                        </Paso>
                    )}

                    <Link
                        prefetch={false}
                        href="/casos-exito"
                        className="inline-flex items-center gap-2 self-start text-sm font-bold text-primary transition-colors hover:text-secondary-dark"
                    >
                        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                        Volver a casos de éxito
                    </Link>
                </article>

                {/* A un lado: la ficha del caso y cómo pedir algo parecido */}
                <aside className="flex flex-col gap-5 lg:sticky lg:top-28">
                    <div className="rounded-sm bg-white p-6 shadow-sm ring-1 ring-black/5">
                        <p className="text-[11px] font-bold uppercase tracking-widest text-secondary-dark">Ficha del caso</p>
                        <dl className="mt-3 divide-y divide-gray-100">
                            {ficha.map((f) => (
                                <div key={f.dato} className="py-3">
                                    <dt className="text-xs text-tertiary">{f.dato}</dt>
                                    <dd className="mt-0.5 text-sm font-bold leading-snug text-primary">{f.valor}</dd>
                                </div>
                            ))}
                        </dl>
                    </div>
                    <div className="rounded-sm bg-primary p-6 text-white shadow-xl">
                        <h2 className="text-xl font-extrabold leading-snug">
                            ¿Tu planta se <span className="text-secondary">parece a esta?</span>
                        </h2>
                        <p className="mt-2 text-sm leading-relaxed text-white/75">
                            Cuéntanos qué equipos te preocupan y te decimos por dónde empezar.
                        </p>
                        <Link
                            prefetch={false}
                            href="#contacto"
                            className="mt-5 flex items-center justify-center gap-2 rounded-xs bg-secondary px-5 py-3 text-sm font-bold text-primary transition-colors hover:bg-white"
                        >
                            Solicitar revisión técnica <Flecha />
                        </Link>
                        <a
                            href={whatsapp}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-3 flex items-center justify-center rounded-xs border border-white/40 px-5 py-3 text-sm font-bold text-white transition-colors hover:border-secondary hover:text-secondary"
                        >
                            Escribir por WhatsApp
                        </a>
                    </div>
                </aside>
            </div>

            {otros.length > 0 && (
                <section className="border-t border-gray-200 bg-white py-12 lg:py-16" aria-labelledby="otros-casos">
                    <div className="mx-auto max-w-6xl px-6 lg:px-8">
                        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
                            <h2 id="otros-casos" className="text-2xl font-extrabold text-primary lg:text-3xl">
                                Otros casos <span className="text-secondary">documentados</span>
                            </h2>
                            <Link
                                prefetch={false}
                                href="/casos-exito"
                                className="inline-flex items-center gap-1.5 text-sm font-bold text-primary underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary-dark"
                            >
                                Ver todos <Flecha />
                            </Link>
                        </div>
                        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                            {otros.map((c) => (
                                <OtroCaso key={c.id} caso={c} />
                            ))}
                        </div>
                    </div>
                </section>
            )}

            <section id="contacto" className="scroll-mt-24">
                <ContactForm />
            </section>
        </main>
    );
}

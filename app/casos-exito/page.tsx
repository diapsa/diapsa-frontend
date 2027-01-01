import type { Metadata } from "next";
import { PORTADAS_CASOS } from "@/lib/portadas-casos";
import Image from "next/image";
import Link from "next/link";
import PageHeader from "@/components/organisms/PageHeader";
import JsonLd, { createBreadcrumbSchema } from "@/components/atoms/JsonLd";
import Pagination from "@/components/molecules/Pagination";
import { getStorageUrl } from "@/lib/api/config";
import { getPaginatedSuccessCases } from "@/lib/api/posts";
import { cifrasClave, partirCifra } from "@/lib/casos";
import type { SuccessCase } from "@/types/post";

export const dynamic = "force-dynamic";

const SUCCESS_CASES_PER_PAGE = 9;

type CasosExitoPageProps = {
    searchParams?: Promise<{
        page?: string | string[];
    }>;
};

export const metadata: Metadata = {
    title: "Casos de éxito en mantenimiento predictivo",
    description:
        "Fallas detectadas antes del paro en plantas de México y Latinoamérica: qué se encontró, con qué técnica y qué se evitó. Casos reales de monitoreo.",
    keywords: [
        "casos de éxito mantenimiento predictivo",
        "mantenimiento predictivo",
        "monitoreo de condición",
        "servicios de mantenimiento",
        "resultados mantenimiento industrial",
        "casos de éxito monitoreo de condición",
        "ahorro mantenimiento predictivo",
        "mantenimiento predictivo Latinoamérica",
    ],
    alternates: {
        canonical: "/casos-exito",
    },
    openGraph: {
        title: "Casos de Éxito en Mantenimiento Predictivo | Grupo DIAPSA",
        description:
            "Resultados reales de mantenimiento predictivo, monitoreo de condición y confiabilidad industrial con Grupo DIAPSA.",
        url: "/casos-exito",
        type: "website",
    },
};

/**
 * Tarjeta de un caso en el listado (rehecha el 2026-12-22, junto con la ficha
 * del caso). Antes era una fila con foto, título, servicio y tres renglones
 * de introducción: no decía qué se logró. Ahora lleva el reto en una frase y
 * las dos cifras que más dicen del caso (lib/casos.ts decide cuáles), que es
 * por lo que alguien abre un caso. Las cifras y los textos son los del CMS.
 */
function SuccessCaseCard({ successCase }: { successCase: SuccessCase }) {
    const detail = successCase.success_case;
    const coverImage = (PORTADAS_CASOS[successCase.slug]?.src ?? getStorageUrl(successCase.cover_image)) || "/images/fondo-mantenimiento.webp";
    const cifras = cifrasClave(successCase, 2);
    const href = `/casos-exito/${successCase.slug}`;

    return (
        <article className="group relative flex flex-col overflow-hidden rounded-sm bg-white shadow-sm ring-1 ring-black/5 transition-shadow duration-300 hover:shadow-xl">
            <div className="relative aspect-[16/10] overflow-hidden bg-gray-100">
                <Image
                    src={coverImage}
                    alt={`Trabajo de campo del caso: ${successCase.title}`}
                    fill
                    className={`object-cover transition-transform duration-500 group-hover:scale-105 ${PORTADAS_CASOS[successCase.slug]?.posicion ?? ""}`}
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 400px"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-primary/70 via-transparent to-transparent" />
                <span className="absolute bottom-4 left-4 rounded-full bg-secondary px-3 py-1 text-xs font-bold text-primary">
                    {detail.industry}
                </span>
            </div>

            <div className="flex flex-1 flex-col p-6">
                <p className="text-[11px] font-bold uppercase tracking-widest text-secondary-dark">{detail.service}</p>
                <h2 className="mt-2 text-xl font-extrabold leading-snug text-primary">
                    {/* El enlace cubre toda la tarjeta */}
                    <Link prefetch={false} href={href} className="after:absolute after:inset-0">
                        {successCase.title}
                    </Link>
                </h2>
                <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-tertiary">
                    {detail.challenge || detail.introduction || successCase.excerpt}
                </p>

                {cifras.length > 0 && (
                    <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-gray-100 pt-5">
                        {cifras.map((m) => {
                            const { valor, unidad } = partirCifra(m.number);
                            return (
                                <div key={m.label} className="flex flex-col-reverse justify-end">
                                    <dt className="mt-1.5 text-xs leading-snug text-tertiary">{m.label}</dt>
                                    <dd className="text-2xl font-extrabold leading-none text-secondary">
                                        {valor}
                                        {unidad && <span className="ml-1 text-xs font-bold">{unidad}</span>}
                                    </dd>
                                </div>
                            );
                        })}
                    </dl>
                )}

                <span className="mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-bold text-primary transition-colors group-hover:text-secondary-dark">
                    Ver el caso completo
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                    </svg>
                </span>
            </div>
        </article>
    );
}

function getPageParam(page?: string | string[]) {
    const rawPage = Array.isArray(page) ? page[0] : page;
    const parsedPage = Number(rawPage);

    if (!Number.isInteger(parsedPage) || parsedPage < 1) {
        return 1;
    }

    return parsedPage;
}

export default async function CasosExitoPage({ searchParams }: CasosExitoPageProps) {
    const params = await searchParams;
    const requestedPage = getPageParam(params?.page);
    // Si el CMS no responde, la página carga vacía en vez de devolver un 500.
    const casosResponse = await getPaginatedSuccessCases({
        page: requestedPage,
        perPage: SUCCESS_CASES_PER_PAGE,
    }).catch((error) => {
        console.error("[casos-exito] No se pudo cargar el listado:", error);
        return null;
    });
    const casosExito = casosResponse?.data ?? [];
    const meta = casosResponse?.meta ?? {
        current_page: requestedPage,
        from: 0,
        last_page: 1,
        per_page: SUCCESS_CASES_PER_PAGE,
        to: 0,
        total: 0,
    };

    const breadcrumbJsonLd = createBreadcrumbSchema([
        { name: "Inicio", url: "/" },
        { name: "Casos de Éxito", url: "/casos-exito" },
    ]);

    const itemListJsonLd = {
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: "Casos de éxito de mantenimiento predictivo",
        description:
            "Resultados de mantenimiento predictivo, monitoreo de condición y confiabilidad industrial implementados por Grupo DIAPSA.",
        itemListElement: casosExito.map((caso, index) => ({
            "@type": "ListItem",
            position: (meta.from || 1) + index,
            url: `https://grupodiapsa.com/casos-exito/${caso.slug}`,
            name: caso.title,
            description: caso.seo?.description || caso.excerpt,
        })),
    };

    return (
        <main>
            <JsonLd data={breadcrumbJsonLd} />
            <JsonLd data={itemListJsonLd} />

            <PageHeader
                title="Casos de Éxito"
                subtitle="Proyectos realizados por Grupo DIAPSA y resultados obtenidos en activos industriales críticos"
            />

            <section className="w-full bg-gray-50 py-14 lg:py-20">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="mb-10 max-w-3xl">
                        <h2 className="text-3xl lg:text-4xl font-extrabold text-primary mb-3 leading-tight">
                            Qué se encontró y <span className="text-secondary">qué se evitó</span>
                        </h2>
                        <p className="text-tertiary text-lg leading-relaxed">
                            Proyectos de nuestro equipo en planta: el reto, la técnica que se usó y el
                            resultado, con sus cifras.
                        </p>
                    </div>

                    {casosExito.length > 0 ? (
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                            {casosExito.map((caso) => (
                                <SuccessCaseCard key={caso.id} successCase={caso} />
                            ))}
                        </div>
                    ) : (
                        <div className="bg-white rounded-sm border border-gray-100 p-8 text-center shadow-sm">
                            <h3 className="text-xl font-bold text-primary mb-3">
                                Casos de éxito en preparación
                            </h3>
                            <p className="text-tertiary text-base leading-relaxed max-w-2xl mx-auto">
                                Estamos documentando nuevos resultados para compartirlos aquí.
                            </p>
                        </div>
                    )}

                    <Pagination
                        basePath="/casos-exito"
                        currentPage={meta.current_page}
                        totalPages={meta.last_page}
                    />
                </div>
            </section>

            <section className="w-full py-20 lg:py-28 px-6 relative overflow-hidden bg-primary">
                <Image
                    src="/images/monitoreo-continuo/factory.jpeg"
                    alt=""
                    fill
                    className="object-cover"
                    sizes="100vw"
                />
                <div className="absolute inset-0 bg-primary/80" />
                <div className="absolute top-1/4 left-1/3 w-150 h-150 bg-secondary/8 rounded-full blur-3xl pointer-events-none" />

                <div className="max-w-4xl mx-auto text-center relative z-10">
                    <h2 className="text-3xl lg:text-4xl font-extrabold text-white mb-4 leading-tight">
                        ¿Listo para construir tu próximo <span className="text-secondary">caso de éxito?</span>
                    </h2>
                    <p className="text-white/80 text-lg leading-relaxed max-w-2xl mx-auto mb-8">
                        Permítenos ayudarte a optimizar tus operaciones con soluciones de mantenimiento
                        predictivo, monitoreo de condición y confiabilidad industrial.
                    </p>
                    <Link
                        prefetch={false}
                        href="/contacto?motivo=servicios"
                        className="inline-flex items-center gap-2 bg-secondary text-primary font-bold px-8 py-3 rounded-xs hover:bg-white hover:text-primary transition-all duration-300 shadow-md"
                    >
                        Contactar especialista
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                        </svg>
                    </Link>
                </div>
            </section>
        </main>
    );
}

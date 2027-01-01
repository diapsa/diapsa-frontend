import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Image from "next/image";
import { getServicioPorArticulo } from "@/lib/recursos";
import { getGuiaPorArticulo } from "@/lib/guias";
import ComplementosGuia from "@/components/organisms/ComplementosGuia";
import ArticulosRelacionados, { elegirRelacionados } from "@/components/organisms/ArticulosRelacionados";
import Link from "next/link";
import JsonLd, { createBreadcrumbSchema } from "@/components/atoms/JsonLd";
import ArticleIndex, { type ArticleIndexItem } from "@/components/molecules/ArticleIndex";
import TiptapRenderer, { partirAntesDelH2, partirDespuesDelH2, prepareTiptapContent } from "@/components/tiptap/tiptap-renderer";
import TablaGuia from "@/components/organisms/TablaGuia";
import { tablaDeGuia } from "@/lib/tablas-guias";
import OfertaGuia from "@/components/organisms/OfertaGuia";
import { ofertaDeGuia } from "@/lib/ofertas-guias";
import AvisoCursoGuia from "@/components/organisms/AvisoCursoGuia";
import { cursoDeGuia } from "@/lib/cursos-guias";
import { sinMarca } from "@/lib/utils/sinMarca";
import PageHeader from "@/components/organisms/PageHeader";
import { esNoEncontrado, getStorageUrl } from "@/lib/api/config";
import { getBlogBySlug, getBlogs } from "@/lib/api/posts";
import { formatDate } from "@/lib/utils/formatDate";
import { SITE_CONFIG } from "@/lib/constants";
import { BLOGS_LOCALES } from "@/lib/blog-local";

interface BlogDetailPageProps {
    params: Promise<{ slug: string }>;
}

const DEFAULT_BLOG_IMAGE = "/images/fondo-mantenimiento.webp";

// Cada guía se sirve desde el caché y se rehace cada hora, como la portada y
// /servicios (2026-11-15): sin generateStaticParams Next la marcaba dinámica
// (ƒ) y cada visita tardaba 0.6 a 1.2 s con "Cache-Control: no-store". Solo se
// generan en el build las guías locales (data/blog), que no le piden nada al
// CMS; las del CMS se generan con el primer visitante, para no saturarlo de
// peticiones en el build (responde 429).
export const revalidate = 3600;

export function generateStaticParams() {
    return BLOGS_LOCALES.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({
    params,
}: BlogDetailPageProps): Promise<Metadata> {
    const { slug } = await params;

    try {
        const blog = await getBlogBySlug(slug);

        return {
            // La marca la agrega el layout; si el título del CMS ya la trae, se quita.
            title: sinMarca(blog.seo?.title || blog.title),
            description: blog.seo?.description || blog.excerpt,
            alternates: { canonical: `${SITE_CONFIG.baseUrl}/blog/${slug}` },
            openGraph: {
                title: blog.seo?.title || blog.title,
                description: blog.seo?.description || blog.excerpt,
                url: `${SITE_CONFIG.baseUrl}/blog/${slug}`,
                type: "article",
                images: blog.cover_image ? [getStorageUrl(blog.cover_image) || DEFAULT_BLOG_IMAGE] : undefined,
            },
        };
    } catch (error) {
        // Solo un 404 real del CMS es "no encontrado" (2026-11-15); un timeout o
        // un 429 se relanza para que ese título no se quede guardado en caché.
        if (!esNoEncontrado(error)) throw error;
        return {
            title: "Artículo no encontrado"
        };
    }
}

export default async function BlogDetailPage({ params }: BlogDetailPageProps) {
    const { slug } = await params;

    let blog;
    try {
        blog = await getBlogBySlug(slug);
    } catch (error) {
        // notFound() solo si el CMS dice 404 y no hay guía local (2026-11-15):
        // con cualquier otro error Next sigue sirviendo la versión en caché o da
        // un 5xx que Google reintenta. Antes un 429 del CMS salía como 404.
        if (!esNoEncontrado(error)) throw error;
        notFound();
    }

    const coverImage = getStorageUrl(blog.cover_image) || DEFAULT_BLOG_IMAGE;
    const publishedAt = formatDate(blog.published_at);
    const pageBreadcrumbs = [
        { label: "Inicio", link: "/" },
        { label: "Blog", link: "/blog" },
        { label: blog.title, link: `/blog/${slug}` },
    ];
    const breadcrumbJsonLd = createBreadcrumbSchema([
        { name: "Inicio", url: "/" },
        { name: "Blog", url: "/blog" },
        { name: blog.title, url: `/blog/${slug}` },
    ]);
    const articleJsonLd = {
        "@context": "https://schema.org",
        "@type": "Article",
        headline: blog.title,
        description: blog.seo?.description || blog.excerpt,
        image: coverImage,
        datePublished: blog.published_at,
        author: {
            "@type": "Organization",
            name: "Grupo DIAPSA",
            url: SITE_CONFIG.baseUrl,
        },
        publisher: {
            "@type": "Organization",
            name: "Grupo DIAPSA",
            url: SITE_CONFIG.baseUrl,
            logo: {
                "@type": "ImageObject",
                url: `${SITE_CONFIG.baseUrl}/images/logo-diapsa.webp`,
            },
        },
        mainEntityOfPage: {
            "@type": "WebPage",
            "@id": `${SITE_CONFIG.baseUrl}/blog/${slug}`,
        },
        inLanguage: "es-MX",
    };
    const preparedContent = prepareTiptapContent(blog.content);
    // La oferta del tema va a media lectura, antes del segundo encabezado
    // (Emiliano, 2026-10-19): el blog trae casi todo el tráfico y solo
    // ofrecía el servicio al final.
    const oferta = ofertaDeGuia(slug);
    // Una tabla dibujada en su lugar (lib/tablas-guias.ts), después del
    // encabezado que la presenta; lo demás sigue después de ella.
    const tabla = tablaDeGuia(slug);
    // Primero dónde va la oferta (antes del segundo H2 del artículo completo) y
    // después la tabla, pegada a su encabezado, esté en la mitad que esté.
    const [antes, despues] = oferta ? partirAntesDelH2(preparedContent.content, 2) : [preparedContent.content, null];
    const conTabla = (parte: typeof antes) => (tabla && parte ? partirDespuesDelH2(parte, tabla.despuesDe, tabla.saltar) : [parte, null]);
    // El próximo curso del tema va dos secciones después de la oferta, para no
    // juntar dos anuncios; sin oferta, después de la tercera sección; si la
    // guía es corta, al final (2026-12-23).
    const curso = cursoDeGuia(slug);
    const [inicio, resto] = curso && !despues ? partirAntesDelH2(antes, 4) : [antes, null];
    const [medio, final] = curso && despues ? partirAntesDelH2(despues, 3) : [despues, resto];
    const [antes1, antes2] = conTabla(inicio);
    const [despues1, despues2] = conTabla(medio);
    const [final1, final2] = conTabla(final);
    // Servicio de DIAPSA que ejecuta la técnica que explica el artículo.
    const servicioRelacionado = getServicioPorArticulo(slug);
    // Bloques técnicos dibujados en código (curva P-F, modos de falla,
    // semáforo) que se agregan a esta guía, si los tiene.
    const guia = getGuiaPorArticulo(slug);
    // Tres lecturas para seguir al terminar el artículo
    const relacionados = elegirRelacionados(slug, await getBlogs().catch(() => []));
    const articleIndexItems: ArticleIndexItem[] = [
        { id: "contenido", label: "Contenido" },
        ...preparedContent.h2Items,
    ];

    return (
        <main className="bg-white text-primary">
            <JsonLd data={breadcrumbJsonLd} />
            <JsonLd data={articleJsonLd} />

            <PageHeader
                title={blog.title}
                subtitle={publishedAt || blog.excerpt}
                breadcrumbs={pageBreadcrumbs}
            />

            <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-6 py-10 lg:grid-cols-[minmax(0,860px)_220px] lg:items-start lg:px-8 lg:py-12">
                <article className="max-w-[860px]">
                    <figure className="mb-8 lg:mb-10">
                        <div className="relative aspect-[16/9] overflow-hidden rounded-sm bg-gray-100">
                            <Image
                                src={coverImage}
                                alt={`Portada del articulo ${blog.title}`}
                                fill
                                className="object-cover"
                                sizes="(max-width: 1024px) 100vw, 860px"
                                priority
                            />
                        </div>
                    </figure>
                    {/*
                    {blog.excerpt && (
                        <p className="mb-8 text-xl font-semibold leading-relaxed text-primary lg:text-2xl">
                            {blog.excerpt}
                        </p>
                    )} */}

                    <section id="contenido" className="scroll-mt-28 border-t border-gray-100 pt-8 lg:pt-10">
                        <TiptapRenderer preparado={antes1} />
                        {tabla && antes2 && <TablaGuia tabla={tabla} />}
                        {antes2 && <TiptapRenderer preparado={antes2} />}
                        {oferta && <OfertaGuia oferta={oferta} />}
                        {despues1 && <TiptapRenderer preparado={despues1} />}
                        {tabla && despues2 && <TablaGuia tabla={tabla} />}
                        {despues2 && <TiptapRenderer preparado={despues2} />}
                        {curso && <AvisoCursoGuia curso={curso} />}
                        {final1 && <TiptapRenderer preparado={final1} />}
                        {tabla && final2 && <TablaGuia tabla={tabla} />}
                        {final2 && <TiptapRenderer preparado={final2} />}
                    </section>

                    {guia && <ComplementosGuia guia={guia} />}

                    {/* Servicio que corresponde al tema del artículo. Quien
                        acaba de leer sobre una técnica es el mejor momento
                        para ofrecerle el servicio que la ejecuta, y el enlace
                        le pasa relevancia a esa página en buscadores. */}
                    {servicioRelacionado && (
                        <aside className="mt-10 rounded-sm border-l-4 border-secondary bg-gray-50 p-6 lg:p-8">
                            <p className="text-xs font-bold uppercase tracking-widest text-secondary">
                                Servicio relacionado
                            </p>
                            <h2 className="mt-2 text-2xl font-extrabold leading-snug text-primary lg:text-3xl">
                                {servicioRelacionado.titulo}
                            </h2>
                            <p className="mt-3 text-base leading-relaxed text-tertiary text-justify lg:text-lg">
                                {servicioRelacionado.resumen}
                            </p>
                            <Link
                                prefetch={false}
                                href={servicioRelacionado.href}
                                className="mt-5 inline-flex items-center gap-2 rounded-xs bg-primary px-6 py-3 font-bold text-white transition-all duration-300 hover:bg-secondary hover:text-primary"
                            >
                                Ver el servicio
                                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                                </svg>
                            </Link>
                        </aside>
                    )}

                    <div className="mt-8 border-t border-gray-100 pt-6">
                        <Link
                            prefetch={false}
                            href="/blog"
                            className="inline-flex items-center gap-2 text-sm font-bold text-primary transition-colors hover:text-secondary"
                        >
                            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                            </svg>
                            Volver al blog
                        </Link>
                    </div>
                </article>

                <aside className="order-first lg:sticky lg:top-24 lg:order-none">
                    <ArticleIndex items={articleIndexItems} />
                </aside>
            </div>
            <ArticulosRelacionados articulos={relacionados} />
        </main>
    );
}

import { notFound } from "next/navigation";
import type { Servicio } from "@/types/servicio";
import { SITE_CONFIG } from "@/lib/constants";
import PaginaServicio from "@/components/organisms/PaginaServicio";

const OG_IMAGE = "/images/og-images/og-image.jpg";

// Lista de slugs disponibles
const serviceSlugs = [
    "camaras-termicas",
    "sensores-vibracion",
    "sensores-acusticos",
    "dga-en-linea",
    "diagnostico-remoto",
];

// Solo las páginas de la lista: seguridad de ductos tiene su JSON en
// data/servicios pero vive en /servicios/seguridad-de-ductos (2026-10-02).
export const dynamicParams = false;

// Generar parámetros estáticos para pre-renderizado
export async function generateStaticParams() {
    return serviceSlugs.map((slug) => ({
        slug,
    }));
}

// Función para cargar datos del servicio
async function getServiceData(slug: string): Promise<Servicio | null> {
    try {
        const data = await import(`@/data/servicios/${slug}.json`);
        const service = data.default as Servicio;
        // Las preguntas de la cámara sobre riel solo entran si ese dato existe,
        // para que la lista y los datos estructurados digan lo mismo.
        const riel = service.camaras?.riel;
        if (!riel || !service.faq) return service;
        const [primera, ...demas] = riel.preguntas;
        return { ...service, faq: [...service.faq.slice(0, 3), primera, ...service.faq.slice(3), ...demas] };
    } catch {
        return null;
    }
}

// Generar metadata para SEO
export async function generateMetadata({
    params,
}: {
    params: Promise<{ slug: string }>;
}) {
    const { slug } = await params;
    const service = await getServiceData(slug);

    if (!service) {
        return {
            title: "Servicio no encontrado",
        };
    }

    const keywords = [
        service.header.title.toLowerCase(),
        "mantenimiento predictivo",
        "diagnóstico industrial",
        "México",
        "DIAPSA",
    ];

    // La descripción para Google puede ser más larga y vendedora que el
    // subtítulo visible del hero; por eso se separan.
    const descripcion = service.seoDescription ?? service.header.subtitle;
    const titulo = service.seoTitle ?? service.header.title;
    const imagen = service.remoto ? "/images/og-images/og-image-diagnostico-remoto.jpg" : OG_IMAGE;

    return {
        title: titulo,
        description: descripcion,
        keywords,
        alternates: {
            canonical: `${SITE_CONFIG.baseUrl}/servicios/monitoreo-continuo/${slug}`,
        },
        openGraph: {
            title: `${titulo} | Grupo DIAPSA`,
            description: descripcion,
            url: `${SITE_CONFIG.baseUrl}/servicios/monitoreo-continuo/${slug}`,
            type: "website",
            locale: "es_MX",
            siteName: "Grupo DIAPSA",
            images: [
                {
                    url: imagen,
                    width: 1200,
                    height: 630,
                    type: "image/jpeg",
                    alt: `${service.header.title} Grupo DIAPSA`,
                },
            ],
        },
        twitter: {
            card: "summary_large_image",
            site: "@grupodiapsa",
            title: `${titulo} | Grupo DIAPSA`,
            description: descripcion,
            images: [imagen],
        },
    };
}

export default async function ServicePage({
    params,
}: {
    params: Promise<{ slug: string }>;
}) {
    const { slug } = await params;
    const service = await getServiceData(slug);

    if (!service) {
        notFound();
    }

    return <PaginaServicio service={service} href={`/servicios/monitoreo-continuo/${slug}`} />;
}

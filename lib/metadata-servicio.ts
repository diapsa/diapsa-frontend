import type { Metadata } from "next";
import type { Servicio } from "@/types/servicio";
import { SITE_CONFIG } from "@/lib/constants";

/** Imagen para compartir de cada familia; diagnóstico remoto lleva la suya. */
export const OG_CONDICION = "/images/og-images/og-image-monitoreo-condicion.jpg";
export const OG_CONTINUO = "/images/og-images/og-image.jpg";
export const OG_REMOTO = "/images/og-images/og-image-diagnostico-remoto.jpg";

/** Metadata de una página de servicio armada desde su JSON. `ruta` es la ruta pública. */
export function metadataServicio(service: Servicio, ruta: string, imagen: string): Metadata {
    // La descripción para Google puede ser más larga y vendedora que el
    // subtítulo visible del hero; por eso se separan.
    const descripcion = service.seoDescription ?? service.header.subtitle;
    const titulo = service.seoTitle ?? service.header.title;
    const url = `${SITE_CONFIG.baseUrl}${ruta}`;

    return {
        title: titulo,
        description: descripcion,
        keywords: [
            service.header.title.toLowerCase(),
            "mantenimiento predictivo",
            "diagnóstico industrial",
            "México",
            "DIAPSA",
        ],
        alternates: {
            canonical: url,
        },
        openGraph: {
            title: `${titulo} | Grupo DIAPSA`,
            description: descripcion,
            url,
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

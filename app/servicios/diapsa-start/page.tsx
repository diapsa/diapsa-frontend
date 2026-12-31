import type { Metadata } from "next";
import datos from "@/data/diapsa-start.json";
import PaginaStart from "@/components/organisms/start/PaginaStart";

const OG_IMAGE = "/images/og-images/og-image-diapsa-start.jpg";
const RUTA = "/servicios/diapsa-start";
const { seoTitle: titulo, seoDescription: descripcion } = datos;

export const metadata: Metadata = {
    // Absoluto: el título ya trae la marca y la plantilla la repetiría.
    title: { absolute: titulo },
    description: descripcion,
    keywords: [
        "DIAPSA START",
        "implementar mantenimiento predictivo",
        "implementación de mantenimiento predictivo",
        "programa de mantenimiento predictivo",
        "capacitación en mantenimiento predictivo",
        "indicadores de mantenimiento",
        "monitoreo de condición",
    ],
    alternates: {
        canonical: RUTA,
    },
    openGraph: {
        title: titulo,
        description: descripcion,
        url: RUTA,
        type: "website",
        locale: "es_MX",
        siteName: "Grupo DIAPSA",
        images: [
            {
                url: OG_IMAGE,
                width: 1200,
                height: 630,
                type: "image/jpeg",
                alt: "DIAPSA START Grupo DIAPSA",
            },
        ],
    },
    twitter: {
        card: "summary_large_image",
        site: "@grupodiapsa",
        title: titulo,
        description: descripcion,
        images: [OG_IMAGE],
    },
};

export default function DiapsaStart() {
    return <PaginaStart />;
}

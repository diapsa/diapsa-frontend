import type { Metadata } from "next";
import PaginaDuctos, { PORTADA, RUTA } from "@/components/organisms/ductos/PaginaDuctos";
import datos from "@/data/seguridad-de-ductos.json";

const { seoTitle: titulo, seoDescription: descripcion, ogAlt, keywords } = datos.seo;

export const metadata: Metadata = {
    title: titulo,
    description: descripcion,
    keywords,
    alternates: { canonical: RUTA },
    openGraph: {
        title: `${titulo} | Grupo DIAPSA`,
        description: descripcion,
        url: RUTA,
        type: "website",
        locale: "es_MX",
        siteName: "Grupo DIAPSA",
        images: [{ url: PORTADA, width: 1200, height: 630, type: "image/jpeg", alt: ogAlt }],
    },
    twitter: {
        card: "summary_large_image",
        site: "@grupodiapsa",
        title: `${titulo} | Grupo DIAPSA`,
        description: descripcion,
        images: [PORTADA],
    },
};

/** Seguridad de ductos: la estación, el derecho de vía y las válvulas en un solo servicio. */
export default function SeguridadDeDuctosPage() {
    return <PaginaDuctos />;
}

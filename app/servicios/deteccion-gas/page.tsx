import type { Metadata } from "next";
import PaginaGas from "@/components/organisms/PaginaGas";
import datos from "@/data/deteccion-gas.json";

const OG_IMAGE = "/images/og-images/og-image-gas.jpg";
const { title, description: DESCRIPCION, og: TITULO_COMPARTIR } = datos.seo;

export const metadata: Metadata = {
    title,
    description: DESCRIPCION,
    keywords: ["detección de fugas de gas", "servicio de detección de fugas de gas", "detección de fugas de gas natural", "detección de fugas de gas por ultrasonido", "programa LDAR trimestral", "inspección trimestral de fugas", "PPCIEM", "ASEA", "cámara OGI", "detección de fugas con cámara OGI", "láser TDLAS", "detección de metano con láser TDLAS", "cámara OGI o láser TDLAS", "metano"],
    alternates: { canonical: "/servicios/deteccion-gas" },
    openGraph: {
        title: TITULO_COMPARTIR,
        description: DESCRIPCION,
        url: "/servicios/deteccion-gas",
        type: "website",
        locale: "es_MX",
        siteName: "Grupo DIAPSA",
        images: [{ url: OG_IMAGE, width: 1200, height: 630, type: "image/jpeg", alt: "Detección de fugas de gas Grupo DIAPSA" }],
    },
    twitter: {
        card: "summary_large_image",
        site: "@grupodiapsa",
        title: TITULO_COMPARTIR,
        description: DESCRIPCION,
        images: [OG_IMAGE],
    },
};

export default function GasPage() {
    return <PaginaGas />;
}

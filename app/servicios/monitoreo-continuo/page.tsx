import type { Metadata } from "next";
import type { Servicio } from "@/types/servicio";
import datos from "@/data/servicios/monitoreo-continuo.json";
import CuerpoContinuo from "@/components/organisms/continuo/CuerpoContinuo";
import Formulario from "@/components/organisms/continuo/Formulario";
import PaginaServicio from "@/components/organisms/PaginaServicio";

/**
 * Monitoreo continuo, la portada de sus cinco páginas.
 * Se arma desde su JSON con su propio cuerpo (components/organisms/continuo):
 * los días en que la ruta no pasa, la planta donde se toca el equipo que no se
 * puede parar para saber con qué se vigila o si basta la ruta, qué llega
 * cuando algo avisa, fotos de campo y preguntas. Conserva su ruta.
 */

const service = datos as unknown as Servicio & Required<Pick<Servicio, "cta" | "continuo">>;
const OG_IMAGE = "/images/og-images/og-image-monitoreo-continuo-planta.jpg";
const RUTA = "/servicios/monitoreo-continuo";
const titulo = service.seoTitle ?? service.header.title;
const descripcion = service.seoDescription ?? service.header.subtitle;

export const metadata: Metadata = {
    title: titulo,
    description: descripcion,
    keywords: [
        "monitoreo continuo",
        "monitoreo en línea",
        "sensores inalámbricos de vibración",
        "monitoreo de condición en línea",
        "sensores para mantenimiento predictivo",
        "mantenimiento predictivo",
    ],
    alternates: {
        canonical: RUTA,
    },
    openGraph: {
        title: `${titulo} | Grupo DIAPSA`,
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
                alt: "Monitoreo continuo de Grupo DIAPSA: una planta con sensores y cámaras en sus equipos críticos",
            },
        ],
    },
    twitter: {
        card: "summary_large_image",
        site: "@grupodiapsa",
        title: `${titulo} | Grupo DIAPSA`,
        description: descripcion,
        images: [OG_IMAGE],
    },
};

export default function ContinuosMonitoringPage() {
    // Al navegador viaja solo lo que usa el formulario, no todo el JSON.
    const { formulario, notas } = service.continuo;
    return (
        <PaginaServicio
            service={service}
            href={RUTA}
            cuerpo={<CuerpoContinuo service={service} continuo={service.continuo} />}
            formulario={<Formulario cta={service.cta} continuo={{ formulario, notas }} />}
        />
    );
}

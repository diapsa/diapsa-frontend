import type { Metadata } from "next";

import JsonLd, { createBreadcrumbSchema } from "@/components/atoms/JsonLd";
import ContactForm from "@/components/organisms/ContactForm";
import MCFaq from "@/components/organisms/MCFaq";
import Franjas from "@/components/organisms/condicion/Franjas";
import MosaicoIndustrias from "@/components/organisms/condicion/MosaicoIndustrias";
import Planta from "@/components/organisms/condicion/Planta";
import Recibes from "@/components/organisms/condicion/Recibes";
import Ruta from "@/components/organisms/condicion/Ruta";
import { EQUIPOS_PLANTA, FRANJAS } from "@/lib/condicion/planta";
import { SITE_CONFIG } from "@/lib/constants";
import { leadMagnetsDe } from "@/lib/lead-magnets";

const MIGAS = [
    { label: "Inicio", link: "/" },
    { label: "Servicios", link: "/servicios" },
    { label: "Monitoreo de Condición", link: "/servicios/monitoreo-condicion" },
];

const OG_IMAGE = "/images/og-images/og-image-monitoreo-condicion.jpg";

export const metadata: Metadata = {
    title: "Monitoreo de condición: vibraciones y termografía",
    description:
        "Detecta fallas antes del paro con vibraciones, termografía, ultrasonido, aceite y estudios eléctricos, con tus equipos en operación. Cotiza tu ruta.",
    keywords: [
        "monitoreo de condición industrial",
        "mantenimiento predictivo México",
        "termografía infrarroja industrial",
        "análisis de vibraciones",
        "ultrasonido industrial",
        "diagnóstico de maquinaria",
        "estudios eléctricos industriales",
        "prevención paros de producción",
    ],
    alternates: {
        canonical: "/servicios/monitoreo-condicion",
    },
    openGraph: {
        title: "Monitoreo de Condición | Grupo DIAPSA",
        description:
            "Conoce el estado real de tus equipos y programa la reparación antes del paro. Más de 20 años protegiendo activos industriales.",
        url: "/servicios/monitoreo-condicion",
        type: "website",
        locale: "es_MX",
        siteName: "Grupo DIAPSA",
        images: [
            {
                url: OG_IMAGE,
                width: 1200,
                height: 630,
                type: "image/jpeg",
                alt: "Grupo DIAPSA - Monitoreo de Condición"
            }
        ]
    },
    twitter: {
        card: "summary_large_image",
        site: "@grupodiapsa",
        creator: "@grupodiapsa",
        title: "Grupo DIAPSA | Monitoreo de Condición",
        description:
            "Mantenimiento predictivo, monitoreo de condición y servicios de mantenimiento industrial para México y Latinoamérica.",
        images: [OG_IMAGE],
    },
};

export default function MonitoreoConditionPage() {
    return (
        <main>
            <JsonLd data={createBreadcrumbSchema(MIGAS.map(({ label, link }) => ({ name: label, url: link })))} />
            <Planta
                equipos={EQUIPOS_PLANTA}
                migas={MIGAS}
                whatsapp={{ numero: SITE_CONFIG.contact.whatsapp, servicio: "Monitoreo de Condición" }}
            />
            <Franjas servicios={FRANJAS} />
            <Ruta />
            <Recibes recurso={leadMagnetsDe("/servicios/monitoreo-condicion")[0] ?? null} />
            <MosaicoIndustrias />
            <MCFaq />
            <section id="contacto">
                <ContactForm
                    cierre={{
                        titulo: "¿Qué equipos no pueden parar en tu planta?",
                        texto: "Dinos cuáles son y te proponemos qué medir en cada uno y cada cuánto.",
                        datos: ["Registro REPSE vigente", "Servicio en todo México", "Propuesta sin compromiso"],
                    }}
                />
            </section>
        </main>
    );
}


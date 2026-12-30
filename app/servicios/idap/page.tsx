import type { Metadata } from "next";
import PaginaIdap from "@/components/organisms/PaginaIdap";
import { TEXTOS } from "@/components/organisms/idap/datos";

const OG_IMAGE = "/images/og-images/og-image-idap.jpg";
const { og, seoDescription, seoTitle } = TEXTOS;

export const metadata: Metadata = {
    title: seoTitle,
    description: seoDescription,
    keywords: [
        "software de mantenimiento predictivo",
        "software para predictivo",
        "plataforma de monitoreo de condición",
        "mantenimiento predictivo",
        "gestión de activos",
        "IDAP"
    ],
    alternates: {
        canonical: "/servicios/idap"
    },
    openGraph: {
        title: og.title,
        description: og.description,
        url: "/servicios/idap",
        type: "website",
        locale: "es_MX",
        siteName: "Grupo DIAPSA",
        images: [
            {
                url: OG_IMAGE,
                width: 1200,
                height: 630,
                type: "image/jpeg",
                alt: og.alt
            }
        ],
    },
    twitter: {
        card: "summary_large_image",
        site: "@grupodiapsa",
        creator: "@grupodiapsa",
        title: og.twitterTitle,
        description: og.description,
        images: [OG_IMAGE]
    }
};

export default function PageIdap() {
    return <PaginaIdap />;
}

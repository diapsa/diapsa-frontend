import type { ReactNode } from "react";
import type { Servicio } from "@/types/servicio";
import JsonLd, {
    createServiceSchema,
    createBreadcrumbSchema,
    createFaqSchema,
} from "@/components/atoms/JsonLd";
import ContactForm from "@/components/organisms/ContactForm";
import CursosTeaser from "@/components/organisms/CursosTeaser";
import GuiasRelacionadas from "@/components/organisms/GuiasRelacionadas";
import { conPortadas, getArticulosPorServicio } from "@/lib/recursos";

type Props = {
    service: Servicio;
    /** Ruta pública del servicio: con ella se buscan sus guías del blog. */
    href: string;
    /** Lo que va del encabezado a las preguntas frecuentes. */
    cuerpo: ReactNode;
    /** Formulario propio del servicio; sin él se usa el de contacto con el cierre del JSON. */
    formulario?: ReactNode;
};

/**
 * PaginaServicio
 * El marco de una página de servicio armada desde su JSON (data/servicios):
 * datos estructurados, contacto, cursos y guías. El cuerpo y el formulario
 * los pone cada ruta. No importar aquí ningún cuerpo: todo lo que este archivo
 * alcance se descarga en todas las páginas de servicio.
 */
export default function PaginaServicio({ service, href, cuerpo, formulario }: Props) {
    // Datos estructurados para el servicio
    const serviceJsonLd = createServiceSchema({
        name: service.header.title,
        description: service.header.subtitle,
        image: service.content?.image || undefined,
        serviceType: service.header.title,
    });

    // Breadcrumbs para datos estructurados
    // Los mismos niveles que se ven en el encabezado de la página.
    const breadcrumbItems = service.breadcrumbs.map(({ label, link }) => ({ name: label, url: link }));
    const breadcrumbJsonLd = createBreadcrumbSchema(breadcrumbItems);
    // Solo si el JSON del servicio trae preguntas frecuentes.
    const faqJsonLd = service.faq?.length ? createFaqSchema(service.faq) : null;
    // Artículo del blog que trata el mismo tema, si existe.
    const articulosRelacionados = service.guias ? conPortadas(service.guias) : getArticulosPorServicio(href);

    return (
        <main>
            <JsonLd data={serviceJsonLd} />
            <JsonLd data={breadcrumbJsonLd} />
            {faqJsonLd && <JsonLd data={faqJsonLd} />}
            {cuerpo}

            {/* Un solo cierre: la pregunta del servicio con su formulario, justo
                después del FAQ. Antes había una banda naranja con los mismos
                botones y, en celular, dos pantallas y media de cursos antes del
                formulario (2026-12-25). */}
            <section id="contacto">
                {formulario ?? (
                    <ContactForm
                        cierre={
                            service.cta && {
                                titulo: service.cta.title,
                                texto: service.cta.text,
                                datos: service.cta.datos,
                                whatsapp: service.cta.whatsappMessage,
                            }
                        }
                    />
                )}
            </section>

            {/* Para quien no viene a cotizar: capacitarse o leer */}
            <CursosTeaser />

            {/* Artículos del blog sobre el mismo tema. Ahí vive lo educativo
                que esta página ya no carga: curva P-F, modos de falla,
                severidad. Sirve al lector que todavía está aprendiendo y no
                listo para cotizar. */}
            <GuiasRelacionadas articulos={articulosRelacionados} mas={service.guiasMas} />
        </main>
    );
}

import Link from "next/link";
import type { Servicio } from "@/types/servicio";
import { SITE_CONFIG } from "@/lib/constants";
import Antetitulo from "@/components/atoms/Antetitulo";
import ClientesLogos from "@/components/organisms/ClientesLogos";
import GaleriaCampo from "@/components/organisms/GaleriaCampo";
import IntroBeneficios from "@/components/organisms/IntroBeneficios";
import PageHeader from "@/components/organisms/PageHeader";
import ServiceEntregable from "@/components/organisms/ServiceEntregable";
import ServiceProof from "@/components/organisms/ServiceProof";
import VideosServicio from "@/components/organisms/VideosServicio";

/**
 * CuerpoGeneral
 * El cuerpo por secciones de un servicio sin cuerpo propio: qué hacemos, cómo
 * trabajamos, qué recibes, quién ya confía y preguntas. Hoy lo usa el
 * diagnóstico situacional. Solo trae las secciones que ese JSON llena: lo que
 * se importe aquí lo descarga su página aunque no lo muestre.
 */
export default function CuerpoGeneral({ service }: { service: Servicio }) {
    // El número se asigna al renderizar, así que las secciones opcionales que
    // un servicio no traiga no dejan huecos en la cuenta.
    let numero = 0;
    const paso = () => String(++numero).padStart(2, "0");

    return (
        <>
            {/* Page Header with Breadcrumb */}
            <PageHeader
                title={service.header.title}
                subtitle={service.header.subtitle}
                breadcrumbs={service.breadcrumbs}
            />
            {/* Barra de cotización pegada al hero. Antes el primer botón de
                acción aparecía hasta después del FAQ, cuatro pantallas abajo;
                quien llega de Google decide en los primeros segundos. */}
            {service.cta && (
                <div className="w-full bg-white border-b border-gray-100 shadow-sm">
                    <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-5">
                        {service.certificacion && (
                            <span className="text-tertiary text-sm font-semibold">
                                {service.certificacion}
                            </span>
                        )}
                        <a
                            href={`https://wa.me/${SITE_CONFIG.contact.whatsapp}?text=${encodeURIComponent(service.cta.whatsappMessage)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 bg-primary text-white font-bold px-6 py-2.5 rounded-xs hover:bg-secondary hover:text-primary transition-all duration-300"
                        >
                            Cotizar por WhatsApp
                        </a>
                        <a
                            href="#contacto"
                            className="inline-flex items-center gap-2 border-2 border-primary text-primary font-bold px-6 py-2 rounded-xs hover:bg-primary hover:text-white transition-all duration-300"
                        >
                            Solicitar propuesta
                        </a>
                    </div>
                </div>
            )}
            {/* 01 Qué hacemos. Antes eran dos secciones: esta, con un párrafo
                genérico y tres pasos numerados, y otra más abajo con los seis
                puntos clave y su propia foto. Los tres pasos repetían el flujo
                de trabajo que ya viene después, así que se quitaron, y los
                puntos se trajeron aquí: una sección, una foto. */}
            <section className="w-full bg-white py-12 lg:py-20">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="mb-10 max-w-3xl">
                        <Antetitulo paso={paso()}>Qué hacemos</Antetitulo>
                        <h2 className="mt-2 text-3xl lg:text-[2.75rem] font-extrabold text-primary leading-tight">
                            {service.content.title || `Servicio especializado de ${service.header.title}`}
                        </h2>
                        <p className="mt-3 text-tertiary text-lg leading-relaxed text-justify">
                            {service.content.subtitle || service.header.subtitle}
                        </p>
                    </div>
                    {service.introBeneficios && (
                        <IntroBeneficios intro={service.introBeneficios} servicio={service.header.title} />
                    )}
                </div>
            </section>

            <ServiceProof certificacion={service.certificacion} />

            {/* Cómo trabajamos, en videos. */}
            {service.videos?.filter((g) => g.lugar === "flujo").map((g) => (
                <VideosServicio key={g.titulo} grupo={g} paso={paso()} />
            ))}
            {service.videos?.filter((g) => g.lugar === "tras-flujo").map((g) => (
                <VideosServicio key={g.titulo} grupo={g} paso={paso()} />
            ))}

            {/* Qué recibes. Va después del flujo porque es su desenlace: el
                último paso del proceso es el informe, y aquí se enseña. */}
            {service.entregable && (
                <ServiceEntregable entregable={service.entregable} paso={paso()} />
            )}

            {/* A media página, cuando ya vio lo que se entrega */}
            {service.entregable && service.cta && (
                <section className="w-full bg-secondary" aria-label="Cotizar">
                    <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-6 py-6 sm:flex-row sm:items-center">
                        <p className="text-xl font-extrabold leading-snug text-primary lg:text-2xl">¿Lo quieres para tu planta?</p>
                        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
                            <a
                                href="#contacto"
                                className="inline-flex items-center justify-center rounded-xs bg-primary px-6 py-3 font-bold text-white transition-colors hover:bg-white hover:text-primary"
                            >
                                Solicitar propuesta
                            </a>
                            <a
                                href={`https://wa.me/${SITE_CONFIG.contact.whatsapp}?text=${encodeURIComponent(service.cta.whatsappMessage)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center justify-center rounded-xs border-2 border-primary px-6 py-2.5 font-bold text-primary transition-colors hover:bg-primary hover:text-white"
                            >
                                Cotizar por WhatsApp
                            </a>
                        </div>
                    </div>
                </section>
            )}

            {/* Evidencia visual: fotos reales de analistas de DIAPSA en campo.
                Valen más que cualquier adjetivo; vienen del JSON del servicio.
                En carrusel, para que quepan más de tres y se vean grandes. */}
            {service.galeria && service.galeria.length > 0 && (
                <GaleriaCampo fotos={service.galeria} />
            )}

            {/* Cierre con prueba, no con trámite: quién ya confía. Los datos
                de contratación van en una línea dentro de la banda de
                cotización, más abajo. */}
            {service.mostrarClientes && <ClientesLogos paso={paso()} />}

            {/* El servicio que se compra junto con este. Va después de la
                prueba y antes del FAQ: quien llegó hasta aquí ya está
                convencido de la técnica y es cuando tiene sentido enseñarle
                la pieza que le falta. El enlace es recíproco por JSON. */}
            {service.servicioRelacionado && (
                <section className="w-full bg-gray-50 py-12 lg:py-16">
                    <div className="max-w-4xl mx-auto px-6">
                        <div className="rounded-sm border-l-4 border-primary bg-white p-6 lg:p-8 shadow-sm">
                            <p className="text-xs font-bold uppercase tracking-widest text-primary/60">
                                {service.servicioRelacionado.etiqueta}
                            </p>
                            <h2 className="mt-2 text-2xl lg:text-3xl font-extrabold text-primary leading-snug">
                                {service.servicioRelacionado.titulo}
                            </h2>
                            <p className="mt-3 text-tertiary text-base lg:text-lg leading-relaxed text-justify">
                                {service.servicioRelacionado.texto}
                            </p>
                            <Link
                                prefetch={false}
                                href={service.servicioRelacionado.href}
                                className="mt-5 inline-flex items-center gap-2 bg-primary text-white font-bold px-6 py-2.5 rounded-xs hover:bg-secondary transition-colors duration-300"
                            >
                                {service.servicioRelacionado.enlace}
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                                </svg>
                            </Link>
                        </div>
                    </div>
                </section>
            )}

            {/* Preguntas frecuentes: responden las búsquedas de cola larga
                ("qué es", "cada cuánto", "qué norma", "cuánto cuesta") y
                alimentan el schema FAQPage de arriba. <details> nativo:
                acordeón sin JavaScript y contenido siempre en el HTML. */}
            {service.faq && service.faq.length > 0 && (
                <section className="w-full bg-gray-50 py-12 lg:py-20">
                    <div className="max-w-4xl mx-auto px-6">
                        <h2 className="text-3xl lg:text-[2.75rem] font-extrabold text-primary mb-10 leading-tight">
                            Preguntas <span className="text-secondary">frecuentes</span>
                        </h2>
                        <div className="divide-y divide-gray-200 border-y border-gray-200">
                            {service.faq.map((item) => (
                                <details key={item.question} className="group py-5">
                                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-bold text-primary [&::-webkit-details-marker]:hidden">
                                        {item.question}
                                        <span
                                            aria-hidden="true"
                                            className="shrink-0 text-secondary text-2xl font-extrabold transition-transform duration-200 group-open:rotate-45"
                                        >
                                            +
                                        </span>
                                    </summary>
                                    <p className="mt-3 text-tertiary text-base lg:text-lg leading-relaxed text-justify">
                                        {item.answer}
                                    </p>
                                </details>
                            ))}
                        </div>
                    </div>
                </section>
            )}
        </>
    );
}

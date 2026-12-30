import PageHeader from "@/components/organisms/PageHeader";
import Antetitulo from "@/components/atoms/Antetitulo";
import type { Servicio } from "@/types/servicio";
import JsonLd, {
    createServiceSchema,
    createBreadcrumbSchema,
    createFaqSchema,
} from "@/components/atoms/JsonLd";
import ContactForm from "@/components/organisms/ContactForm";
import ServiceProof from "@/components/organisms/ServiceProof";
import ClientesLogos from "@/components/organisms/ClientesLogos";
import GaleriaCampo from "@/components/organisms/GaleriaCampo";
import ComparadorTermico from "@/components/organisms/ComparadorTermico";
import MapaPuntos from "@/components/organisms/MapaPuntos";
import ApartadoFotos from "@/components/organisms/ApartadoFotos";
import TecnicasElectricas from "@/components/organisms/TecnicasElectricas";
import HojaIntegral from "@/components/organisms/HojaIntegral";
import DiagramaServicio from "@/components/organisms/DiagramaServicio";
import ServicePuntos from "@/components/organisms/ServicePuntos";
import PorQueMuestrear from "@/components/organisms/PorQueMuestrear";
import ServiceEntregable from "@/components/organisms/ServiceEntregable";
import VideosServicio from "@/components/organisms/VideosServicio";
import IntroBeneficios from "@/components/organisms/IntroBeneficios";
import Semaforo from "@/components/organisms/Semaforo";
import GraficaTendencia from "@/components/organisms/GraficaTendencia";
import TendenciaIntervencion from "@/components/organisms/TendenciaIntervencion";
import CursosTeaser from "@/components/organisms/CursosTeaser";
import Cobertura from "@/components/organisms/Cobertura";
import ValorParo from "@/components/organisms/ValorParo";
import EnQueSeTraduce from "@/components/organisms/EnQueSeTraduce";
import { SITE_CONFIG } from "@/lib/constants";
import Link from "next/link";
import { conPortadas, getArticulosPorServicio } from "@/lib/recursos";
import GuiasRelacionadas from "@/components/organisms/GuiasRelacionadas";
import EscenaMonitoreo from "@/components/organisms/EscenaMonitoreo";
import EscenaHuella from "@/components/organisms/EscenaHuella";
import EscenaSensores from "@/components/organisms/EscenaSensores";
import EscenaTermicas from "@/components/organisms/EscenaTermicas";
import EscenaDga from "@/components/organisms/EscenaDga";
import CuerpoDron from "@/components/organisms/dron/CuerpoDron";
import CuerpoBalanceo from "@/components/organisms/balanceo/CuerpoBalanceo";
import CuerpoTermicas from "@/components/organisms/termicas/CuerpoTermicas";
import CuerpoTierras from "@/components/organisms/tierras/CuerpoTierras";
import CuerpoSensores from "@/components/organisms/sensores/CuerpoSensores";
import CuerpoVibraciones from "@/components/organisms/vibraciones/CuerpoVibraciones";
import FormularioVibraciones from "@/components/organisms/vibraciones/Formulario";
import CuerpoAceite from "@/components/organisms/aceite/CuerpoAceite";
import FormularioAceite from "@/components/organisms/aceite/Formulario";
import CuerpoArco from "@/components/organisms/arco/CuerpoArco";
import FormularioArco from "@/components/organisms/arco/Formulario";
import CuerpoUltrasonido from "@/components/organisms/ultrasonido/CuerpoUltrasonido";
import FormularioUltrasonido from "@/components/organisms/ultrasonido/Formulario";
import CuerpoEnergia from "@/components/organisms/energia/CuerpoEnergia";
import FormularioEnergia from "@/components/organisms/energia/Formulario";
import CuerpoTermografia from "@/components/organisms/termografia/CuerpoTermografia";
import FormularioTermo from "@/components/organisms/termografia/Formulario";
import CuerpoAcusticos from "@/components/organisms/acusticos/CuerpoAcusticos";
import FormularioAcusticos from "@/components/organisms/acusticos/Formulario";

/**
 * PaginaServicio
 * El cuerpo de una página de servicio armada desde su JSON (data/servicios).
 * Vivía dentro de /servicios/monitoreo-condicion/[slug]; se sacó aquí
 * (2026-09-30) para que el diagnóstico situacional, que tiene su propia ruta
 * en /servicios/diagnostico-situacional, use las mismas secciones sin
 * copiar la página. `href` es la ruta pública del servicio: se usa en el
 * breadcrumb de datos estructurados y para buscar sus guías del blog.
 */
export default function PaginaServicio({ service, href }: { service: Servicio; href: string }) {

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
    const overviewTitle =
        service.content.title || `Servicio especializado de ${service.header.title}`;
    const overviewSubtitle =
        service.content.subtitle || service.header.subtitle;
    // Antes había un .slice(0, 3) que descartaba en silencio cualquier
    // contenido extra del JSON. Se renderizan todos: la cuadrícula de 3
    // columnas simplemente agrega renglones.
    const detailItems = service.content.items;
    // Foto que acompaña a los puntos clave; si el servicio no trae una
    // específica se usa la imagen principal del contenido.
    // Es la imagen de respaldo: cada punto puede traer la suya en el JSON.
    const fotoPuntos =
        service.fotoPuntos ??
        (service.content.image ? { src: service.content.image, alt: service.header.title } : undefined);

    // La página es comercial y corta, al estilo de Dynamox y Fracttal: qué
    // hacemos, cómo trabajamos, qué recibes, cómo contratar. Lo educativo
    // (curva P-F, modos de falla, severidad) vive en la guía del blog que se
    // enlaza abajo. El número se asigna al renderizar, así que las secciones
    // opcionales que un servicio no traiga no dejan huecos en la cuenta.
    let numero = 0;
    const paso = () => String(++numero).padStart(2, "0");

    return (
        <main>
            <JsonLd data={serviceJsonLd} />
            <JsonLd data={breadcrumbJsonLd} />
            {faqJsonLd && <JsonLd data={faqJsonLd} />}
            {/* Drones, Alineación y Balanceo, Cámaras Térmicas, Tierras Físicas, Sensores de Vibración, Análisis de Vibraciones, Análisis de Aceite, Arco Eléctrico, Análisis de Ultrasonido, Calidad de Energía, Termografía Infrarroja y Sensores Acústicos traen su propio cuerpo.
                Los demás servicios siguen con las secciones de abajo, hasta el FAQ. */}
            {service.dron ? <CuerpoDron service={service} dron={service.dron} /> : service.balanceo ? <CuerpoBalanceo service={service} balanceo={service.balanceo} /> : service.camaras ? <CuerpoTermicas service={service} camaras={service.camaras} /> : service.tierras ? <CuerpoTierras service={service} tierras={service.tierras} /> : service.sensores ? <CuerpoSensores service={service} sensores={service.sensores} /> : service.vibraciones ? <CuerpoVibraciones service={service} vibraciones={service.vibraciones} /> : service.aceite ? <CuerpoAceite service={service} aceite={service.aceite} /> : service.arcoElectrico ? <CuerpoArco service={service} arco={service.arcoElectrico} /> : service.ultrasonido ? <CuerpoUltrasonido service={service} ultrasonido={service.ultrasonido} /> : service.energia ? <CuerpoEnergia service={service} energia={service.energia} /> : service.termo ? <CuerpoTermografia service={service} termo={service.termo} /> : service.acusticos ? <CuerpoAcusticos service={service} acusticos={service.acusticos} /> : (<>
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
                            {overviewTitle}
                        </h2>
                        <p className="mt-3 text-tertiary text-lg leading-relaxed text-justify">
                            {overviewSubtitle}
                        </p>
                    </div>
                    {/* Sensores de vibración, acústicos, cámaras fijas y DGA en línea: su escena 3D
                        abre el primer apartado, arriba de los beneficios (Emiliano,
                        2026-10-01). Sin WebGL se ve la foto. */}
                    {service.escenaFoto && service.escena3d && service.escena3d !== "monitoreo-continuo" && (
                        <div className="mx-auto mb-12 w-full max-w-5xl">
                            {service.escena3d === "huella" ? (
                                <EscenaHuella foto={service.escenaFoto} />
                            ) : service.escena3d === "termicas" ? (
                                <EscenaTermicas foto={service.escenaFoto} />
                            ) : service.escena3d === "dga" ? (
                                <EscenaDga foto={service.escenaFoto} />
                            ) : (
                                <EscenaSensores foto={service.escenaFoto} />
                            )}
                        </div>
                    )}
                    {/* En aceite el acordeón de puntos no explica el
                        servicio a quien entra sin saber qué es un análisis
                        de lubricante. En su lugar: qué contesta la muestra
                        y cómo se toma, con fotos reales de una ruta. */}
                    {service.introBeneficios ? (
                        <IntroBeneficios intro={service.introBeneficios} servicio={service.header.title} />
                    ) : service.porQue ? (
                        <PorQueMuestrear porQue={service.porQue} />
                    ) : (
                        <ServicePuntos puntos={detailItems} foto={fotoPuntos} />
                    )}
                </div>
            </section>

            {/* Escena 3D a todo lo ancho, pegada a "Qué hacemos" (monitoreo continuo). */}
            {service.escena3d === "monitoreo-continuo" && (
                <section className="w-full bg-white pb-12 lg:pb-20">
                    <div className="max-w-7xl mx-auto px-6">
                        <EscenaMonitoreo />
                    </div>
                </section>
            )}

            {/* Diferenciador de termografía: la misma escena a simple vista y
                con cámara térmica. Va pegado a "Qué hacemos" porque es la
                demostración de lo que ahí se afirma. */}
            {service.comparador && (
                <ComparadorTermico comparador={service.comparador} paso={paso()} />
            )}

            {/* Diferenciador de tierras: la ruta completa en cuadros, con el
                valor de cada punto y el que falló a la vista. */}
            {service.mapaPuntos && (
                <MapaPuntos mapa={service.mapaPuntos} paso={paso()} />
            )}

            {/* Estudios eléctricos: el programa por técnicas, con un
                hallazgo de ejemplo en cada una. */}
            {service.tecnicas && <TecnicasElectricas tecnicas={service.tecnicas} paso={paso()} />}

            {/* Diagnóstico integral: la hoja de una máquina tal como la
                genera IDAP, con las disciplinas como renglones de una ficha. */}
            {service.hojaIntegral && <HojaIntegral hoja={service.hojaIntegral} paso={paso()} />}

            {/* Diagnóstico integral: el motor en corte con las cuatro técnicas en
                órbita. Era la apertura; al llegar la escena 3D pasó aquí. */}
            {service.motor360 && (
                <section className="w-full bg-white py-12 lg:py-20">
                    <div className="max-w-7xl mx-auto px-6">
                        <div className="mb-10 max-w-3xl">
                            <Antetitulo paso={paso()}>{service.motor360.etiqueta}</Antetitulo>
                            <h2 className="mt-2 text-3xl lg:text-[2.75rem] font-extrabold text-primary leading-tight">
                                {service.motor360.titulo}
                            </h2>
                            <p className="mt-3 text-tertiary text-lg leading-relaxed text-justify">{service.motor360.texto}</p>
                        </div>
                        <PorQueMuestrear porQue={service.motor360.porQue} />
                    </div>
                </section>
            )}

            <ServiceProof certificacion={service.certificacion} />

            {/* Lo que nos hace diferentes: pestañas con imagen, igual que en
                monitoreo continuo. */}
            {service.diferencias && (
                <section className="w-full bg-gray-50 py-12 lg:py-20">
                    <div className="max-w-7xl mx-auto px-6">
                        <div className="mb-10 max-w-3xl">
                            <Antetitulo paso={paso()}>{service.diferencias.etiqueta}</Antetitulo>
                            <h2 className="mt-2 text-3xl lg:text-[2.75rem] font-extrabold text-primary leading-tight">
                                {service.diferencias.titulo}
                            </h2>
                        </div>
                        <ServicePuntos puntos={service.diferencias.items} />
                    </div>
                </section>
            )}

            {/* Si el servicio trae videos para el flujo, van en lugar del diagrama. */}
            {service.videos?.filter((g) => g.lugar === "flujo").map((g) => (
                <VideosServicio key={g.titulo} grupo={g} paso={paso()} />
            ))}
            {service.diagramas?.includes("flujo-servicio") && !service.videos?.some((g) => g.lugar === "flujo") && (
                <DiagramaServicio
                    clave="flujo-servicio"
                    paso={paso()}
                    flujo={service.flujo}
                    encabezado={service.flujoEncabezado}
                    sinAhorro
                />
            )}
            {service.videos?.filter((g) => g.lugar === "tras-flujo").map((g) => (
                <VideosServicio key={g.titulo} grupo={g} paso={paso()} />
            ))}

            {/* En qué se traduce: la misma falla con y sin el servicio. */}
            {service.valor && <ValorParo valor={service.valor} paso={paso()} />}
            {service.traduccion && <EnQueSeTraduce traduccion={service.traduccion} paso={paso()} />}

            {/* Sensores: un punto real día por día, la intervención y su efecto
                (venía de la plantilla de monitoreo continuo). */}
            {service.tendenciaIntervencion && (
                <TendenciaIntervencion tendencia={service.tendenciaIntervencion} paso={paso()} />
            )}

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

            {/* Diferenciador de aceite: la misma máquina muestra tras
                muestra, con la acción correctiva en medio. Va después del
                entregable porque es lo que el informe permite ver con el
                tiempo, y es la única prueba de que el servicio funcionó. */}
            {service.tendencia && (
                <GraficaTendencia tendencia={service.tendencia} paso={paso()} />
            )}

            {/* Una variante del servicio con fotos propias, después de la
                prueba principal y antes del cierre. */}
            {service.apartadoFotos && (
                <ApartadoFotos apartado={service.apartadoFotos} paso={paso()} />
            )}

            {/* La escala con la que se califica cada equipo, para los
                servicios que la expliquen aparte en lugar de enseñarla
                aplicada dentro del entregable. */}
            {service.semaforo && (
                <Semaforo
                    titulo={service.semaforo.titulo}
                    subtitulo={service.semaforo.subtitulo}
                    zonas={service.semaforo.zonas}
                    paso={paso()}
                />
            )}

            {/* Dónde aplica y qué detecta: la última duda antes de cotizar,
                "¿sirve para mis equipos?", contestada en fichas. */}
            {service.videos?.some((g) => g.lugar === "cobertura")
                ? service.videos
                      .filter((g) => g.lugar === "cobertura")
                      .map((g) => <VideosServicio key={g.titulo} grupo={g} paso={paso()} />)
                : service.cobertura && <Cobertura cobertura={service.cobertura} paso={paso()} />}

            {/* Related Products */}
            {/* <RelatedProducts
                title={service.relatedProducts.title}
                subtitle={service.relatedProducts.subtitle}
                items={service.relatedProducts.items}
            /> */}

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

            </>)}

            {/* Un solo cierre: la pregunta del servicio con su formulario, justo
                después del FAQ. Antes había una banda naranja con los mismos
                botones y, en celular, dos pantallas y media de cursos antes del
                formulario (2026-12-25). */}
            <section id="contacto">
                {service.energia && service.cta ? <FormularioEnergia cta={service.cta} energia={{ formulario: service.energia.formulario, mensaje: service.energia.mensaje, plantas: service.energia.plantas }} /> : service.vibraciones && service.cta ? <FormularioVibraciones cta={service.cta} formulario={service.vibraciones.formulario} /> : service.aceite && service.cta ? <FormularioAceite cta={service.cta} formulario={service.aceite.formulario} /> : service.arcoElectrico && service.cta ? <FormularioArco cta={service.cta} formulario={service.arcoElectrico.formulario} /> : service.ultrasonido && service.cta ? <FormularioUltrasonido cta={service.cta} formulario={service.ultrasonido.formulario} /> : service.termo && service.cta ? <FormularioTermo cta={service.cta} formulario={service.termo.formulario} /> : service.acusticos && service.cta ? <FormularioAcusticos cta={service.cta} formulario={service.acusticos.formulario} /> : <ContactForm
                    cierre={
                        service.cta && {
                            titulo: service.cta.title,
                            texto: service.cta.text,
                            datos: service.cta.datos,
                            whatsapp: service.cta.whatsappMessage,
                        }
                    }
                />}
            </section>

            {/* Para quien no viene a cotizar: capacitarse o leer */}
            <CursosTeaser />

            {/* Artículos del blog sobre el mismo tema. Ahí vive lo educativo
                que esta página ya no carga: curva P-F, modos de falla,
                severidad. Sirve al lector que todavía está aprendiendo y no
                listo para cotizar. */}
            <GuiasRelacionadas articulos={articulosRelacionados} />
        </main>
    );
}

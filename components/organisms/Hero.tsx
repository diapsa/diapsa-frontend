"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import EscenaDolor from "@/components/organisms/EscenaDolor";
import EscenaHero, { type VarianteHero } from "@/components/organisms/EscenaHero";
import { SITE_CONFIG } from "@/lib/constants";

/**
 * Hero
 * La primera pantalla de la portada: un mensaje fijo y cuatro pestañas, una
 * por puerta de entrada (monitoreo de condición, sensores 24/7, fugas de gas
 * y cursos). Quien llega elige la suya; nada cambia solo.
 *
 * Por qué pestañas y no carrusel (2026-12-21): se revisaron doce heros de
 * competidores y de empresas de software y ninguno rota solo. Con el
 * carrusel, gas, sensores y cursos quedaban escondidos detrás de un cambio
 * cada 9 s; ahora las cuatro puertas se ven desde el primer segundo. El
 * movimiento lo sigue poniendo la escena 3D de la primera pestaña (el
 * analista recorre la planta y los hallazgos quedan en IDAP) y, mientras
 * la escena no arranca, se ve una imagen fija de esa misma planta; las
 * otras tres llevan fotos reales. Todas viven en el DOM y se funden por opacidad,
 * así la escena se monta una sola vez.
 *
 * Arriba va la prueba en una línea (sensores monitoreados, analistas
 * Categoría 3, años), fija para las cuatro pestañas. En el carrusel ese
 * renglón quedaba tapado por el menú en escritorio. Abajo, la tira de
 * logotipos de clientes que manda la página.
 */

type Boton = { label: string; href: string; whatsapp?: boolean };
type Foto = { src: string; alt: string };

type Puerta = {
  id: string;
  /** Nombre en la pestaña. */
  pestana: string;
  /** Renglón chico bajo el nombre (solo escritorio). */
  detalle: string;
  title: string;
  titleHighlight: string;
  description: string;
  cta: Boton;
  ctaSecondary: Boton;
  /** Foto de la columna derecha; si faltan foto y mosaico, va la escena 3D. */
  image?: Foto;
  /** Tres fotos reales en mosaico: la primera va grande y las otras dos,
      chicas, a su derecha (2026-12-21). Salen de las fotos de campo que ya
      tiene el sitio, recortadas y con la luz corregida en public/images/hero. */
  mosaico?: [Foto, Foto, Foto];
  /** Etiqueta chica sobre la foto grande del mosaico. */
  etiqueta?: string;
  /** Muestra lo que certificamos: el sello de ITZAM sobre la foto y las
      normas bajo el texto (pestaña de cursos). */
  certifica?: boolean;
};

// Lo que certifica DIAPSA, para la pestaña de cursos.
const CERTIFICACIONES = [
  { norma: "ISO 18436-2", tecnica: "Vibraciones, Categorías I y II" },
  { norma: "ISO 18436-7", tecnica: "Termografía, Categorías I y II" },
  { norma: "Ultrasonido", tecnica: "Especialista y analista" },
];

const WHATSAPP = `https://wa.me/${SITE_CONFIG.contact.whatsapp}?text=${encodeURIComponent("Hola, quiero información para mi planta.")}`;

const PUERTAS: Puerta[] = [
  {
    id: "monitoreo",
    pestana: "Monitoreo de condición",
    detalle: "Medimos tus equipos en ruta",
    title: "SABEMOS CÓMO ESTÁ CADA EQUIPO DE TU PLANTA",
    titleHighlight: "ANTES DE QUE FALLE",
    description:
      "Medimos vibraciones, temperatura, ultrasonido, aceite y energía con tus equipos en operación. Un analista certificado revisa cada hallazgo y te dice qué intervenir y cuándo.",
    // El destino de la medición sin costo lo manda la página (hrefMedicion).
    cta: { label: "Medimos tres equipos sin costo", href: "/contacto" },
    ctaSecondary: { label: "WhatsApp", href: WHATSAPP, whatsapp: true },
  },
  {
    id: "continuo",
    pestana: "Sensores 24/7",
    detalle: "Monitoreo continuo y diagnóstico remoto",
    title: "SENSORES EN TUS EQUIPOS CRÍTICOS",
    titleHighlight: "LAS 24 HORAS",
    description:
      "Sensores de vibración, cámaras térmicas fijas, sensores acústicos y DGA en línea para cuando la falla no da tiempo de esperar la siguiente ruta.",
    cta: { label: "Ver monitoreo continuo", href: "/servicios/monitoreo-continuo" },
    ctaSecondary: { label: "Solicitar demo", href: "/contacto" },
    mosaico: [
      { src: "/images/hero/sensores-instalacion.webp", alt: "Técnico de DIAPSA instalando un sensor en planta" },
      { src: "/images/hero/sensores-montado.webp", alt: "Sensor de vibración inalámbrico montado en un equipo de proceso" },
      { src: "/images/hero/sensores-motor.webp", alt: "Sensor de vibración instalado junto a un motor" },
    ],
    etiqueta: "En línea las 24 horas",
  },
  {
    id: "gas",
    pestana: "Fugas de gas",
    detalle: "Cámara OGI, acústica y LDAR",
    title: "VE LA FUGA",
    titleHighlight: "ANTES QUE LA MULTA",
    description:
      "Cámara OGI o cámara acústica con láser TDLAS para encontrar fugas invisibles, y programas LDAR para el cumplimiento del PPCIEM ante la ASEA.",
    cta: { label: "Ver detección de gas", href: "/servicios/deteccion-gas" },
    ctaSecondary: { label: "Cotizar inspección", href: "/contacto" },
    image: { src: "/images/deteccion-gas/campo/inspeccion-planta.webp", alt: "Analista de DIAPSA inspeccionando fugas de gas en una planta" },
  },
  {
    id: "cursos",
    pestana: "Cursos",
    detalle: "Certificación ISO 18436",
    title: "FORMA A TU GENTE",
    titleHighlight: "CON QUIEN TRABAJA EN CAMPO",
    description:
      "Formación técnica, talleres y certificaciones en vibraciones, termografía y ultrasonido, con respaldo de ITZAM, y el diplomado en confiabilidad operativa.",
    cta: { label: "Ver los cursos", href: "/cursos" },
    ctaSecondary: { label: "Conocer el diplomado", href: "/cursos/diplomado-confiabilidad-operativa" },
    mosaico: [
      { src: "/images/hero/cursos-campo.webp", alt: "Instructor de DIAPSA y participantes midiendo vibraciones en un motor" },
      { src: "/images/hero/cursos-aula.webp", alt: "Clase de termografía con la imagen térmica proyectada" },
      { src: "/images/hero/cursos-constancias.webp", alt: "Grupo con sus constancias al terminar un curso de certificación" },
    ],
    certifica: true,
  },
];

// Segundo de la historia "con" en que entra el analista.
const INICIO_CIERRE = 12.5;

function Flecha() {
  return (
    <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
    </svg>
  );
}

function IconoWhatsApp() {
  return (
    <svg className="h-5 w-5 shrink-0 text-[#25D366]" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884a9.82 9.82 0 0 1 6.988 2.896 9.82 9.82 0 0 1 2.893 6.994c-.003 5.45-4.437 9.885-9.885 9.885M20.52 3.449C18.24 1.245 15.24 0 12.045 0 5.463 0 .104 5.359.101 11.945c0 2.096.549 4.142 1.593 5.945L0 24l6.304-1.654a11.9 11.9 0 0 0 5.740 1.464h.005c6.585 0 11.946-5.359 11.949-11.945a11.87 11.87 0 0 0-3.479-8.416" />
    </svg>
  );
}

const CLASE_PRINCIPAL =
  "inline-flex items-center gap-2 rounded-xs bg-secondary px-7 py-3 font-bold text-primary shadow-md transition-colors hover:bg-white";
const CLASE_SECUNDARIO =
  "inline-flex items-center gap-2 rounded-xs border border-white/40 px-7 py-3 font-bold text-white transition-colors hover:border-secondary hover:text-secondary";

function BotonHero({ boton, principal, activa }: { boton: Boton; principal?: boolean; activa: boolean }) {
  const clase = principal ? CLASE_PRINCIPAL : CLASE_SECUNDARIO;
  if (boton.whatsapp) {
    return (
      <a
        href={boton.href}
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={activa ? 0 : -1}
        aria-label="Escribir por WhatsApp"
        className={clase}
      >
        <IconoWhatsApp /> {boton.label}
      </a>
    );
  }
  return (
    <Link href={boton.href} prefetch={false} tabIndex={activa ? 0 : -1} className={clase}>
      {boton.label} {principal && <Flecha />}
    </Link>
  );
}

// Agrega la pestaña al conjunto de las ya vistas (mismo objeto si ya estaba).
const anotar = (v: Set<number>, i: number) => (v.has(i) ? v : new Set(v).add(i));

type Props = {
  /** Enlace al formulario con la medición sin costo ya elegida. */
  hrefMedicion?: string;
  /** Tira de logotipos de clientes, pegada al borde inferior. */
  logos?: ReactNode;
};

export default function Hero({ hrefMedicion, logos }: Props) {
  const [actual, setActual] = useState(0);
  // Pestañas que ya se mostraron: solo esas cargan su foto. Antes las cuatro
  // fotos se pedían de entrada aunque tres estuvieran ocultas (Clarity,
  // 2026-10-05: LCP de 5.4 s en la portada).
  const [vistas, setVistas] = useState<Set<number>>(() => new Set([0]));
  const pestanas = useRef<(HTMLButtonElement | null)[]>([]);
  // La columna de la foto solo existe en escritorio (2026-11-15). La escena
  // se monta solo ahí: su póster lleva prioridad y, oculto con CSS, el
  // celular lo descargaba igual sin mostrarlo.
  const [ancha, setAncha] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const medir = () => setAncha(mq.matches);
    medir();
    mq.addEventListener("change", medir);
    return () => mq.removeEventListener("change", medir);
  }, []);

  // Solo para comparar en local (2026-12-24): ?escena=radiografia, ronda o
  // actual. Al elegir una se quita esto y queda fija.
  const [escena, setEscena] = useState<VarianteHero | "actual">("radiografia");
  useEffect(() => {
    const leer = () => {
      const e = new URLSearchParams(window.location.search).get("escena");
      if (e === "ronda" || e === "actual") setEscena(e);
    };
    leer();
  }, []);

  const irA = (i: number) => {
    const destino = (i + PUERTAS.length) % PUERTAS.length;
    setActual(destino);
    setVistas((v) => anotar(v, destino));
    return destino;
  };

  // Flechas del teclado entre pestañas, como pide el patrón de pestañas.
  const alTeclear = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const paso = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!paso) return;
    e.preventDefault();
    pestanas.current[irA(i + paso)]?.focus();
  };

  return (
    <section id="hero" className="relative w-full overflow-hidden bg-primary">
      {/* La foto del engranaje de fondo, como en el hero original, velada con
          el azul de la marca para que el texto se lea. */}
      <Image src="/images/screen.webp" alt="" fill priority quality={60} sizes="100vw" className="object-cover" />
      <div className="absolute inset-0 bg-primary/65" />
      <div className="pointer-events-none absolute -left-32 top-1/3 h-96 w-96 rounded-full bg-secondary/10 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-white/5 blur-3xl" />

      {/* El menú va fijo encima y mide 131 px en escritorio (108 en celular):
          el relleno de arriba deja la línea de prueba a la vista. Letra y
          aires van medidos para que las pestañas quepan en una pantalla de
          768 px de alto; el renglón chico de cada pestaña solo sale cuando
          la pantalla es más alta. */}
      <div className="relative mx-auto max-w-7xl px-6 pb-8 pt-[7.5rem] lg:pt-36 2xl:max-w-[88rem] 2xl:px-10">
        <p className="mb-4 text-xs font-semibold uppercase leading-relaxed lg:mb-3 tracking-wide text-secondary lg:text-sm lg:tracking-widest">
          3,000 sensores monitoreados hoy <span aria-hidden="true">·</span> Analistas de vibraciones Categoría 3{" "}
          <span className="hidden sm:inline">
            <span aria-hidden="true">·</span> Más de 20 años
          </span>
        </p>

        <div className="relative grid grid-cols-1 items-center gap-10 lg:grid-cols-[5fr_6fr] lg:gap-12 2xl:grid-cols-[6fr_7fr] 2xl:gap-16">
          {PUERTAS.map((s, i) => {
            const activa = i === actual;
            const cta = i === 0 && hrefMedicion ? { ...s.cta, href: hrefMedicion } : s.cta;
            return (
              <div
                key={s.id}
                id={`hero-panel-${s.id}`}
                role="tabpanel"
                aria-labelledby={`hero-pestana-${s.id}`}
                aria-hidden={!activa}
                className={`col-start-1 row-start-1 grid grid-cols-1 items-center gap-10 transition-opacity duration-300 ease-out lg:grid-cols-[5fr_6fr] lg:gap-12 2xl:grid-cols-[6fr_7fr] 2xl:gap-16 ${
                  activa ? "opacity-100" : "pointer-events-none opacity-0"
                }`}
                style={{ gridColumn: "1 / -1" }}
              >
                <div className="flex flex-col">
                  {i === 0 ? (
                    <h1 className="mb-5 text-3xl font-extrabold leading-tight text-white sm:text-4xl lg:text-[2.6rem] 2xl:text-5xl">
                      {s.title} <span className="text-secondary">{s.titleHighlight}</span>
                    </h1>
                  ) : (
                    <p role="heading" aria-level={2} className="mb-5 text-3xl font-extrabold leading-tight text-white sm:text-4xl lg:text-[2.6rem] 2xl:text-5xl">
                      {s.title} <span className="text-secondary">{s.titleHighlight}</span>
                    </p>
                  )}
                  <p className="mb-6 max-w-xl text-justify lg:mb-5 text-base leading-relaxed text-white/80 lg:text-lg 2xl:max-w-2xl 2xl:text-xl">{s.description}</p>
                  {s.certifica && (
                    <ul className="-mt-1 mb-6 hidden max-w-xl sm:grid grid-cols-1 gap-2 sm:grid-cols-3">
                      {CERTIFICACIONES.map((c) => (
                        <li key={c.norma} className="rounded-sm border border-secondary/40 bg-primary/60 px-3 py-2 backdrop-blur-sm">
                          <p className="text-sm font-extrabold text-secondary">{c.norma}</p>
                          <p className="text-xs leading-snug text-white/80">{c.tecnica}</p>
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="flex flex-wrap gap-3">
                    <BotonHero boton={cta} principal activa={activa} />
                    <BotonHero boton={s.ctaSecondary} activa={activa} />
                  </div>
                </div>

                <div className="hidden w-full lg:block">
                  {s.mosaico ? (
                    vistas.has(i) && (
                      <div className="relative grid aspect-[16/10] w-full grid-cols-3 grid-rows-2 gap-2">
                        {s.mosaico.map((f, n) => (
                          <div
                            key={f.src}
                            className={`relative overflow-hidden rounded-[14px] shadow-2xl ring-1 ring-white/10 ${n === 0 ? "col-span-2 row-span-2" : ""}`}
                          >
                            <Image
                              src={f.src}
                              alt={f.alt}
                              fill
                              sizes={n === 0 ? "(min-width: 1024px) 36vw, 100vw" : "(min-width: 1024px) 18vw, 50vw"}
                              className="object-cover"
                            />
                          </div>
                        ))}
                        {s.etiqueta && (
                          <span className="absolute bottom-3 left-3 inline-flex items-center gap-2 rounded-full bg-primary/85 px-4 py-2 text-sm font-bold text-white shadow-xl ring-1 ring-white/15 backdrop-blur-sm">
                            <span className="h-2.5 w-2.5 rounded-full bg-[#25D366] motion-safe:animate-pulse" aria-hidden="true" />
                            {s.etiqueta}
                          </span>
                        )}
                        {s.certifica && (
                          <div className="absolute bottom-3 left-3 flex items-center gap-3 rounded-full bg-primary/85 py-1.5 pl-1.5 pr-4 shadow-xl ring-1 ring-secondary/40 backdrop-blur-sm">
                            <Image src="/images/itzam-gold-coin.png" alt="Sello de certificación ITZAM" width={200} height={200} className="h-14 w-14" />
                            <span className="text-left">
                              <span className="block text-xs font-semibold uppercase tracking-widest text-secondary">Certificamos</span>
                              <span className="block text-sm font-extrabold leading-tight text-white">Con respaldo de ITZAM</span>
                            </span>
                          </div>
                        )}
                      </div>
                    )
                  ) : s.image ? (
                    vistas.has(i) && (
                      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[14px] shadow-2xl ring-1 ring-white/10">
                        <Image src={s.image.src} alt={s.image.alt} fill sizes="(min-width: 1024px) 55vw, 100vw" className="object-cover" />
                      </div>
                    )
                  ) : (
                    ancha && (escena !== "actual" ? <EscenaHero key={escena} variante={escena} /> : <EscenaDolor modo="con" inicio={INICIO_CIERRE} poster={{ src: "/images/hero/planta-idap.webp", alt: "Planta en 3D con sus equipos inspeccionados y los hallazgos priorizados en IDAP" }} />)
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Las cuatro puertas, siempre a la vista */}
        <div className="mt-7 lg:mt-6">
          <p id="hero-puertas" className="mb-2 text-xs font-semibold uppercase tracking-widest text-white/60">
            ¿Por dónde quieres empezar?
          </p>
          <div role="tablist" aria-labelledby="hero-puertas" className="grid grid-cols-2 gap-2 lg:grid-cols-4 lg:gap-3">
            {PUERTAS.map((s, i) => {
              const activa = i === actual;
              return (
                <button
                  key={s.id}
                  ref={(el) => {
                    pestanas.current[i] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`hero-pestana-${s.id}`}
                  aria-selected={activa}
                  aria-controls={`hero-panel-${s.id}`}
                  tabIndex={activa ? 0 : -1}
                  onClick={() => irA(i)}
                  onKeyDown={(e) => alTeclear(e, i)}
                  className={`flex items-center gap-3 rounded-sm border px-3 py-2.5 text-left backdrop-blur-sm transition-colors lg:px-4 lg:py-3 ${
                    activa
                      ? "border-secondary bg-primary/80 text-white"
                      : "border-white/20 bg-primary/40 text-white/75 hover:border-white/60 hover:text-white"
                  }`}
                >
                  <span className={`h-8 w-1 shrink-0 rounded-full transition-colors ${activa ? "bg-secondary" : "bg-white/25"}`} aria-hidden="true" />
                  <span className="min-w-0">
                    <span className="block text-sm font-bold leading-tight lg:text-base">{s.pestana}</span>
                    <span className="hidden text-xs leading-snug text-white/60 lg:[@media(min-height:800px)]:block">{s.detalle}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {logos}
    </section>
  );
}

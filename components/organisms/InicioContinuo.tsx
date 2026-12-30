"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import IconoMenu from "@/components/atoms/IconoMenu";

/**
 * InicioContinuo
 * El monitoreo continuo en la portada (Emiliano, 2026-12-23: "parece que solo
 * hacemos servicios tradicionales, hay que ver cómo integramos los de
 * monitoreo continuo, que se vea que estamos innovando"). Una tecnología a la
 * vez, con la misma escena animada que abre la página de su servicio.
 *
 * Los textos no afirman nada que no esté ya en data/servicios/<slug>.json.
 * La excepción es la cámara sobre riel: su página sigue sin publicarse en la
 * rama feat/robot-bandas, en espera del acuerdo con el fabricante. Aquí usa un
 * modelo propio, sin marca, enlaza a contacto y se quita con MOSTRAR_RIEL.
 *
 * Cabe en una pantalla de escritorio ("ese apartado está muy grande", mismo
 * día): la lista y el texto a la izquierda, la escena a la derecha. Los textos
 * comparten lugar para que la página no brinque al cambiar de tecnología.
 *
 * Las escenas traen Three.js y dibujan sin parar, así que solo existe la de
 * la pestaña elegida y solo mientras el apartado anda cerca de la pantalla.
 */

const MOSTRAR_RIEL = false;

const Hueco = () => <div className="aspect-[4/3] w-full rounded-md bg-white/10" />;
const EscenaTermicas = dynamic(() => import("./EscenaTermicas"), { ssr: false, loading: Hueco });
const EscenaHuella = dynamic(() => import("./EscenaHuella"), { ssr: false, loading: Hueco });
const EscenaDga = dynamic(() => import("./EscenaDga"), { ssr: false, loading: Hueco });
const EscenaSensores = dynamic(() => import("./EscenaSensores"), { ssr: false, loading: Hueco });
const EscenaRiel = dynamic(() => import("./EscenaRiel"), { ssr: false, loading: Hueco });

const BASE = "/servicios/monitoreo-continuo";

const TECNOLOGIAS = [
  {
    id: "termicas",
    icono: "camaras",
    nombre: "Cámaras térmicas fijas",
    vigila: "Tableros, hornos y bandas",
    titulo: "La conexión floja se ve en minutos",
    texto: "La cámara se queda frente al equipo y mide sin parar. No espera a la siguiente ruta.",
    href: `${BASE}/camaras-termicas`,
    enlace: "Ver cámaras térmicas",
    escena: (
      <EscenaTermicas foto={{ src: "/images/servicios/termografia-infrarroja/campo-02.webp", alt: "Termograma de un tablero con un punto caliente" }} />
    ),
  },
  // Dentro de la condición para que, apagada, ni su texto llegue al navegador.
  ...(MOSTRAR_RIEL
    ? [
        {
          id: "riel",
          icono: "riel",
          nombre: "Cámara sobre riel",
          vigila: "Bandas transportadoras",
          titulo: "Una cámara que recorre toda la banda",
          texto: "Va por su riel a lo largo de la banda y encuentra el rodillo caliente antes de que se trabe.",
          href: "/contacto?motivo=servicios&interes=Proyectos+de+C%C3%A1maras+T%C3%A9rmicas",
          enlace: "Preguntar por este proyecto",
          escena: <EscenaRiel />,
        },
      ]
    : []),
  {
    id: "acusticos",
    icono: "acusticos",
    nombre: "Sensores acústicos",
    vigila: "Transformadores",
    titulo: "El transformador suena distinto antes de fallar",
    texto: "El sensor lo escucha todo el día y reconoce una descarga parcial o un núcleo que se afloja.",
    href: `${BASE}/sensores-acusticos`,
    enlace: "Ver sensores acústicos",
    escena: (
      <EscenaHuella foto={{ src: "/images/servicios/sensores-acusticos/campo-08.webp", alt: "Especialista de DIAPSA frente a las boquillas de una subestación de alta tensión" }} />
    ),
  },
  {
    id: "aceite",
    icono: "dga",
    nombre: "Analizador de aceite en sitio",
    vigila: "Gases del transformador",
    titulo: "Los gases del aceite, medidos cada hora",
    texto: "El monitor toma aceite del transformador ahí mismo. La falla que empieza entre dos muestras se ve el mismo día.",
    href: `${BASE}/dga-en-linea`,
    enlace: "Ver análisis de gases en línea",
    escena: (
      <EscenaDga foto={{ src: "/images/servicios/dga-en-linea/transformador-entre-muros.webp", alt: "Transformador de potencia entre dos muros de concreto, con sus radiadores y sus boquillas" }} />
    ),
  },
  {
    id: "vibracion",
    icono: "sensores-vibracion",
    nombre: "Sensores de vibración",
    vigila: "Motores, bombas y ventiladores",
    titulo: "Una lectura cada 10 minutos",
    texto: "El sensor inalámbrico se queda en la máquina y la falla que nace entre dos rutas se ve el mismo día.",
    href: `${BASE}/sensores-vibracion`,
    enlace: "Ver sensores de vibración",
    escena: (
      <EscenaSensores foto={{ src: "/images/servicios/sensores-vibracion/instalacion-sensor.webp", alt: "Técnica de DIAPSA instalando un sensor de vibración inalámbrico en un equipo de proceso" }} />
    ),
  },
];

const Flecha = () => (
  <svg className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
  </svg>
);

export default function InicioContinuo() {
  const [activa, setActiva] = useState(0);
  const [cerca, setCerca] = useState(false);
  const cuadro = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = cuadro.current;
    if (!el) return;
    const ver = new IntersectionObserver(([e]) => setCerca(e.isIntersecting), { rootMargin: "300px 0px" });
    ver.observe(el);
    return () => ver.disconnect();
  }, []);

  return (
    <section
      id="monitoreo-continuo"
      className="w-full scroll-mt-20 py-10 text-white lg:py-12"
      style={{ background: "linear-gradient(135deg, #001526 0%, #002e46 55%, #063a60 100%)" }}
      aria-labelledby="inicio-continuo"
    >
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid gap-x-12 gap-y-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:grid-rows-[auto_auto_1fr]">
          <div>
            <h2 id="inicio-continuo" className="text-3xl font-extrabold leading-tight">
              Tus equipos críticos, <span className="text-secondary lg:block">vigilados las 24 horas</span>
            </h2>
            <p className="mt-2 leading-relaxed text-white/80">
              La ruta mide una vez al mes. Estas tecnologías se quedan en tu planta y avisan en cuanto algo cambia.
            </p>
          </div>

          {/* En celular la tira se desliza; en escritorio es una lista */}
          <ul className="-mx-6 flex snap-x scroll-px-6 gap-2 overflow-x-auto px-6 [scrollbar-width:none] lg:mx-0 lg:flex-col lg:gap-0 lg:overflow-visible lg:border-l-2 lg:border-white/15 lg:px-0">
            {TECNOLOGIAS.map((t, i) => {
              const es = i === activa;
              return (
                <li key={t.id} className="shrink-0 snap-start">
                  <button
                    type="button"
                    aria-pressed={es}
                    aria-controls="continuo-detalle"
                    onClick={(e) => {
                      setActiva(i);
                      // En celular la elegida queda completa a la vista
                      e.currentTarget.scrollIntoView({ inline: "center", block: "nearest" });
                    }}
                    className={`flex min-h-11 w-full items-center gap-3 rounded-md border px-3 text-left transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white lg:-ml-0.5 lg:w-[calc(100%+2px)] lg:rounded-none lg:border-0 lg:border-l-4 ${
                      es ? "border-secondary bg-white/10" : "border-white/15 hover:bg-white/5 lg:border-transparent"
                    }`}
                  >
                    <IconoMenu icono={t.icono} oscuro className={es ? "!text-secondary" : ""} />
                    <span className="whitespace-nowrap font-bold">{t.nombre}</span>
                    <span className="ml-auto hidden text-sm text-white/60 xl:block">{t.vigila}</span>
                  </button>
                </li>
              );
            })}
          </ul>

          <div ref={cuadro} className="aspect-[4/3] w-full self-center lg:col-start-2 lg:row-span-3 lg:row-start-1">
            {cerca ? <div key={TECNOLOGIAS[activa].id}>{TECNOLOGIAS[activa].escena}</div> : <Hueco />}
          </div>

          {/* Todos los textos van en la página y ocupan el mismo lugar; solo se ve el de la elegida */}
          <div id="continuo-detalle" aria-live="polite" className="grid">
            {TECNOLOGIAS.map((t, i) => (
              <div key={t.id} className={`col-start-1 row-start-1 ${i === activa ? "" : "invisible"}`}>
                <h3 className="text-xl font-extrabold leading-snug">{t.titulo}</h3>
                <p className="mt-1.5 leading-relaxed text-white/80">{t.texto}</p>
                <Link href={t.href} prefetch={false} className="mt-3 inline-flex min-h-8 items-center gap-1.5 font-bold text-secondary transition-colors hover:text-white">
                  {t.enlace} <Flecha />
                </Link>
              </div>
            ))}
          </div>
        </div>

        <Link
          href={`${BASE}/diagnostico-remoto`}
          prefetch={false}
          className="group mt-6 flex flex-col gap-x-6 gap-y-2 border-t border-white/15 pt-5 sm:flex-row sm:items-center"
        >
          <span className="shrink-0 text-3xl font-extrabold leading-none text-secondary">
            3,000 <span className="text-lg text-white">sensores</span>
          </span>
          <span className="text-balance flex-1 leading-snug text-white/80">Los monitoreamos hoy, con analistas de vibraciones Categoría 3 que revisan cada alarma, a cualquier hora.</span>
          <span className="inline-flex items-center gap-1.5 font-bold text-secondary transition-colors group-hover:text-white">
            Ver diagnóstico remoto 24/7 <Flecha />
          </span>
        </Link>
      </div>
    </section>
  );
}

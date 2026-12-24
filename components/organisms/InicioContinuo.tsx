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
 * dibujo propio, sin marca, enlaza a contacto y se quita con MOSTRAR_RIEL.
 *
 * Las escenas traen Three.js y dibujan sin parar, así que solo existe la de
 * la pestaña elegida y solo mientras el apartado anda cerca de la pantalla.
 */

const MOSTRAR_RIEL = true;

const Hueco = () => <div className="aspect-[4/3] w-full rounded-md bg-white/10" />;
const EscenaTermicas = dynamic(() => import("./EscenaTermicas"), { ssr: false, loading: Hueco });
const EscenaHuella = dynamic(() => import("./EscenaHuella"), { ssr: false, loading: Hueco });
const EscenaDga = dynamic(() => import("./EscenaDga"), { ssr: false, loading: Hueco });
const EscenaSensores = dynamic(() => import("./EscenaSensores"), { ssr: false, loading: Hueco });
const RobotEnBanda = dynamic(() => import("./RobotEnBanda"), { ssr: false, loading: Hueco });

const BASE = "/servicios/monitoreo-continuo";

const TECNOLOGIAS = [
  {
    id: "termicas",
    icono: "camaras",
    nombre: "Cámaras térmicas fijas",
    vigila: "Tableros, hornos y bandas",
    titulo: "La conexión floja se ve en minutos",
    texto: "La cámara se queda frente al equipo y mide sin parar. No espera a la siguiente ruta.",
    datos: ["Aprende cómo se comporta cada punto", "No confunde el calor del día con una falla", "Un termógrafo revisa la alerta"],
    href: `${BASE}/camaras-termicas`,
    enlace: "Ver cámaras térmicas",
    escena: (
      <EscenaTermicas foto={{ src: "/images/servicios/termografia-infrarroja/campo-02.webp", alt: "Termograma de un tablero con un punto caliente" }} />
    ),
  },
  {
    id: "riel",
    icono: "riel",
    nombre: "Cámara sobre riel",
    vigila: "Bandas transportadoras",
    titulo: "Una cámara que recorre toda la banda",
    texto: "Va por su riel a lo largo de la banda y encuentra el rodillo caliente antes de que se trabe.",
    datos: ["Cámara visible, térmica y sonido", "Nadie camina junto a la banda", "Por proyecto, con levantamiento en sitio"],
    href: "/contacto?motivo=servicios&interes=Proyectos+de+C%C3%A1maras+T%C3%A9rmicas",
    enlace: "Preguntar por este proyecto",
    escena: <RobotEnBanda />,
  },
  {
    id: "acusticos",
    icono: "acusticos",
    nombre: "Sensores acústicos",
    vigila: "Transformadores",
    titulo: "El transformador suena distinto antes de fallar",
    texto: "El sensor lo escucha todo el día y reconoce una descarga parcial o un núcleo que se afloja.",
    datos: ["Montado por fuera, sin abrir el equipo", "Aprende la huella de cada transformador", "Avisa por la falla, no por la carga"],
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
    datos: ["Cinco o nueve gases, más humedad", "Dice qué gas creció y qué tan rápido", "Sin gas portador ni de calibración"],
    href: `${BASE}/dga-en-linea`,
    enlace: "Ver análisis de gases en línea",
    escena: (
      <EscenaDga foto={{ src: "/images/servicios/analisis-de-aceite/dga-transformador.webp", alt: "Transformador de potencia en operación, con sus válvulas de muestreo" }} />
    ),
  },
  {
    id: "vibracion",
    icono: "sensores-vibracion",
    nombre: "Sensores de vibración",
    vigila: "Motores, bombas y ventiladores",
    titulo: "Una lectura cada 10 minutos",
    texto: "El sensor inalámbrico se queda en la máquina y la falla que nace entre dos rutas se ve el mismo día.",
    datos: ["Lo instala un especialista Categoría 3", "Cada alerta se confirma en el espectro", "Mide donde nadie debería subir"],
    href: `${BASE}/sensores-vibracion`,
    enlace: "Ver sensores de vibración",
    escena: (
      <EscenaSensores foto={{ src: "/images/servicios/sensores-vibracion/instalacion-sensor.webp", alt: "Técnica de DIAPSA instalando un sensor de vibración inalámbrico en un equipo de proceso" }} />
    ),
  },
].filter((t) => MOSTRAR_RIEL || t.id !== "riel");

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
      className="mt-10 w-full scroll-mt-24 py-12 text-white lg:mt-14 lg:py-16"
      style={{ background: "linear-gradient(135deg, #001526 0%, #002e46 55%, #063a60 100%)" }}
      aria-labelledby="inicio-continuo"
    >
      <div className="mx-auto max-w-7xl px-6">
        <h2 id="inicio-continuo" className="max-w-4xl text-3xl font-extrabold leading-tight lg:text-4xl">
          Tus equipos críticos, <span className="text-secondary">vigilados las 24 horas</span>
        </h2>
        <p className="mt-3 max-w-3xl text-lg leading-relaxed text-white/80">
          La ruta mide una vez al mes. Estas tecnologías se quedan en tu planta y avisan en cuanto algo cambia.
        </p>

        {/* En celular la tira se desliza; en escritorio se ven todas juntas */}
        <ul className="-mx-6 mt-7 flex snap-x scroll-px-6 gap-2 overflow-x-auto px-6 pb-1 [scrollbar-width:none] lg:mx-0 lg:grid lg:auto-cols-fr lg:grid-flow-col lg:px-0">
          {TECNOLOGIAS.map((t, i) => {
            const es = i === activa;
            return (
              <li key={t.id} className="w-56 shrink-0 snap-start lg:w-auto">
                <button
                  type="button"
                  aria-pressed={es}
                  aria-controls="continuo-detalle"
                  onClick={(e) => {
                    setActiva(i);
                    // En celular la elegida queda completa a la vista
                    e.currentTarget.scrollIntoView({ inline: "center", block: "nearest" });
                  }}
                  className={`flex h-full w-full items-center gap-3 rounded-md border p-3 text-left transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white ${
                    es ? "border-secondary bg-white/10" : "border-white/15 hover:border-white/40 hover:bg-white/5"
                  }`}
                >
                  <IconoMenu icono={t.icono} oscuro className={es ? "!text-secondary" : ""} />
                  <span>
                    <span className="block font-bold leading-tight">{t.nombre}</span>
                    <span className="mt-1 block text-sm leading-tight text-white/70">{t.vigila}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <div id="continuo-detalle" className="mt-6 grid gap-8 lg:mt-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:items-center lg:gap-12">
          {/* El dibujo del riel lleva sus pasos abajo y necesita más alto */}
          <div ref={cuadro} className={TECNOLOGIAS[activa].id === "riel" ? "min-h-[32rem]" : "aspect-[4/3]"}>
            {cerca ? (
              <div key={TECNOLOGIAS[activa].id} className="h-full min-h-[inherit] [&>figure]:min-h-[inherit]">
                {TECNOLOGIAS[activa].escena}
              </div>
            ) : (
              <Hueco />
            )}
          </div>

          {/* Todos los textos van en la página; solo se ve el de la elegida */}
          <div aria-live="polite">
            {TECNOLOGIAS.map((t, i) => (
              <div key={t.id} hidden={i !== activa}>
                <h3 className="text-2xl font-extrabold leading-snug lg:text-3xl">{t.titulo}</h3>
                <p className="mt-3 text-lg leading-relaxed text-white/80">{t.texto}</p>
                <ul className="mt-5 space-y-3">
                  {t.datos.map((d) => (
                    <li key={d} className="flex gap-3 text-base leading-snug">
                      <svg className="mt-0.5 h-5 w-5 shrink-0 text-secondary" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                      {d}
                    </li>
                  ))}
                </ul>
                <Link
                  href={t.href}
                  prefetch={false}
                  className="mt-7 inline-flex items-center gap-2 rounded-xs bg-secondary px-6 py-3 font-bold text-primary transition-colors hover:bg-white"
                >
                  {t.enlace} <Flecha />
                </Link>
              </div>
            ))}
          </div>
        </div>

        <Link
          href={`${BASE}/diagnostico-remoto`}
          prefetch={false}
          className="group mt-8 flex flex-col gap-x-8 gap-y-3 border-t border-white/15 pt-6 sm:flex-row sm:items-center lg:mt-10"
        >
          <span className="shrink-0 text-4xl font-extrabold leading-none text-secondary">
            3,000 <span className="text-lg text-white">sensores</span>
          </span>
          <span className="flex-1 leading-relaxed text-white/80">
            Los monitoreamos hoy, con analistas de vibraciones Categoría 3. Un especialista revisa cada alarma, a la hora que sea.
          </span>
          <span className="inline-flex items-center gap-1.5 font-bold text-secondary transition-colors group-hover:text-white">
            Ver diagnóstico remoto 24/7 <Flecha />
          </span>
        </Link>
      </div>
    </section>
  );
}

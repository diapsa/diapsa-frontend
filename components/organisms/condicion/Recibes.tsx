"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import DescargaRecurso from "@/components/organisms/DescargaRecurso";
import EscenaRecibes, { type ModoRecibes } from "@/components/organisms/EscenaRecibes";
import type { LeadMagnet } from "@/lib/lead-magnets";
import { FONDO_IDAP, RUTA_IDAP } from "@/lib/idap-estilo";

/**
 * Recibes
 * Los tres entregables con la escena que ya usa la portada (EscenaRecibes),
 * en otro acomodo: la escena grande hasta la orilla y los tres momentos como
 * pestañas. Nada avanza solo y los tres textos ocupan el mismo alto, así que
 * lo de abajo no brinca. En celular la escena va arriba de las pestañas, a la
 * vista de quien las toca.
 *
 * El reporte de ejemplo se pide aquí mismo, con el bloque de descarga del
 * sitio en su forma de botón.
 */

const PASOS: { id: ModoRecibes; cuando: string; corto: string; titulo: string; texto: string; contiene: string[] }[] = [
  {
    id: "aviso",
    cuando: "Durante el recorrido",
    corto: "Aviso",
    titulo: "Aviso inmediato",
    texto: "Si un equipo está en riesgo, no esperas el informe.",
    contiene: ["El equipo y la falla encontrada", "La severidad en semáforo", "La acción recomendada y su plazo"],
  },
  {
    id: "informe",
    cuando: "Al cerrar la ruta",
    corto: "Informe",
    titulo: "Informe de la ruta",
    texto: "Lo entiende mantenimiento y se puede presentar a gerencia.",
    contiene: ["Estado de cada equipo por técnica", "Espectros, termogramas y fotos", "Recomendaciones por prioridad"],
  },
  {
    id: "idap",
    cuando: "Siempre, en IDAP",
    corto: "Historial",
    titulo: "Historial en línea",
    texto: "Todas las mediciones de todas las rutas, en nuestra plataforma.",
    contiene: ["Tendencias por equipo", "Comparativas entre rutas", "Trazabilidad para auditorías"],
  },
];

/** Lo que se ve mientras carga la escena o si no hay WebGL. */
function Fija({ modo }: { modo: ModoRecibes }) {
  if (modo === "idap")
    return (
      <div className="absolute inset-0 flex items-center justify-center p-8 lg:p-14" style={{ background: FONDO_IDAP }}>
        <div className="relative h-full w-full max-w-2xl">
          <Image src="/images/idap/capturas/inspeccion-vibraciones.jpg" alt="Pantalla de IDAP con el estado por técnica de un equipo" fill sizes="50vw" className="object-contain" />
        </div>
      </div>
    );
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-[#e9eef2] p-8">
      {modo === "informe" ? (
        <div className="relative h-full w-full max-w-md">
          <Image src="/images/informe/pagina-1.png" alt="Página de un informe integral de DIAPSA" fill sizes="28rem" className="object-contain" />
        </div>
      ) : (
        <div className="w-full max-w-[18rem] rounded-xl bg-white p-5 shadow-lg">
          <p className="text-sm font-bold text-secondary-dark">Aviso DIAPSA</p>
          <p className="mt-1 text-xl font-extrabold leading-tight text-primary">Bomba de alimentación 2</p>
          <p className="mt-2 text-sm font-bold text-red-700">Alarma en vibraciones</p>
          <p className="mt-1 text-sm leading-snug text-primary">Daño en el rodamiento del lado acoplado. Cambiar el rodamiento cuanto antes.</p>
        </div>
      )}
    </div>
  );
}

export default function Recibes({ recurso }: { recurso: LeadMagnet | null }) {
  const [activo, setActivo] = useState(0);
  const [cerca, setCerca] = useState(false);
  const [lista, setLista] = useState(false);
  const marco = useRef<HTMLDivElement>(null);
  const pestanas = useRef<(HTMLButtonElement | null)[]>([]);

  // La escena solo vive mientras el apartado está cerca de la pantalla
  useEffect(() => {
    if (!marco.current) return;
    const io = new IntersectionObserver(
      (e) => {
        const si = e[e.length - 1].isIntersecting;
        setCerca(si);
        if (!si) setLista(false);
      },
      { rootMargin: "250px" },
    );
    io.observe(marco.current);
    return () => io.disconnect();
  }, []);

  const conFlechas = (ev: React.KeyboardEvent) => {
    const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[ev.key];
    if (!d) return;
    ev.preventDefault();
    const n = (activo + d + PASOS.length) % PASOS.length;
    setActivo(n);
    pestanas.current[n]?.focus();
  };

  const paso = PASOS[activo];
  return (
    <section className="w-full bg-primary" aria-labelledby="recibes-titulo">
      <div className="lg:grid lg:min-h-[37rem] lg:grid-cols-[minmax(0,1fr)_54%]">
        <h2 id="recibes-titulo" className="px-6 pb-5 pt-10 text-3xl font-extrabold leading-tight text-white lg:hidden">
          LO QUE <span className="text-secondary">RECIBES</span>
        </h2>
        <div ref={marco} className="relative h-[20rem] overflow-hidden bg-[#e9eef2] sm:h-[26rem] lg:order-2 lg:h-auto">
          {!lista && <Fija modo={paso.id} />}
          {cerca && <EscenaRecibes modo={paso.id} onMontada={() => setLista(true)} />}
          <span className="pointer-events-none absolute bottom-3 left-3 z-10 rounded bg-black/70 px-2 py-0.5 text-xs font-semibold text-white">Ejemplo con datos ilustrativos</span>
        </div>
        <div className="flex items-center lg:order-1 lg:py-12 lg:pl-[max(1.5rem,calc(50vw-38.5rem))] lg:pr-12">
          <div className="w-full pb-10 lg:max-w-xl lg:pb-0">
            <p className="hidden text-4xl font-extrabold leading-tight text-white lg:block" aria-hidden="true">
              LO QUE <span className="text-secondary">RECIBES</span>
            </p>
            <div role="tablist" aria-label="Lo que recibes" onKeyDown={conFlechas} className="flex border-b border-white/20 px-6 lg:mt-6 lg:flex-col lg:border-b-0 lg:px-0">
              {PASOS.map((p, i) => {
                const si = i === activo;
                return (
                  <button
                    key={p.id}
                    ref={(el) => {
                      pestanas.current[i] = el;
                    }}
                    type="button"
                    role="tab"
                    id={`recibes-${p.id}`}
                    aria-selected={si}
                    aria-controls="recibes-panel"
                    tabIndex={si ? 0 : -1}
                    onClick={() => setActivo(i)}
                    className={`flex-1 border-b-[3px] py-3.5 text-center text-base font-extrabold transition-colors lg:flex lg:items-baseline lg:justify-between lg:gap-4 lg:border-b-0 lg:border-l-4 lg:px-5 lg:py-3 lg:text-left lg:text-xl ${
                      si ? "border-secondary text-secondary lg:bg-white/10 lg:text-white" : "border-transparent text-white/80 hover:text-white lg:border-white/20"
                    } focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-secondary`}
                  >
                    <span className="lg:hidden">{p.corto}</span>
                    <span className="hidden lg:inline">{p.titulo}</span>
                    <span className={`hidden text-sm font-semibold lg:inline ${si ? "text-secondary" : "text-white/70"}`}>{p.cuando}</span>
                  </button>
                );
              })}
            </div>
            {/* Los tres textos comparten el lugar: el alto no cambia */}
            <div id="recibes-panel" role="tabpanel" aria-labelledby={`recibes-${paso.id}`} className="grid px-6 pt-5 lg:px-0">
              {PASOS.map((p, i) => (
                <div key={p.id} aria-hidden={i !== activo} className={`col-start-1 row-start-1 transition-opacity duration-300 ${i === activo ? "opacity-100" : "invisible opacity-0"}`}>
                  <p className="text-sm font-bold text-secondary lg:hidden">{p.cuando}</p>
                  <p className="mt-0.5 text-lg leading-snug text-white lg:mt-0">{p.texto}</p>
                  <ul className="mt-3 flex flex-col gap-2">
                    {p.contiene.map((c) => (
                      <li key={c} className="flex items-start gap-2.5 text-base font-semibold leading-snug text-white">
                        <svg className="mt-0.5 h-5 w-5 shrink-0 text-secondary" fill="none" stroke="currentColor" strokeWidth={3} viewBox="0 0 24 24" aria-hidden="true">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 12.5l4.500 4.500L19 7.500" />
                        </svg>
                        {c}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <div className="mt-6 flex flex-col gap-3 px-6 sm:flex-row lg:px-0">
              {recurso && (
                <div className="sm:flex-none [&>button]:border-secondary! [&>button]:bg-secondary! [&>button]:px-6! [&>button]:py-3! [&>button]:text-base! [&>button]:text-primary! [&>button]:hover:bg-white! [&>button]:focus-visible:outline-3 [&>button]:focus-visible:outline-offset-2 [&>button]:focus-visible:outline-white">
                  <DescargaRecurso recurso={recurso} interes="Monitoreo de condición" variante="boton" etiqueta="Pedir el reporte de ejemplo" />
                </div>
              )}
              <Link
                href={RUTA_IDAP}
                prefetch={false}
                className="inline-flex items-center justify-center rounded-xs border border-white/40 px-6 py-3 font-bold text-white transition-colors hover:border-secondary hover:text-secondary focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-secondary"
              >
                Conocer IDAP
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

"use client";

import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import Image from "next/image";
import type { HojaMuestra, ServiceDron } from "@/types/servicio";

/**
 * InformesVuelo
 * Lo que se entrega, en dos hojas de ejemplo que comparten lugar: un parque
 * solar y una línea de transmisión. Los títulos de cada parte de la hoja son
 * la lista de lo que trae el informe, así no hay que explicarlo aparte. Datos
 * e imágenes ilustrativos, y así lo dice cada hoja.
 */

const COLOR = { Alta: "#c81e1e", Media: "#c2410c", Baja: "#a16207" } as const;

function Parte({ titulo, className = "", children }: { titulo: string; className?: string; children: ReactNode }) {
  return (
    <div className={className}>
      <h3 className="text-base font-extrabold leading-tight text-primary lg:text-lg">{titulo}</h3>
      {children}
    </div>
  );
}

function Lamina({ src, alt, rotulo, className = "aspect-[3/2]", sizes }: { src: string; alt: string; rotulo: string; className?: string; sizes: string }) {
  return (
    <div className={`relative overflow-hidden bg-gray-200 ${className}`}>
      <Image src={src} alt={alt} fill sizes={sizes} className="object-cover" />
      <span className="absolute bottom-0 left-0 bg-primary px-2 py-1 text-sm font-semibold leading-tight text-white">{rotulo}</span>
    </div>
  );
}

function Encabezado({ titulo, detalle, children }: { titulo: string; detalle: string; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b-4 border-secondary px-5 py-4 lg:px-8">
      <div>
        <p className="text-xl font-extrabold leading-tight tracking-tight text-primary lg:text-2xl">{titulo}</p>
        <p className="mt-0.5 text-sm text-gray-600 lg:text-base">{detalle}</p>
      </div>
      {children}
    </div>
  );
}

function HojaSolar({ hoja }: { hoja: HojaMuestra }) {
  const { imagen, lecturas, escala, hallazgo, recomendacion } = hoja;
  return (
    <>
      <Encabezado titulo={hoja.equipo} detalle={hoja.subtitulo}>
        <span className="px-4 py-1.5 text-base font-extrabold text-white" style={{ background: COLOR.Alta }}>
          {hoja.estado.texto}
        </span>
      </Encabezado>
      <div className="grid gap-x-10 gap-y-5 p-5 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:p-7">
        {imagen && (
          <Parte titulo="Imagen térmica y foto de cada hallazgo">
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Lamina src={imagen.termica} alt={imagen.altTermica} rotulo={imagen.rotulo ?? ""} sizes="(min-width: 64rem) 28vw, 45vw" />
              <Lamina src={imagen.visual} alt={imagen.altVisual} rotulo={imagen.rotulo ?? ""} sizes="(min-width: 64rem) 28vw, 45vw" />
            </div>
          </Parte>
        )}
        <Parte titulo="Temperatura contra sus iguales">
          <ul className="mt-3 space-y-3 lg:mt-4 lg:space-y-4">
            {lecturas.filas.map((l) => {
              const alta = l.valor - l.ref > 5;
              return (
                <li key={l.p} className="text-base text-primary">
                  <p className="flex justify-between font-semibold">
                    {l.p}
                    <span className="font-extrabold" style={alta ? { color: COLOR.Alta } : undefined}>
                      {l.valor} {lecturas.unidad}
                    </span>
                  </p>
                  <div className="relative mt-1 h-3 bg-gray-200">
                    <div className="absolute inset-y-0 left-0" style={{ width: `${(l.valor / lecturas.max) * 100}%`, background: alta ? COLOR.Alta : "#4b7f9c" }} />
                    <div className="absolute -inset-y-1 w-0.5 bg-primary" style={{ left: `${(l.ref / lecturas.max) * 100}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="mt-3 text-sm text-gray-600">{lecturas.nota}</p>
        </Parte>
        <div className="grid gap-x-10 gap-y-4 border-t border-gray-300 pt-5 sm:grid-cols-3 lg:col-span-2">
          <Parte titulo="Dónde está y qué tiene">
            <p className="mt-1.5 text-base leading-snug text-gray-700">
              <b className="text-primary">{hallazgo.titulo}.</b> {hallazgo.texto}
            </p>
          </Parte>
          {escala && (
            <Parte titulo="Qué tan grave es" className="max-sm:hidden">
              <ul className="mt-2 space-y-1.5">
                {escala.niveles.map((n) => (
                  <li key={n.t} className="flex items-center gap-2.5 text-base leading-snug text-gray-700">
                    <span className="h-4 w-4 shrink-0" style={{ background: COLOR[n.t as keyof typeof COLOR] }} aria-hidden="true" />
                    <span>
                      <b className="text-primary">{n.t}:</b> {n.r}
                    </span>
                  </li>
                ))}
              </ul>
            </Parte>
          )}
          <Parte titulo="Qué hacer y cuándo">
            <p className="mt-1.5 text-base leading-snug text-gray-700">
              <b className="text-primary">{recomendacion.titulo}</b>, {recomendacion.urgencia}.<span className="max-sm:hidden"> {recomendacion.texto}</span>
            </p>
          </Parte>
        </div>
      </div>
    </>
  );
}

function HojaLinea({ linea }: { linea: ServiceDron["informes"]["linea"] }) {
  const en = (km: number) => `${(km / linea.km) * 100}%`;
  return (
    <>
      <Encabezado titulo={linea.titulo} detalle={linea.detalle} />
      <div className="p-5 lg:p-8">
        <Parte titulo="Dónde está cada hallazgo">
          <div className="mt-3 px-5 lg:px-6">
            <div className="relative pt-8">
              {/* Las torres son una textura: se repiten iguales a lo largo de la línea */}
              <svg viewBox="0 0 1200 56" preserveAspectRatio="xMidYMid slice" className="h-14 w-full text-[#7d98a8]" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
                {Array.from({ length: 25 }, (_, i) => {
                  const x = i * 50;
                  return (
                    <g key={i}>
                      <path d={`M${x - 9} 56L${x - 2} 10M${x + 9} 56L${x + 2} 10M${x - 9} 56L${x + 5} 33L${x - 2} 10M${x + 9} 56L${x - 5} 33L${x + 2} 10M${x - 13} 18H${x + 13}`} />
                      <path d={`M${x} 18Q${x + 25} 30 ${x + 50} 18`} strokeWidth="1.8" />
                    </g>
                  );
                })}
              </svg>
              {linea.hallazgos.map((h) => (
                <div key={h.torre} className="absolute top-0 flex -translate-x-1/2 flex-col items-center" style={{ left: en(h.km) }}>
                  <span className="whitespace-nowrap text-sm font-extrabold leading-none text-primary lg:text-base lg:leading-none">km {h.km}</span>
                  <span className="mt-1.5 h-0 w-0 border-x-8 border-t-[13px] border-x-transparent" style={{ borderTopColor: COLOR[h.severidad] }} aria-hidden="true" />
                </div>
              ))}
            </div>
            <div className="flex justify-between border-t-2 border-primary pt-1 text-sm text-gray-600">
              <span>km 0</span>
              <span>km {linea.km}</span>
            </div>
          </div>
        </Parte>
        <div className="mt-6 grid gap-x-10 gap-y-6 lg:grid-cols-[minmax(0,.7fr)_minmax(0,1fr)]">
          <Parte titulo="Termograma de cada falla">
            <Lamina src={linea.foto.src} alt={linea.foto.alt} rotulo="Imagen ilustrativa" className="mt-3 aspect-[16/9]" sizes="(min-width: 64rem) 32vw, 90vw" />
          </Parte>
          <Parte titulo="Qué atender primero">
            <ul className="mt-2 divide-y divide-gray-300">
              {linea.hallazgos.map((h) => (
                <li key={h.torre} className="grid grid-cols-[4.25rem_minmax(0,1fr)] items-start gap-3 py-2.5">
                  <span className="py-0.5 text-center text-sm font-extrabold text-white" style={{ background: COLOR[h.severidad] }}>
                    {h.severidad}
                  </span>
                  <p className="text-base leading-snug text-gray-700">
                    <b className="text-primary">{h.falla}</b>, torre {h.torre}. {h.accion}.
                  </p>
                </li>
              ))}
            </ul>
          </Parte>
        </div>
      </div>
    </>
  );
}

export default function InformesVuelo({ informes, solar }: { informes: ServiceDron["informes"]; solar?: HojaMuestra }) {
  const [activa, setActiva] = useState(0);
  const botones = useRef<(HTMLButtonElement | null)[]>([]);
  const hojas = [
    ...(solar ? [{ id: "solar", nombre: "Parque solar", hoja: <HojaSolar hoja={solar} /> }] : []),
    { id: "linea", nombre: "Línea de transmisión", hoja: <HojaLinea linea={informes.linea} /> },
  ];
  const conFlechas = (e: KeyboardEvent) => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    const n = (activa + d + hojas.length) % hojas.length;
    setActiva(n);
    botones.current[n]?.focus();
  };

  return (
    <section className="w-full bg-primary py-10 text-white lg:py-14" aria-labelledby="dron-informes">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="lg:flex lg:items-end lg:justify-between lg:gap-10">
          <div className="max-lg:px-1">
            <h2 id="dron-informes" className="text-[2.2rem] font-extrabold uppercase leading-[.98] tracking-[-.025em] lg:text-[clamp(2.5rem,3.6vw,3.5rem)]">
              {informes.titulo} <span className="text-secondary">{informes.resalte}</span>
            </h2>
            <p className="mt-2 text-lg leading-snug text-white/90 lg:text-xl">{informes.texto}</p>
          </div>
          <a
            href="#contacto"
            className="hidden min-h-13 shrink-0 items-center rounded-xs bg-secondary px-7 font-bold text-primary transition-colors hover:bg-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white lg:inline-flex"
          >
            Solicitar propuesta
          </a>
        </div>
        <div role="tablist" aria-label="Informes de ejemplo" onKeyDown={conFlechas} className="mt-6 flex">
          {hojas.map((h, i) => (
            <button
              key={h.id}
              ref={(el) => {
                botones.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`informe-${h.id}`}
              aria-selected={i === activa}
              aria-controls={`hoja-${h.id}`}
              tabIndex={i === activa ? 0 : -1}
              onClick={() => setActiva(i)}
              className={`min-h-13 cursor-pointer whitespace-nowrap px-3 text-left sm:px-4 text-base font-extrabold leading-tight transition-colors focus-visible:outline-3 focus-visible:-outline-offset-4 focus-visible:outline-secondary lg:px-8 lg:text-xl ${i === activa ? "bg-white text-primary" : "text-white hover:text-secondary"}`}
            >
              {h.nombre}
            </button>
          ))}
        </div>
        {hojas.map((h, i) => (
          <div key={h.id} role="tabpanel" id={`hoja-${h.id}`} aria-labelledby={`informe-${h.id}`} hidden={i !== activa} className="bg-white text-primary">
            {h.hoja}
          </div>
        ))}
        <a
          href="#contacto"
          className="mt-5 flex min-h-13 items-center justify-center rounded-xs bg-secondary px-7 font-bold text-primary transition-colors hover:bg-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white lg:hidden"
        >
          Solicitar propuesta
        </a>
      </div>
    </section>
  );
}

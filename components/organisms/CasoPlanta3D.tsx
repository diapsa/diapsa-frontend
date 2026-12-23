"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { AnioEvolucion } from "@/lib/casos-extra";

/**
 * CasoPlanta3D
 * La versión interactiva de "cómo cambió el estado de los equipos año por
 * año" en la ficha de un caso de éxito (2026-12-22, opción que pidió
 * Emiliano: "interactiva o que sea móvil 3D").
 *
 * Una planta en 3D donde cada bloque es un equipo y su color es su estado.
 * Los años pasan solos; quien elige un año se queda en él, y la planta se
 * gira arrastrando. A un lado van las cifras exactas del año, en texto.
 *
 * Mismo montaje que las demás escenas del sitio: Three.js se carga hasta que
 * el cuadro se acerca a la pantalla, así no pesa en la carga de la página, y
 * todo se limpia al salir. Si el navegador no tiene WebGL se muestra el
 * respaldo (la gráfica de columnas), que dice lo mismo sin 3D.
 */

type Control = { irA: (indice: number, alInstante?: boolean) => void; limpiar: () => void };

type Props = {
  titulo: string;
  nota?: string;
  anios: AnioEvolucion[];
  /** Lo que se ve si la escena no puede montarse. */
  respaldo?: ReactNode;
};

const ESTADOS = [
  { clave: "alarma", nombre: "Alarma", punto: "bg-red-500", texto: "text-red-600" },
  { clave: "precaucion", nombre: "Precaución", punto: "bg-amber-400", texto: "text-amber-600" },
  { clave: "bueno", nombre: "Normal", punto: "bg-emerald-500", texto: "text-emerald-600" },
] as const;

export default function CasoPlanta3D({ titulo, nota, anios, respaldo }: Props) {
  const cuadro = useRef<HTMLDivElement>(null);
  const control = useRef<Control | null>(null);
  const [estado, setEstado] = useState<"esperando" | "montada" | "error">("esperando");
  const [indice, setIndice] = useState(0);
  const [corriendo, setCorriendo] = useState(true);
  const [aLaVista, setALaVista] = useState(false);
  const [girada, setGirada] = useState(false);

  // Montar la escena cuando el cuadro se acerca a la pantalla
  useEffect(() => {
    const root = cuadro.current;
    if (!root) return;
    let cancelado = false;
    let iniciada = false;

    const iniciar = () => {
      if (iniciada || cancelado) return;
      iniciada = true;
      cerca.disconnect();
      Promise.all([import("three"), import("@/lib/escena-caso-anios")])
        .then(([THREE, { montarPlantaPorAnio }]) => {
          if (cancelado) return;
          try {
            control.current = montarPlantaPorAnio(THREE, root, { anios, alGirar: () => setGirada(true) });
            setEstado("montada");
          } catch (e) {
            console.warn("[caso3d] la escena no pudo montarse:", e);
            setEstado("error");
          }
        })
        .catch((e) => {
          console.warn("[caso3d] no se pudo cargar la escena:", e);
          setEstado("error");
        });
    };
    const cerca = new IntersectionObserver((e) => e.some((x) => x.isIntersecting) && iniciar(), { rootMargin: "400px" });
    cerca.observe(root);
    // Los años solo avanzan mientras la planta está a la vista
    const vista = new IntersectionObserver((e) => setALaVista(e.some((x) => x.isIntersecting)), { threshold: 0.4 });
    vista.observe(root);

    return () => {
      cancelado = true;
      cerca.disconnect();
      vista.disconnect();
      control.current?.limpiar();
      control.current = null;
    };
  }, [anios]);

  // El año elegido manda en la escena
  useEffect(() => {
    if (estado === "montada") control.current?.irA(indice);
  }, [indice, estado]);

  // Los años pasan solos hasta que alguien elige uno
  useEffect(() => {
    if (!corriendo || !aLaVista || estado !== "montada") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ultimo = indice === anios.length - 1;
    const reloj = window.setTimeout(() => setIndice((i) => (i + 1) % anios.length), ultimo ? 4500 : 2400);
    return () => window.clearTimeout(reloj);
  }, [corriendo, aLaVista, estado, indice, anios.length]);

  if (estado === "error") return <>{respaldo}</>;

  const a = anios[indice];
  const total = a.alarma + a.precaucion + a.bueno;
  const pct = (n: number) => {
    const p = (100 * n) / total;
    return p > 0 && p < 10 ? p.toFixed(1) : String(Math.round(p));
  };

  return (
    <figure className="overflow-hidden rounded-sm bg-white shadow-sm ring-1 ring-black/5">
      <figcaption className="px-5 pt-5 text-sm font-extrabold leading-snug text-primary sm:px-6 sm:pt-6 sm:text-base">{titulo}</figcaption>

      <div className="mt-4 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_15rem]">
        <div className="relative">
          <div
            ref={cuadro}
            className="aspect-[4/3] w-full bg-gradient-to-b from-[#fbfcfd] to-[#eef1f4] sm:aspect-[16/10]"
            role="img"
            aria-label={`Planta en 3D: en ${a.anio}, ${a.alarma} condiciones en alarma, ${a.precaucion} en precaución y ${a.bueno} normales.`}
          />
          {estado === "esperando" && (
            <p className="absolute inset-0 flex items-center justify-center text-sm text-tertiary">Cargando la planta…</p>
          )}
          {estado === "montada" && !girada && (
            <p className="pointer-events-none absolute left-3 top-3 rounded-full bg-primary/85 px-3 py-1 text-[11px] font-bold text-white">
              Arrastra para girar
            </p>
          )}
        </div>

        {/* Las cifras exactas del año, en texto */}
        <div className="flex flex-col justify-center border-t border-gray-100 px-5 py-5 lg:border-l lg:border-t-0 lg:px-6">
          <p className="text-[11px] font-bold uppercase tracking-widest text-secondary-dark">Año</p>
          <p className="text-5xl font-extrabold leading-none text-primary">{a.anio}</p>
          <dl className="mt-4 grid grid-cols-3 gap-3 lg:grid-cols-1 lg:gap-3.5">
            {ESTADOS.map((e) => (
              <div key={e.clave}>
                <dt className="flex items-center gap-1.5 text-xs text-tertiary">
                  <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${e.punto}`} aria-hidden="true" />
                  {e.nombre}
                </dt>
                <dd className="mt-0.5 flex items-baseline gap-1.5">
                  <span className={`text-2xl font-extrabold leading-none ${e.texto}`}>{a[e.clave].toLocaleString("en-US")}</span>
                  <span className="text-xs font-bold text-tertiary">{pct(a[e.clave])} %</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {/* Elegir el año */}
      <div className="flex flex-wrap items-center gap-2 border-t border-gray-100 px-5 py-4 sm:px-6">
        <button
          type="button"
          onClick={() => setCorriendo((c) => !c)}
          aria-label={corriendo ? "Detener el avance de los años" : "Reproducir los años"}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-white transition-colors hover:bg-secondary hover:text-primary"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            {corriendo ? <path d="M7 5h4v14H7zM13 5h4v14h-4z" /> : <path d="M8 5v14l11-7z" />}
          </svg>
        </button>
        <div className="flex min-w-0 flex-1 gap-1" role="group" aria-label="Año">
          {anios.map((x, i) => (
            <button
              key={x.anio}
              type="button"
              aria-pressed={i === indice}
              onClick={() => {
                setCorriendo(false);
                setIndice(i);
              }}
              className={`min-w-0 flex-1 rounded-xs px-1 py-2 text-xs font-bold transition-colors sm:text-sm ${
                i === indice ? "bg-secondary text-primary" : "bg-gray-100 text-tertiary hover:bg-gray-200"
              }`}
            >
              <span className="sm:hidden">{String(x.anio).slice(2)}</span>
              <span className="hidden sm:inline">{x.anio}</span>
            </button>
          ))}
        </div>
      </div>

      <p className="border-t border-gray-100 px-5 py-4 text-xs leading-relaxed text-tertiary sm:px-6">
        Cada bloque es una parte proporcional de las condiciones evaluadas ese año: rojo y alto en alarma, ámbar en
        precaución, verde y bajo normal.{nota ? ` ${nota}` : ""}
      </p>
    </figure>
  );
}

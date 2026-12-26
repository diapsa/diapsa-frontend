"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import Image from "next/image";
import type { ServiceDron } from "@/types/servicio";

/**
 * ComparadorVuelo
 * La misma toma a simple vista y con cámara térmica, una encima de la otra,
 * con una línea que se arrastra. Aquí sí se puede (ComparadorTermico las pone
 * lado a lado) porque cada par ya viene alineado punto por punto.
 *
 * La línea se mueve con ratón, dedo o teclado. Con el dedo solo responde a un
 * arrastre de lado o a un toque, para no estorbar al bajar por la página. Las
 * fotos de cada par se piden al elegirlo o al pasar por su nombre, y mientras
 * llegan se queda la anterior.
 */

const CAPAS = 2;
/** Proporción de las fotos: en celular el marco es cuadrado y recorta los lados. */
const PROPORCION = 4 / 3;
const limitar = (n: number) => Math.min(100, Math.max(0, n));

export default function ComparadorVuelo({ comparador }: { comparador: ServiceDron["comparador"] }) {
  const { pares } = comparador;
  const [activa, setActiva] = useState(0);
  const [anterior, setAnterior] = useState(0);
  const [pedidas, setPedidas] = useState<number[]>([0]);
  const [listas, setListas] = useState<Record<number, number>>({});
  const [corte, setCorte] = useState(pares[0].corte);
  const marco = useRef<HTMLDivElement>(null);
  const dedo = useRef<{ x: number; arrastra: boolean } | null>(null);

  const lista = (i: number) => (listas[i] ?? 0) >= CAPAS;
  const visible = lista(activa) ? activa : anterior;
  const par = pares[activa];

  /** El corte de cada par está dado sobre la foto completa; aquí pasa a lo que se ve en el marco. */
  const corteDe = (i: number) => {
    const { corte: c, encuadre } = pares[i];
    const r = marco.current?.getBoundingClientRect();
    const seVe = r ? Math.min(1, r.width / r.height / PROPORCION) : 1;
    return limitar((c - encuadre * (1 - seVe)) / seVe);
  };

  const pedir = (i: number) => setPedidas((p) => (p.includes(i) ? p : [...p, i]));
  const elegir = (i: number) => {
    if (i === activa) return;
    pedir(i);
    setAnterior(visible);
    setActiva(i);
    setCorte(corteDe(i));
  };

  const llevarA = (x: number) => {
    const r = marco.current?.getBoundingClientRect();
    if (r) setCorte(limitar(((x - r.left) / r.width) * 100));
  };
  const alBajar = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const raton = e.pointerType !== "touch";
    dedo.current = { x: e.clientX, arrastra: raton };
    if (raton) llevarA(e.clientX);
  };
  const alMover = (e: PointerEvent) => {
    if (!dedo.current) return;
    if (!dedo.current.arrastra && Math.abs(e.clientX - dedo.current.x) > 6) dedo.current.arrastra = true;
    if (dedo.current.arrastra) llevarA(e.clientX);
  };
  const alSoltar = (e: PointerEvent) => {
    if (dedo.current && !dedo.current.arrastra) llevarA(e.clientX);
    dedo.current = null;
  };
  const conTeclas = (e: KeyboardEvent) => {
    const paso: Record<string, number> = { ArrowRight: 4, ArrowUp: 4, ArrowLeft: -4, ArrowDown: -4, PageUp: 20, PageDown: -20, Home: -100, End: 100 };
    if (!(e.key in paso)) return;
    e.preventDefault();
    setCorte((c) => limitar(c + paso[e.key]));
  };

  const rotulo = "pointer-events-none absolute top-3 px-3 py-1.5 text-sm font-bold lg:top-5 lg:text-lg";

  return (
    <section className="w-full bg-primary text-white" aria-labelledby="dron-comparador">
      <div className="flex flex-col lg:grid lg:grid-cols-[max(37%,calc(50vw-11.5rem))_minmax(0,1fr)] lg:grid-rows-[auto_auto_1fr]">
        <h2
          id="dron-comparador"
          className="px-5 pb-5 pt-8 text-[1.95rem] font-extrabold leading-[.98] tracking-[-.025em] sm:px-6 sm:text-[2.3rem] lg:pb-0 lg:pl-[max(1.5rem,calc(50vw-38.5rem))] lg:pr-8 lg:pt-12 lg:text-[clamp(2.1rem,2.95vw,2.6rem)]"
        >
          {comparador.titulo} <span className="block text-secondary">{comparador.resalte}</span>
        </h2>

        {/* La foto. touch-pan-y: el dedo baja la página, y de lado mueve la línea */}
        <div
          ref={marco}
          onPointerDown={alBajar}
          onPointerMove={alMover}
          onPointerUp={alSoltar}
          onPointerCancel={() => (dedo.current = null)}
          className="relative aspect-[1/1] w-full cursor-ew-resize touch-pan-y select-none overflow-hidden bg-[#001c2c] sm:aspect-[4/3] lg:col-start-2 lg:row-span-3 lg:row-start-1 lg:aspect-auto lg:min-h-[min(48rem,47.25vw)]"
        >
          {pedidas.map((i) => {
            const p = pares[i];
            const suma = () => setListas((l) => ({ ...l, [i]: (l[i] ?? 0) + 1 }));
            return (
              <div
                key={p.id}
                aria-hidden={i !== visible}
                className={`absolute inset-0 transition-opacity duration-300 motion-reduce:transition-none ${i === visible ? "opacity-100" : "opacity-0"}`}
              >
                {[p.visual, p.termica].map((f, k) => (
                  <div key={f.src} className="absolute inset-0" style={k ? { clipPath: `inset(0 0 0 ${corte}%)` } : undefined}>
                    <Image
                      src={f.src}
                      alt={f.alt}
                      fill
                      draggable={false}
                      onLoad={suma}
                      sizes="(min-width: 64rem) 63vw, 133vw"
                      loading={i === 0 ? "lazy" : "eager"}
                      className="object-cover"
                      style={{ objectPosition: `${p.encuadre}% 50%` }}
                    />
                  </div>
                ))}
              </div>
            );
          })}

          {/* Cada rótulo vive de su lado: la línea lo tapa al pasar */}
          <div className="pointer-events-none absolute inset-0" style={{ clipPath: `inset(0 ${100 - corte}% 0 0)` }}>
            <span className={`${rotulo} left-3 bg-white text-primary lg:left-5`}>A simple vista</span>
          </div>
          <div className="pointer-events-none absolute inset-0" style={{ clipPath: `inset(0 0 0 ${corte}%)` }}>
            <span className={`${rotulo} right-3 bg-primary text-secondary lg:right-5`}>
              <span className="sm:hidden">Térmica</span>
              <span className="max-sm:hidden">Con cámara térmica</span>
            </span>
          </div>

          <div className="pointer-events-none absolute inset-y-0 w-[3px] -translate-x-1/2 bg-white shadow-[0_0_12px_rgba(0,14,24,.6)]" style={{ left: `${corte}%` }} aria-hidden="true" />
          <div
            role="slider"
            tabIndex={0}
            aria-label="Mover la línea entre la foto a simple vista y la térmica"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(corte)}
            aria-valuetext={`${Math.round(100 - corte)} % de la foto en térmica`}
            onKeyDown={conTeclas}
            style={{ left: `clamp(1.75rem, ${corte}%, calc(100% - 1.75rem))` }}
            className="absolute top-[82%] flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-secondary text-primary shadow-[0_4px_18px_rgba(0,14,24,.55)] focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <svg className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 7l-5 5 5 5M16 7l5 5-5 5" />
            </svg>
          </div>
        </div>

        <div className="flex flex-col px-5 pb-10 pt-5 sm:px-6 lg:pb-8 lg:pl-[max(1.5rem,calc(50vw-38.5rem))] lg:pr-8 lg:pt-7">
          <ul className="order-2 mt-2 columns-2 gap-x-4 lg:order-1 lg:mt-0 lg:columns-1" aria-label="Elige una toma">
            {pares.map((p, i) => (
              <li key={p.id} className="break-inside-avoid">
                <button
                  type="button"
                  aria-pressed={i === activa}
                  onClick={() => elegir(i)}
                  onPointerEnter={(e) => e.pointerType === "mouse" && pedir(i)}
                  onFocus={() => pedir(i)}
                  className={`min-h-11 cursor-pointer text-left text-lg font-bold leading-tight tracking-tight transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white max-lg:text-[17px] lg:text-[clamp(1.35rem,1.8vw,1.75rem)] ${i === activa ? "text-secondary" : "text-white hover:text-secondary"}`}
                >
                  {p.nombre}
                </button>
              </li>
            ))}
          </ul>
          <div className="order-1 min-h-[6.75rem] lg:order-2 lg:mt-6 lg:min-h-[9rem] lg:border-t lg:border-white/25 lg:pt-5" aria-live="polite">
            <p className="text-lg leading-snug lg:text-xl">{par.frase}</p>
            <p className="mt-2 flex items-center gap-2.5 text-base text-white/90">
              <span className="h-4 w-4 shrink-0 rounded-full ring-2 ring-white/60" style={{ background: par.caliente.color }} aria-hidden="true" />
              Aquí lo más caliente se ve en {par.caliente.nombre}.
            </p>
          </div>
        </div>

        <p className="hidden self-end px-6 pb-8 text-sm text-white/80 lg:block lg:pl-[max(1.5rem,calc(50vw-38.5rem))]">{comparador.nota}</p>
      </div>
      <p className="-mt-6 px-5 pb-8 text-sm text-white/80 sm:px-6 lg:hidden">{comparador.nota}</p>
    </section>
  );
}

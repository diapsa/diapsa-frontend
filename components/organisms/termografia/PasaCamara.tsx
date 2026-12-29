"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import type { ServiceTermo } from "@/types/servicio";
import { Rango } from "../energia/controles";
import { Anillo, Visor } from "./camara";
import Par, { PARES } from "./pares";

const { ancho: AN, alto: AL } = PARES.contactor;
/** Ancho de la pantalla de la cámara, en por ciento de la foto. */
const VENTANA = 46;
/** Qué tanto se corre con cada toque de los botones. */
const PASO = 5;
const PARADAS = 100 / PASO;
/** Al llegar se asoma apenas el calor, en la orilla derecha. */
const INICIO = 52;
/** La pasada de bienvenida: hasta dónde va y cuánto tarda, en ms. Ida y vuelta, una sola vez. */
const PASADA = { hasta: 84, dura: 2600, espera: 700 };
/** Los tres tornillos: el que se quema y el de junto, para comparar. */
const CALIENTE: [number, number] = [0.745, 0.8];
const GEMELO: [number, number] = [0.46, 0.815];
const G = 2.1;
const punto = ([x, y]: [number, number]): [number, number] => [(x * AN) / G, (y * AL) / G];

/**
 * La primera falla de la página la encuentra quien llega: pasa la cámara con el
 * dedo, el ratón o la barra. La foto y su termograma son del mismo encuadre.
 */
export default function PasaCamara({ apertura }: { apertura: ServiceTermo["apertura"] }) {
  const [lugar, setLugar] = useState(INICIO);
  /** Por dónde va la pasada de bienvenida; null cuando ya terminó o alguien tomó la cámara. */
  const [pasada, setPasada] = useState<number | null>(null);
  const alto = useRef(() => {});
  const izq = ((pasada ?? lugar) / 100) * (100 - VENTANA);
  const encontrada = pasada === null && izq + VENTANA > 83;

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let cuadro = 0;
    let inicio = 0;
    const anda = (t: number) => {
      inicio ||= t;
      const k = (t - inicio) / PASADA.dura;
      if (k >= 1) return setPasada(null);
      setPasada(INICIO + (PASADA.hasta - INICIO) * Math.sin(k * Math.PI) ** 2);
      cuadro = requestAnimationFrame(anda);
    };
    const reloj = setTimeout(() => (cuadro = requestAnimationFrame(anda)), PASADA.espera);
    alto.current = () => {
      clearTimeout(reloj);
      cancelAnimationFrame(cuadro);
      setPasada(null);
    };
    return () => {
      clearTimeout(reloj);
      cancelAnimationFrame(cuadro);
    };
  }, []);

  const pon = (v: number) => {
    alto.current();
    setLugar(v);
  };

  const sigue = (e: PointerEvent<HTMLDivElement>) => {
    /* con el dedo se arrastra; con el ratón basta pasar por encima */
    if (e.pointerType !== "mouse" && !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const c = e.currentTarget.getBoundingClientRect();
    const centro = ((e.clientX - c.left) / c.width) * 100;
    pon(Math.max(0, Math.min(100, ((centro - VENTANA / 2) / (100 - VENTANA)) * 100)));
  };

  return (
    <figure data-despeja>
      <div
        className="relative cursor-ew-resize touch-pan-y select-none overflow-hidden [&_img]:pointer-events-none"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          sigue(e);
        }}
        onPointerMove={sigue}
      >
        <div className="tm-ventana" style={{ "--corte": `inset(0 ${(100 - izq - VENTANA).toFixed(2)}% 0 ${izq.toFixed(2)}%)` } as CSSProperties}>
          <Par cual="contactor" alt={apertura.alt} sizes="(min-width: 80rem) 40rem, (min-width: 64rem) 34rem, 100vw" recorte="var(--corte)" preload />
        </div>
        <svg viewBox={`0 0 ${AN} ${AL}`} className="en-js pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
          <Visor x={(izq / 100) * AN + 6} y={8} w={(VENTANA / 100) * AN - 12} h={AL - 16} largo={78} ancho={11} />
          <g transform={`scale(${G})`} className="transition-opacity duration-300 motion-reduce:transition-none" opacity={encontrada ? 1 : 0}>
            <Anillo en={punto(GEMELO)} r={33} cual="gemelo" />
            <Anillo en={punto(CALIENTE)} r={41} cual="este" />
          </g>
          {/* de aquí se jala */}
          <g transform={`translate(${((izq + VENTANA / 2) / 100) * AN} ${AL - 62})`} opacity={encontrada ? 0 : 1} className="transition-opacity duration-300 motion-reduce:transition-none">
            <rect x="-88" y="-36" width="176" height="72" fill="#fc9f01" stroke="#002338" strokeWidth="6" />
            <path d="M-34 -18L-58 0L-34 18M34 -18L58 0L34 18M-50 0H50" fill="none" stroke="#002338" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </svg>
      </div>
      <figcaption className="mt-2.5">
        <noscript>
          <p className="mb-2 text-xl font-extrabold leading-tight tracking-tight">{apertura.encontrada.join(" ")}</p>
        </noscript>
        <p aria-live="polite" className="en-js mb-2 min-h-[2.5em] text-xl font-extrabold leading-tight tracking-tight lg:text-[1.375rem] lg:leading-tight xl:min-h-[1.25em]">
          {encontrada ? (
            <>
              <span className="text-secondary">{apertura.encontrada[0]}</span> {apertura.encontrada[1]}
            </>
          ) : (
            apertura.control
          )}
        </p>
        <label htmlFor="tm-camara" className="sr-only">{apertura.mueve}</label>
        <Rango id="tm-camara" valor={Math.round(lugar / PASO)} min={0} max={PARADAS} mueve={(v) => pon(v * PASO)} lee={`Cámara al ${Math.round(lugar / PASO) * PASO} % del recorrido`} menos="Cámara a la izquierda" mas="Cámara a la derecha" />
        <p className="mt-1 text-sm leading-snug text-white/80">{apertura.rotulo}</p>
      </figcaption>
    </figure>
  );
}

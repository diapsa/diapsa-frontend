"use client";

import { useEffect, useRef, type ReactNode } from "react";
import Image from "next/image";
import Aro from "./Aro";
import { COLOR, HALLAZGO, PUNTOS } from "./datos";

/**
 * La página del informe integral, rehecha en HTML a partir de la real
 * (public/images/informe): encabezado azul, equipo, estado, resultado por
 * disciplina, hallazgo, evidencia y recomendación. Con lugar va en dos
 * columnas, y la izquierda se lee completa aunque el resto quede tapado. Todo mide en em, así que
 * la hoja crece completa con la pantalla y la letra no baja de 14 px.
 *
 * Al elegir un punto, la hoja se acerca a esa zona con una transformación
 * calculada en el momento, lo demás se atenúa y los puntos conservan su
 * tamaño. Con el teclado se acerca con Enter, no al recibir el foco: si no,
 * el navegador brinca a buscar el siguiente punto fuera de la ventana.
 */

type Props = { punto: number | null; activa: boolean; onPunto: (i: number | null) => void };

const Titulo = ({ children }: { children: ReactNode }) => <p className="text-[1em] font-bold leading-tight text-primary">{children}</p>;

/** Espectro dibujado: la línea base y los picos de la falla con sus armónicas. */
const BASE = "M0 96 L8 93 14 95 20 60 23 94 32 92 40 95 47 91 55 94 62 90 68 93 74 14 78 92 86 88 92 93 99 90 107 94 114 89 120 92 126 36 130 92 139 90 146 94 154 91 162 93 170 90 176 92 182 54 186 93 195 91 204 94 212 92 220 94 228 91 234 93 240 72 244 94 254 93 262 95 270 94 280 95";

function Espectro() {
  return (
    <div className="relative h-full overflow-hidden rounded-[.25em] border border-[#c9d5dd] bg-[#f5f9fb]">
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 280 100" preserveAspectRatio="none" aria-hidden="true">
        {[25, 50, 75].map((y) => (
          <path key={y} d={`M0 ${y}H280`} stroke="#dde6eb" vectorEffect="non-scaling-stroke" />
        ))}
        <path d="M68 93L74 14 78 92ZM120 92L126 36 130 92ZM176 92L182 54 186 93ZM234 93L240 72 244 94Z" fill={COLOR.alarma} fillOpacity=".28" />
        <path d={BASE} fill="none" stroke="#0f4c75" strokeWidth="1.75" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        <path d="M68 93L74 14 78 92M120 92L126 36 130 92M176 92L182 54 186 93M234 93L240 72 244 94" fill="none" stroke={COLOR.alarma} strokeWidth="2.5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      </svg>
      <p className="absolute left-[34%] right-0 top-[.35em] @min-[30rem]/hoja:left-[48%] @min-[40rem]/hoja:left-[35%] text-[.9em] font-bold leading-tight" style={{ color: COLOR.alarma }}>
        Falla<span className="hidden @min-[30rem]/hoja:inline"> del rodamiento</span>
      </p>
    </div>
  );
}

export default function Hoja({ punto, activa, onPunto }: Props) {
  const ventana = useRef<HTMLDivElement>(null);
  const hoja = useRef<HTMLDivElement>(null);
  const zonas = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const v = ventana.current;
    const h = hoja.current;
    if (!v || !h) return;
    const encuadrar = () => {
      const z = punto === null ? null : zonas.current[punto];
      let s = 1;
      let x = 0;
      let y = 0;
      if (z) {
        // La franja con la explicación tapa la parte de abajo
        const alto = v.clientHeight - (document.getElementById("recibes-franja")?.offsetHeight ?? 0);
        const margen = 22;
        const ancho = z.offsetWidth;
        s = Math.max(1.15, Math.min(1.95, (v.clientWidth - margen * 2) / ancho, (alto - margen * 2) / z.offsetHeight));
        const cx = (z.offsetLeft + ancho / 2) * s;
        const cy = (z.offsetTop + z.offsetHeight / 2) * s;
        x = Math.min(0, Math.max(v.clientWidth - h.offsetWidth * s, v.clientWidth / 2 - cx));
        y = Math.min(0, Math.max(alto - h.offsetHeight * s, alto / 2 - cy));
      }
      h.style.transform = `translate(${x}px, ${y}px) scale(${s})`;
      h.style.setProperty("--inversa", String(1 / s));
    };
    encuadrar();
    const ro = new ResizeObserver(encuadrar);
    ro.observe(v);
    return () => ro.disconnect();
  }, [punto]);

  /** Con un punto elegido, lo que no toca se atenúa para que la vista se vaya al recuadro. */
  const tenue = (i = -1) => `transition-opacity duration-500 motion-reduce:transition-none ${punto !== null && punto !== i ? "opacity-20" : ""}`;

  /** Una zona de la hoja con su punto a tocar. Función y no componente: usa las referencias de arriba. */
  const zona = (i: number, className: string, lugar: string, hijos: ReactNode) => (
    <div
      ref={(el) => {
        zonas.current[i] = el;
      }}
      className={`${className} ${tenue(i)}`}
    >
      {hijos}
      <span
        className={`pointer-events-none absolute -inset-[.35em] rounded-[.4em] border-[3px] border-secondary transition-opacity duration-300 motion-reduce:transition-none ${punto === i ? "opacity-100" : "opacity-0"}`}
        aria-hidden="true"
      />
      <button
        type="button"
        aria-label={`Acercar ${PUNTOS[i].nombre.toLowerCase()}`}
        aria-pressed={punto === i}
        tabIndex={punto === null || punto === i ? 0 : -1}
        onClick={() => onPunto(punto === i ? null : i)}
        className={`absolute z-10 flex h-11 w-11 scale-[var(--inversa,1)] cursor-pointer items-center justify-center rounded-full border-[3px] border-white bg-secondary text-lg font-extrabold leading-none text-primary shadow-[0_4px_14px_rgba(0,30,46,.45)] transition-[scale,opacity,background-color,visibility] duration-500 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none ${lugar} ${punto === i ? "" : "hover:bg-primary hover:text-secondary"} ${activa ? "" : "invisible opacity-0"}`}
      >
        {i + 1}
      </button>
    </div>
  );

  return (
    <div ref={ventana} className="@container/hoja relative h-full overflow-clip rounded-t-md bg-white shadow-[0_18px_60px_rgba(0,14,24,.55)]">
      <div
        ref={hoja}
        className="absolute left-0 top-0 min-h-[108%] w-full origin-top-left bg-white pb-[1.5em] text-[clamp(16px,2.27cqw,23px)] text-primary transition-transform duration-700 ease-[cubic-bezier(.3,.7,.2,1)] motion-reduce:transition-none"
      >
        <div className={`relative flex h-[3.1em] items-center justify-between overflow-hidden bg-[linear-gradient(90deg,#0b2a4a,#0f4c8a)] px-[1em] ${tenue()}`}>
          <span className="absolute inset-y-0 left-[47%] w-[.5em] -skew-x-[28deg] bg-secondary @max-[30rem]/hoja:left-[45%]" aria-hidden="true" />
          <span className="absolute inset-y-0 left-[49%] w-[3.4em] -skew-x-[28deg] bg-white/10" aria-hidden="true" />
          <Image src="/images/logo-diapsa.webp" alt="DIAPSA" width={300} height={69} sizes="9rem" className="relative h-[1.75em] w-auto" />
          <p className="relative text-right text-[1.05em] font-extrabold leading-[1.1] text-white @min-[40rem]/hoja:text-[1.3em]">
            Informe integral <span className="text-secondary @max-[30rem]/hoja:block">{HALLAZGO.ruta}</span>
          </p>
        </div>

        <div className="grid grid-cols-[46%_minmax(0,1fr)] gap-[.75em] p-[.9em] [grid-template-areas:'foto_sev''disc_disc''hall_hall''evi_rec'] @min-[30rem]/hoja:grid-rows-[auto_auto_auto_1fr] @min-[30rem]/hoja:[grid-template-areas:'foto_sev''foto_disc''hall_rec''evi_rec']">
          {zona(
            0,
            "relative flex min-h-0 flex-col [grid-area:foto]",
            "-left-2.5 -top-2.5",
            <>
              <span className="relative block min-h-[7.4em] flex-1 overflow-hidden rounded-t-[.25em]">
                {/* La foto conserva su proporción para que el aro caiga siempre en el rodamiento */}
                <span className="absolute left-0 top-0 aspect-[640/390] h-full min-w-full">
                  <Image src="/images/condicion/recibes-bomba.webp" alt="Motor de la bomba de alimentación, con un aro rojo en el rodamiento del lado acoplado" fill sizes="(min-width: 64rem) 32vw, 60vw" className="object-cover object-left" />
                  <Aro x={23} y={46} d={19} />
                </span>
              </span>
              <span className="block rounded-b-[.25em] bg-primary px-[.55em] py-[.4em] text-[1.1em] font-extrabold leading-[1.1] tracking-tight text-white @min-[30rem]/hoja:text-[1.3em] @min-[40rem]/hoja:py-[.35em] @min-[40rem]/hoja:text-[1.45em]">
                {HALLAZGO.equipo}
              </span>
            </>,
          )}
          {zona(
            1,
            "relative grid content-between gap-[.5em] rounded-[.25em] bg-[#f0f5f8] p-[.6em] [grid-area:sev] @min-[30rem]/hoja:grid-cols-2 @min-[40rem]/hoja:p-[.8em]",
            "-right-2.5 -top-2.5",
            [
              ["Estado", "Alarma", COLOR.alarma],
              ["Prioridad", "Inmediata", "#002e46"],
            ].map(([a, b, f]) => (
              <div key={a}>
                <Titulo>{a}</Titulo>
                <span className="mt-[.35em] block rounded-[.25em] px-[.3em] py-[.35em] text-center font-extrabold leading-tight text-white @min-[40rem]/hoja:text-[1.2em]" style={{ background: f }}>
                  {b}
                </span>
              </div>
            )),
          )}

          <ul className={`grid grid-cols-[minmax(0,1fr)_auto_auto] gap-[.6em] [grid-area:disc] @min-[30rem]/hoja:grid-cols-1 @min-[30rem]/hoja:gap-[.35em] ${tenue()}`} aria-label="Resultado por disciplina">
            {[
              ["Vibraciones", "Alarma", "#fde4e4", "#a01515", HALLAZGO.valor],
              ["Termografía", "Precaución", "#fff6bf", "#5c4a00"],
              ["Ultrasonido", "Precaución", "#fff6bf", "#5c4a00"],
            ].map(([t, e, f, l, valor]) => (
              <li key={t} className="flex flex-col justify-between gap-[.3em] text-[.9em] font-bold leading-tight @min-[30rem]/hoja:flex-row @min-[30rem]/hoja:items-center @min-[40rem]/hoja:text-[1.05em]">
                {t}
                <span className="flex items-center gap-[.45em]">
                  {valor && (
                    <span className="whitespace-nowrap font-extrabold @min-[40rem]/hoja:text-[1.15em]" style={{ color: COLOR.alarma }}>
                      {valor}
                    </span>
                  )}
                  <span className="flex-1 rounded-[.25em] px-[.35em] py-[.28em] text-center @min-[30rem]/hoja:w-[6.4em] @min-[30rem]/hoja:flex-none" style={{ background: f, color: l }}>
                    {e}
                  </span>
                </span>
              </li>
            ))}
          </ul>

          <div className={`rounded-[.25em] border-l-[.35em] bg-[#fdeeee] px-[.7em] py-[.5em] leading-[1.2] [grid-area:hall] ${tenue()}`} style={{ borderColor: COLOR.alarma }}>
            <Titulo>Hallazgo</Titulo>
            <p className="mt-[.1em] font-extrabold text-balance @min-[40rem]/hoja:text-[1.1em]">{HALLAZGO.falla}</p>
          </div>

          {zona(
            2,
            "relative flex min-w-0 flex-col gap-[.4em] [grid-area:evi]",
            "-left-2.5 top-[2.4em]",
            <>
              <Titulo>Evidencia</Titulo>
              <div className="grid flex-1 grid-rows-[6.2em_4.9em] gap-[.4em] @min-[40rem]/hoja:grid-cols-[minmax(0,1fr)_33%] @min-[40rem]/hoja:grid-rows-[9.6em]">
                <Espectro />
                <div className="relative overflow-hidden rounded-[.25em]">
                  <Image src="/images/condicion/recibes-termograma.webp" alt="Termograma del acoplamiento con el punto caliente en rojo" fill sizes="(min-width: 64rem) 16rem, 88vw" className="object-cover object-[50%_46%]" />
                </div>
              </div>
            </>,
          )}
          {zona(
            3,
            "relative flex min-w-0 flex-col gap-[.4em] [grid-area:rec] @min-[30rem]/hoja:self-start",
            `-right-2.5 ${punto === 3 ? "-bottom-2.5" : "-top-[2.7rem] @min-[30rem]/hoja:-top-1"}`,
            <>
              <Titulo>Recomendaciones</Titulo>
              <ol className="flex flex-1 flex-col gap-[.45em]">
                {HALLAZGO.acciones.map((a, i) => (
                  <li key={a} className={`flex gap-[.4em] rounded-[.25em] p-[.6em] leading-[1.2] @min-[40rem]/hoja:p-[.8em] ${i === 0 ? "flex-1 bg-[#ffe2ad] font-extrabold @min-[30rem]/hoja:@max-[40rem]/hoja:pr-[2em] @min-[40rem]/hoja:text-[1.35em]" : "bg-[#f0f5f8] text-[.95em] font-bold @min-[40rem]/hoja:text-[1.05em]"}`}>
                    <span aria-hidden="true">{i + 1}.</span>
                    {a}
                  </li>
                ))}
              </ol>
            </>,
          )}
        </div>
      </div>
    </div>
  );
}

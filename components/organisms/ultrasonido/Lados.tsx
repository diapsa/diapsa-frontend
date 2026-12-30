import type { CSSProperties } from "react";
import type { FugaUltra, MotorUltra, ServiceUltrasonido } from "@/types/servicio";
import { AMBAR, AZUL } from "./piezas";
import { Colgante } from "./iconos";
import { NBSP } from "./textos";
import css from "./ultrasonido.module.css";

/** Lo que deja cada opción, en blanco y junto a la respuesta. */

type Juego = ServiceUltrasonido["juego"];

/** Las fugas entran en su lugar por lo que suenan: la primera que se halla no es la primera que se repara. */
export function ListaFugas({ aire, orden, sube }: { aire: Juego["aire"]; orden: FugaUltra[]; sube?: string }) {
  const total = aire.puntos.filter((p) => p.hacer);
  return (
    <>
      <ol className="relative" style={{ height: `${total.length * 3.25}rem` }}>
        {total.map((p, i) => (
          <li key={p.id} aria-hidden="true" className="absolute inset-x-0 flex h-13 items-center border-b border-primary/15" style={{ top: `${i * 3.25}rem` }}>
            <Colgante n={i + 1} puesto={!!orden[i]} />
          </li>
        ))}
        {orden.map((f, i) => (
          <li key={f.id} className={`${css.renglon} absolute inset-x-0 top-0 flex h-13 items-center gap-3 pl-11`} style={{ "--lugar": i } as CSSProperties}>
            <span className="sr-only">{i + 1}.</span>
            <span className="min-w-0 flex-1 leading-tight">
              <span className="block text-lg font-extrabold leading-tight tracking-tight">{f.nombre}</span>
              <span className={`block text-base leading-tight ${sube === f.id ? "font-bold text-secondary-dark" : ""}`}>{sube === f.id ? aire.sube : f.hacer}</span>
            </span>
            {/* cuánto suena, junto a las otras */}
            <span aria-hidden="true" className="h-3 w-16 shrink-0 bg-primary/10 sm:w-24 xl:w-32">
              <span className="block h-full bg-secondary" style={{ width: `${(f.nivel / 60) * 100}%` }} />
            </span>
          </li>
        ))}
      </ol>
      <p className={`mt-2.5 text-pretty text-base font-bold leading-snug ${orden.length === total.length ? "" : "invisible"}`}>{aire.seguridad}</p>
    </>
  );
}

/** Las que sí van, llenas; las que se dieron de más, tachadas. */
const Bolitas = ({ de, llenas, sobran = 0 }: { de: number; llenas: number; sobran?: number }) => (
  <svg viewBox={`0 0 ${de * 30} 26`} className="mt-1.5 h-6 w-auto max-w-full lg:h-6.5" aria-hidden="true">
    {Array.from({ length: de }, (_, i) => (
      <g key={i} transform={`translate(${i * 30 + 13} 13)`}>
        <circle r="10.6" fill={i < llenas ? AMBAR : "#fff"} stroke={AZUL} strokeWidth="2.2" strokeDasharray={i < llenas ? undefined : "3 3.1"} />
        {i >= llenas && i < llenas + sobran && (
          <>
            <circle r="10.6" fill="#ffe4d6" stroke="#c2410c" strokeWidth="2.4" />
            <path d="M-4.4 -4.4L4.4 4.4M4.4 -4.4L-4.4 4.4" stroke="#c2410c" strokeWidth="2.8" strokeLinecap="round" />
          </>
        )}
        {i < llenas && <path d="M-5 -2.6A5.8 5.8 0 0 1 -.6 -6" fill="none" stroke="#ffe3b3" strokeWidth="2.6" strokeLinecap="round" />}
      </g>
    ))}
  </svg>
);

/** Lo que manda el calendario contra lo que pidió el rodamiento. */
export function Disparos({ rodamiento, motor, van }: { rodamiento: Juego["rodamiento"]; motor: MotorUltra; van: number }) {
  const { pide } = motor.estados[van];
  /* mientras baja, sigue pidiendo; ya con respuesta, solo las que pidió */
  const pidio = pide === undefined ? van : parseInt(pide, 10) || 0;
  return (
    <dl className="grid gap-y-4 lg:gap-y-5">
      <div>
        <dt className="flex min-h-6 flex-wrap items-baseline justify-between gap-x-4 text-lg leading-tight">
          {rodamiento.calendario}{" "}
          <strong className="text-xl font-extrabold tracking-tight">
            {motor.calendario} {rodamiento.disparos}
          </strong>
        </dt>
        <dd>
          <Bolitas de={motor.calendario} llenas={motor.calendario} />
        </dd>
      </div>
      <div>
        <dt className="flex min-h-6 flex-wrap items-baseline justify-between gap-x-4 text-lg leading-tight">
          {rodamiento.pide} <strong className="text-xl font-extrabold tracking-tight text-secondary-dark">{pide}</strong>
        </dt>
        <dd>
          <Bolitas de={motor.calendario} llenas={pidio} sobran={pidio ? van - pidio : 0} />
        </dd>
      </div>
    </dl>
  );
}

/** Qué se oyó en cada puerta. Una callada no lleva verde ni palomita: no quiere decir sana. */
export function Puertas({ tablero, oidas }: { tablero: Juego["tablero"]; oidas: string[] }) {
  return (
    <ul className="grid grid-cols-3 gap-2.5">
      {tablero.puertas.map((p) => {
        const [oida, suena] = [oidas.includes(p.id), p.nivel > 25];
        return (
          <li key={p.id} className={`flex min-h-[9.25rem] flex-col items-center rounded-xs border-2 px-1 pb-2.5 pt-3 text-center lg:min-h-[10.5rem] ${oida ? "border-primary" : "border-dashed border-primary/50"} ${oida && suena ? "bg-[#fff0d3]" : ""}`}>
            <svg viewBox="0 0 40 54" className="h-13 w-auto lg:h-15" aria-hidden="true">
              <path d="M3 2H37V52H3Z" fill={oida ? (suena ? "#fc9f01" : "#d3dfe7") : "#fff"} stroke={AZUL} strokeWidth="2.4" strokeLinejoin="round" />
              <path d="M10 9.5H30M10 14.5H30M10 19.5H30M31 29V37" stroke={AZUL} strokeWidth="2.6" strokeLinecap="round" />
            </svg>
            <span className="mt-1.5 text-base font-extrabold leading-tight">{p.nombre}</span>
            <span className={`text-base leading-tight ${suena ? "font-bold" : ""}`}>{oida && p.oye}</span>
          </li>
        );
      })}
    </ul>
  );
}

export function Pasos({ pasos }: { pasos: string[] }) {
  return (
    <ol className="grid gap-1.5">
      {pasos.map((p, i) => (
        <li key={p} className="flex min-h-10 items-center gap-3.5 text-lg font-bold leading-tight tracking-tight lg:text-xl lg:leading-tight">
          <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-lg font-extrabold text-white">
            {i + 1}
          </span>
          {NBSP(p)}
        </li>
      ))}
    </ol>
  );
}

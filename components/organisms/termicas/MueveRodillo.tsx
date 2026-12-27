"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import css from "./termicas.module.css";

interface Carril {
  titulo: string;
  texto: string;
  /** Lo que se resalta y el resto de la frase. */
  loVe: [string, string];
}

interface Props {
  id: string;
  estaciones: number;
  control: { titulo: string; marcas: [string, string, string]; valor: string };
  alt: string;
  quieta: Carril & { noLoVe: [string, string] };
  movil: Carril;
  dibujoQuieta: ReactNode;
  dibujoMovil: ReactNode;
}

/** Un aro punteado si nadie lo ve; una brasa si lo ve. */
const Senal = ({ ve }: { ve: boolean }) => (
  <svg viewBox="0 0 24 24" className="mt-[.05em] h-6 w-6 shrink-0" aria-hidden="true">
    {ve ? <circle cx="12" cy="12" r="9" fill="#ffe05c" stroke="var(--secondary)" strokeWidth="5" /> : <circle cx="12" cy="12" r="9.5" fill="none" stroke="#fff" strokeWidth="2.6" strokeDasharray="4.2 3.2" />}
  </svg>
);

function Encabezado({ c, frase, ve }: { c: Carril; frase: [string, string]; ve: boolean }) {
  return (
    <div className="flex flex-col gap-x-8 gap-y-1.5 border-t border-white/25 pt-2 lg:flex-row lg:items-center lg:justify-between">
      <p className="text-base leading-snug lg:text-lg">
        <strong className="text-xl font-extrabold tracking-tight lg:text-2xl">{c.titulo}.</strong> <span className="text-white/90">{c.texto}</span>
      </p>
      <p className="flex min-h-[2.75rem] gap-2.5 text-base leading-snug lg:min-h-0 lg:text-lg" aria-live="polite">
        <Senal ve={ve} />
        <span>
          <strong className={`font-extrabold ${ve ? "text-secondary" : ""}`}>{frase[0]}</strong> {frase[1]}
        </span>
      </p>
    </div>
  );
}

/**
 * MueveRodillo
 * El lector mueve el rodillo dañado por la banda. El control
 * comparte renglón con el título del apartado. Los dibujos vienen del
 * servidor y se acomodan solos con dos variables de CSS: dónde está la falla
 * y por dónde va la cámara. Al entrar en pantalla la cámara hace un viaje.
 */
export default function MueveRodillo({ id, estaciones, control, alt, quieta, movil, dibujoQuieta, dibujoMovil }: Props) {
  const medio = Math.ceil(estaciones / 2);
  const caja = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(medio);
  const [camara, setCamara] = useState(medio);
  const [viaje, setViaje] = useState<"" | "largo" | "corto">("");

  useEffect(() => {
    if (!caja.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const mira = new IntersectionObserver(
      ([aviso]) => {
        if (!aviso.isIntersecting) {
          setCamara(1);
          return;
        }
        mira.disconnect();
        setViaje("largo");
        setCamara(medio);
      },
      { threshold: 0.45 },
    );
    mira.observe(caja.current);
    return () => mira.disconnect();
  }, [medio]);

  const mover = (v: number) => {
    setK(v);
    setViaje("corto");
    setCamara(v);
  };
  const enOrilla = k === 1 || k === estaciones;

  return (
    <>
      <div className="mt-5 lg:mt-0">
        <label htmlFor={`rodillo-${id}`} className="block text-base font-extrabold leading-tight lg:text-lg lg:leading-tight">
          {control.titulo}
        </label>
        <input
          id={`rodillo-${id}`}
          type="range"
          min={1}
          max={estaciones}
          step={1}
          value={k}
          onChange={(e) => mover(Number(e.target.value))}
          aria-valuetext={control.valor.replace("{k}", String(k)).replace("{n}", String(estaciones))}
          className={`${css.perilla} scroll-mt-28 scroll-mb-[24rem] lg:scroll-mb-[36rem]`}
        />
        <div className="flex justify-between text-sm font-semibold leading-tight text-white/90 lg:text-base lg:leading-tight" aria-hidden="true">
          {control.marcas.map((m) => (
            <span key={m}>{m}</span>
          ))}
        </div>
      </div>
      <div ref={caja} className={`lg:col-span-2 ${viaje && (viaje === "largo" ? css.viajeLargo : css.viajeCorto)}`} style={{ "--k": k, "--c": camara } as CSSProperties}>
        <div className="mt-4">
          <Encabezado c={quieta} frase={enOrilla ? quieta.loVe : quieta.noLoVe} ve={enOrilla} />
          <div role="img" aria-label={alt} className="mt-1 max-sm:-mx-5">
            {dibujoQuieta}
          </div>
        </div>
        <div className="mt-1">
          <Encabezado c={movil} frase={movil.loVe} ve />
          <div className="mt-1 max-sm:-mx-5">{dibujoMovil}</div>
        </div>
      </div>
    </>
  );
}

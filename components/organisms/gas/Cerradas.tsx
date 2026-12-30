"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import datos from "@/data/deteccion-gas.json";
import Titulo from "../balanceo/Titulo";
import { VERDE } from "../sensores/sellos";
import { quieto } from "../ultrasonido/cuentas";
import Acercamiento, { Recorte, cuadroDe } from "./Acercamiento";
import { FUGAS, type Fuga } from "./medidas";
import css from "./gas.module.css";

const { cierra, juego } = datos;
const LISTA = "mt-4 grid gap-2.5 max-sm:-mx-2.5 lg:mt-5 lg:grid-cols-3 lg:gap-5";
type Paso = "hecho" | "falta" | "regresa";

/** Hallada, reparada, revisada y cerrada, según el momento. Solo la brida regresa. */
const pasosDe = (f: Fuga, momento: number): Paso[] => {
  if (momento === 0) return ["hecho", "hecho", "falta", "falta"];
  return momento === 1 && f === "brida" ? ["hecho", "regresa", "hecho", "falta"] : ["hecho", "hecho", "hecho", "hecho"];
};

/** Forma, color y palabra: palomita, aro punteado o rombo con la flecha de regreso. */
function SignoPaso({ de }: { de: Paso }) {
  return (
    <svg viewBox="-16 -16 32 32" className="relative h-7 w-7 lg:h-7.5 lg:w-7.5" aria-hidden="true">
      <circle r="15.5" fill="#fff" />
      {de === "hecho" && (
        <>
          <circle r="12.5" fill={VERDE} />
          <path d="M-5.6 .4L-1.7 4.3L5.9 -4" fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {de === "falta" && <circle r="11" fill="#fff" stroke="#5b7284" strokeWidth="2.6" strokeDasharray="3.8 3.11" />}
      {de === "regresa" && (
        <>
          <path d="M0 -15L15 0L0 15L-15 0Z" fill="#fc9f01" stroke="#002e46" strokeWidth="2" strokeLinejoin="round" />
          <path d="M5 4.5V1.5Q5 -2.5 1 -2.5H-5M-1.8 -6L-5.4 -2.5L-1.8 1" fill="none" stroke="#002e46" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
    </svg>
  );
}

function Ficha({ f, momento, barre }: { f: Fuga; momento: number; barre: number }) {
  const i = FUGAS.indexOf(f);
  const { nombre, orden } = juego.fugas[i];
  const sigue = momento === 1 && f === "brida";
  const pasos = pasosDe(f, momento);
  const cuadro = cuadroDe(f);
  /* la franja de la cámara: en la primera vuelta pasa por las tres; en la segunda, solo por la brida */
  const pasa = barre === 1 ? i * 0.35 : barre === 2 && f === "brida" ? 0 : undefined;
  /* lo que dice la pantalla */
  const dice = momento > 0 && (
    <span className={`flex min-h-9 items-center gap-2 px-2.5 text-[.9375rem] font-bold leading-tight tracking-tight min-[390px]:text-base lg:min-h-10 lg:gap-2.5 lg:px-3.5 lg:text-lg ${sigue ? "bg-secondary text-primary" : "bg-[#15803d] text-white"}`}>
      <span aria-hidden="true" className={`h-3 w-3 shrink-0 ${sigue ? "rotate-45 bg-primary" : "rounded-full bg-white"}`} />
      {sigue ? cierra.visor.sigue : cierra.visor.limpia}
    </span>
  );
  return (
    <li className="grid grid-cols-[8.75rem_minmax(0,1fr)] content-start gap-x-3.5 gap-y-2.5 bg-white p-2.5 text-primary lg:grid-cols-1 lg:gap-y-2.5 lg:p-3.5">
      <Acercamiento alt={cierra.alt[f]} dice={<span className="absolute inset-x-0 bottom-0 max-lg:hidden">{dice}</span>} className="max-lg:row-span-2 lg:order-2">
        <Recorte cuadro={cuadro} />
        <div className={css.barrida} data-ya={barre > 0 || undefined} style={{ "--d": `${(i * 0.35).toFixed(2)}s` } as CSSProperties}>
          <Recorte cuadro={cuadro} gris />
          {f === "brida" && (
            <div className={css.limpia} data-ya={barre > 1 || undefined}>
              <Recorte cuadro={cuadro} gris nube="brida" viva={momento === 1} />
            </div>
          )}
        </div>
        {pasa !== undefined && <span key={barre} data-franja className={css.franja} style={{ "--d": `${pasa.toFixed(2)}s` } as CSSProperties} />}
      </Acercamiento>
      <h3 className="flex items-center gap-2.5 text-lg font-extrabold leading-tight tracking-tight lg:order-1 lg:text-xl lg:leading-tight">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-[3px] border-primary text-lg leading-none">{orden}</span>
        {nombre}
      </h3>
      <div className="min-h-9 self-end lg:hidden">{dice}</div>
      <ol className="relative col-span-full grid grid-cols-4 lg:order-3">
        <span aria-hidden="true" className="absolute left-[12.5%] right-[12.5%] top-3 h-1 bg-[#b9cdd9] lg:top-3.25" />
        {cierra.pasos.map((p, k) => (
          <li key={p} className="flex flex-col items-center gap-1 text-sm font-bold leading-tight tracking-tight xl:text-base">
            <SignoPaso de={pasos[k]} />
            {p}
            <span className="sr-only">: {cierra.sr[pasos[k]]}</span>
          </li>
        ))}
      </ol>
    </li>
  );
}

/**
 * Cerradas
 * Las tres fugas ya se repararon. La cámara regresa y una sigue tirando gas:
 * sin esa segunda revisión se habría dado por buena.
 */
export default function Cerradas() {
  /** Lo que ya barrió la cámara y lo que ya dice la página; el texto cambia cuando termina de pasar. */
  const [barre, setBarre] = useState(0);
  const [momento, setMomento] = useState(0);
  const reloj = useRef<number | undefined>(undefined);
  const liga = useRef<HTMLAnchorElement>(null);
  const boton = useRef<HTMLButtonElement>(null);
  const tocado = useRef(false);
  useEffect(() => () => window.clearTimeout(reloj.current), []);
  /* el botón se vuelve liga al final, y al reiniciar regresa: el foco se queda ahí */
  useEffect(() => {
    if (!tocado.current) return;
    if (momento === 2) liga.current?.focus({ preventScroll: true });
    if (momento === 0) boton.current?.focus({ preventScroll: true });
  }, [momento]);

  const avanza = () => {
    if (barre !== momento) return;
    tocado.current = true;
    const va = momento + 1;
    setBarre(va);
    if (quieto()) return setMomento(va);
    reloj.current = window.setTimeout(() => setMomento(va), va === 1 ? 1150 : 450);
  };
  const reinicia = () => {
    setBarre(0);
    setMomento(0);
  };
  const m = cierra.momentos[momento];
  const naranja = "inline-flex min-h-13 cursor-pointer items-center justify-center rounded-xs bg-secondary px-6 text-base font-bold text-primary transition-colors hover:bg-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white aria-disabled:cursor-default max-lg:w-full";
  return (
    <section id="cerradas" aria-labelledby="fg-cerradas" className="w-full scroll-mt-16 bg-[#002338] py-8 text-white lg:py-9">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <Titulo id="fg-cerradas" titulo={cierra.titulo} resalte={cierra.resalte} claro />
        <div data-despeja className="mt-4 grid gap-x-10 gap-y-4 lg:mt-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
          <div aria-live="polite" className="grid">
            {cierra.momentos.map((t, i) => (
              <div key={i} className={`col-start-1 row-start-1 ${i === momento ? css.entra : "invisible"}`} aria-hidden={i === momento ? undefined : true}>
                <p className="text-[1.625rem] font-extrabold leading-[1.08] tracking-[-.025em] lg:text-[2rem] lg:leading-[1.08] xl:text-[2.5rem] xl:leading-[1.05]">
                  <span className="max-lg:block">{t.grande[0]}</span> <span className="text-secondary max-lg:block">{t.grande[1]}</span>
                </p>
                <p className="mt-1.5 text-lg leading-snug lg:text-xl lg:leading-snug">{t.texto}</p>
              </div>
            ))}
          </div>
          <div className="fg-js flex flex-wrap items-center gap-x-6 gap-y-2 max-lg:min-h-21 max-lg:content-start lg:min-h-22 lg:min-w-[21rem] lg:flex-col lg:items-stretch">
            {momento < 2 ? (
              <button ref={boton} type="button" onClick={avanza} aria-disabled={barre !== momento || undefined} className={naranja}>
                {m.boton}
              </button>
            ) : (
              <>
                <a ref={liga} href="#contacto" className={naranja}>
                  {m.boton}
                </a>
                <button type="button" onClick={reinicia} className="min-h-7 cursor-pointer self-center text-base font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white max-lg:mx-auto">
                  {"reinicia" in m && m.reinicia}
                </button>
              </>
            )}
          </div>
        </div>

        <ol data-despeja className={`fg-js ${LISTA}`}>
          {FUGAS.map((f) => (
            <Ficha key={f} f={f} momento={momento} barre={barre} />
          ))}
        </ol>
        {/* sin botón que apretar, las fichas van en el momento que enseña algo: la brida que sigue fugando */}
        <noscript>
          <ol className={LISTA}>
            {FUGAS.map((f) => (
              <Ficha key={f} f={f} momento={1} barre={1} />
            ))}
          </ol>
          <ol className="mt-4 space-y-2 text-lg leading-snug">
            {cierra.momentos.slice(1).map((t) => (
              <li key={t.texto}>
                <strong className="font-extrabold">{t.grande.join(" ")}</strong> {t.texto}
              </li>
            ))}
          </ol>
        </noscript>
        <p className="mt-2 text-base leading-snug">{cierra.rotulo}</p>

        <div data-despeja className="mt-5 grid gap-x-12 gap-y-5 lg:mt-6 lg:grid-cols-2 lg:items-center">
          <p className="text-pretty text-lg leading-snug lg:text-xl lg:leading-snug">
            <strong className="block text-2xl font-extrabold leading-tight tracking-tight">{cierra.expediente[0]}</strong>
            {cierra.expediente[1]}
          </p>
          <p className="text-pretty border-y-2 border-secondary py-3.5 text-lg leading-snug">{cierra.quien}</p>
        </div>
      </div>
    </section>
  );
}

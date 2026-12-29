"use client";

import { useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import Image from "next/image";
import type { FotoTermo, ServiceTermo } from "@/types/servicio";

type Textos = ServiceTermo["carrusel"];

/** Lado a lado en pantalla ancha; el tope de alto deja ver la foto completa sin bajar la página. */
const GRANDE = "(min-width: 64rem) 44rem, 82vw";
const CHICA = "(min-width: 64rem) 15rem, 30vw";

const ESQUINAS = {
  "abajo-derecha": "bottom-2.5 right-2.5 lg:bottom-4 lg:right-4",
  "abajo-izquierda": "bottom-2.5 left-2.5 lg:bottom-4 lg:left-4",
  "arriba-izquierda": "left-2.5 top-2.5 lg:left-4 lg:top-4",
};

/** Una foto del carrusel. Si la térmica trae su foto, va en chico encima y al tocar se cambian de lugar. */
function Cuadro({ foto: f, textos, alFrente }: { foto: FotoTermo; textos: Textos; alFrente: boolean }) {
  const [enFoto, setEnFoto] = useState(false);
  const chica = `absolute z-10 w-[36%] border-2 border-white shadow-lg ${ESQUINAS[f.foto?.esquina ?? "abajo-derecha"]}`;
  const grande = "absolute inset-0";
  const capa = (src: string, alt: string, esGrande: boolean) => (
    <span className={`block aspect-[4/3] overflow-hidden bg-[#001526] ${esGrande ? grande : chica}`}>
      <Image src={src} alt={alt} fill sizes={esGrande ? GRANDE : CHICA} draggable={false} className="object-cover" />
    </span>
  );
  return (
    <figure>
      <div className="relative aspect-[4/3] overflow-hidden rounded-xs bg-[#001526]">
        {capa(f.src, f.alt, !enFoto)}
        {f.foto && (
          <>
            {capa(f.foto.src, f.foto.alt, enFoto)}
            <button
              type="button"
              onClick={() => setEnFoto((v) => !v)}
              className="tm-pieza group absolute inset-0 z-20 cursor-pointer focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-secondary"
            >
              <span className={`en-js absolute flex w-[36%] ${ESQUINAS[f.foto.esquina ?? "abajo-derecha"]} aspect-[4/3] items-end`}>
                <span className="w-full bg-secondary py-0.5 text-center text-sm font-extrabold leading-snug text-primary transition-colors group-hover:bg-white lg:py-1 lg:text-base">
                  {enFoto ? textos.verTermica : textos.verFoto}
                </span>
              </span>
              <span className="sr-only">: {f.pie}</span>
            </button>
          </>
        )}
        {/* Con el teclado en la tira, el marco va en la foto que está al frente. */}
        {alFrente && <span aria-hidden="true" className="pointer-events-none absolute inset-0 z-30 hidden border-4 border-secondary group-focus-visible/tira:block" />}
      </div>
      <figcaption className="mt-2.5 text-lg font-extrabold leading-tight tracking-tight lg:text-xl lg:leading-tight">{f.pie}</figcaption>
    </figure>
  );
}

/** La tira se desliza sola con el dedo, la rueda o el teclado; las flechas avanzan de una en una. */
export default function TiraFotos({ carrusel, children }: { carrusel: Textos; children: ReactNode }) {
  const { fotos } = carrusel;
  const tira = useRef<HTMLUListElement>(null);
  /** A dónde va mientras se desliza, para que dos toques seguidos avancen dos. */
  const meta = useRef<number | null>(null);
  const reposo = useRef<number | undefined>(undefined);
  const [activa, setActiva] = useState(0);
  /** La foto en la que se detuvo: es la única que se anuncia. */
  const [quieta, setQuieta] = useState<number | null>(null);
  const ultima = fotos.length - 1;

  const paso = () => {
    const [a, b] = Array.from(tira.current?.children ?? []) as HTMLElement[];
    return a && b ? b.offsetLeft - a.offsetLeft : 1;
  };

  const alDesplazar = () => {
    const el = tira.current;
    if (!el) return;
    const a = Math.min(ultima, Math.max(0, Math.round(el.scrollLeft / paso())));
    setActiva(a);
    window.clearTimeout(reposo.current);
    reposo.current = window.setTimeout(() => {
      meta.current = null;
      setQuieta(a);
    }, 160);
  };

  const ir = (i: number) => {
    const a = Math.min(ultima, Math.max(0, i));
    if (a === (meta.current ?? activa)) return;
    meta.current = a;
    tira.current?.scrollTo({ left: a * paso() });
  };
  const mover = (d: number) => ir((meta.current ?? activa) + d);

  /** Tocar una foto que se asoma la trae al frente; no la cambia por su pareja estando cortada. */
  const alTocar = (e: MouseEvent, i: number) => {
    if (i === (meta.current ?? activa)) return;
    e.stopPropagation();
    ir(i);
  };

  const conTeclado = (e: KeyboardEvent) => {
    const teclas: Record<string, () => void> = { ArrowRight: () => mover(1), ArrowLeft: () => mover(-1), Home: () => ir(0), End: () => ir(ultima) };
    if (!teclas[e.key]) return;
    e.preventDefault();
    teclas[e.key]();
  };

  return (
    <div
      className="mx-auto grid max-w-7xl px-5 [--foto:min(82vw,44rem)] sm:px-6 lg:grid-cols-[19rem_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-x-8 lg:[--foto:min(54vw,44rem,max(26rem,(100svh_-_17rem)*4/3))] xl:grid-cols-[21rem_minmax(0,1fr)]"
      role="group"
      aria-roledescription="carrusel"
      aria-label={carrusel.etiqueta}
    >
      {children}

      <ul
        ref={tira}
        data-despeja
        onScroll={alDesplazar}
        onKeyDown={conTeclado}
        tabIndex={0}
        aria-label={carrusel.etiqueta}
        className="tm-tira group/tira relative -mx-5 mt-4 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto scroll-smooth px-5 [scrollbar-width:none] after:w-[calc(100%-var(--foto)-.75rem)] after:shrink-0 focus-visible:outline-none motion-reduce:scroll-auto sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:ml-0 lg:mr-[calc(-1*max(1.5rem,(100vw-80rem)/2+1.5rem))] lg:mt-0 lg:scroll-px-0 lg:gap-5 lg:px-0 lg:after:w-[calc(100%-var(--foto)-1.25rem)]"
      >
        {fotos.map((f, i) => (
          <li
            key={f.src}
            className={`w-(--foto) shrink-0 snap-start ${i === activa ? "" : "cursor-pointer"}`}
            onClickCapture={(e) => alTocar(e, i)}
            onFocus={(e) => e.target.matches(":focus-visible") && ir(i)}
          >
            <Cuadro foto={f} textos={carrusel} alFrente={i === activa} />
          </li>
        ))}
      </ul>

      <div data-despeja className="max-lg:mt-4 lg:self-end lg:pb-8">
        <div className="en-js flex items-center gap-3 max-lg:justify-between">
          <p className="text-2xl font-extrabold tabular-nums tracking-tight lg:order-last lg:ml-3">
            {activa + 1} {carrusel.de} {fotos.length}
          </p>
          <p aria-live="polite" className="sr-only">
            {quieta !== null && `${quieta + 1} ${carrusel.de} ${fotos.length}: ${fotos[quieta].pie}`}
          </p>
          <div className="flex gap-3">
            {[-1, 1].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => mover(d)}
                aria-label={d < 0 ? carrusel.anterior : carrusel.siguiente}
                aria-disabled={activa === (d < 0 ? 0 : ultima)}
                className="flex h-14 w-14 items-center justify-center rounded-xs border-2 border-secondary bg-secondary text-primary transition-colors hover:border-white hover:bg-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white aria-disabled:cursor-default aria-disabled:border-white/40 aria-disabled:bg-transparent aria-disabled:text-white/60 lg:h-16 lg:w-16"
              >
                <svg className={`h-7 w-7 ${d < 0 ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth={3} viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="square" d="M4 12h15M13 5.5l6.5 6.5-6.5 6.5" />
                </svg>
              </button>
            ))}
          </div>
        </div>
        <p className="mt-3 text-balance text-sm leading-snug text-white/80 lg:mt-4">{carrusel.rotulo}</p>
      </div>
    </div>
  );
}

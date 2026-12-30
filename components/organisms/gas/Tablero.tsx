"use client";

import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import datos from "@/data/deteccion-gas.json";
import Camara from "./Camara";
import { enPantalla } from "./formas";
import { FUGAS, PLANO, cercaDe, sujeta, type Acomodo, type Fuga, type XY } from "./medidas";
import Nube from "./Nube";
import { COLOR } from "./solidos";
import css from "./gas.module.css";

const { juego } = datos;
/** Moverse menos que esto es un toque, no un arrastre. */
const DUDA = 6;
const FLECHAS: Record<string, XY> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

interface Props {
  acomodo: Acomodo;
  en: XY;
  halladas: Fuga[];
  /** La que se está viendo: su nube se mueve. */
  actual?: Fuga;
  /** Se soltó donde no hay gas: la pantalla lo dice. */
  limpio: boolean;
  alMover: (p: XY) => void;
  /** El gas de una fuga entró a la pantalla. */
  alHallar: (f: Fuga) => void;
  /** Llevar la cámara a una fuga: al soltar cerca, al tocarla o al tocar su marca. */
  alLlevar: (f: Fuga) => void;
  /** La cámara se quedó donde no hay gas. */
  alVacio: () => void;
}

/**
 * La instalación a color, que siempre se ve perfecta, con la cámara encima.
 * Solo la cámara detiene el dedo: en el resto del dibujo la página baja.
 */
export default function Tablero({ acomodo, en, halladas, actual, limpio, alMover, alHallar, alLlevar, alVacio }: Props) {
  const { w, h } = PLANO[acomodo];
  const caja = useRef<HTMLDivElement>(null);
  const agarre = useRef<{ x0: number; y0: number; de: XY; va: XY; movio: boolean } | null>(null);
  /** Dónde empezó el toque; un arrastre de la cámara lo borra. */
  const toque = useRef<XY | null>(null);
  const [enMano, setEnMano] = useState(false);

  const unidad = () => w / (caja.current?.getBoundingClientRect().width ?? w);
  const mueve = (p: XY) => {
    const va = sujeta(acomodo, p);
    alMover(va);
    const f = enPantalla(acomodo, va);
    if (f && f !== actual) alHallar(f);
    return f;
  };
  const deja = (p: XY) => {
    const f = enPantalla(acomodo, sujeta(acomodo, p));
    if (f) alLlevar(f);
    else {
      alMover(sujeta(acomodo, p));
      alVacio();
    }
  };

  /* al levantar y no con el clic: después de un arrastre con el dedo, el primer toque puede llegar sin clic */
  const alTocar = (e: PointerEvent) => {
    const t = toque.current;
    toque.current = null;
    if (!t || e.button !== 0 || Math.hypot(e.clientX - t[0], e.clientY - t[1]) > 2 * DUDA) return;
    const r = caja.current!.getBoundingClientRect();
    const p: XY = [(e.clientX - r.left) * unidad(), (e.clientY - r.top) * unidad()];
    const f = cercaDe(acomodo, p);
    if (f) alLlevar(f);
    else deja(p);
  };

  const agarra = (e: PointerEvent<HTMLElement>) => {
    if (e.button !== 0) return;
    agarre.current = { x0: e.clientX, y0: e.clientY, de: en, va: en, movio: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const jala = (e: PointerEvent<HTMLElement>) => {
    const a = agarre.current;
    if (!a) return;
    const [dx, dy] = [e.clientX - a.x0, e.clientY - a.y0];
    if (!a.movio && Math.hypot(dx, dy) < DUDA) return;
    if (!a.movio) setEnMano(true);
    a.movio = true;
    toque.current = null;
    a.va = [a.de[0] + dx * unidad(), a.de[1] + dy * unidad()];
    mueve(a.va);
  };
  const suelta = () => {
    const a = agarre.current;
    agarre.current = null;
    setEnMano(false);
    if (a?.movio) deja(a.va);
  };

  const conTeclado = (e: KeyboardEvent) => {
    const hacia = FLECHAS[e.key];
    if (!hacia) return;
    e.preventDefault();
    const n = e.shiftKey ? 64 : 16;
    if (!mueve([en[0] + hacia[0] * n, en[1] + hacia[1] * n]) && actual) alVacio();
  };

  return (
    <div className="[container-type:inline-size]">
      <div
        ref={caja}
        onPointerDownCapture={(e) => (toque.current = [e.clientX, e.clientY])}
        onPointerUp={alTocar}
        className="relative cursor-crosshair touch-pan-y select-none overflow-hidden"
        style={{ "--u": `calc(100cqw / ${w})`, aspectRatio: `${w} / ${h}` } as CSSProperties}
      >
        <svg viewBox={`0 0 ${w} ${h}`} className={`${css.trazo} absolute inset-0 h-full w-full`} style={COLOR} role="img" aria-label={juego.alt}>
          <use href={`#fg-${acomodo}`} />
        </svg>
        <p className={`absolute text-sm font-bold leading-none text-primary lg:text-lg lg:leading-none ${acomodo === "ancho" ? "bottom-[3.2%] left-5" : "left-3 top-2.5"}`}>{juego.zonas.libre}</p>
        <p className={`absolute whitespace-nowrap text-sm font-bold leading-none text-primary lg:text-lg lg:leading-none ${acomodo === "ancho" ? "bottom-[3.2%] left-[63%]" : "left-[19%] top-[55.2%]"}`}>{juego.zonas.cerrado}</p>
        {FUGAS.map((f, i) =>
          halladas.includes(f) ? (
            <button
              key={f}
              type="button"
              onClick={() => alLlevar(f)}
              aria-label={juego.etiqueta.replace("{orden}", String(i + 1)).replace("{nombre}", juego.fugas[i].nombre)}
              className="group absolute flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full focus-visible:z-20 focus-visible:outline-4 focus-visible:-outline-offset-2 focus-visible:outline-secondary"
              style={{ left: `${(PLANO[acomodo].fugas[f].sale[0] / w) * 100}%`, top: `${(PLANO[acomodo].fugas[f].sale[1] / h) * 100}%` }}
            >
              <span className={`${css.marca} flex h-8.5 w-8.5 items-center justify-center rounded-full border-[3px] border-primary bg-white text-lg font-extrabold leading-none text-primary group-hover:bg-secondary lg:h-10 lg:w-10 lg:text-xl lg:leading-none`}>{i + 1}</span>
            </button>
          ) : null,
        )}
        <Camara
          acomodo={acomodo}
          en={en}
          viaja={!enMano}
          aviso={limpio ? juego.leeNada : undefined}
          tabIndex={0}
          role="application"
          aria-label={juego.control}
          onKeyDown={conTeclado}
          onPointerDown={agarra}
          onPointerMove={jala}
          onPointerUp={suelta}
          onPointerCancel={suelta}
          className={`z-10 touch-none rounded-lg focus-visible:outline-4 focus-visible:outline-secondary ${enMano ? "cursor-grabbing" : "cursor-grab"}`}
        >
          {FUGAS.map((f) => (
            <Nube key={f} fuga={f} acomodo={acomodo} viva={f === actual} />
          ))}
        </Camara>
      </div>
    </div>
  );
}

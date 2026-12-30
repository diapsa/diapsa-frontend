"use client";

import Image from "next/image";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { TEXTOS } from "./datos";
import css from "./idap.module.css";

const Escena = dynamic(() => import("../EscenaIdapHero"), { ssr: false });
const T = TEXTOS.apertura;

/** El instante de la escena que retrata la imagen fija: planta completa y la bomba en rojo. */
const INSTANTE = 7.2;
/** Lo que dura una vuelta: la cámara se acerca a la bomba, la bomba queda bien y la cámara regresa. */
const VUELTA = 7600;

/**
 * La planta con el estado de cada equipo. Siempre carga primero la imagen fija;
 * la escena 3D entra encima solo en computadora, con la página ya cargada, y se
 * puede pausar. En celular, con ahorro de datos, sin WebGL o con movimiento
 * reducido se queda la imagen y no se descarga nada más.
 */
export default function Planta() {
  const [cabe, setCabe] = useState(false);
  const [pausa, setPausa] = useState(false);
  const [lista, setLista] = useState(false);
  const [tapa, setTapa] = useState(false);
  const salta = useRef<(s: number) => void>(undefined);

  useEffect(() => {
    if ((navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return;
    const medios = [matchMedia("(min-width: 64rem)"), matchMedia("(prefers-reduced-motion: reduce)")];
    let espera = 0;
    const revisa = () => {
      const va = medios[0].matches && !medios[1].matches;
      setCabe(va);
      if (!va) setLista(false);
    };
    const enReposo = () => {
      espera = window.setTimeout(revisa, 600);
      medios.forEach((m) => m.addEventListener("change", revisa));
    };
    if (document.readyState === "complete") enReposo();
    else window.addEventListener("load", enReposo, { once: true });
    return () => {
      clearTimeout(espera);
      window.removeEventListener("load", enReposo);
      medios.forEach((m) => m.removeEventListener("change", revisa));
    };
  }, []);

  /* la imagen tapa el salto al principio de la vuelta: los puntos nunca se apagan */
  useEffect(() => {
    if (!lista) return;
    let reloj = 0;
    const cubre = () => {
      setTapa(true);
      reloj = window.setTimeout(() => {
        salta.current?.(INSTANTE);
        setTapa(false);
        reloj = window.setTimeout(cubre, VUELTA);
      }, 450);
    };
    reloj = window.setTimeout(cubre, VUELTA);
    return () => {
      clearTimeout(reloj);
      setTapa(false);
    };
  }, [lista]);

  const corre = cabe && !pausa;
  return (
    <div className="relative max-lg:-mx-5 max-lg:mt-4 sm:max-lg:mx-auto sm:max-lg:max-w-[40rem]">
      <div role="img" aria-label={T.imagen.alt} style={{ "--letrero": `"${T.letrero}"` } as CSSProperties} className={`${css.planta} relative max-lg:aspect-[1211/810] lg:aspect-[9/7]`}>
        <div className={`${css.fija} ${corre && lista && !tapa ? css.sefue : ""}`}>
          <Image src={T.imagen.src} alt="" fill priority sizes="(min-width: 80rem) 38rem, (min-width: 64rem) 28rem, 100vw" className="object-contain" />
          <span className={css.letrero}>{T.letrero}</span>
        </div>
        {corre && <Escena desde={INSTANTE} alMontar={(f) => { salta.current = f; setLista(true); }} />}
      </div>
      {cabe && (lista || pausa) && (
        <button
          type="button"
          aria-label={`${pausa ? T.movimiento.seguir : T.movimiento.pausar}. ${T.movimiento.aria}`}
          onClick={() => {
            setLista(false);
            setPausa(!pausa);
          }}
          className="absolute bottom-0 right-0 inline-flex min-h-11 cursor-pointer items-center gap-2 px-2 text-sm font-semibold text-white/90 hover:text-secondary focus-visible:outline-3 focus-visible:outline-white"
        >
          <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
            <path d={pausa ? "M3.5 1.5L13.5 8L3.5 14.5z" : "M3 2h3.4v12H3zM9.6 2H13v12H9.6z"} />
          </svg>
          {pausa ? T.movimiento.seguir : T.movimiento.pausar}
        </button>
      )}
    </div>
  );
}

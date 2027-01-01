"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { observarTrasGesto } from "@/lib/observar-tras-gesto";
import comun from "../ductos.module.css";
import { LETREROS, cartel, type Vista } from "./medidas";
import type { DatosEvento, Evento, Modo } from "./tipos";
import css from "./trazo.module.css";

type Escena = { muestra: (evento: Evento, modo: Modo) => void; limpia: () => void };
/** Lo que tarda la escena en llegar a un estado y quedarse quieta. */
const LLEGA = 2100;
const quieto = () => () => {};
const esAncha = () => matchMedia("(min-width: 64rem)").matches;

/**
 * El trazo. Debajo siempre hay una imagen fija de cada estado: es lo que se ve
 * sin JavaScript, sin WebGL o con ahorro de datos. La escena 3D entra encima y
 * la mandan los mismos botones: en computadora al acercarse el apartado; en
 * pantallas chicas hasta el primer toque (`toco`), para no bajarla a quien solo pasa.
 */
export default function Lienzo({ evento: e, modo, viaja, toco, className = "" }: { evento: DatosEvento; modo: Modo; viaja: boolean; toco: boolean; className?: string }) {
  const caja = useRef<HTMLDivElement>(null);
  const base = useRef<HTMLDivElement>(null);
  const escena = useRef<Escena | null>(null);
  const [viva, setViva] = useState(false);
  /* la imagen se quita cuando la escena ya la tapó: si no, el cuadro parpadea vacío */
  const [fija, setFija] = useState(true);
  const { id } = e;
  const vista: Vista = `${id}-${modo}`;
  const ultima = useRef<[Evento, Modo]>([id, modo]);
  const monta = useSyncExternalStore(quieto, esAncha, () => false) || toco;

  useEffect(() => {
    ultima.current = [id, modo];
    escena.current?.muestra(id, modo);
  }, [id, modo]);

  useEffect(() => {
    const cuadro = caja.current;
    if (!monta || !cuadro || !base.current || (navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return;
    let fuera = false;
    let espera = 0;
    const reducido = matchMedia("(prefers-reduced-motion: reduce)").matches;
    /* al celular le puede faltar memoria y quitar el 3D: se regresa a la imagen fija */
    const suelta = () => {
      clearTimeout(espera);
      escena.current?.limpia();
      escena.current = null;
      setViva(false);
      setFija(true);
    };
    const mira = new IntersectionObserver(
      ([v]) => {
        if (!v.isIntersecting) return;
        mira.disconnect();
        import("../escena/escena-ducto")
          .then(({ montarDucto }) => {
            if (fuera || !base.current) return;
            const una: Escena = montarDucto(cuadro, { base: base.current, reducido, alPerder: suelta });
            escena.current = una;
            una.muestra(...ultima.current);
            /* si ya tocaron, la imagen enseña el final: la escena se descubre cuando también llegó */
            espera = window.setTimeout(
              () => {
                setViva(true);
                if (reducido) setFija(false);
              },
              reducido || ultima.current.join() === "excava,patrulla" ? 0 : LLEGA,
            );
          })
          /* sin WebGL se queda la imagen, y los botones la cambian igual */
          .catch(() => {});
      },
      { rootMargin: "200px" },
    );
    const vigila = () => mira.observe(cuadro);
    /* en pantalla chica ya tocaron para llegar aquí; en las demás, sin competir con la apertura */
    const soltar = esAncha() ? observarTrasGesto(vigila) : vigila();
    return () => {
      fuera = true;
      soltar?.();
      mira.disconnect();
      clearTimeout(espera);
      escena.current?.limpia();
      escena.current = null;
    };
  }, [monta]);

  const en = LETREROS[vista];
  return (
    <div data-noche={vista === "entra-vigilancia" || undefined} className={`${css.dibujo} relative overflow-hidden ${className}`}>
      <div role="img" aria-label={e[modo].alt} className="absolute inset-0">
        {fija && (
          <div className={css.ocho}>
            <Image key={vista} src={cartel(vista)} alt="" fill sizes="(min-width: 64rem) 64vw, 100vw" className={`${comun.aparece} object-cover`} />
          </div>
        )}
        <div ref={caja} onAnimationEnd={() => setFija(false)} className={`absolute inset-0 ${viva ? comun.aparece : ""}`} />
      </div>
      <div ref={base} aria-hidden="true" className={css.ocho}>
        <p key={vista} data-va={en.va} data-avisa={modo === "vigilancia" || undefined} style={{ left: `${en.x}%`, top: `${en.y}%`, "--espera": viaja ? "1.05s" : "0.75s" } as CSSProperties} className={comun.letrero}>
          {e[modo].letrero}
        </p>
      </div>
    </div>
  );
}

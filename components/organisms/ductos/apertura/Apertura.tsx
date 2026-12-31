"use client";

import Link from "next/link";
import { type CSSProperties, type PointerEvent, useEffect, useRef, useState } from "react";
import { SITE_CONFIG } from "@/lib/constants";
import comun from "../ductos.module.css";
import Etapa from "../Etapa";
import lugares from "../escena/lugares.json";
import Tubo from "../Tubo";
import css from "./apertura.module.css";
import T from "./textos.json";

type Id = keyof typeof lugares.recorrido.ancha;
type Parada = Omit<(typeof T.paradas)[number], "id" | "etapa"> & { id: Id; etapa: "hoy" | "prueba" };
const PARADAS = T.paradas as Parada[];
const LUGAR = "/images/servicios/seguridad-de-ductos/recorrido-";
const BOTON = "inline-flex min-h-13 flex-1 items-center justify-center rounded-xs border-2 px-7 text-base font-bold transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary md:flex-none";
/** Alcanza para leer la pregunta y su respuesta antes de que la cámara se asome. */
const ESPERA = 2500;
/** Lo que tarda la cámara en llegar; igual que en apertura.module.css. */
const VIAJE = 900;
/** Lo que se asoma hacia la parada siguiente, en fracción de la imagen. */
const ASOMA = 0.05;
/** El mismo punto en la imagen de celular y en la ancha; la hoja de estilos usa el que toca. */
const punto = (de: Id | "gas") => {
  const [[xc, yc], [xa, ya]] = [lugares.letreros.celular[de], lugares.letreros.ancha[de]];
  return { "--x-celular": xc, "--y-celular": yc, "--x-ancha": xa, "--y-ancha": ya } as CSSProperties;
};
const LETRERO: Record<Id, string> = { estacion: css.ventilador, cruce: css.obra, valvulas: css.fuga };
const GAS = "M20 56c-6-8 6-14 0-22s6-14 0-22M10 54c-7-6 2-12-4-19s2-9-2-14M30 54c-5-7 7-11 3-18s6-9 3-15";
/** Desde aquí, arrastrar el dedo sobre la escena cuenta como cambiar de parada. */
const ARRASTRE = 40;

/**
 * Por dónde se puede parar el ducto: tres paradas, tres respuestas y quién las
 * atiende. Es una sola imagen larga que la cámara recorre, así que el problema y
 * quien lo atiende llegan juntos y no hay segunda descarga. Si nadie toca, se
 * asoma una vez hacia la parada siguiente y regresa.
 */
export function Apertura() {
  const [id, setId] = useState<Id>(PARADAS[0].id);
  const [tocado, setTocado] = useState(false);
  const [llego, setLlego] = useState(false);
  const [asoma, setAsoma] = useState(false);
  const va = PARADAS.findIndex((p) => p.id === id);
  const parada = PARADAS[va];

  useEffect(() => {
    if (!llego || tocado || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const sale = window.setTimeout(() => setAsoma(true), ESPERA);
    const vuelve = window.setTimeout(() => setAsoma(false), ESPERA + VIAJE);
    return () => {
      clearTimeout(sale);
      clearTimeout(vuelve);
      setAsoma(false);
    };
  }, [llego, tocado]);

  const ve = (nueva: Id) => {
    setTocado(true);
    setId(nueva);
  };
  const dedo = useRef<number>(undefined);
  const suelta = (e: PointerEvent) => {
    const corrio = e.clientX - (dedo.current ?? e.clientX);
    dedo.current = undefined;
    const otra = PARADAS[va - Math.sign(corrio)];
    if (Math.abs(corrio) >= ARRASTRE && otra) ve(otra.id);
  };

  return (
    <header id="ductos" className={css.apertura}>
      <noscript>
        <style>{`.${css.respuesta}{grid-area:auto!important;opacity:1!important;visibility:visible!important;transform:none!important;margin-bottom:1rem}.${css.grande}{font-size:2.25rem!important}.${css.grande} span{display:inline!important}.${css.pie}{margin-top:1rem}`}</style>
      </noscript>
      <div className={`${css.caja} ${css.texto}`}>
        <nav aria-label="Migas de pan" className={css.migas}>
          <ol className="flex flex-wrap gap-x-2 text-sm font-medium leading-tight">
            {T.migas.map(([nombre, href], i) => (
              <li key={href} className="flex gap-x-2">
                {i > 0 && <span aria-hidden="true">/</span>}
                <Link href={href} prefetch={false} className="underline-offset-4 hover:underline">
                  {nombre}
                </Link>
              </li>
            ))}
          </ol>
        </nav>
        <h1 className={css.titulo}>
          {T.titulo} <span className={css.raya}>{T.resalte}</span>
          <span className="sr-only">: </span>
          <span className={css.que}>{T.que}</span>
        </h1>
        <div>
          <p className={css.pregunta}>{T.pregunta}</p>
          <div className={css.respuestas}>
            {PARADAS.map((p) => (
              <div key={p.id} data-va={p.id === id || undefined} className={css.respuesta}>
                <p className={css.grande}>
                  {p.respuesta[0]} <span>{p.respuesta[1]}</span>
                </p>
                <p className={css.apoyo}>{p.apoyo}</p>
                <Etapa de={p.etapa} />
              </div>
            ))}
          </div>
        </div>
      </div>
      <div
        role="img"
        aria-label={parada.lector}
        className={css.escena}
        style={{ "--p-celular": lugares.recorrido.celular[id], "--p-ancha": lugares.recorrido.ancha[id], "--asoma": asoma ? ASOMA : 0 } as CSSProperties}
        onPointerDown={(e) => {
          dedo.current = e.clientX;
        }}
        onPointerUp={suelta}
        onPointerCancel={() => {
          dedo.current = undefined;
        }}
      >
        <div className={css.tira}>
          <picture>
            <source media="(min-width: 48rem)" srcSet={`${LUGAR}ancha.webp`} width={7020} height={954} />
            <img
              src={`${LUGAR}celular.webp`}
              alt=""
              width={3648}
              height={500}
              draggable={false}
              fetchPriority="high"
              loading="eager"
              decoding="async"
              ref={(img) => {
                if (img?.complete && img.naturalWidth) setLlego(true);
              }}
              onLoad={() => setLlego(true)}
              className={css.foto}
            />
          </picture>
          {id === "valvulas" && (
            <svg viewBox="0 0 40 60" className={`${css.gas} ${css.punto}`} style={punto("gas")} fill="none" strokeLinecap="round">
              <path d={GAS} stroke="var(--primary)" strokeWidth="6.5" />
              <path d={GAS} stroke="#fff" strokeWidth="3" />
            </svg>
          )}
          <span key={id} data-va={id === "valvulas" ? "derecha" : "encima"} data-avisa className={`${comun.letrero} ${css.punto} ${LETRERO[id]}`} style={punto(id === "valvulas" ? "gas" : id)}>
            {parada.letrero}
          </span>
        </div>
        <span className={css.velo} />
      </div>
      <div className={`${css.caja} ${css.pie}`}>
        <p data-tocado={tocado || undefined} className={`${css.pista} sd-js`}>
          {T.pista}
        </p>
        <Tubo paradas={PARADAS} elegida={id} alElegir={ve} etiqueta={T.grupo} className={css.mando} />
        <div data-despeja className={css.ligas}>
          <a href="#contacto" className={`${BOTON} border-secondary bg-secondary hover:border-primary hover:bg-primary hover:text-white`}>
            {T.cotizar}
          </a>
          <a href={`https://wa.me/${SITE_CONFIG.contact.whatsapp}?text=${encodeURIComponent(T.whatsappMessage)}`} target="_blank" rel="noopener noreferrer" className={`${BOTON} border-primary bg-white hover:bg-primary hover:text-white`}>
            {T.whatsapp}
          </a>
        </div>
        <p className={css.rotulo}>{T.rotulo}</p>
      </div>
      <p role="status" className="sr-only">
        {tocado ? `${parada.nombre}. ${parada.respuesta.join(" ")} ${parada.apoyo} ${parada.lector}` : ""}
      </p>
    </header>
  );
}

"use client";

import Image, { getImageProps } from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { ESTADOS } from "../datos";
import { Signo } from "../signos";
import { acomoda } from "../acomoda";
import css from "./apertura.module.css";
import { deHoy, EQUIPOS, LUGAR, T, type Equipo, type EquipoId } from "./equipos";
import Ficha from "./Ficha";

const FOTO = (id: string) => `/images/servicios/idap/planta-${id}.webp`;
const GRANDE = "(min-width: 64rem)";
const TAMANO = "(min-width: 96rem) 59rem, (min-width: 80rem) 52rem, 41rem";

/** La primera foto: en computadora con la bomba B elegida, en pantallas chicas con toda la planta a color. */
const comun = { alt: "", loading: "eager", fetchPriority: "high" } as const;
const { props: ancha } = getImageProps({ ...comun, src: FOTO("bomba-b"), width: 1720, height: 960, sizes: TAMANO });
const { props: chica } = getImageProps({ ...comun, src: FOTO("celular"), width: 1170, height: 870, sizes: "(min-width: 40rem) 36rem, 100vw" });

const lector = (e: Equipo) => {
  const [valor, estado] = deHoy(e);
  return T.lector.replace("{nombre}", e.nombre).replace("{estado}", ESTADOS[estado]).replace("{mide}", e.mide).replace("{valor}", String(valor)).replace("{sigue}", e.sigue);
};

/**
 * La planta y la ventana de IDAP. Al tocar un equipo la cámara se acerca apenas,
 * su foto entra encima y la ficha contesta. Las otras fotos se piden con la
 * página ya cargada y solo en computadora; si una no ha llegado, se queda la
 * anterior y la ficha contesta igual.
 */
export default function Planta() {
  const [id, setId] = useState<EquipoId>("bomba-b");
  const [vista, setVista] = useState<EquipoId>("bomba-b");
  const [tocado, setTocado] = useState(false);
  const [pide, setPide] = useState(false);
  const llegaron = useRef(new Set<EquipoId>(["bomba-b"]));
  const pieza = useRef<HTMLDivElement>(null);
  const elegido = useRef<EquipoId>("bomba-b");
  const equipo = EQUIPOS.find((e) => e.id === id)!;

  useEffect(() => {
    const medio = matchMedia(GRANDE);
    let espera = 0;
    const revisa = () => medio.matches && setPide(true);
    const enReposo = () => {
      espera = window.setTimeout(revisa, 300);
      medio.addEventListener("change", revisa);
    };
    if (document.readyState === "complete") enReposo();
    else window.addEventListener("load", enReposo, { once: true });
    return () => {
      clearTimeout(espera);
      window.removeEventListener("load", enReposo);
      medio.removeEventListener("change", revisa);
    };
  }, []);

  const abre = (nuevo: EquipoId) => {
    elegido.current = nuevo;
    setId(nuevo);
    setTocado(true);
    if (llegaron.current.has(nuevo)) setVista(nuevo);
    acomoda(pieza.current);
  };
  const llega = (cual: EquipoId) => {
    llegaron.current.add(cual);
    if (elegido.current === cual) setVista(cual);
  };

  /* también se vale tocar la máquina, no solo su letrero */
  const tocaMaquina = (v: MouseEvent<HTMLDivElement>) => {
    if ((v.target as Element).closest("button")) return;
    const caja = v.currentTarget.getBoundingClientRect();
    const x = ((v.clientX - caja.left) / caja.width) * 100;
    const y = ((v.clientY - caja.top) / caja.height) * 100;
    const cual = matchMedia(GRANDE).matches ? "centro" : "centroChico";
    const lejos = (e: Equipo) => Math.hypot(x - LUGAR[e.id][cual][0], (y - LUGAR[e.id][cual][1]) * 0.6);
    const cerca = EQUIPOS.reduce((a, b) => (lejos(b) < lejos(a) ? b : a));
    if (lejos(cerca) < 15) abre(cerca.id);
  };

  const { centro, centroChico } = LUGAR[id];
  return (
    <div ref={pieza} className={css.pieza}>
      <p className={`${css.pista} id-js`}>
        <span>{T.pista}</span>
        <svg viewBox="0 0 64 40" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M60 34C44 37 22 32 8 9M5.5 21L7 7.5L19.5 12" />
        </svg>
      </p>
      <div className={css.lugar}>
        <div
          role="group"
          aria-label={T.grupo}
          onClick={tocaMaquina}
          className={`${css.camara} ${tocado ? css.cerca : ""}`}
          style={{ "--ox": `${centro[0]}%`, "--oy": `${centro[1]}%`, "--cx": `${centroChico[0]}%`, "--cy": `${centroChico[1]}%` } as CSSProperties}
        >
          <picture>
            <source media={GRANDE} srcSet={ancha.srcSet} sizes={ancha.sizes} />
            <img {...chica} alt="" className={`${css.foto} ${css.primera} ${vista === "bomba-b" ? css.si : ""}`} />
          </picture>
          {pide &&
            EQUIPOS.slice(1).map((e) => (
              <Image key={e.id} src={FOTO(e.id)} alt="" width={1720} height={960} sizes={TAMANO} loading="eager" fetchPriority="low" onLoad={() => llega(e.id)} className={`${css.foto} ${css.otra} ${vista === e.id ? css.si : ""}`} />
            ))}
          {EQUIPOS.map((e) => {
            const { pin, pinChico } = LUGAR[e.id];
            const estado = deHoy(e)[1];
            return (
              <button
                key={e.id}
                type="button"
                data-equipo={e.id}
                aria-pressed={e.id === id}
                aria-label={`${e.nombre}, ${ESTADOS[estado]}`}
                onClick={() => abre(e.id)}
                className={`${css.pin} id-js`}
                style={{ "--x": `${pin[0]}%`, "--y": `${pin[1]}%`, "--mx": `${pinChico[0]}%`, "--my": `${pinChico[1]}%` } as CSSProperties}
              >
                <Signo de={estado} className="h-6 w-6" />
                <span className="max-lg:hidden">{e.letrero}</span>
              </button>
            );
          })}
        </div>
      </div>
      <Ficha equipo={equipo} entra={tocado} />
      <p className={css.rotulo}>{T.rotulo}</p>
      <p role="status" className="sr-only">
        {tocado ? lector(equipo) : ""}
      </p>
    </div>
  );
}

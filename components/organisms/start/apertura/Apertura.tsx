"use client";

import { getImageProps } from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { SITE_CONFIG } from "@/lib/constants";
import css from "./apertura.module.css";
import T from "./textos.json";

const LUGAR = "/images/diapsa-start/apertura/";
/** Cada ancho de pantalla lleva su toma. Salvo en celular no se estiran: así las etiquetas caen sobre cada persona. */
const TOMAS = [
  ["pantalla", "(min-width: 106.25rem)", 3840, 1140, "160rem"],
  ["ancha", "(min-width: 80rem)", 3400, 1274, "106.25rem"],
  ["tableta", "(min-width: 48rem)", 2560, 840, "80rem"],
] as const;
const toma = (estado: string, loading: "eager" | "lazy") => ({
  otras: TOMAS.map(([id, media, width, height, sizes]) => {
    const { props } = getImageProps({ alt: "", src: `${LUGAR}${id}-${estado}.webp`, width, height, sizes });
    return <source key={id} media={media} srcSet={props.srcSet} sizes={sizes} />;
  }),
  celular: getImageProps({ alt: "", src: `${LUGAR}celular-${estado}.webp`, width: 1170, height: 738, sizes: "100vw", loading, fetchPriority: loading === "eager" ? "high" : "low" }).props,
});
const HOY = toma("hoy", "eager");
const LUEGO = toma("luego", "lazy");

const QUIETO = "(prefers-reduced-motion: reduce)";
const oyeQuieto = (f: () => void) => {
  const m = matchMedia(QUIETO);
  m.addEventListener("change", f);
  return () => m.removeEventListener("change", f);
};
/** Lo que tarda en prenderse sola: alcanza para leer la pregunta y su respuesta. */
const ESPERA = 3000;
/** Si ya estaba prendida, START la apaga este rato y la vuelve a prender. */
const REPITE = 1100;
const BOTON = "inline-flex min-h-13 flex-1 items-center justify-center rounded-xs border-2 px-7 text-base font-bold transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-secondary-dark md:flex-none";

/**
 * La pregunta de quien compró el equipo y sus dos respuestas: hoy y en un año.
 * El botón START prende la planta, y si ya lo estaba lo repite desde hoy; cada
 * lado de la placa deja fijo su momento. Si nadie toca, se prende sola una vez y
 * se queda; con movimiento reducido abre prendida. La segunda imagen se pide
 * con la página ya cargada.
 */
export default function Apertura() {
  const quieto = useSyncExternalStore(oyeQuieto, () => matchMedia(QUIETO).matches, () => false);
  const [cargo, setCargo] = useState(false);
  const [llego, setLlego] = useState(false);
  const [sola, setSola] = useState(false);
  const [tocado, setTocado] = useState<boolean>();
  const prendida = tocado ?? (quieto || sola);
  const ahora = prendida ? T.luego : T.hoy;

  useEffect(() => {
    const lista = () => setCargo(true);
    if (document.readyState === "complete") {
      const espera = window.setTimeout(lista, 0);
      return () => clearTimeout(espera);
    }
    window.addEventListener("load", lista, { once: true });
    return () => window.removeEventListener("load", lista);
  }, []);
  useEffect(() => {
    if (!llego) return;
    const espera = window.setTimeout(() => setSola(true), ESPERA);
    return () => clearTimeout(espera);
  }, [llego]);

  const repite = useRef(0);
  useEffect(() => () => clearTimeout(repite.current), []);
  const fija = (luego: boolean) => {
    clearTimeout(repite.current);
    setTocado(luego);
  };
  const arranca = () => {
    fija(!prendida || quieto);
    if (prendida && !quieto) repite.current = window.setTimeout(() => setTocado(true), REPITE);
  };
  const cargada = (img: HTMLImageElement | null) => {
    if (img?.complete && img.naturalWidth) setLlego(true);
  };

  return (
    <header id="start" className={css.apertura} data-prendida={prendida || undefined}>
      <noscript>
        <style>{`.${css.luego}{clip-path:none!important}.${css.respuesta}>p{grid-area:auto!important;opacity:1!important;visibility:visible!important;margin-bottom:.75rem}.${css.cuando}{display:block!important}.${css.respuesta} strong{font-size:3.5rem!important}`}</style>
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
          <p className={css.pregunta}>
            {T.pregunta.map((f) => (
              <span key={f} className="block">
                {f}{" "}
              </span>
            ))}
          </p>
          <div className={css.respuesta}>
            {[T.hoy, T.luego].map((r, i) => (
              <p key={r.cuando} className={i ? css.si : css.no}>
                <span className={css.cuando}>{r.cuando}: </span>
                <strong>{r.respuesta} </strong>
                {r.apoyo}
              </p>
            ))}
          </div>
        </div>
      </div>
      <div role="img" aria-label={ahora.lector} className={css.escena}>
        <picture>
          {HOY.otras}
          <img {...HOY.celular} alt="" className={css.foto} />
        </picture>
        {(cargo || quieto) && (
          <picture>
            {LUEGO.otras}
            <img {...LUEGO.celular} alt="" loading="eager" ref={cargada} onLoad={() => setLlego(true)} className={`${css.foto} ${css.luego}`} />
          </picture>
        )}
        <noscript>
          <picture>
            {LUEGO.otras}
            <img {...LUEGO.celular} alt="" className={`${css.foto} ${css.luego}`} />
          </picture>
        </noscript>
        <span className={css.velo} />
        {T.etiquetas.map((e, i) => (
          <span key={e} className={`${css.etiqueta} ${i ? css.gente : css.revisa}`}>
            {e}
          </span>
        ))}
      </div>
      <div className={`${css.caja} ${css.pie}`}>
        <div data-despeja className={`${css.placa} st-js`}>
          {[T.hoy, T.luego].map((r, i) => (
            <button key={r.cuando} type="button" aria-pressed={!!i === prendida} onClick={() => fija(!!i)} className={`${css.lado} ${i ? css.lado2 : css.lado1}`}>
              {r.cuando} <span>{r.donde}</span>
            </button>
          ))}
          <button type="button" aria-label={T.boton.lector} onClick={arranca} className={css.boton}>
            <span>{T.boton.texto}</span>
          </button>
        </div>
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
        {tocado === undefined ? "" : `${ahora.cuando}: ${ahora.respuesta} ${ahora.apoyo} ${ahora.lector}`}
      </p>
    </header>
  );
}

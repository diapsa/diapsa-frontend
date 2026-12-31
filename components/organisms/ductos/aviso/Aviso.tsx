"use client";

import { useRef, useState, type ReactNode } from "react";
import Titulo from "../../balanceo/Titulo";
import { acomoda } from "../../start/acomoda";
import { pon } from "../../ultrasonido/textos";
import Agregar from "../Agregar";
import Etapa from "../Etapa";
import Tubo from "../Tubo";
import css from "./aviso.module.css";
import Foto from "./Foto";
import Pasos from "./Pasos";
import Tarjeta from "./Tarjeta";
import { DIAS, TEXTOS as T } from "./tipos";

/** Una semana en el ducto de ejemplo: qué llega cada día, qué no dice, qué decide el operador y quién hace cada paso. */
export function Aviso({ children }: { children: ReactNode }) {
  const [id, setId] = useState(DIAS[0].id);
  /* lo decidido se queda en su día: se puede ir a otro y volver */
  const [decidio, setDecidio] = useState<Record<string, number>>({});
  const [anuncio, setAnuncio] = useState("");
  const pieza = useRef<HTMLDivElement>(null);
  const d = DIAS.find((x) => x.id === id)!;

  const va = (nuevo: string) => {
    const { nombre, que, donde, noSabe } = DIAS.find((x) => x.id === nuevo)!;
    setId(nuevo);
    setAnuncio(Object.entries({ nombre, que, donde, noSabe }).reduce((t, [k, v]) => pon(t, k, v), T.anuncio));
    acomoda(pieza.current);
  };
  const decide = (i: number) => {
    setDecidio((antes) => ({ ...antes, [id]: i }));
    setAnuncio(`${d.opciones[i].grande} ${d.opciones[i].texto}`);
  };

  return (
    <section id="aviso" aria-labelledby="sd-aviso" className="w-full scroll-mt-16 bg-[#002338] py-8 text-white lg:py-10 [&_h2>span]:inline-block">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <div className="lg:flex lg:items-end lg:justify-between lg:gap-10">
          <Titulo id="sd-aviso" titulo={T.titulo} resalte={T.resalte} claro />
          <p className="sd-js mt-1.5 text-lg leading-snug lg:mt-0 lg:pb-1 lg:text-xl lg:leading-tight">{T.texto}</p>
        </div>
        <div ref={pieza} className="sd-js mt-4 scroll-mt-18 lg:mt-5">
          <Tubo paradas={DIAS} elegida={id} alElegir={va} etiqueta={T.grupo} marca={T.jueves} claro />
          <div className={css.dia}>
            <div data-despeja className={css.llega}>
              <Etapa key={d.etapa} de={d.etapa} claro className="mb-2.5" />
              <Tarjeta dia={d} eligio={decidio[id]} alDecidir={decide} />
            </div>
            <div data-despeja className={css.sigue}>
              <Foto dia={d} />
              <Pasos dia={d} decidio={id in decidio} />
            </div>
            <Agregar key={id} parte={d.parte} claro className={css.agrega} />
          </div>
          <p className="mt-5 text-lg leading-snug md:hidden">
            <strong>{T.jueves.nombre}:</strong> {T.jueves.detalle}.
          </p>
          <p role="status" className="sr-only">
            {anuncio}
          </p>
        </div>
        <noscript>{children}</noscript>
        <div className="mt-6 border-t border-white/30 pt-4 lg:mt-7 lg:grid lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:items-start lg:gap-8 xl:grid-cols-[minmax(0,28.75rem)_minmax(0,1fr)]">
          <p className="text-balance text-[1.375rem] font-extrabold leading-[1.15] tracking-[-.02em] lg:text-2xl lg:leading-[1.15]">{T.cierre}</p>
          <p className="mt-2.5 text-pretty text-lg leading-snug lg:mt-0 lg:text-balance lg:text-xl lg:leading-snug">{T.regla}</p>
        </div>
        <p className="mt-4 text-base leading-snug">{T.rotulo}</p>
      </div>
    </section>
  );
}

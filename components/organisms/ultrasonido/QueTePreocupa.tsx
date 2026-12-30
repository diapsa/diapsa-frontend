"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ClaveUltra, ServiceUltrasonido } from "@/types/servicio";
import Titulo from "../balanceo/Titulo";
import Icono, { type ClaveIcono } from "./iconos";
import { ponNota, ponOpcion, useOpcion, yaToco } from "./memoria";
import { calla, useCallaAlSalir } from "./motor";
import OpcionAire from "./OpcionAire";
import OpcionRodamiento from "./OpcionRodamiento";
import OpcionTablero from "./OpcionTablero";
import SinJs from "./SinJs";

type Juego = ServiceUltrasonido["juego"];
const OPCIONES: [ClaveUltra, ClaveIcono][] = [
  ["aire", "conexion"],
  ["rodamiento", "rodamiento"],
  ["tablero", "tablero"],
];

function Pestanas({ juego, elegida, alTocar }: { juego: Juego; elegida: ClaveUltra; alTocar: (id: ClaveUltra) => void }) {
  return (
    <div data-despeja role="group" aria-labelledby="us-titulo" className="us-js mt-3.5 grid grid-cols-3 max-lg:-mx-3 lg:mt-5">
      {OPCIONES.map(([id, icono]) => (
        <button
          key={id}
          type="button"
          aria-pressed={id === elegida}
          aria-controls="us-respuesta"
          onClick={() => alTocar(id)}
          className={`relative -mb-0.5 flex min-h-19 cursor-pointer lg:min-h-17 items-center justify-center border-2 border-primary font-extrabold leading-[1.05] tracking-tight transition-colors not-first:-ml-0.5 focus-visible:z-10 focus-visible:outline-3 focus-visible:-outline-offset-4 focus-visible:outline-primary max-lg:flex-col max-lg:gap-1 max-lg:px-0.5 max-lg:py-1.5 max-lg:text-base max-lg:leading-none max-lg:tracking-[-.03em] lg:gap-4 lg:text-xl ${id === elegida ? "bg-secondary" : "bg-white hover:bg-[#fff0d3]"}`}
        >
          <Icono id={icono} className="h-10 w-10 lg:h-12 lg:w-12" />
          <span className="lg:hidden">{juego[id].corto}</span>
          <span className="max-lg:hidden">{juego[id].nombre}</span>
        </button>
      ))}
    </div>
  );
}

/**
 * QueTePreocupa
 * La pregunta que trae quien lee, contestada con lo que hace con sus manos: en
 * el aire busca y ordena, en el rodamiento aprieta y sabe parar, y en el tablero
 * escucha sin abrir. Las tres opciones siguen montadas para guardar lo avanzado;
 * solo se dibuja la elegida. Los niveles son ilustrativos.
 */
export default function QueTePreocupa({ juego }: { juego: Juego }) {
  const elegida = useOpcion();
  const [dice, setDice] = useState("");
  const caja = useRef<HTMLDivElement>(null);
  const alDecir = useCallback((texto: string) => yaToco() && setDice(texto), []);
  useCallaAlSalir(caja);
  /* lo que sonaba era de otra opción */
  useEffect(() => () => calla(), [elegida]);

  const elige = (id: ClaveUltra) => {
    ponOpcion(id);
    ponNota(id === "rodamiento" ? juego.rodamiento.motores[0].nota : juego[id].nota);
  };
  return (
    <section id="detector" aria-labelledby="us-titulo" className="w-full bg-white py-7 text-primary lg:py-8">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <div className="items-end justify-between gap-x-6 lg:flex">
          <div>
            <Titulo id="us-titulo" titulo={juego.titulo} resalte={juego.resalte} />
            <p className="us-js mt-1.5 text-lg leading-snug lg:mt-2 lg:text-xl lg:leading-snug">{juego.texto}</p>
          </div>
          <p className="text-base font-bold leading-snug max-lg:mt-0.5">{juego.rotulo}</p>
        </div>

        {/* aquí llegan las ligas de la apertura: con la opción y su dibujo completos a la vista */}
        <div ref={caja} id="us-juego" className="scroll-mt-17 lg:scroll-mt-22">
          <Pestanas juego={juego} elegida={elegida} alTocar={elige} />
          <div data-despeja>
            <OpcionAire juego={juego} activa={elegida === "aire"} alDecir={alDecir} />
            <OpcionRodamiento juego={juego} activa={elegida === "rodamiento"} alDecir={alDecir} />
            <OpcionTablero juego={juego} activa={elegida === "tablero"} alDecir={alDecir} />
          </div>
          <p role="status" className="us-js sr-only">
            {dice}
          </p>
          <noscript>
            <SinJs juego={juego} />
          </noscript>
        </div>

        <div data-despeja className="mt-4 flex items-center gap-x-5 gap-y-2.5 max-sm:flex-col max-sm:items-stretch">
          <a href="#contacto" className="inline-flex min-h-13 shrink-0 items-center justify-center rounded-xs bg-secondary px-7 text-base font-bold transition-colors hover:bg-primary hover:text-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary">
            {juego.boton}
          </a>
          <p className="text-base leading-snug lg:text-lg lg:leading-snug">{juego.confirma}</p>
        </div>
      </div>
    </section>
  );
}

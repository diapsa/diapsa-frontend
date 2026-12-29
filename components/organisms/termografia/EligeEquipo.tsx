"use client";

import type { EquipoTermo } from "@/types/servicio";
import { EquipoChico } from "./equipos";
import { recuerda } from "./memoria";

/** Los seis equipos, todos a la vista. Al tocar uno queda anotado en el formulario. */
export default function EligeEquipo({ lista }: { lista: EquipoTermo[] }) {
  return (
    <ul data-despeja className="mt-5 grid gap-3 md:grid-cols-2 lg:mt-6 lg:grid-cols-3 lg:gap-4">
      {lista.map((e) => (
        <li key={e.id}>
          <a
            href="#contacto"
            onClick={() => recuerda({ equipo: e.mensaje })}
            className="grid h-full grid-cols-[42%_minmax(0,1fr)] items-center overflow-hidden rounded-xs border-2 border-white/25 bg-white/5 transition-colors hover:border-secondary focus-visible:border-secondary focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <EquipoChico cual={e.id} id={`tm-q${e.id}`} />
            <span className="py-2 pl-3.5 pr-2 lg:pl-4">
              <strong className="block text-lg font-extrabold leading-tight tracking-tight text-secondary lg:text-xl lg:leading-tight">{e.nombre}</strong>{" "}
              <span className="mt-0.5 block text-base leading-snug">{e.decides}</span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}

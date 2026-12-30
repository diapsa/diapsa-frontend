"use client";

import { useRef, useState, type ReactNode } from "react";
import type { EquipoContinuo, ServiceContinuo } from "@/types/servicio";
import Precaucion from "../acusticos/Precaucion";
import Titulo from "../balanceo/Titulo";
import { NBSP } from "../ultrasonido/textos";
import Lienzo from "./Lienzo";
import { elige, useElegido } from "./memoria";
import Respuesta from "./Respuesta";

/** Quien lee toca el equipo que no se le puede parar y la página le dice con qué se vigila, o que le basta la ruta. */
export default function Planta({ planta: p, children }: { planta: ServiceContinuo["planta"]; children: ReactNode }) {
  const elegido = useElegido();
  const [senalado, setSenalado] = useState<EquipoContinuo>();
  const pieza = useRef<HTMLDivElement>(null);

  const recien = useRef(false);

  const toca = (id: EquipoContinuo) => {
    /* el segundo toque de un doble clic no cierra lo que abrió el primero */
    if (id === elegido && recien.current) return;
    recien.current = true;
    setTimeout(() => (recien.current = false), 450);
    elige(id === elegido ? undefined : id);
    setSenalado(undefined);
    if (id === elegido) return;
    /* en celular, si la respuesta no cupo, la planta sube hasta la cabecera para verlas juntas */
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        const caja = pieza.current;
        const boton = caja?.querySelector("[aria-live] [data-cotiza]");
        if (!caja || !boton || matchMedia("(min-width: 64rem)").matches || boton.getBoundingClientRect().bottom <= innerHeight) return;
        caja.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      }),
    );
  };

  /* el botón de regreso desaparece: quien lo activó sigue en el equipo que estaba viendo */
  const vuelve = (conFoco: boolean) => {
    if (conFoco) pieza.current?.querySelector<HTMLElement>('[aria-pressed="true"]')?.focus({ preventScroll: true });
    elige(undefined);
    setSenalado(undefined);
  };

  return (
    <section id="planta" aria-labelledby="ct-planta" className="w-full scroll-mt-16 bg-white py-8 text-primary lg:py-9">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <Titulo id="ct-planta" titulo={p.titulo} resalte={p.resalte} />
        <p className="ct-js mt-1.5 text-lg leading-snug lg:hidden">{p.texto}</p>
        <div ref={pieza} className="mt-3 flex scroll-mt-16 flex-col max-lg:-mx-3 lg:mt-4 lg:gap-3">
          <div data-despeja role="group" aria-label={p.grupo} className="ct-js grid grid-cols-3 gap-1.5 max-[22rem]:grid-cols-2 max-lg:order-2 max-lg:border-x-2 max-lg:border-primary max-lg:bg-primary max-lg:p-1.5 lg:grid-cols-[repeat(5,minmax(0,1fr))_minmax(0,1.25fr)] lg:gap-2.5">
            {p.opciones.map(({ id, boton: [uno, dos] }) => {
              const puerta = id === "tengo";
              const esta = elegido === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={esta}
                  onClick={() => toca(id)}
                  onPointerEnter={(e) => e.pointerType === "mouse" && setSenalado(id)}
                  onPointerLeave={() => setSenalado(undefined)}
                  onFocus={(e) => e.currentTarget.matches(":focus-visible") && setSenalado(id)}
                  onBlur={() => setSenalado(undefined)}
                  className={`relative flex min-h-13 cursor-pointer flex-col justify-center rounded-xs border-2 px-0 py-1 text-center text-sm leading-tight text-primary transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary max-lg:focus-visible:-outline-offset-4 lg:min-h-15 lg:border-primary lg:px-3 lg:text-left lg:text-base lg:leading-[1.15] xl:text-lg xl:leading-[1.15] ${puerta ? "lg:ml-3 lg:before:absolute lg:before:-left-[1.15rem] lg:before:inset-y-1 lg:before:w-0.5 lg:before:bg-primary/40" : ""} ${esta ? "border-secondary bg-secondary" : `border-white ${puerta ? "bg-[#fff0d3] hover:bg-[#ffdf9f]" : "bg-white hover:bg-[#fff0d3]"}`}`}
                >
                  <strong className="font-extrabold tracking-[-.02em] lg:tracking-[-.01em]">{uno}</strong>
                  {dos && <span className={puerta ? "max-lg:sr-only" : "tracking-[-.01em]"}>{dos}</span>}
                </button>
              );
            })}
          </div>
          <div className="ct-caja max-lg:contents lg:grid lg:grid-cols-[minmax(0,1fr)_30rem] lg:border-2 lg:border-primary">
            <div data-despeja className="ct-marco border-primary bg-[#dfe9f0] max-lg:order-1 max-lg:border-2 max-lg:border-b-0 lg:border-r-2">
              <Lienzo planta={p} elegido={elegido} senalado={senalado} alTocar={toca} alVolver={vuelve} alSenalar={setSenalado} />
            </div>
            <div data-despeja className="ct-js grid bg-white max-lg:order-3 max-lg:border-2 max-lg:border-t-0 max-lg:border-primary">
              <Respuesta planta={p} id="transformador" molde />
              <Respuesta planta={p} id={elegido} />
            </div>
          </div>
        </div>
        <noscript>{children}</noscript>
        <p className="mt-2 text-base leading-snug">{NBSP(p.rotulo)}</p>
        <div className="mt-4 grid gap-x-10 gap-y-4 lg:mt-5 lg:grid-cols-[minmax(0,1fr)_30rem] lg:items-center">
          <p className="text-pretty text-lg leading-snug lg:text-xl lg:leading-snug">
            <strong className="font-extrabold">{p.criterio[0]}</strong> {NBSP(p.criterio[1])}
          </p>
          <p data-despeja className="flex items-center gap-4 bg-[#fff0d3] px-4 py-3 text-pretty text-lg leading-snug lg:px-5">
            <Precaucion className="h-10 w-10" />
            <span>
              <strong className="font-extrabold">{p.limite[0]}</strong> {NBSP(p.limite[1])}
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}

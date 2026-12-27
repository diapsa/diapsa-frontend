"use client";

import { useEffect, useState, type ReactNode } from "react";
import type { ClavePuntoTierra, ServiceTierras } from "@/types/servicio";
import { ELEGIDO } from "./EligePunto";
import css from "./tierras.module.css";

const TOPE = 999;
const BOTON = "flex h-12 w-11 shrink-0 lg:w-12 cursor-pointer items-center justify-center text-2xl font-extrabold leading-none text-primary transition-colors hover:bg-[#dbe8f2] focus-visible:outline-3 focus-visible:outline-primary";
const ENVIA = "flex min-h-13 items-center justify-center rounded-xs border-2 px-7 py-2 text-center text-base font-bold leading-tight text-primary transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary";

/**
 * CuentaPuntos
 * Seis contadores y un mensaje de WhatsApp que ya lleva la cuenta. Si más
 * arriba se eligió un punto, ese llega sumado. En cero, el mensaje dice que no
 * se sabe y ofrece mandar un plano: así sirve también sin JavaScript.
 */
export default function CuentaPuntos({ cuenta, iconos, whatsapp }: { cuenta: ServiceTierras["cuenta"]; iconos: Record<ClavePuntoTierra, ReactNode>; whatsapp: string }) {
  const [cuantos, setCuantos] = useState<Partial<Record<ClavePuntoTierra, number>>>({});
  /** Desde el primer toque, la cuenta es de quien lee: lo que elija arriba ya no la cambia. */
  const [suya, setSuya] = useState(false);
  const pon = (id: ClavePuntoTierra, v: number) => {
    setSuya(true);
    setCuantos((s) => ({ ...s, [id]: Math.min(TOPE, Math.max(0, Math.floor(v) || 0)) }));
  };
  const total = cuenta.puntos.reduce((s, p) => s + (cuantos[p.id] ?? 0), 0);
  const lista = cuenta.puntos.flatMap((p) => {
    const v = cuantos[p.id] ?? 0;
    return v ? [`${v} ${v === 1 ? p.uno : p.varios}`] : [];
  });
  const mensaje = total ? `Hola, quiero cotizar la medición de tierras físicas. Tengo aproximadamente ${new Intl.ListFormat("es").format(lista)}` : cuenta.sinContar.mensaje;

  useEffect(() => {
    if (suya) return;
    const trae = (e: Event) => setCuantos({ [(e as CustomEvent<ClavePuntoTierra>).detail]: 1 });
    addEventListener(ELEGIDO, trae);
    return () => removeEventListener(ELEGIDO, trae);
  }, [suya]);

  return (
    <>
      <ul className="mt-5 grid grid-cols-1 gap-x-10 border-b border-primary/20 md:grid-cols-2 lg:mt-6">
        {cuenta.puntos.map((p) => {
          const v = cuantos[p.id] ?? 0;
          return (
            <li key={p.id} className="flex items-center gap-2 border-t border-primary/20 py-0.5 lg:gap-4 lg:py-1.5">
              {iconos[p.id]}
              <label htmlFor={`cuantos-${p.id}`} className="flex-1 text-base font-bold leading-tight text-primary lg:text-lg">
                {p.nombre}
              </label>
              <div className={`flex w-32 shrink-0 items-center lg:w-[9.25rem] border-2 bg-white ${v ? "border-secondary" : "border-transparent"}`}>
                <button type="button" aria-label={`Restar en ${p.nombre}`} disabled={!v} onClick={() => pon(p.id, v - 1)} className={`${BOTON} disabled:cursor-default disabled:opacity-30 disabled:hover:bg-transparent`}>
                  <span className="h-[3px] w-4 bg-current" aria-hidden="true" />
                </button>
                <input
                  id={`cuantos-${p.id}`}
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={TOPE}
                  value={String(v)}
                  onFocus={(e) => e.target.select()}
                  onChange={(e) => pon(p.id, Number(e.target.value))}
                  className={`${css.numero} h-12 w-full min-w-0 bg-transparent text-center text-lg font-extrabold text-primary lg:text-xl focus-visible:outline-3 focus-visible:outline-primary`}
                />
                <button type="button" aria-label={`Sumar en ${p.nombre}`} onClick={() => pon(p.id, v + 1)} className={BOTON}>
                  <span aria-hidden="true">+</span>
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      <div className="mt-5 flex flex-col gap-x-8 gap-y-3 sm:flex-row sm:items-center">
        <p className="text-[1.625rem] font-extrabold leading-tight tracking-tight text-primary lg:text-[2rem]" aria-live="polite">
          {total === 0 ? cuenta.enCero : `Tu ruta: ${total} ${total === 1 ? "punto" : "puntos"}`}
        </p>
        <a href={`${whatsapp}?text=${encodeURIComponent(mensaje)}`} target="_blank" rel="noopener noreferrer" className={`${ENVIA} ${total ? "border-secondary bg-secondary hover:border-primary hover:bg-primary hover:text-white" : "border-primary hover:bg-primary hover:text-white"}`}>
          {total === 0 ? cuenta.sinContar.boton : total === 1 ? "Cotizar mi punto" : `Cotizar mis ${total} puntos`}
        </a>
      </div>
    </>
  );
}

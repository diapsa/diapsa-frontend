"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { observarTrasGesto } from "@/lib/observar-tras-gesto";
import type { EquipoContinuo, ServiceContinuo } from "@/types/servicio";
import { NBSP } from "../ultrasonido/textos";
import { ESPERA, LETREROS, ZONAS, cartel, type Letrero as Lugar, type VistaPlanta } from "./medidas";
import css from "./continuo.module.css";

type Escena = { enfoca: (id: VistaPlanta) => void; senala: (id?: EquipoContinuo) => void; limpia: () => void };

const Palomita = () => (
  <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0" aria-hidden="true">
    <circle cx="12" cy="12" r="11" fill="#1f8a50" />
    <path d="M6.8 12.6L10.4 16.2L17.4 8.4" fill="none" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

function Letrero({ en: { x, y, va, corre }, bien, dice, valor }: { en: Lugar; bien?: boolean; dice: string; valor?: string }) {
  return (
    <p data-va={va} style={{ left: `${x}%`, top: `${y}%`, "--corre": `${corre}%` } as CSSProperties} className={`${css.letrero} flex items-center gap-1.5 whitespace-nowrap border-2 border-primary bg-white px-2.5 py-1.5 text-base font-bold leading-none text-primary max-[22rem]:px-1.5 max-[22rem]:text-sm lg:px-3.5 lg:py-2 lg:text-xl lg:leading-none`}>
      {bien && <Palomita />}
      {dice}
      {valor && (
        <>
          : <strong className="font-extrabold">{NBSP(valor)}</strong>
        </>
      )}
    </p>
  );
}

/**
 * La planta. Debajo siempre hay una imagen fija de cada vista: es lo que se ve
 * sin JavaScript, sin WebGL o con ahorro de datos. La escena 3D entra encima
 * cuando el apartado se acerca, y la mandan los mismos botones. En celular
 * espera además a que la persona baje o toque (observarTrasGesto).
 */
export default function Lienzo({ planta: p, elegido, senalado, alTocar, alVolver, alSenalar }: { planta: ServiceContinuo["planta"]; elegido?: EquipoContinuo; senalado?: EquipoContinuo; alTocar: (id: EquipoContinuo) => void; alVolver: (conFoco: boolean) => void; alSenalar: (id?: EquipoContinuo) => void }) {
  const caja = useRef<HTMLDivElement>(null);
  const base = useRef<HTMLDivElement>(null);
  const escena = useRef<Escena | null>(null);
  const [viva, setViva] = useState(false);
  const vista: VistaPlanta = elegido ?? "vacio";
  const ultima = useRef(vista);

  useEffect(() => {
    ultima.current = vista;
    escena.current?.enfoca(vista);
  }, [vista]);

  useEffect(() => escena.current?.senala(elegido ? undefined : senalado), [elegido, senalado]);

  useEffect(() => {
    const cuadro = caja.current;
    if (!cuadro || !base.current || (navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return;
    let fuera = false;
    const mira = new IntersectionObserver(
      ([v]) => {
        if (!v.isIntersecting) return;
        mira.disconnect();
        import("@/lib/escena-planta")
          .then(({ montarPlanta }) => {
            if (fuera || !base.current) return;
            const e: Escena = montarPlanta(cuadro, { base: base.current, reducido: matchMedia("(prefers-reduced-motion: reduce)").matches });
            escena.current = e;
            e.enfoca(ultima.current);
            setViva(true);
          })
          /* sin WebGL se queda la imagen, y los botones la cambian igual */
          .catch(() => {});
      },
      { rootMargin: "200px" },
    );
    const soltar = observarTrasGesto(() => mira.observe(cuadro), cuadro);
    return () => {
      fuera = true;
      soltar();
      mira.disconnect();
      escena.current?.limpia();
      escena.current = null;
    };
  }, []);

  const r = p.respuestas[vista];
  /* la caja de 8:5 de las medidas: en computadora ancha cubre el marco; en las demás cabe entera y la escena sigue alrededor */
  const ocho = `absolute left-1/2 top-1/2 aspect-[8/5] w-full -translate-x-1/2 -translate-y-1/2 xl:h-full xl:w-auto xl:min-w-full ${elegido ? "max-sm:h-full max-sm:w-auto" : ""}`;
  return (
    <div className={`ct-dibujo relative w-full overflow-hidden lg:h-full ${elegido ? "max-sm:h-46 sm:max-lg:aspect-[8/5]" : "max-lg:aspect-[8/5]"}`}>
      <div role="img" aria-label={p.alt[vista]} className="absolute inset-0">
        {!viva && (
          <div className={`${ocho} ${css.fija}`} data-cerca={elegido ? "" : undefined}>
            <Image key={vista} src={cartel(vista)} alt="" fill sizes="(min-width: 64rem) 48rem, 100vw" className={`${elegido ? css.aparece : ""} object-cover`} />
          </div>
        )}
        <div ref={caja} className={`absolute inset-0 ${viva ? css.aparece : ""}`} />
      </div>
      <div ref={base} className={ocho}>
        {/* tocar el equipo en el dibujo hace lo mismo que su botón; con el teclado se usan los botones */}
        {!elegido && (
          <div className="ct-js" aria-hidden="true">
            {ZONAS.map(({ id, caja: [x, y, w, h], signo: [sx, sy] }) => (
              <button
                key={id}
                type="button"
                tabIndex={-1}
                onClick={() => alTocar(id)}
                onPointerEnter={(e) => e.pointerType === "mouse" && alSenalar(id)}
                onPointerLeave={() => alSenalar()}
                className={`${css.zona} absolute cursor-pointer`}
                style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%` }}
              >
                <span className={css.signo} style={{ left: `${((sx - x) / w) * 100}%`, top: `${((sy - y) / h) * 100}%` }}>
                  <svg viewBox="0 0 20 20" className="h-1/2 w-1/2">
                    <path d="M10 3V17M3 10H17" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" />
                  </svg>
                </span>
              </button>
            ))}
          </div>
        )}
        <div key={vista} aria-hidden="true">
          {r.lectura?.map(([que, cuanto], i) => <Letrero key={que} en={LETREROS[vista]![i]} dice={que} valor={cuanto} bien={vista === "respaldo" || vista === "tengo"} />)}
          {vista === "respaldo" && <Letrero en={ESPERA} dice={p.espera} />}
        </div>
      </div>
      {elegido && (
        <button type="button" onClick={(e) => alVolver(document.activeElement === e.currentTarget)} className="ct-js absolute left-0 top-0 inline-flex min-h-10 cursor-pointer items-center gap-2 bg-primary px-3 text-base font-bold leading-none text-white transition-colors hover:bg-secondary hover:text-primary focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-secondary max-lg:after:absolute max-lg:after:inset-x-0 max-lg:after:top-full max-lg:after:h-2 lg:min-h-11 lg:px-4">
          <svg viewBox="0 0 20 20" className="h-4 w-4" aria-hidden="true">
            <path d="M12.5 3.5L6 10L12.5 16.5" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="max-sm:sr-only">{p.ver}</span>
        </button>
      )}
    </div>
  );
}

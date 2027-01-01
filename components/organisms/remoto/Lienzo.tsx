"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { observarTrasGesto } from "@/lib/observar-tras-gesto";
import type { AlarmaNoche, AlarmaRemoto, ServiceRemoto } from "@/types/servicio";
import { FASES, LUGARES, cartel, type VistaGuardia } from "./medidas";
import { Sello, Signo } from "./signos";
import Trazo from "./Trazo";
import css from "./remoto.module.css";

type Que = { vista: VistaGuardia; luz?: AlarmaRemoto };
type Escena = { muestra: (q: Que) => void; senala: (id?: AlarmaRemoto) => void; limpia: () => void };

/**
 * La planta de noche. Debajo siempre hay una imagen fija de cada vista: es lo
 * que se ve sin JavaScript, sin WebGL o con ahorro de datos. La escena 3D entra
 * encima cuando el apartado se acerca, y la mandan los mismos botones. En
 * celular espera además a que la persona baje o toque (observarTrasGesto).
 */
export default function Lienzo({ guardia: g, actual, hechas, abierta, fin, alTocar }: { guardia: ServiceRemoto["guardia"]; actual: AlarmaNoche; hechas: Partial<Record<AlarmaRemoto, unknown>>; abierta: boolean; fin: boolean; alTocar: (id: AlarmaRemoto) => void }) {
  const caja = useRef<HTMLDivElement>(null);
  const escena = useRef<Escena | null>(null);
  const [viva, setViva] = useState(false);
  const vista: VistaGuardia = abierta ? actual.id : "planta";
  const luz: AlarmaRemoto = fin ? "ventilador" : actual.id;
  const ultima = useRef<Que>({ vista, luz });

  useEffect(() => {
    ultima.current = { vista, luz };
    escena.current?.muestra(ultima.current);
  }, [vista, luz]);

  useEffect(() => {
    const cuadro = caja.current;
    if (!cuadro || (navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return;
    let fuera = false;
    const mira = new IntersectionObserver(
      ([v]) => {
        if (!v.isIntersecting) return;
        mira.disconnect();
        import("@/lib/escena-guardia")
          .then(({ montarGuardia }) => {
            if (fuera) return;
            const e: Escena = montarGuardia(cuadro, { reducido: matchMedia("(prefers-reduced-motion: reduce)").matches });
            escena.current = e;
            e.muestra(ultima.current);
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

  return (
    <div className={`${css.lienzo} relative aspect-[8/5] w-full overflow-hidden`}>
      <div role="img" aria-label={fin ? g.final.lector : actual.lector} className={`absolute inset-0 ${css.orilla}`}>
        {!viva && (
          <>
            <Image key={vista} src={cartel(vista)} alt="" fill sizes="(min-width: 64rem) 50rem, 100vw" className={`${abierta ? css.aparece : ""} object-cover`} />
            {vista === "planta" && <span className={`${css.luz} rm-js`} style={{ left: `${LUGARES[luz].luz[0]}%`, top: `${LUGARES[luz].luz[1]}%` }} />}
          </>
        )}
        <div ref={caja} className={`absolute inset-0 ${viva ? css.aparece : ""}`} />
      </div>
      {/* tocar la máquina hace lo mismo que su hora; con el teclado se usan las horas */}
      {vista === "planta" && (
        <div className={`rm-js ${css.llegan}`} aria-hidden="true">
          {g.alarmas.map(({ id, hora, tono }) => {
            const { caja: [x, y, w, h], hora: [hx, hy] } = LUGARES[id];
            const esta = luz === id;
            const hecha = hechas[id] !== undefined;
            return (
              <button
                key={id}
                type="button"
                tabIndex={-1}
                /* el foco no entra aquí: con teclado se usan las horas */
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => alTocar(id)}
                onPointerEnter={(e) => e.pointerType === "mouse" && escena.current?.senala(id)}
                onPointerLeave={() => escena.current?.senala()}
                className={`${css.zona} absolute cursor-pointer`}
                style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%` }}
              >
                <span data-esta={esta || undefined} className={css.letrero} style={{ left: `${((hx - x) / w) * 100}%`, top: `${((hy - y) / h) * 100}%` }}>
                  {hecha && <Sello tono={tono} className={`${css.sello} h-5 w-5`} />}
                  {hora}
                </span>
              </button>
            );
          })}
        </div>
      )}
      {abierta && (
        <div key={actual.id} aria-hidden="true" className="pointer-events-none">
          <Trazo alarma={actual} />
          {actual.fases?.map((f, i) => (
            <span key={i} className={`${css.fase} ${i === 1 ? "z-10 bg-secondary px-2 text-lg text-primary lg:text-2xl" : "bg-[#002338] px-1.5 text-sm text-white lg:text-lg"}`} style={{ left: `${FASES[i][0]}%`, top: `${FASES[i][1]}%` }}>
              {f.replace(" ", "\u00a0")}
            </span>
          ))}
          {actual.telefono && (
            <div className={`${css.telefono} flex flex-col items-center justify-center gap-1.5 rounded-lg border-2 border-white bg-primary px-2.5 py-3 text-white lg:gap-2.5 lg:rounded-xl lg:border-3 lg:px-4 lg:py-6`}>
              <span className="grid h-9 w-9 place-items-center rounded-full bg-secondary text-primary lg:h-14 lg:w-14">
                <Signo de="llamada" className="h-5 w-5 lg:h-8 lg:w-8" />
              </span>
              <strong className="text-sm font-bold leading-none lg:text-lg lg:leading-none">{actual.telefono}</strong>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

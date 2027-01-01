"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import datos from "@/data/diapsa-start.json";
import { observarTrasGesto } from "@/lib/observar-tras-gesto";
import { LETRERO, LUGARES, MESES, cartel, type Caso, type CasoId, type Momento } from "./medidas";
import css from "./start.module.css";

type Que = { caso: CasoId; mes: Momento };
type Escena = { muestra: (q: Que) => void; limpia: () => void };

/**
 * La planta. Debajo siempre hay una imagen fija de cada estado: es lo que se ve
 * sin WebGL o con ahorro de datos, y solo se descarga la que está puesta. La
 * escena 3D entra encima cuando el apartado se acerca; en celular espera
 * además a que la persona baje o toque (observarTrasGesto).
 */
export default function Lienzo({ caso, momento }: { caso: Caso; momento: Momento }) {
  const caja = useRef<HTMLDivElement>(null);
  const escena = useRef<Escena | null>(null);
  const [viva, setViva] = useState(false);
  const { id } = caso;
  const ultima = useRef<Que>({ caso: id, mes: momento });

  useEffect(() => {
    ultima.current = { caso: id, mes: momento };
    escena.current?.muestra(ultima.current);
  }, [id, momento]);

  useEffect(() => {
    const cuadro = caja.current;
    if (!cuadro || (navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return;
    let fuera = false;
    const mira = new IntersectionObserver(
      ([v]) => {
        if (!v.isIntersecting) return;
        mira.disconnect();
        import("./escena")
          .then(({ montarAnio }) => {
            if (fuera) return;
            const e: Escena = montarAnio(cuadro, { reducido: matchMedia("(prefers-reduced-motion: reduce)").matches });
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

  const mes = MESES.find((m) => m.id === momento);
  const lugares = LUGARES[momento];
  const { letras, fuera } = datos.anio;
  const src = cartel(id, momento);
  return (
    <div className="relative aspect-[8/5] w-full overflow-hidden bg-[#ccd7de]">
      <div role="img" aria-label={mes?.lector ?? caso.lector} className="absolute inset-0">
        {!viva && <Image key={src} src={src} alt="" fill sizes="(min-width: 80rem) 48rem, (min-width: 64rem) 60vw, 100vw" className="object-cover" />}
        <div ref={caja} className={`absolute inset-0 ${viva ? css.aparece : ""}`} />
      </div>
      <div aria-hidden="true" className="pointer-events-none">
        {momento === "0" && id === "nada" && (
          <span className={css.cuelga} style={{ left: `${LETRERO[0]}%`, top: `${LETRERO[1]}%` }}>
            {fuera}
          </span>
        )}
        {lugares &&
          letras.map(({ equipo, letra }, i) => (
            <span key={equipo} className={css.equipo} style={{ left: `${lugares.letras[i][0]}%`, top: `${lugares.letras[i][1]}%`, animationDelay: `${0.55 + i * 0.15}s` }}>
              <strong className={`${css.letra} h-8 w-8 text-xl lg:h-11 lg:w-11 lg:text-3xl`} data-letra={letra}>
                {letra}
              </strong>
              <span className={css.nombre}>{equipo}</span>
            </span>
          ))}
        {lugares &&
          Number(momento) >= 6 &&
          lugares.puntos.map(([x, y], i) => (
            <span key={i} className={css.punto} style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${0.45 + i * 0.35}s` }}>
              {i + 1}
            </span>
          ))}
      </div>
    </div>
  );
}

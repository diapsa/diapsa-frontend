"use client";

import { useEffect, useState } from "react";
import type { ServiceUltrasonido } from "@/types/servicio";
import Aire, { ALTO, ANCHO, PUNTOS, deAncho } from "./Aire";
import Arrastre from "./Arrastre";
import { ATIENDE, FONDO, nivelEn, type Campo } from "./cuentas";
import { Colgante } from "./iconos";
import { ListaFugas } from "./Lados";
import Lectura, { Respuesta } from "./Lectura";
import Marco, { Accion } from "./Marco";
import { ponNota } from "./memoria";
import { sigue } from "./motor";
import Sonido from "./Sonido";
import { pon } from "./textos";
import { useRecorrido } from "./useRecorrido";

export interface PropsOpcion {
  juego: ServiceUltrasonido["juego"];
  /** Si no es la elegida no se dibuja, pero guarda lo avanzado. */
  activa: boolean;
  /** Para quien usa lector de pantalla: solo cuando cambia la respuesta. */
  alDecir: (texto: string) => void;
}

const lugarEn = ([x, y]: [number, number]) => ({ left: `${(x / ANCHO) * 100}%`, top: `${(y / ALTO) * 100}%` });
/** Lo que dura en la lista el aviso de que una pasó al frente. */
const AVISO = 3000;

/** Se busca y se ordena: la primera fuga que se halla no es la primera que se repara. */
export default function OpcionAire({ juego, activa, alDecir }: PropsOpcion) {
  const { aire } = juego;
  const [sube, setSube] = useState<string>();
  const campo: Campo = { fondo: FONDO.aire, ancho: 7, puntos: aire.puntos };
  const enOrden = (ids: string[]) => aire.puntos.filter((p) => p.hacer && ids.includes(p.id)).sort((a, b) => b.nivel - a.nivel);

  const primera = enOrden(aire.puntos.map((p) => p.id))[0];
  const recorrido = useRecorrido(
    campo,
    (id, oidos) => {
      const orden = enOrden(oidos);
      setSube(orden.length > 1 && orden[0].id === id ? id : undefined);
    },
    primera.x,
  );
  const { x, oidos } = recorrido;
  const orden = enOrden(oidos);
  const estado = aire.estados[orden.length];
  const nivel = nivelEn(x, campo);
  const alto = nivel > ATIENDE.aire;
  const lugar = aire.puntos.find((p) => Math.abs(p.x - x) < 5)?.nombre ?? aire.entre;
  const todas = orden.length === aire.estados.length - 1;
  const toca = () => ponNota(aire.nota);

  useEffect(() => {
    if (!sube) return;
    const t = setTimeout(() => setSube(undefined), AVISO);
    return () => clearTimeout(t);
  }, [sube]);
  useEffect(() => {
    if (activa) sigue(nivel, FONDO.aire);
  }, [activa, nivel]);
  useEffect(() => {
    if (activa) alDecir([sube && aire.sube, ...estado.respuesta, estado.apoyo].filter(Boolean).join(" "));
  }, [activa, alDecir, sube, aire, estado]);

  if (!activa) return null;
  return (
    <Marco
      id="aire"
      juego={juego}
      lectura={
        <Lectura nivel={nivel} alto={alto} lugar={lugar} decibeles={juego.decibeles}>
          <Respuesta estado={estado} />
        </Lectura>
      }
      escena={
        <div className="relative">
          <Aire id="us-a" x={x} nivel={nivel / 60} alto={alto} halladas={oidos} alt={pon(aire.alt, "lugar", lugar)} />
          {aire.puntos.map((p) => (
            <span key={p.id} aria-hidden="true" className={`absolute text-sm font-bold leading-none tracking-tight max-xl:hidden ${PUNTOS[p.id].parte ? "w-min" : "whitespace-nowrap"}`} style={lugarEn(PUNTOS[p.id].nombre)}>
              {p.nombre}
            </span>
          ))}
          {orden.map((f, i) => (
            <span key={f.id} aria-hidden="true" className="absolute max-lg:-ml-2 max-lg:-mt-4" style={lugarEn(PUNTOS[f.id].etiqueta)}>
              <Colgante n={i + 1} />
            </span>
          ))}
          <Arrastre recorrido={recorrido} deAncho={deAncho} etiqueta={aire.control} valor={`${lugar}: ${nivel} ${juego.decibeles}`} alMover={toca} />
        </div>
      }
      barra={
        <>
          <Accion
            alTocar={() => {
              toca();
              if (todas) recorrido.reinicia();
              else recorrido.siguiente();
            }}
          >
            {todas ? juego.otraVez : aire.siguiente}
          </Accion>
          <Sonido textos={juego} fuente="soplido" nivel={nivel} fondo={FONDO.aire} className="ml-auto" />
        </>
      }
      lado={<ListaFugas aire={aire} orden={orden} sube={sube} />}
    />
  );
}

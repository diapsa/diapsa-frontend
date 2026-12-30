"use client";

import { useEffect, useState } from "react";
import Arrastre from "./Arrastre";
import { ATIENDE, FONDO, nivelEn, type Campo } from "./cuentas";
import { Pasos, Puertas } from "./Lados";
import Lectura, { Respuesta } from "./Lectura";
import Marco, { Accion } from "./Marco";
import { ponNota } from "./memoria";
import { calla, sigue } from "./motor";
import type { PropsOpcion } from "./OpcionAire";
import Sonido from "./Sonido";
import Tablero, { deAncho } from "./Tablero";
import { pon } from "./textos";
import { useRecorrido } from "./useRecorrido";

/** Se escucha sin abrir y desde lejos. La puerta se abre hasta la libranza, ya bloqueado y puesto a tierra. */
export default function OpcionTablero({ juego, activa, alDecir }: PropsOpcion) {
  const { tablero } = juego;
  const [libranza, setLibranza] = useState(false);
  const campo: Campo = { fondo: FONDO.tablero, ancho: 9, puntos: tablero.puertas };
  const recorrido = useRecorrido(campo);
  const { x, oidos } = recorrido;
  const nivel = nivelEn(x, campo);
  const alto = nivel > ATIENDE.tablero;
  const [callada, suena] = [tablero.puertas[0], tablero.puertas[1]];
  const oida = oidos.includes(suena.id);
  const puerta = tablero.puertas.reduce((a, b) => (Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a), callada);
  const estado = tablero.estados[libranza ? 2 : oida ? 1 : 0];
  const toca = () => ponNota(tablero.nota);

  useEffect(() => {
    if (activa) sigue(nivel, FONDO.tablero);
  }, [activa, nivel]);
  useEffect(() => {
    if (activa) alDecir([...estado.respuesta, estado.apoyo].join(" "));
  }, [activa, alDecir, estado]);

  if (!activa) return null;
  return (
    <Marco
      id="tablero"
      juego={juego}
      libranza={libranza}
      lectura={
        <Lectura nivel={nivel} alto={alto} lugar={libranza ? suena.nombre : puerta.nombre} decibeles={juego.decibeles} apagado={libranza}>
          <Respuesta estado={estado} />
        </Lectura>
      }
      escena={
        <div className="relative">
          <Tablero id="us-t" x={x} nivel={nivel} alto={alto} oida={oida} libranza={libranza} alt={libranza ? tablero.altLibranza : pon(tablero.alt, "lugar", puerta.nombre)} />
          <p aria-hidden={libranza || undefined} className={`absolute rounded-xs border-2 border-primary px-1.5 text-sm font-extrabold leading-[1.12] lg:px-3 lg:text-lg lg:leading-tight ${libranza ? "left-[1.6%] top-[1.8%] bg-primary py-0.5 text-white lg:py-1" : "left-[77%] right-[1.2%] top-[9%] bg-[#ffd23f] py-1.5 lg:py-2.5"}`}>
            {libranza ? tablero.sinEnergia : tablero.placa}
          </p>
          {!libranza && <Arrastre recorrido={recorrido} deAncho={deAncho} etiqueta={tablero.control} valor={`${puerta.nombre}: ${nivel} ${juego.decibeles}`} alMover={toca} />}
        </div>
      }
      barra={
        <>
          <Accion
            alTocar={() => {
              toca();
              if (libranza) {
                setLibranza(false);
                recorrido.reinicia();
              } else if (oida) {
                calla();
                setLibranza(true);
              } else recorrido.siguiente();
            }}
          >
            {libranza ? juego.otraVez : oida ? tablero.abre : tablero.siguiente}
          </Accion>
          <Sonido textos={juego} fuente="zumbido" nivel={nivel} fondo={FONDO.tablero} apagado={libranza} className="ml-auto" />
        </>
      }
      lado={libranza ? <Pasos pasos={tablero.pasos} /> : <Puertas tablero={tablero} oidas={oidos} />}
    />
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import type { MotorUltra } from "@/types/servicio";
import { ATIENDE, FONDO, quieto } from "./cuentas";
import Grafica from "./Grafica";
import { Disparos } from "./Lados";
import Lectura, { Respuesta } from "./Lectura";
import Marco, { Accion, BOTON } from "./Marco";
import { ponNota } from "./memoria";
import { calla, sigue } from "./motor";
import type { PropsOpcion } from "./OpcionAire";
import Rodamiento from "./Rodamiento";
import Sonido from "./Sonido";
import { NBSP, pon } from "./textos";

type Clave = MotorUltra["id"];
/** Su nivel cuando está bien. */
const NORMAL = 20;
/** Entra la grasa, y luego se reparte. */
const [ENTRA, REPARTE] = [380, 620];

/** Se aprieta y se sabe parar: se engrasa escuchando, no por calendario. */
export default function OpcionRodamiento({ juego, activa, alDecir }: PropsOpcion) {
  const { rodamiento } = juego;
  const [cual, setCual] = useState<Clave>("motor3");
  const [van, setVan] = useState<Record<Clave, number>>({ motor3: 0, motor8: 0 });
  const [fase, setFase] = useState<"" | "aprieta" | "reparte">("");
  const reloj = useRef(0);
  const principal = useRef<HTMLButtonElement>(null);

  const motor = rodamiento.motores.find((m) => m.id === cual) ?? rodamiento.motores[0];
  const disparos = van[cual];
  const estado = motor.estados[disparos];
  const { nivel } = estado;
  const alto = nivel > ATIENDE.rodamiento;
  /* el que ya dijo qué pide ya acabó; al sano todavía se le puede pasar la mano */
  const acabo = !!estado.pide;
  const tienta = acabo && disparos + 1 < motor.estados.length;

  useEffect(() => () => clearTimeout(reloj.current), []);
  useEffect(() => {
    if (activa) sigue(nivel, FONDO.rodamiento);
  }, [activa, nivel]);
  useEffect(() => {
    if (activa) alDecir([`${motor.nombre}: ${nivel} ${juego.decibeles}.`, ...estado.respuesta, estado.apoyo, estado.enlace?.texto, estado.sigue].filter(Boolean).join(" "));
  }, [activa, alDecir, juego, motor, nivel, estado]);

  if (!activa) return null;

  const dispara = () => {
    ponNota(motor.nota);
    const suma = () => setVan((v) => ({ ...v, [cual]: v[cual] + 1 }));
    if (quieto()) return suma();
    setFase("aprieta");
    reloj.current = window.setTimeout(() => {
      suma();
      setFase("reparte");
      reloj.current = window.setTimeout(() => setFase(""), REPARTE);
    }, ENTRA);
  };
  const elige = (m: MotorUltra) => {
    clearTimeout(reloj.current);
    setFase("");
    calla();
    setCual(m.id);
    ponNota(m.nota);
  };
  const sonido = { textos: juego, fuente: cual === "motor8" ? "golpes" : "siseo", nivel, fondo: FONDO.rodamiento } as const;

  return (
    <Marco
      id="rodamiento"
      juego={juego}
      lectura={
        <Lectura nivel={nivel} alto={alto} lugar={motor.nombre} decibeles={juego.decibeles}>
          <Respuesta estado={estado} enlace={estado.enlace} sigue={estado.sigue} />
        </Lectura>
      }
      escena={
        <>
          <div className="flex items-center gap-2 px-5 pt-2 sm:px-6 lg:mb-auto lg:px-5">
            <div role="group" aria-label={rodamiento.elige} className="flex">
              {rodamiento.motores.map((m) => (
                <button key={m.id} type="button" aria-pressed={m.id === cual} onClick={() => elige(m)} className={`${BOTON} whitespace-nowrap not-first:-ml-0.5 max-[379px]:px-1.5 lg:px-6 focus-visible:z-10 ${m.id === cual ? "bg-secondary" : "bg-white hover:bg-primary hover:text-white"}`}>
                  {NBSP(m.nombre)}
                </button>
              ))}
            </div>
            <Sonido {...sonido} className="ml-auto lg:hidden" />
          </div>
          <div className="relative">
            <Rodamiento id="us-r" disparos={disparos} nivel={nivel} normal={NORMAL} danado={cual === "motor8"} revela={acabo} aprieta={fase === "aprieta"} alto={alto} alt={pon(rodamiento.alt, "n", disparos)} />
            <Grafica rodamiento={rodamiento} motor={motor} van={disparos} className="absolute bottom-[39.5%] left-[52%] right-[1.5%] top-[2.5%] lg:bottom-[42%]" />
          </div>
        </>
      }
      barra={
        <>
          <Accion
            ref={principal}
            espera={!!fase}
            alTocar={() => {
              if (acabo) setVan((v) => ({ ...v, [cual]: 0 }));
              else dispara();
            }}
          >
            {acabo ? juego.otraVez : rodamiento.disparo}
          </Accion>
          {tienta && (
            <button
              type="button"
              onClick={() => {
                dispara();
                /* este botón se va: el foco pasa al que queda */
                principal.current?.focus();
              }}
              className={`${BOTON} bg-white hover:bg-primary hover:text-white`}
            >
              {rodamiento.otroMas}
            </button>
          )}
          <Sonido {...sonido} className="ml-auto max-lg:hidden" />
        </>
      }
      lado={<Disparos rodamiento={rodamiento} motor={motor} van={disparos} />}
    />
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { quieto, type Campo } from "./cuentas";

/** A esta distancia ya se sabe de dónde viene. */
const CERCA = 3;
/** Y a esta, al soltar, se acomoda solo. */
const IMAN = 5;
const VIAJE = 600;
/** Lo que se queda en la última antes de ir a la primera por atender. */
const PAUSA = 700;

/**
 * El detector en su riel, de 0 a 100. Un punto queda oído cuando se llega a él
 * o se pasa arrastrando; cuando el detector viaja solo, no va marcando lo que
 * cruza. Lo oído no se pierde al mover el detector. Con `final`, al completar
 * todos los puntos y soltar, el detector va solo a ese lugar.
 */
export function useRecorrido({ puntos }: Campo, alOir?: (id: string, oidos: string[]) => void, final?: number) {
  const inicio = puntos[0];
  const [x, setX] = useState(inicio.x);
  const [oidos, setOidos] = useState<string[]>([inicio.id]);
  const vivo = useRef({ x: inicio.x, oidos: [inicio.id], cuadro: 0, reloj: 0, falta: false });

  useEffect(() => {
    const v = vivo.current;
    return () => {
      cancelAnimationFrame(v.cuadro);
      clearTimeout(v.reloj);
    };
  }, []);

  const pon = (n: number) => {
    vivo.current.x = n;
    setX(n);
  };
  const oye = () => {
    const v = vivo.current;
    const p = puntos.find((q) => Math.abs(q.x - v.x) <= CERCA);
    if (!p || v.oidos.includes(p.id)) return;
    v.oidos = [...v.oidos, p.id];
    setOidos(v.oidos);
    v.falta = final !== undefined && v.oidos.length === puntos.length;
    alOir?.(p.id, v.oidos);
  };
  /** Ya completo y quieto, a la que se atiende primero. */
  const cierra = () => {
    const v = vivo.current;
    clearTimeout(v.reloj);
    if (!v.falta || final === undefined) return;
    v.reloj = window.setTimeout(() => {
      v.falta = false;
      viaja(final);
    }, PAUSA);
  };
  const mueve = (n: number) => {
    cancelAnimationFrame(vivo.current.cuadro);
    clearTimeout(vivo.current.reloj);
    pon(Math.max(0, Math.min(100, n)));
    oye();
  };
  function viaja(n: number) {
    if (quieto()) {
      mueve(n);
      return cierra();
    }
    const v = vivo.current;
    cancelAnimationFrame(v.cuadro);
    clearTimeout(v.reloj);
    const [de, t0] = [v.x, performance.now()];
    const dura = Math.max(180, Math.min(VIAJE, Math.abs(n - de) * 26));
    const paso = (t: number) => {
      const k = Math.max(0, Math.min(1, (t - t0) / dura));
      pon(de + (n - de) * (k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2));
      if (k < 1) v.cuadro = requestAnimationFrame(paso);
      else {
        oye();
        cierra();
      }
    };
    v.cuadro = requestAnimationFrame(paso);
  }
  /** Al punto más cercano, si queda a la mano. */
  const acomoda = (n = vivo.current.x, a = IMAN) => {
    const p = puntos.find((q) => Math.abs(q.x - n) < a);
    if (p) viaja(p.x);
    else if (n !== vivo.current.x) viaja(n);
    else cierra();
  };
  /** El que sigue sin oír, hacia adelante y luego desde el principio. */
  const siguiente = () => {
    const v = vivo.current;
    const faltan = puntos.filter((p) => !v.oidos.includes(p.id));
    const p = faltan.find((q) => q.x > v.x) ?? faltan[0] ?? puntos.find((q) => q.x > v.x + CERCA) ?? inicio;
    viaja(p.x);
  };
  const reinicia = () => {
    vivo.current.oidos = [inicio.id];
    vivo.current.falta = false;
    setOidos(vivo.current.oidos);
    viaja(inicio.x);
  };
  return { x, oidos, mueve, cierra, acomoda, siguiente, reinicia };
}
export type Recorrido = ReturnType<typeof useRecorrido>;

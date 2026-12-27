"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const DURA = 550;
export const sinMovimiento = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** De 0 a 1 en poco más de medio segundo, cada vez que se arranca. Empieza en 1: sin JavaScript todo está completo. */
export function useAvance(): [number, () => void] {
  const [t, setT] = useState(1);
  const cuadro = useRef(0);
  useEffect(() => () => cancelAnimationFrame(cuadro.current), []);
  const arranca = useCallback(() => {
    cancelAnimationFrame(cuadro.current);
    if (sinMovimiento()) return setT(1);
    let desde = 0;
    const paso = (ahora: number) => {
      desde ||= ahora;
      const p = Math.min(1, (ahora - desde) / DURA);
      setT(1 - (1 - p) ** 3);
      if (p < 1) cuadro.current = requestAnimationFrame(paso);
    };
    setT(0);
    cuadro.current = requestAnimationFrame(paso);
  }, []);
  return [t, arranca];
}

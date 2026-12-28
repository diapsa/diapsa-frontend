import type { Accion } from "./paleta";

/** Las decisiones, con forma y color: nunca solo color. */

export type Estado = Accion | "bien";

const DIBUJO: Record<Estado, { fondo: string; forma: string; trazo: string; tinta: string }> = {
  /** Lupa: hay algo que averiguar. */
  investiga: { fondo: "#ffd98f", forma: "M12 1.5a10.5 10.5 0 1 1 0 21a10.5 10.5 0 1 1 0 -21z", trazo: "M10.6 6.6a4 4 0 1 1 0 8a4 4 0 1 1 0 -8zM13.6 13.6L17.4 17.4", tinta: "#002338" },
  /** Hoja de calendario: se programa. */
  programa: { fondo: "#fc9f01", forma: "M2.5 3h19v18.5h-19z", trazo: "M6.5 8.6h11M8 12.6h2.4M13.6 12.6h2.4M8 16.6h2.4", tinta: "#002338" },
  /** Rombo con admiración: ya. */
  repara: { fondo: "#c81e1e", forma: "M12 .8L23.2 12L12 23.2L.8 12z", trazo: "M12 6.4V13.2M12 16.8V17", tinta: "#fff" },
  /** Palomita: sigue en la ruta o ya quedó. */
  bien: { fondo: "#15803d", forma: "M12 1.5a10.5 10.5 0 1 1 0 21a10.5 10.5 0 1 1 0 -21z", trazo: "M7.2 12.4l3.2 3.2l6.4 -7", tinta: "#fff" },
};

export const COLOR_ESTADO = Object.fromEntries(Object.entries(DIBUJO).map(([k, v]) => [k, v.fondo])) as Record<Estado, string>;

export default function Figura({ cual, className = "h-7 w-7" }: { cual: Estado; className?: string }) {
  const { fondo, forma, trazo, tinta } = DIBUJO[cual];
  return (
    <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} aria-hidden="true">
      <path d={forma} fill={fondo} stroke="#002338" strokeWidth="1.2" strokeLinejoin="round" />
      <path d={trazo} fill="none" stroke={tinta} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

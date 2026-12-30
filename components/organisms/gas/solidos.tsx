import type { CSSProperties } from "react";

/**
 * Con qué se dibuja la instalación. Los colores van en variables: afuera de la
 * cámara el dibujo toma la paleta de color y adentro la de grises, y es el
 * mismo <use> dos veces. La luz y la sombra son negro y blanco transparentes,
 * así sirven para las dos.
 */

const paleta = (p: Record<string, string>) => Object.fromEntries(Object.entries(p).map(([k, c]) => [`--fg-${k}`, c])) as CSSProperties;

export const COLOR = paleta({
  "tubo-h": "url(#fg-ambar-h)", "tubo-v": "url(#fg-ambar-v)",
  cielo: "#e6f0f6", lejos: "#cbdbe6", piso: "#bccedb", orilla: "#dbe7ef", losa: "#a7bccb",
  pared: "#f4ecdc", zoclo: "#d9cbb0", puerta: "#dccfb8", muro: "#8fa8b8", corte: "#6f8b9d",
  tubo: "#f5bd0c", luz: "#fff0b0", sombra: "#c48400",
  metal: "#b9cdd9", claro: "#e9f1f6", oscuro: "#5c7c91", volante: "#1f6a92", motor: "#4d87a9", hule: "#22404f", trazo: "#002e46",
});
export const GRIS = paleta({
  "tubo-h": "url(#fg-luz-h)", "tubo-v": "url(#fg-luz-v)",
  cielo: "#c3c9cd", lejos: "#b3babf", piso: "#9da5aa", orilla: "#b7bec2", losa: "#8d969b",
  pared: "#b4bbbf", zoclo: "#9fa7ac", puerta: "#a6aeb3", muro: "#868f95", corte: "#737d83",
  tubo: "#939ca1", luz: "#dde1e3", sombra: "#626b71",
  metal: "#a3abb0", claro: "#cbd0d3", oscuro: "#5f686e", volante: "#5d666c", motor: "#757e84", hule: "#3a4247", trazo: "#23292d",
});

export const c = (n: string) => `var(--fg-${n})`;
export const L = { stroke: c("trazo"), strokeWidth: "var(--fg-l,1.5)", strokeLinejoin: "round", strokeLinecap: "round" } as const;
export const F = { ...L, strokeWidth: "var(--fg-f,.9)" } as const;

/** Un cuerpo redondo: su color, la luz que le da y su contorno. `eje` es hacia dónde corre la pieza. */
export function Cuerpo({ d, de = "tubo", eje = "h", fino }: { d: string; de?: string; eje?: "h" | "v"; fino?: boolean }) {
  return (
    <>
      <path d={d} fill={c(de)} />
      {/* sobre amarillo, la sombra va ámbar: la azul lo pondría verdoso */}
      <path d={d} style={{ fill: de === "tubo" ? `var(--fg-tubo-${eje})` : `url(#fg-luz-${eje})` }} {...(fino ? F : L)} />
    </>
  );
}

export const caja = (x: number, y: number, w: number, h: number, r = 0) =>
  r ? `M${x + r} ${y}h${w - 2 * r}q${r} 0 ${r} ${r}v${h - 2 * r}q0 ${r} ${-r} ${r}h${-(w - 2 * r)}q${-r} 0 ${-r} ${-r}v${-(h - 2 * r)}q0 ${-r} ${r} ${-r}z` : `M${x} ${y}h${w}v${h}h${-w}z`;

/** Tubería redonda por el camino que se le dé, con la luz al centro. */
export function Tubo({ d, w = 30 }: { d: string; w?: number }) {
  return (
    <g fill="none" strokeLinejoin="round">
      <path d={d} stroke={c("trazo")} style={{ strokeWidth: `calc(${w}px + 2px * var(--fg-l,1.5))` }} />
      <path d={d} stroke={c("sombra")} strokeWidth={w} />
      {[0.9, 0.8, 0.68, 0.54].map((k) => (
        <path key={k} d={d} stroke={c("tubo")} strokeWidth={w * k} opacity=".5" />
      ))}
      {[0.36, 0.25, 0.14].map((k) => (
        <path key={k} d={d} stroke={c("luz")} strokeWidth={w * k} opacity=".5" />
      ))}
    </g>
  );
}

/** Cordón de soldadura atravesado en un tubo. */
export const Soldadura = ({ x, y, w = 30, giro = 0 }: { x: number; y: number; w?: number; giro?: number }) => (
  <path transform={`translate(${x} ${y}) rotate(${giro})`} d={`M-1.6 ${-w / 2}q3 ${w / 2} 0 ${w}M1.4 ${-w / 2}q3 ${w / 2} 0 ${w}`} fill="none" {...F} opacity=".6" />
);

/**
 * Par de bridas de cuello con sus espárragos, para un tubo acostado; con giro
 * de 90, para uno de pie. El origen queda en el empaque.
 */
export function Bridas({ x, y, R = 31, w = 30, giro = 0 }: { x: number; y: number; R?: number; w?: number; giro?: number }) {
  const cuello = (s: number) => `M${s * 11} ${-w / 2 - 6}L${s * 25} ${-w / 2}V${w / 2}L${s * 11} ${w / 2 + 6}Z`;
  const agujeros = [-0.8, -0.42, 0, 0.42, 0.8].map((k) => k * R);
  return (
    <g transform={`translate(${x} ${y}) rotate(${giro})`}>
      <Cuerpo d={cuello(-1)} />
      <Cuerpo d={cuello(1)} />
      <path d={caja(-2, -R + 2, 4, 2 * R - 4)} fill={c("hule")} {...F} />
      <Cuerpo d={caja(-12, -R, 10.4, 2 * R, 2)} />
      <Cuerpo d={caja(1.6, -R, 10.4, 2 * R, 2)} />
      {agujeros.map((b) => (
        <g key={b}>
          <path d={caja(-20, b - 1.5, 40, 3)} fill={c("claro")} {...F} clipPath="url(#fg-puntas)" />
          {[-16.6, 12].map((t) => (
            <path key={t} d={`${caja(t, b - 3.6, 4.6, 7.2, 0.8)}M${t} ${b - 1.2}h4.6`} fill={c("metal")} {...F} />
          ))}
        </g>
      ))}
    </g>
  );
}

const Luz = ({ id, v, sombra = "#001b2b" }: { id: string; v?: boolean; sombra?: string }) => (
  <linearGradient id={id} x1="0" y1="0" x2={v ? 1 : 0} y2={v ? 0 : 1}>
    <stop offset="0" stopColor={sombra} stopOpacity=".34" />
    <stop offset=".12" stopColor={sombra} stopOpacity=".08" />
    <stop offset=".3" stopColor="#fff" stopOpacity=".62" />
    <stop offset=".5" stopColor="#fff" stopOpacity=".06" />
    <stop offset=".74" stopColor={sombra} stopOpacity=".14" />
    <stop offset="1" stopColor={sombra} stopOpacity=".44" />
  </linearGradient>
);

/** Degradados que toman todas las piezas. */
export const Luces = () => (
  <>
    <Luz id="fg-luz-h" />
    <Luz id="fg-luz-v" v />
    <Luz id="fg-ambar-h" sombra="#8f3f00" />
    <Luz id="fg-ambar-v" v sombra="#8f3f00" />
    <linearGradient id="fg-cae" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#fff" stopOpacity=".4" />
      <stop offset="1" stopColor="#001b2b" stopOpacity=".16" />
    </linearGradient>
    <clipPath id="fg-puntas">
      <path d="M-20 -60H-12V60H-20zM12 -60H20V60H12z" />
    </clipPath>
    {/* el gas en la cámara: más denso al centro de cada bocanada */}
    <radialGradient id="fg-gas">
      <stop offset="0" stopColor="#0b0f12" stopOpacity=".8" />
      <stop offset=".4" stopColor="#0b0f12" stopOpacity=".5" />
      <stop offset=".75" stopColor="#0b0f12" stopOpacity=".14" />
      <stop offset="1" stopColor="#0b0f12" stopOpacity="0" />
    </radialGradient>
    {/* le deshilacha las orillas */}
    {[{ id: "fg-humo", grano: 0.026, cuanto: 26 }, { id: "fg-humo-fino", grano: 0.06, cuanto: 9 }].map(({ id, grano, cuanto }) => (
      <filter key={id} id={id} x="-30%" y="-30%" width="160%" height="160%">
        <feTurbulence type="fractalNoise" baseFrequency={grano} numOctaves="3" seed="4" result="r" />
        <feDisplacementMap in="SourceGraphic" in2="r" scale={cuanto} xChannelSelector="R" yChannelSelector="G" />
      </filter>
    ))}
    <pattern id="fg-malla" width="9" height="9" patternUnits="userSpaceOnUse">
      <path d="M0 0L9 9M9 0L0 9" stroke="#5c7c91" strokeOpacity=".3" strokeWidth=".8" />
    </pattern>
  </>
);

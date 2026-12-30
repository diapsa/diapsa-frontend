import type { ServiceRemoto } from "@/types/servicio";
import { FORMAS, type Forma } from "./signos";
import css from "./remoto.module.css";

/**
 * La vibración del ventilador, un punto por día. Tres medidas porque el texto no
 * se puede encoger: "ancha" para computadora, "media" para pantalla chica y
 * "alta" para celular. `corre` son los días que se mueve la palomita para no
 * taparse con el cambio.
 */
const MEDIDAS = {
  ancha: { ancho: 860, alto: 340, area: [22, 40, 846, 300], letra: 17, sello: 18, dias: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17], corre: 0 },
  media: { ancho: 560, alto: 310, area: [16, 38, 546, 272], letra: 16, sello: 15, dias: [1, 2, 4, 6, 8, 10, 13, 15, 17], corre: 1 },
  alta: { ancho: 350, alto: 236, area: [8, 26, 342, 206], letra: 17.5, sello: 12, dias: [1, 6, 8, 13, 17], corre: 2 },
};
const AZUL = "#002e46";
const TECHO = 8.1;

export default function Grafica({ forma, grafica: g, className }: { forma: keyof typeof MEDIDAS; grafica: ServiceRemoto["caso"]["grafica"]; className?: string }) {
  const M = MEDIDAS[forma];
  const [x0, y0, x1, y1] = M.area;
  const chica = forma === "alta";
  const x = (d: number) => Math.round((x0 + ((d - 1) / (g.serie.length - 1)) * (x1 - x0)) * 10) / 10;
  const y = (v: number) => Math.round((y1 - (v / TECHO) * (y1 - y0)) * 10) / 10;
  const puntos = g.serie.map((v, i) => (v === null ? null : `${x(i + 1)} ${y(v)}`));
  const corte = g.serie.indexOf(null);
  const traza = (p: (string | null)[]) => `M${p.join("L")}`;
  const { aviso, llamada, cambio, comprueba } = g.hitos;
  const hito = (d: number, de: Forma, cuando: number, texto?: string, fuerte = false) => {
    const alto = y(g.serie[d - 1] ?? g.base);
    return (
      <g className={css.hito} style={{ "--cuando": `${cuando}s` } as React.CSSProperties}>
        <circle cx={x(d)} cy={alto} r={M.sello} fill={fuerte ? "#fc9f01" : AZUL} stroke="#fff" strokeWidth="2.5" />
        <path d={FORMAS[de]} transform={`translate(${x(d)} ${alto}) scale(${M.sello / 17}) translate(-12 -12)`} fill="none" stroke={fuerte ? AZUL : "#fff"} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        {texto && (
          <text x={x(d) - (de === "visita" ? 0 : M.sello + 6)} y={de === "visita" ? alto - M.sello - 8 : alto - (chica ? 6 : 4)} textAnchor={de === "visita" ? "middle" : "end"} fontWeight="700" fill={AZUL}>
            {texto}
          </text>
        )}
      </g>
    );
  };
  return (
    <svg viewBox={`0 0 ${M.ancho} ${M.alto}`} role="img" aria-label={g.lector} fontSize={M.letra} className={`h-auto w-full ${className ?? ""}`}>
      <rect x="0" y={y(TECHO)} width={M.ancho} height={y(g.tope) - y(TECHO)} fill="#fc9f01" opacity=".22" />
      <path d={`M0 ${y(g.tope)}H${M.ancho}`} stroke="#b45f00" strokeWidth="3" />
      <text x={M.ancho - 6} y={y(g.tope) - (chica ? 5 : 9)} textAnchor="end" fontWeight="800" fill={AZUL}>
        {g.limite} {g.tope}
      </text>
      <text x="0" y={chica ? 15 : 18} fill={AZUL}>
        {g.unidad}
      </text>
      <rect x="0" y={y(g.banda[1])} width={M.ancho} height={y(g.banda[0]) - y(g.banda[1])} fill="#cfe0ea" />
      <text x={chica ? 4 : 8} y={y(g.banda[0]) + (chica ? 17 : 22)} fill={AZUL}>
        {g.normal}
      </text>
      <path d={`M0 ${y1}H${M.ancho}`} stroke={AZUL} strokeWidth="1.5" />
      {M.dias.map((d) => (
        <g key={d}>
          <path d={`M${x(d)} ${y1}v5`} stroke={AZUL} strokeWidth="1.5" />
          <text x={d === 1 ? 0 : x(d)} y={M.alto - (chica ? 8 : 14)} textAnchor={d === 1 ? "start" : "middle"} fill={AZUL}>
            {d === 1 ? `${g.dia} 1` : d}
          </text>
        </g>
      ))}
      <path d={traza(puntos.slice(0, corte))} pathLength={1} className={css.sube} fill="none" stroke={AZUL} strokeWidth={chica ? 4 : 5} strokeLinecap="round" strokeLinejoin="round" />
      <path d={traza(puntos.slice(corte + 1))} pathLength={1} className={css.baja} fill="none" stroke={AZUL} strokeWidth={chica ? 4 : 5} strokeLinecap="round" strokeLinejoin="round" />
      {hito(aviso, "campana", 0.4, g.aviso)}
      {hito(llamada, "llamada", 0.6, g.llamada, true)}
      {hito(cambio, "visita", 1.05, g.cambio)}
      {hito(comprueba + M.corre, "palomita", 1.25)}
    </svg>
  );
}

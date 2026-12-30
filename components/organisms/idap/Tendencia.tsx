import { ESTADOS, type Historial } from "./datos";
import { Figura } from "./signos";
import css from "./idap.module.css";

/**
 * La vibración de la bomba, mes por mes. Tres medidas porque la letra no se puede
 * encoger: "ancha", "media" y "alta". En la de celular la figura de cada punto
 * dice el estado y su nombre va en las dos líneas de límite.
 */
const MEDIDAS = {
  ancha: { ancho: 824, alto: 282, x: [76, 752], y: [0, 214], letra: 18, numero: 25, signo: 32, nota: { x: 620, y: 148, ancho: 176, alto: 52, letra: 18 } },
  media: { ancho: 560, alto: 264, x: [52, 508], y: [0, 198], letra: 17, numero: 22, signo: 28, nota: { x: 408, y: 130, ancho: 148, alto: 48, letra: 16 } },
  alta: { ancho: 350, alto: 244, x: [26, 322], y: [0, 214], letra: 17.5, numero: 20, signo: 26, nota: { x: 193, y: 155, ancho: 154, alto: 48, letra: 16.6 } },
};
const TECHO = 9;
const AZUL = "#002e46";

export default function Tendencia({ forma, pantalla: p, className }: { forma: keyof typeof MEDIDAS; pantalla: Historial; className?: string }) {
  const M = MEDIDAS[forma];
  const ancha = forma !== "alta";
  const x = (i: number) => Math.round((M.x[0] + (i / (p.puntos.length - 1)) * (M.x[1] - M.x[0])) * 10) / 10;
  const y = (v: number) => Math.round((M.y[1] - (v / TECHO) * (M.y[1] - M.y[0])) * 10) / 10;
  const [cuidado, alarma] = p.limites;
  const corte = p.nota_sep.lastIndexOf(" ", Math.ceil(p.nota_sep.length / 2) + 2);
  const nota = [p.nota_sep.slice(0, corte), p.nota_sep.slice(corte + 1)];
  const { nota: N } = M;
  return (
    <svg viewBox={`0 0 ${M.ancho} ${M.alto}`} fontSize={M.letra} fill={AZUL} aria-hidden="true" className={`h-auto w-full ${className ?? ""}`}>
      <rect x="0" y="0" width={M.ancho} height={y(alarma[0])} fill="#fbd5d8" />
      <rect x="0" y={y(alarma[0])} width={M.ancho} height={y(cuidado[0]) - y(alarma[0])} fill="#fff3c2" />
      {p.limites.map(([v, nombre], i) => (
        <g key={nombre}>
          <path d={`M0 ${y(v)}H${M.ancho}`} stroke={i ? "#c81e2b" : "#8a6500"} strokeWidth="2" strokeDasharray="7 6" />
          <text x={ancha ? 12 : 6} y={y(v) - 8} fontWeight="700">
            {nombre} {v}
          </text>
        </g>
      ))}
      <path d={`M0 ${M.y[1]}H${M.ancho}`} stroke={AZUL} strokeWidth="2" />
      <path d={`M${p.puntos.map(([, v], i) => `${x(i)} ${y(v)}`).join("L")}`} pathLength={1} className={css.linea} fill="none" stroke={AZUL} strokeWidth={ancha ? 5 : 4} strokeLinejoin="round" strokeLinecap="round" />
      {p.puntos.map(([mes, v, estado], i) => (
        <g key={mes}>
          <g className={css.punto} style={{ "--cuando": `${i * 0.22}s` } as React.CSSProperties}>
            <text x={x(i) - (i > 2 ? M.signo * 0.72 : i > 1 ? M.signo * 0.2 : 0)} y={y(v) + (i > 2 ? -M.signo * 0.08 : M.signo * 0.6 + M.numero * 0.8)} textAnchor={i > 2 ? "end" : "middle"} fontSize={M.numero} fontWeight="800">
              {v}
            </text>
            <g transform={`translate(${x(i) - M.signo / 2} ${y(v) - M.signo / 2}) scale(${M.signo / 24})`}>
              <Figura de={estado} />
            </g>
          </g>
          <text x={x(i)} y={M.y[1] + M.letra + 7} textAnchor="middle" fontWeight="700">
            {mes}
          </text>
          {ancha && (
            <text x={x(i)} y={M.y[1] + M.letra * 2 + 13} textAnchor="middle">
              {ESTADOS[estado]}
            </text>
          )}
        </g>
      ))}
      <g className={css.nota}>
        <path d={`M${x(3)} ${y(p.puntos[3][1]) + M.signo * 0.6}V${N.y + N.alto / 2}H${N.x}`} fill="none" stroke={AZUL} strokeWidth="2.5" />
        <rect x={N.x} y={N.y} width={N.ancho} height={N.alto} rx="3" fill={AZUL} />
        {nota.map((t, i) => (
          <text key={t} x={N.x + N.ancho / 2} y={N.y + 21 + i * 20} textAnchor="middle" fill="#fff" fontWeight="700" fontSize={N.letra}>
            {t}
          </text>
        ))}
      </g>
    </svg>
  );
}

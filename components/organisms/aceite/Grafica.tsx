import type { CSSProperties } from "react";
import type { ServiceAceite } from "@/types/servicio";
import { AZUL } from "../balanceo/solidos";
import { GRIS, ROJO, TrazoSello } from "../sensores/sellos";
import css from "./aceite.module.css";
import { r1 } from "./piezas";

/** Medidas de cada forma: la ancha para computadora y la alta para celular. */
const FORMAS = {
  ancha: { cuadro: "0 0 720 358", x0: 62, paso: 119, ancho: 84, base: 284, alto: 226, valor: 24, pie: 19 },
  alta: { cuadro: "0 0 350 396", x0: 30, paso: 58, ancho: 46, base: 322, alto: 232, valor: 17, pie: 17 },
};

/**
 * Seis muestras del mismo punto. Solo la tercera va en rojo: es la que salió
 * en alarma.
 */
export default function Grafica({ textos, valores, forma, className }: { textos: ServiceAceite["caso"]["grafica"]; valores: string[]; forma: keyof typeof FORMAS; className?: string }) {
  const f = FORMAS[forma];
  const ancha = forma === "ancha";
  const n = valores.map((v) => Number(v.replace(",", "")));
  const tope = Math.max(...n);
  const alarma = n.indexOf(tope);
  const cx = (i: number) => f.x0 + i * f.paso;
  const arriba = (i: number) => r1(f.base - (n[i] / tope) * f.alto);
  const despues = (s: number) => ({ "--d": `${s}s` }) as CSSProperties;
  const [a, b] = [cx(alarma) + f.ancho / 2, cx(alarma + 1)];
  const corchete = f.base + (ancha ? 42 : 36);
  return (
    <svg viewBox={f.cuadro} className={className} role="img" aria-label={textos.alt}>
      <path d={`M${f.x0 - f.ancho / 2 - 8} ${f.base}H${cx(5) + f.ancho / 2 + 8}`} stroke={AZUL} strokeWidth="2.6" />
      {valores.map((v, i) => (
        <g key={i}>
          <rect className={css.barra} style={despues(i * 0.22)} x={cx(i) - f.ancho / 2} y={arriba(i)} width={f.ancho} height={r1(f.base - arriba(i))} fill={i === alarma ? ROJO : GRIS} />
          <text className={css.dato} style={despues(0.35 + i * 0.22)} x={cx(i)} y={arriba(i) - 9} textAnchor="middle" fontSize={i === alarma && ancha ? 28 : f.valor} fontWeight="800" letterSpacing="-.3" fill={i === alarma ? ROJO : AZUL}>
            {v}
          </text>
          <text x={cx(i)} y={f.base + (ancha ? 27 : 24)} textAnchor="middle" fontSize={f.pie} fontWeight={i === alarma ? 800 : 600} fill={AZUL}>
            {ancha ? textos.muestra.replace("{n}", String(i + 1)) : i + 1}
          </text>
        </g>
      ))}
      <g className={css.dato} style={despues(0.95)}>
        {/* el sello dentro de la barra; en celular la palabra va arriba, porque adentro no cabe */}
        <g transform={`translate(${cx(alarma)} ${arriba(alarma) + (ancha ? 38 : 32)}) scale(${ancha ? 1.1 : 0.85})`}>
          <TrazoSello clase="alarma" />
        </g>
        <text x={cx(alarma)} y={ancha ? arriba(alarma) + 88 : arriba(alarma) - 30} textAnchor="middle" fontSize={ancha ? 20 : 17} fontWeight="800" fill={ancha ? "#fff" : ROJO}>
          {textos.alarma}
        </text>
      </g>
      {/* cuánto tardó en subir */}
      <path d={`M${cx(0)} ${corchete - 7}V${corchete}H${cx(alarma)}V${corchete - 7}`} fill="none" stroke={AZUL} strokeWidth="2.4" />
      <text x={cx(1)} y={corchete + (ancha ? 25 : 24)} textAnchor="middle" fontSize={f.pie} fontWeight="700" fill={AZUL}>
        {textos.sube}
      </text>
      {/* y cuánto bajó */}
      <g className={css.dato} style={despues(1.5)}>
        <path d={`M${a + 8} ${arriba(alarma) + 14}Q${b} ${arriba(alarma) + 18} ${b} ${arriba(alarma + 1) - (ancha ? 48 : 40)}`} fill="none" stroke={AZUL} strokeWidth={ancha ? 5 : 4} strokeLinecap="round" />
        <path d={`M${b - 10} ${arriba(alarma + 1) - (ancha ? 56 : 48)}L${b} ${arriba(alarma + 1) - (ancha ? 42 : 35)}L${b + 10} ${arriba(alarma + 1) - (ancha ? 56 : 48)}`} fill="none" stroke={AZUL} strokeWidth={ancha ? 5 : 4} strokeLinecap="round" strokeLinejoin="round" />
        <text x={ancha ? b + 22 : b + 12} y={ancha ? 136 : 168} fontSize={ancha ? 46 : 24} fontWeight="800" letterSpacing={ancha ? -1.6 : -0.6} fill={AZUL}>
          {textos.baja}
        </text>
      </g>
    </svg>
  );
}

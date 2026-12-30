import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import { MARCO, PLANO, type Acomodo, type XY } from "./medidas";
import { GRIS } from "./solidos";
import css from "./gas.module.css";

/** Carcasa de la cámara alrededor de su pantalla: genérica, sin marca. `w` y `h` son los de la pantalla. */
export function Carcasa({ w, h, mango = true, className = "", style }: { w: number; h: number; mango?: boolean; className?: string; style?: CSSProperties }) {
  const m = MARCO;
  const [W, H] = [w + 2 * m, h + 2 * m];
  const c = W / 2;
  return (
    <svg viewBox={`0 0 ${W} ${H + (mango ? 40 : 0)}`} className={className} style={style} aria-hidden="true">
      {mango && (
        <>
          <path d={`M${c - 40} ${H - 3}H${c + 40}L${c + 34} ${H + 37}Q${c} ${H + 43} ${c - 34} ${H + 37}Z`} fill="#1b2a33" stroke="#fff" strokeWidth="4" />
          <path d={`M${c - 40} ${H - 3}H${c + 40}L${c + 34} ${H + 37}Q${c} ${H + 43} ${c - 34} ${H + 37}Z`} fill="#1b2a33" stroke="#0b151b" strokeWidth="1.6" />
          {[-20, 0, 20].map((x) => (
            <path key={x} d={`M${c + x - 7} ${H + 5}h14l-1.6 8h-10.8z`} fill="#f58220" stroke="#0b151b" strokeWidth="1.2" strokeLinejoin="round" />
          ))}
          <path d={[20, 26, 32].map((y) => `M${c - 24} ${H + y}H${c + 24}`).join("")} stroke="#4c626f" strokeWidth="2.4" strokeLinecap="round" />
        </>
      )}
      <path fillRule="evenodd" d={`M12 0H${W - 12}Q${W} 0 ${W} 12V${H - 12}Q${W} ${H} ${W - 12} ${H}H12Q0 ${H} 0 ${H - 12}V12Q0 0 12 0ZM${m + 3} ${m}Q${m} ${m} ${m} ${m + 3}V${H - m - 3}Q${m} ${H - m} ${m + 3} ${H - m}H${W - m - 3}Q${W - m} ${H - m} ${W - m} ${H - m - 3}V${m + 3}Q${W - m} ${m} ${W - m - 3} ${m}Z`} fill="#1b2a33" stroke="#0b151b" strokeWidth="1.6" />
      <path d={`M4 ${H - 14}V13Q4 4 13 4H${W - 14}`} fill="none" stroke="#6d8593" strokeWidth="1.8" strokeLinecap="round" opacity=".8" />
    </svg>
  );
}

/** Las guías de la pantalla: esquinas y cruz. */
export const Guias = ({ w, h, className = "" }: { w: number; h: number; className?: string }) => {
  const [a, l] = [11, 15];
  const d = `M${a} ${a + l}V${a}H${a + l}M${w - a - l} ${a}H${w - a}V${a + l}M${w - a} ${h - a - l}V${h - a}H${w - a - l}M${a + l} ${h - a}H${a}V${h - a - l}`;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className={`absolute inset-0 h-full w-full ${className}`} fill="none" strokeLinecap="square" aria-hidden="true">
      <path d={d} stroke="#10181d" strokeWidth="4.4" opacity=".55" />
      <path d={d} stroke="#fff" strokeWidth="2.2" />
    </svg>
  );
};

/** Lo que corren la cámara y, al revés, el dibujo de su pantalla. */
export const corre = (acomodo: Acomodo, [x, y]: XY) => {
  const { w, h } = PLANO[acomodo].pantalla;
  const a = (n: number, m: number) => `translate(calc(${n} * var(--u)), calc(${m} * var(--u)))`;
  return { caja: a(x - w / 2 - MARCO, y - h / 2 - MARCO), dibujo: a(-(x - w / 2), -(y - h / 2)) };
};

/**
 * La cámara sobre la instalación. Va en HTML y se mueve con transform: su
 * pantalla enseña el mismo dibujo en grises, corrido al revés, así que todo
 * cae en su lugar. `u` es una unidad del dibujo, según el ancho de su caja.
 */
export default function Camara({ acomodo, en, viaja, aviso, children, ...resto }: { acomodo: Acomodo; en: XY; viaja?: boolean; aviso?: string; children?: ReactNode } & HTMLAttributes<HTMLDivElement>) {
  const { w: W, h: H, pantalla: p } = PLANO[acomodo];
  const u = (n: number) => `calc(${n} * var(--u))`;
  const va = corre(acomodo, en);
  return (
    <div
      {...resto}
      data-camara={acomodo}
      className={`${css.camara} ${viaja ? css.viaja : ""} absolute left-0 top-0 ${resto.className ?? ""}`}
      style={{ width: u(p.w + 2 * MARCO), height: u(p.h + 2 * MARCO), transform: va.caja }}
    >
      <Carcasa w={p.w} h={p.h} className="absolute inset-x-0 top-0 h-auto w-full" />
      <div className="absolute overflow-hidden bg-[#c3c9cd]" style={{ left: u(MARCO), top: u(MARCO), width: u(p.w), height: u(p.h), borderRadius: u(3) }}>
        <svg data-dibujo viewBox={`0 0 ${W} ${H}`} className={`${viaja ? css.viaja : ""} absolute left-0 top-0 max-w-none`} style={{ ...GRIS, width: u(W), height: u(H), transform: va.dibujo }} aria-hidden="true">
          <use href={`#fg-${acomodo}`} />
          {children}
        </svg>
        <span className="absolute inset-0 shadow-[inset_0_0_26px_rgba(11,21,27,.42)]" />
        <Guias w={p.w} h={p.h} />
        {aviso && <p className={`${css.entra} absolute inset-x-0 bottom-0 bg-white px-1.5 py-1.5 text-balance text-center text-sm font-bold leading-tight text-primary lg:py-2.5 lg:text-lg lg:leading-none`}>{aviso}</p>}
      </div>
    </div>
  );
}

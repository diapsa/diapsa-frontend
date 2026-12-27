import { useId } from "react";
import { NARANJA, corriente, entre, r1, trazo, valor, type Banco } from "./calculos";
import { TENSION } from "./Ondas";

/** Lo que cambia al enchufar el banco: la onda de la corriente y cuánto llega tarde. Va sobre marino. */

const VUELTA = 2 * Math.PI;

const pico = (b: Banco) => {
  const c = corriente(b);
  return Math.max(...Array.from({ length: 720 }, (_, k) => Math.abs(valor(c, (k * Math.PI) / 360))));
};
/** Hasta dónde llegaba sin banco: la franja no cambia de tamaño. */
const CABIA = pico("sin");
const TOPE = 1.62;

interface OndaBancoProps {
  banco: Banco;
  /** De qué caso viene y cuánto lleva, de 0 a 1: así se transforma. */
  desde?: Banco;
  avance?: number;
  forma?: "ancha" | "alta";
  textos?: { cabia: string; tension: string };
  titulo?: string;
}

/** La corriente hacia el transformador contra la franja donde cabía antes. */
export default function OndaBanco({ banco, desde = banco, avance = 1, forma = "ancha", textos = { cabia: "Como estaba", tension: "Tensión" }, titulo }: OndaBancoProps) {
  const ancha = forma === "ancha";
  const [ancho, alto, letra, w] = ancha ? [860, 330, 26, 6.5] : [350, 196, 15.5, 4.6];
  const y = alto / 2;
  const amp = (alto / 2 - 6) / TOPE;
  const c = entre(corriente(desde), corriente(banco), avance);
  const ciclos = ancha ? 2.5 : 1.5;
  const plano = { de: -0.25 * VUELTA, a: (ciclos - 0.25) * VUELTA, x0: 0, x1: ancho, y, alto: amp, n: ancha ? 320 : 190 };
  const d = trazo((x) => valor(c, x), plano);
  const franja = amp * CABIA;
  const id = `en${useId().replace(/\W/g, "")}`;
  const seSale = banco === "solo" && avance > 0.4;
  return (
    <svg viewBox={`0 0 ${ancho} ${alto}`} className="block h-auto w-full" role={titulo ? "img" : undefined} aria-label={titulo} aria-hidden={titulo ? undefined : true}>
      <rect x="0" y={r1(y - franja)} width={ancho} height={r1(2 * franja)} fill="#fff" opacity=".1" />
      <path d={`M0 ${r1(y - franja)}H${ancho}M0 ${r1(y + franja)}H${ancho}`} stroke="#fff" strokeWidth="2" strokeDasharray="8 7" opacity=".75" />
      <path d={`M0 ${y}H${ancho}`} stroke="#fff" strokeWidth="1.4" opacity=".35" />
      <path d={trazo((x) => 0.88 * Math.cos(x), plano)} fill="none" stroke={TENSION} strokeWidth={ancha ? 3 : 2.2} strokeDasharray="3 9" strokeLinecap="round" />
      <path d={d} fill="none" stroke={NARANJA} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" />
      {seSale && (
        <>
          <clipPath id={id}><path d={`M0 0H${ancho}V${r1(y - franja)}H0zM0 ${r1(y + franja)}H${ancho}V${alto}H0z`} /></clipPath>
          <path d={d} fill="none" stroke="#ff7a6b" strokeWidth={w * 1.35} strokeLinejoin="round" clipPath={`url(#${id})`} />
        </>
      )}
      <g fontSize={letra} fontWeight="700" fill="#fff" stroke="#002338" strokeWidth="5" strokeLinejoin="round" paintOrder="stroke">
        <text x="6" y={r1(y + franja + letra * 1.25)}>{textos.cabia}</text>
        <text x={ancho - 6} y={r1(y + franja + letra * 1.25)} textAnchor="end" fill="#a9d0e6">{textos.tension}</text>
      </g>
    </svg>
  );
}

/** Cuánto llega tarde la corriente: dos marcas sobre la misma regla de tiempo. */
export function Atraso({ banco, textos = { tension: "Tensión", corriente: "Corriente" } }: { banco: Banco; textos?: { tension: string; corriente: string } }) {
  const { tarde } = corriente(banco);
  const X = (ms: number) => 74 + ms * 120;
  return (
    <svg viewBox="0 0 330 92" className="block h-auto w-full" aria-hidden="true">
      <path d="M10 46H320" stroke="#fff" strokeWidth="2.4" opacity=".45" />
      <rect x={X(0)} y="40" width={r1(tarde * 120)} height="12" fill={NARANJA} opacity=".55" />
      <path d={`M${X(0)} 26V66`} stroke={TENSION} strokeWidth="6" strokeLinecap="round" />
      <g style={{ transform: `translateX(${r1(X(tarde))}px)`, transition: "transform .5s" }}>
        <path d="M0 26V66" stroke={NARANJA} strokeWidth="6" strokeLinecap="round" />
        <text x="-4" y="86" fontSize="17.5" fontWeight="700" fill="#ffc35c">{textos.corriente}</text>
      </g>
      <text x={X(0)} y="17" textAnchor="middle" fontSize="17.5" fontWeight="700" fill="#a9d0e6">{textos.tension}</text>
    </svg>
  );
}

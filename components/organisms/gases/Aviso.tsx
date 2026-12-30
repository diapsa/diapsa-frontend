import type { CSSProperties, ReactNode } from "react";
import type { ServiceGases } from "@/types/servicio";
import Precaucion from "../acusticos/Precaucion";
import Titulo from "../balanceo/Titulo";
import AlVer from "../sensores/AlVer";
import { NBSP } from "../ultrasonido/textos";
import { Abierto } from "./Escena";
import css from "./gases.module.css";

type Textos = ServiceGases["aviso"];

/** Un día por barra. Las que ya se salen de lo normal van naranjas y con trama. */
function Barras({ cambio: { serie, dias, alt } }: { cambio: Textos["cambio"] }) {
  const tope = Math.max(...serie);
  const [alto, ancho] = [120, 40];
  return (
    <div className="mt-auto pt-4">
      <svg viewBox={`0 0 ${serie.length * ancho} ${alto + 3}`} preserveAspectRatio="none" className="block h-24 w-full lg:h-40" role="img" aria-label={alt}>
        <defs>
          <pattern id="gs-trama" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="9" height="9" fill="#fc9f01" />
            <rect width="3" height="9" fill="#d97f00" />
          </pattern>
        </defs>
        {serie.map((v, i) => {
          const h = (v / tope) * (alto - 6);
          return <rect key={i} x={i * ancho + 4} y={alto - h} width={ancho - 8} height={h} fill={i > 2 ? "url(#gs-trama)" : "#9db8c9"} stroke="var(--primary)" strokeWidth="2" vectorEffect="non-scaling-stroke" />;
        })}
        <path d={`M0 ${alto + 1}H${serie.length * ancho}`} stroke="var(--primary)" strokeWidth="3" vectorEffect="non-scaling-stroke" />
      </svg>
      <p aria-hidden="true" className="mt-1.5 flex justify-between text-base font-bold leading-tight">
        {dias.map((d) => (
          <span key={d}>{NBSP(d)}</span>
        ))}
      </p>
    </div>
  );
}

function Panel({ n, titulo, crema, children }: { n: number; titulo: string; crema?: boolean; children: ReactNode }) {
  return (
    <li style={{ "--i": n - 1 } as CSSProperties} className={`${css.panel} relative flex flex-col px-4 pb-4 pt-3.5 text-primary lg:px-8 lg:pb-5 lg:pt-4.5 ${crema ? "bg-[#fff0d3]" : "bg-white"} ${n > 1 ? "border-primary max-lg:border-t-2 lg:border-l-2" : ""}`}>
      {/* la flecha que lleva de una parte a la siguiente */}
      {n > 1 && (
        <svg viewBox="0 0 40 40" className="absolute -top-5 right-6 z-10 h-10 w-10 max-lg:rotate-90 lg:-left-5 lg:right-auto lg:top-4" aria-hidden="true">
          <circle cx="20" cy="20" r="18.4" fill="#fc9f01" stroke="#002e46" strokeWidth="2.4" />
          <path d="M11 20H28M21 12.6L28.6 20L21 27.4" fill="none" stroke="#002e46" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      <h3 className="text-lg font-bold leading-tight lg:text-xl lg:leading-tight">{titulo}</h3>
      {children}
    </li>
  );
}

const GRANDE = "mt-1 text-balance text-[1.5rem] font-extrabold leading-[1.12] tracking-[-.025em] lg:text-[1.75rem] lg:leading-[1.12]";

/** Una sola alerta, como llega: qué cambió, qué puede ser y qué hacer. */
export default function Aviso({ aviso: a }: { aviso: Textos }) {
  return (
    <section id="aviso" aria-labelledby="gs-aviso" className="w-full scroll-mt-16 bg-[#002338] py-8 text-white lg:py-9">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <Titulo id="gs-aviso" titulo={a.titulo} resalte={a.resalte} claro />
        <AlVer parte={0.2} className="mt-4 max-lg:-mx-3 lg:mt-5">
          <div data-despeja className="flex flex-wrap items-center gap-x-3 gap-y-1 bg-secondary px-3 py-2.5 text-primary lg:flex-nowrap lg:gap-x-5 lg:px-8">
            <svg viewBox="-23 -23 46 46" className="h-9 w-9 shrink-0 lg:h-11 lg:w-11" aria-hidden="true">
              <path d="M0 -21L21 0L0 21L-21 0z" fill="#fff" stroke="#002e46" strokeWidth="3.4" strokeLinejoin="round" />
              <path d="M0 -9V2M0 8.6V8.7" fill="none" stroke="#002e46" strokeWidth="4.8" strokeLinecap="round" />
            </svg>
            <strong className="text-2xl font-extrabold leading-none tracking-tight lg:text-[1.75rem]">{a.barra.que}</strong>
            <strong className="ml-auto border-2 border-primary bg-white px-3 py-1 text-lg font-extrabold leading-tight lg:order-last lg:px-4 lg:text-xl">{a.barra.estado}</strong>
            <span className="text-base font-bold leading-tight max-lg:w-full lg:text-xl">
              {a.barra.equipo}
              <span className="lg:ml-5 max-lg:block">{NBSP(a.barra.cuando)}</span>
            </span>
          </div>
          <ol className="grid lg:grid-cols-3">
            <Panel n={1} titulo={a.cambio.titulo}>
              <p className={GRANDE}>{a.cambio.grande}</p>
              <Barras cambio={a.cambio} />
            </Panel>
            <Panel n={2} titulo={a.puede.titulo}>
              <p className={GRANDE}>{a.puede.grande}</p>
              <div className="mt-auto pt-4">
                <div className="overflow-hidden border-2 border-primary">
                  <Abierto mes={{ calor: 1, puntos: 12, acetileno: 0 }} alt={a.puede.alt} cuadro="256 164 208 98" className="w-full" />
                </div>
                <p className="mt-2 text-base leading-snug lg:text-lg lg:leading-snug">{NBSP(a.puede.texto)}</p>
              </div>
            </Panel>
            <Panel n={3} titulo={a.hacer.titulo} crema>
              <ol className="mt-2 flex flex-1 flex-col justify-around gap-3 lg:mt-3">
                {a.hacer.pasos.map((p, i) => (
                  <li key={p} className="flex items-center gap-3.5 text-pretty text-xl font-bold leading-tight lg:text-[1.375rem] lg:leading-tight">
                    <span aria-hidden="true" className="inline-flex h-11 w-11 shrink-0 items-center justify-center bg-primary text-2xl font-extrabold leading-none text-white">
                      {i + 1}
                    </span>
                    {p}
                  </li>
                ))}
              </ol>
            </Panel>
          </ol>
        </AlVer>
        <p className="mt-2 text-base leading-snug text-white/90">{a.rotulo}</p>

        <div className="mt-5 grid gap-x-12 gap-y-6 lg:mt-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center">
          <p className="text-lg leading-snug lg:text-xl lg:leading-snug">
            <strong className="block text-2xl font-extrabold leading-tight tracking-tight lg:text-[1.625rem]">{a.confirma.fuerte}</strong> {a.confirma.texto}
          </p>
          <p data-despeja className="flex items-center gap-4 border-y-2 border-secondary py-3.5 text-pretty text-lg leading-snug lg:gap-5">
            <Precaucion className="h-10 w-10 max-lg:self-start lg:h-12 lg:w-12" />
            <span>
              <strong className="font-extrabold">{a.urge.fuerte}</strong> {a.urge.texto}
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}

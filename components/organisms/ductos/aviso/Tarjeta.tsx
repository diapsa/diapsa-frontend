import { useRef } from "react";
import { acomoda } from "../../start/acomoda";
import { NBSP } from "../../ultrasonido/textos";
import comun from "../ductos.module.css";
import { DIAS, TEXTOS as T, type Dia } from "./tipos";

/** Todas las respuestas, una sobre otra y sin verse: apartan el alto para que nada brinque al decidir. */
const MOLDES = DIAS.flatMap((d) => d.opciones);

/** Lo que llega, lo que no dice y lo que le toca decidir a quien lo recibe. Nada viene decidido. */
export default function Tarjeta({ dia: d, eligio, alDecidir }: { dia: Dia; eligio?: number; alDecidir: (i: number) => void }) {
  const decision = useRef<HTMLDivElement>(null);
  const dicho = eligio === undefined ? undefined : d.opciones[eligio];
  return (
    <div className="bg-white text-primary">
      <div className="grid">
        {/* los otros días apartan el alto del más largo: al cambiar de día nada brinca */}
        {DIAS.map((x) => x.id !== d.id && <Llega key={`molde-${x.id}`} dia={x} molde />)}
        <Llega key={d.id} dia={d} />
      </div>
      <div ref={decision} className="scroll-mt-18 px-4 pb-4 pt-3.5 lg:px-5 lg:pb-5 lg:pt-4">
        <p id="sd-decide" className="text-[1.625rem] font-extrabold leading-tight tracking-[-.03em]">
          {d.pregunta}
        </p>
        <div role="group" aria-labelledby="sd-decide" className="mt-2.5 grid grid-cols-2 gap-2">
          {d.opciones.map((o, i) => (
            <button
              key={o.dice}
              type="button"
              aria-pressed={eligio === i}
              onClick={() => {
                alDecidir(i);
                acomoda(decision.current);
              }}
              className={`relative min-h-13 cursor-pointer text-balance rounded-xs border-2 border-primary px-2 text-lg font-bold leading-[1.1] transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary max-[24rem]:text-base max-[24rem]:leading-[1.1] ${eligio === i ? "bg-primary text-white" : "bg-white hover:bg-[#fff0d3]"}`}
            >
              {eligio === i && (
                <svg viewBox="0 0 24 24" className="absolute -right-1.5 -top-2 h-6 w-6" aria-hidden="true">
                  <circle cx="12" cy="12" r="10.8" fill="var(--secondary)" stroke="#fff" strokeWidth="2.4" />
                  <path d="M7.2 12.4l3.3 3.3 6.4-7" fill="none" stroke="var(--primary)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
              {o.dice}
            </button>
          ))}
        </div>
        <div data-ventana="" className="mt-3 grid">
          {MOLDES.map((o) => (
            <Dicho key={o.grande} {...o} className="invisible" />
          ))}
          {dicho ? (
            <Dicho key={dicho.grande} {...dicho} className={comun.entra} />
          ) : (
            <p className="col-start-1 row-start-1 flex items-center justify-center border-2 border-dashed border-primary/45 px-4 text-balance text-center text-lg leading-snug">{T.espera}</p>
          )}
        </div>
      </div>
    </div>
  );
}

const Dicho = ({ grande, texto, className }: { grande: string; texto: string; className: string }) => (
  <div aria-hidden={className === "invisible" || undefined} className={`col-start-1 row-start-1 ${className}`}>
    <p className="text-[1.375rem] font-extrabold leading-[1.15] tracking-[-.02em]">{NBSP(grande)}</p>
    <p className="mt-1 text-pretty text-lg leading-snug">{NBSP(texto)}</p>
  </div>
);

const Llega = ({ dia: d, molde }: { dia: Dia; molde?: boolean }) => (
  <div aria-hidden={molde || undefined} data-ventana={molde ? undefined : ""} className={`col-start-1 row-start-1 flex flex-col ${molde ? "invisible" : comun.entra}`}>
    <p className="flex items-center gap-2.5 bg-[#dfe9f0] px-4 py-1.5 text-xl font-extrabold leading-tight lg:px-5">
      <svg viewBox="-5 -5 34 34" className="h-9 w-9 shrink-0 rounded-full bg-secondary" aria-hidden="true">
        <path d="M4 17.5h16l-2-3V10a6 6 0 0 0-12 0v4.5z" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
        <path d="M12 2v2.5M9.5 20.6a2.6 2.6 0 0 0 5 0" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
      </svg>
      {d.hora}
    </p>
    <dl className="flex flex-1 flex-col">
      <div className="flex-1 px-4 pb-3 pt-3 lg:px-5">
        <dt className="sr-only">{T.rotulos.que}</dt>
        <dd className="text-balance text-[1.375rem] font-extrabold leading-[1.15] tracking-[-.02em]">{d.que}</dd>
      </div>
      {(["donde", "noSabe"] as const).map((r) => (
        <div key={r} className={`grid grid-cols-[7.25rem_minmax(0,1fr)] items-baseline gap-x-3 border-t px-4 py-2 lg:px-5 ${r === "noSabe" ? "border-[#fff0d3] bg-[#fff0d3]" : "border-primary/20"}`}>
          <dt className="text-base leading-snug">{T.rotulos[r]}</dt>
          <dd className="text-lg font-bold leading-snug">{NBSP(d[r])}</dd>
        </div>
      ))}
    </dl>
  </div>
);

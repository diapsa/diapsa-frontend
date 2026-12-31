import datos from "@/data/diapsa-start.json";
import { MESES, type Momento } from "./medidas";

const PASOS: { id: Momento; mes: string; etapa?: string }[] = [{ id: "0", mes: datos.anio.hoy }, ...MESES];

/** El año en cinco tramos. Lo recorrido se pinta y el actual queda lleno. */
export default function Barra({ momento, alTocar }: { momento: Momento; alTocar: (m: Momento) => void }) {
  const va = PASOS.findIndex((p) => p.id === momento);
  return (
    <div role="group" aria-label={datos.anio.grupoMeses} className="grid flex-1 grid-cols-5 border-t-2 border-primary">
      {PASOS.map(({ id, mes, etapa }, i) => (
        <button
          key={id}
          type="button"
          aria-pressed={i === va}
          onClick={() => alTocar(id)}
          className={`relative flex min-h-13 cursor-pointer flex-col items-center justify-center px-0.5 pt-1.5 text-center transition-colors focus-visible:z-10 focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-primary lg:min-h-16 ${i ? "border-l border-primary/25" : ""} ${i === va ? "bg-secondary" : "bg-white hover:bg-[#fff0d3]"}`}
        >
          <span aria-hidden="true" className={`absolute inset-x-0 top-0 h-1.5 transition-colors ${i <= va ? "bg-secondary" : "bg-primary/15"}`} />
          <strong className="whitespace-nowrap text-base font-extrabold leading-tight tracking-[-.01em] lg:text-xl lg:leading-tight">{mes}</strong>
          {etapa && <span className="text-base leading-tight max-lg:sr-only">{etapa}</span>}
        </button>
      ))}
    </div>
  );
}

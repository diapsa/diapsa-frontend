import css from "./start.module.css";

const HOJA = "absolute inset-0 flex flex-col bg-white text-primary";

/** Qué equipo va primero. */
export function Lista({ filas, lector }: { filas: string[][]; lector: string }) {
  return (
    <div role="img" aria-label={lector} className={`${HOJA} justify-center divide-y-2 divide-primary/15 px-4 lg:px-5`}>
      {filas.map(([letra, equipo]) => (
        <p key={equipo} className="flex flex-1 items-center gap-3.5 text-lg font-bold leading-tight lg:text-xl">
          <span className={`${css.letra} h-9 w-9 text-xl`} data-letra={letra}>
            {letra}
          </span>
          {equipo}
        </p>
      ))}
    </div>
  );
}

/** Doce mediciones de un mismo equipo: por eso se puede comparar. */
const ALTOS = [122, 112, 124, 115, 108, 119, 110, 94, 101, 82, 89, 72];
export function Historial({ rotulos, lector }: { rotulos: string[]; lector: string }) {
  const p = ALTOS.map((y, i) => [16 + i * 26.2, y]);
  return (
    <div role="img" aria-label={lector} className={`${HOJA} justify-between px-4 py-4 lg:px-5`}>
      <svg viewBox="0 20 320 146" className="w-full flex-1" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
        {[34, 66, 98, 130, 160].map((y) => (
          <path key={y} d={`M4 ${y}H316`} stroke="#002e46" strokeOpacity=".14" strokeWidth="1.5" />
        ))}
        <path d={`M${p.map((q) => q.join(" ")).join("L")}`} fill="none" stroke="#002e46" strokeWidth="3.5" strokeLinejoin="round" />
        {p.map(([x, y], i) => (
          <circle key={x} cx={x} cy={y} r={i === 11 ? 8 : 5.5} fill={i === 11 ? "#fc9f01" : "#fff"} stroke="#002e46" strokeWidth="3" />
        ))}
      </svg>
      <p className="mt-1 flex justify-between text-base font-bold leading-tight">
        {rotulos.map((r) => (
          <span key={r}>{r}</span>
        ))}
      </p>
    </div>
  );
}

type Fila = { nombre: string; valor: number; meta: number; estado: string };
/** Los indicadores del mes contra su meta. */
export function Tablero({ filas, meta, lector }: { filas: Fila[]; meta: string; lector: string }) {
  return (
    <div role="img" aria-label={lector} className={`${HOJA} justify-between px-4 py-3.5 lg:px-5 lg:py-4`}>
      {filas.map((f, i) => (
        <div key={f.nombre}>
          <p className="flex items-baseline justify-between gap-2 text-base font-bold leading-tight">
            <span>{f.nombre}</span>
            <span className="whitespace-nowrap">
              {f.valor}
              {"\u00a0%, "}
              {f.estado.toLowerCase()}
            </span>
          </p>
          <div className="relative mt-1.5 h-5 bg-primary/12 lg:h-6">
            <span className={`absolute inset-y-0 left-0 ${f.valor >= f.meta ? "bg-[#1f8a50]" : "bg-secondary"}`} style={{ width: `${f.valor}%` }} />
            <span className="absolute -inset-y-1 w-1 -translate-x-1/2 bg-primary" style={{ left: `${f.meta}%` }} />
          </div>
          {i === filas.length - 1 && (
            <p className="relative mt-1.5 h-4 text-sm font-bold leading-none">
              <span className="absolute -translate-x-1/2" style={{ left: `${f.meta}%` }}>
                {meta}
              </span>
            </p>
          )}
        </div>
      ))}
    </div>
  );
}

import Link from "next/link";
import type { ClaveCausa, ServiceBalanceo } from "@/types/servicio";
import { MAQUINAS } from "./Maquinas";
import Titulo from "./Titulo";
import css from "./balanceo.module.css";

const TEXTO = { fill: "var(--primary)", fontWeight: 600, className: "text-[18px] lg:text-[16px]" } as const;
const MARCO = "h-auto w-full max-w-[23.75rem]";

/** Lo que enseña la medición: un pico por vuelta, dos, o la línea del láser. */
function Firma({ id }: { id: ClaveCausa }) {
  if (id === "poleas")
    return (
      <svg viewBox="0 0 380 92" className={MARCO} aria-hidden="true">
        <path d="M60 32H320" stroke="var(--secondary)" strokeWidth="3" />
        <rect x="40" y="33" width="86" height="20" rx="3" fill="var(--primary)" />
        <g className={css.corrida} style={{ "--corre": "0px 17px" } as React.CSSProperties}>
          <rect x="216" y="33" width="124" height="20" rx="3" fill="#4a7d9c" />
        </g>
        <text x="40" y="18" {...TEXTO}>
          Línea del láser, vista desde arriba
        </text>
      </svg>
    );
  const picos =
    id === "ejes"
      ? [
          [70, 56],
          [200, 44],
        ]
      : [[70, 60]];
  return (
    <svg viewBox="0 0 380 92" className={MARCO} aria-hidden="true">
      <path d="M12 68q8 -5 16 0t16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0" fill="none" stroke="var(--primary)" strokeWidth="1.6" opacity=".55" />
      {picos.map(([x, alto]) => (
        <path key={x} className={css.pico} d={`M${x - 9} 69L${x} ${69 - alto}L${x + 9} 69z`} fill="var(--secondary)" stroke="var(--primary)" strokeWidth="1.4" strokeLinejoin="round" />
      ))}
      <path d="M8 69H372" stroke="var(--primary)" strokeWidth="1.8" />
      <text x="70" y="88" textAnchor="middle" {...TEXTO}>
        1 por vuelta
      </text>
      <text x="200" y="88" textAnchor="middle" {...TEXTO} fill={id === "ejes" ? "var(--primary)" : "#5b7383"}>
        2 por vuelta
      </text>
    </svg>
  );
}

const OPCIONES = [
  ["falla", "Con la falla"],
  ["sin-falla", "Sin la falla"],
] as const;

/**
 * Causas
 * Las tres razones por las que vibra un equipo, una junto a la otra para
 * compararlas. Un interruptor les quita la falla a la vez; en celular se queda
 * a la vista mientras se recorren. Son botones de radio y CSS, sin JavaScript.
 */
export default function Causas({ causas }: { causas: ServiceBalanceo["causas"] }) {
  return (
    <section id="que-tiene" className={`w-full scroll-mt-20 bg-white py-10 lg:py-14 ${css.tablero}`} aria-labelledby="bal-causas">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:gap-x-10">
          <div>
            <Titulo id="bal-causas" titulo={causas.titulo} resalte={causas.resalte} />
            <p className="mt-2 max-w-[44rem] text-lg leading-snug text-gray-700">{causas.texto}</p>
          </div>
          <fieldset className="max-lg:sticky max-lg:top-16 max-lg:z-20 max-lg:-mx-5 max-lg:mt-3 max-lg:bg-white max-lg:px-5 max-lg:py-2.5 sm:max-lg:-mx-6 sm:max-lg:px-6">
            <legend className="sr-only">Ver las tres máquinas</legend>
            <div className="grid grid-cols-2 rounded-xs bg-primary p-1 text-base font-bold text-white lg:inline-grid">
              {OPCIONES.map(([valor, texto]) => (
                <label
                  key={valor}
                  className="flex min-h-11 cursor-pointer items-center justify-center rounded-xs px-5 transition-colors hover:text-secondary has-checked:bg-secondary has-checked:text-primary has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-secondary"
                >
                  <input type="radio" name="estado-equipo" value={valor} defaultChecked={valor === "falla"} className="sr-only" />
                  {texto}
                </label>
              ))}
            </div>
          </fieldset>

          <ol className="mt-4 grid gap-10 lg:col-span-2 lg:mt-8 lg:grid-cols-3 lg:gap-14">
            {causas.items.map((c) => {
              const Maquina = MAQUINAS[c.id];
              return (
                <li
                  key={c.id}
                  className="relative sm:max-lg:grid sm:max-lg:grid-cols-[minmax(0,21rem)_minmax(0,1fr)] sm:max-lg:items-center sm:max-lg:gap-x-8 lg:not-first:before:absolute lg:not-first:before:inset-y-0 lg:not-first:before:-left-7 lg:not-first:before:w-px lg:not-first:before:bg-gray-300"
                >
                  <div>
                    <h3 className="text-[1.625rem] font-extrabold leading-tight tracking-tight text-primary">{c.nombre}</h3>
                    <div role="img" aria-label={c.alt} className="mt-1">
                      <Maquina />
                    </div>
                  </div>
                  <div>
                    <p className="flex items-baseline justify-between gap-3 border-b-2 border-primary pb-2 text-primary">
                      <span className="text-base leading-tight">{c.lectura.que}</span>
                      <strong className="whitespace-nowrap text-[1.75rem] font-extrabold leading-none tracking-tight">
                        <span className={`text-[#c2410c] ${css.lecturaFalla}`}>{c.lectura.falla}</span>
                        <span className={`text-[#1a7f4b] ${css.lecturaBien}`}>{c.lectura.bien}</span>
                      </strong>
                    </p>
                    <p className="mt-3 text-base leading-snug text-gray-700 lg:min-h-[3rem] lg:text-[1.0625rem]">
                      <strong className="font-extrabold text-primary">Se nota:</strong> {c.nota}
                    </p>
                    <p className="mt-2 text-base leading-snug text-gray-700 lg:min-h-[4.5rem] lg:text-[1.0625rem]">
                      <strong className="font-extrabold text-primary">Se confirma:</strong> {c.confirma}
                    </p>
                    <div className="mt-3">
                      <Firma id={c.id} />
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
        <p className="mt-5 text-sm leading-snug text-gray-600">{causas.rotulo}</p>
        <div className="mt-5 flex flex-col gap-2 border-t border-gray-300 pt-4 text-base text-primary lg:flex-row lg:justify-between lg:gap-8 lg:text-[1.0625rem]">
          {causas.pie.map((p) => (
            <p key={p.pregunta}>
              <strong className="font-extrabold">{p.pregunta}</strong> {p.texto}{" "}
              {p.enlace && (
                <Link href={p.enlace.href} prefetch={false} className="font-bold underline decoration-secondary decoration-2 underline-offset-4 hover:text-secondary-dark">
                  {p.enlace.texto}
                </Link>
              )}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}

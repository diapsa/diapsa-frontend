import Image from "next/image";
import { COLOR, HALLAZGO, RUTAS } from "./datos";

/**
 * El historial del mismo equipo, como se sigue en IDAP. La gráfica está
 * pegada a la derecha y mide siempre lo mismo: con el panel angosto se ven
 * las últimas rutas y al abrirlo aparecen las anteriores.
 */

const X = [16, 31, 46, 61, 76, 91];
const TOPE = 3.5;
/** La franja de abajo sigue más allá del cero: ahí cae el botón fijo de WhatsApp y no tapa nada. */
const ALTO = 76;
const y = (g: number) => (1 - g / TOPE) * ALTO;
const puntos = RUTAS.map((g, i) => `${X[i]} ${y(g).toFixed(1)}`);
const color = (g: number) => (g > 1.7 ? "#ff5a4d" : g > 0.9 ? COLOR.precaucion : "#3ddc84");

/** Dónde va el valor de cada punto para no encimarse con la línea. */
const VALOR: Record<number, string> = {
  3: "right-4 -top-5 text-lg 2xl:text-2xl",
  4: "bottom-6 -translate-x-1/2 text-3xl 2xl:text-4xl",
};

const FRANJAS = [
  { nombre: "Alarma", de: TOPE, a: 1.7, fondo: "rgba(255,90,77,.26)", letra: "#ffb3ad" },
  { nombre: "Precaución", de: 1.7, a: 0.9, fondo: "rgba(255,213,0,.16)", letra: "#ffe875" },
  { nombre: "Bueno", de: 0.9, a: (1 - 100 / ALTO) * TOPE, fondo: "rgba(61,220,132,.17)", letra: "#8ff0b8" },
];

export default function Historial({ activa }: { activa: boolean }) {
  return (
    <div className="flex h-full flex-col">
      <div className="relative px-5 pt-5 lg:px-6">
        <Image src="/images/idap/idap-bco.png" alt="IDAP" width={1632} height={486} sizes="8rem" className="h-7 w-auto 2xl:h-9" />
        <p className="mt-3 text-[1.35rem] font-extrabold leading-[1.1] tracking-tight text-white min-[110rem]:text-3xl">{HALLAZGO.equipo}</p>
        <p className="mt-1 text-base text-white/80">Vibraciones, lado acoplado</p>
        <p className={`absolute right-5 top-5 text-right text-base font-bold leading-tight text-white transition-opacity duration-500 motion-reduce:transition-none lg:right-6 2xl:text-xl ${activa ? "" : "lg:opacity-0"}`}>
          <span className="max-lg:hidden">Estado en la ruta 6</span>
          <span className="block rounded-[4px] px-3 py-1 text-center text-lg font-extrabold text-[#04240f] lg:mt-1.5 lg:text-xl 2xl:text-2xl" style={{ background: "#3ddc84" }}>
            Bueno
          </span>
        </p>
      </div>

      <div className="relative min-h-0 flex-1">
        <div className="absolute inset-y-0 right-0 w-full pt-14 lg:w-[50cqw]">
          <div className="relative h-full">
            {FRANJAS.map((f) => (
              <div key={f.nombre} className="absolute inset-x-0 border-t border-white/15" style={{ top: `${y(f.de)}%`, height: `${y(f.a) - y(f.de)}%`, background: f.fondo }}>
                <span className={`absolute left-5 top-1.5 text-sm font-bold transition-opacity duration-500 motion-reduce:transition-none lg:left-6 2xl:text-base ${activa ? "" : "lg:opacity-0"}`} style={{ color: f.letra }}>
                  {f.nombre}
                </span>
              </div>
            ))}
            <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <path d={`M${puntos.slice(0, 5).join("L")}`} fill="none" stroke="#fff" strokeWidth="3.5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
              <path d={`M${puntos.slice(4).join("L")}`} fill="none" stroke="#fff" strokeWidth="3.5" strokeDasharray="7 6" vectorEffect="non-scaling-stroke" />
            </svg>
            {RUTAS.map((g, i) => {
              const fuerte = i === 4;
              return (
                <div key={i} className="absolute" style={{ left: `${X[i]}%`, top: `${y(g)}%` }}>
                  <span
                    className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-[#0d1a38] ${fuerte ? "h-7 w-7" : "h-5 w-5"}`}
                    style={{ background: color(g) }}
                    aria-hidden="true"
                  />
                  {(i === 3 || i === 4) && (
                    <span className={`absolute whitespace-nowrap font-extrabold leading-none text-white transition-opacity duration-500 motion-reduce:transition-none ${VALOR[i]} ${i === 3 && !activa ? "lg:opacity-0" : ""}`}>
                      {g} g
                    </span>
                  )}
                  {i === 5 && (
                    <span className="absolute right-5 -top-2.5 whitespace-nowrap text-right text-base font-bold leading-tight text-[#8ff0b8] 2xl:text-lg">
                      <span className="block text-xl font-extrabold leading-none text-white 2xl:text-2xl">{g} g</span>
                      Rodamiento nuevo
                    </span>
                  )}
                </div>
              );
            })}
            {RUTAS.map((_, i) => (
              <span key={i} className={`absolute bottom-full mb-2 -translate-x-1/2 whitespace-nowrap text-sm font-bold 2xl:text-base ${i === 4 ? "text-secondary" : "text-white/80"}`} style={{ left: `${X[i]}%` }}>
                Ruta {i + 1}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

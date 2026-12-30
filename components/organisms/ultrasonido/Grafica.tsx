import type { MotorUltra, ServiceUltrasonido } from "@/types/servicio";
import { ATIENDE } from "./cuentas";
import css from "./ultrasonido.module.css";

/** Aire arriba de la columna más alta. */
const AIRE = 1.1;

/** Una columna por disparo, desde cero. La que ya no baja se queda en marino. */
export default function Grafica({ rodamiento, motor, van, className = "" }: { rodamiento: ServiceUltrasonido["juego"]["rodamiento"]; motor: MotorUltra; van: number; className?: string }) {
  const { estados } = motor;
  const hasta = Math.max(...estados.map((e) => e.nivel)) * AIRE;
  const normal = parseInt(rodamiento.normal.replace(/\D/g, ""), 10);
  return (
    <div className={`flex flex-col border-2 border-primary bg-white p-1.5 lg:p-3 ${className}`}>
      <p className="text-sm font-bold leading-none lg:text-base lg:leading-tight">{rodamiento.grafica}</p>
      <div className="relative mt-3 flex-1 border-b-2 border-primary lg:mt-6" aria-hidden="true">
        <div className="absolute inset-0 grid items-end gap-1 px-0.5 lg:gap-2.5 lg:px-1.5" style={{ gridTemplateColumns: `repeat(${Math.max(estados.length, 4)}, minmax(0, 1fr))` }}>
          {estados.map((e, i) => {
            const [hay, aqui] = [i <= van, e.pide && e.nivel <= ATIENDE.rodamiento];
            return (
              <div key={e.disparos} className={`${css.columna} relative ${e.nivel > ATIENDE.rodamiento ? "bg-secondary" : aqui ? "bg-primary" : "bg-[#7ba6c0]"}`} style={{ height: hay ? `${(e.nivel / hasta) * 100}%` : 0 }}>
                {hay && <span className="absolute inset-x-0 bottom-full text-center text-sm font-extrabold leading-none tabular-nums lg:pb-0.5 lg:text-base lg:leading-none">{e.nivel}</span>}
                {hay && aqui && (
                  <svg viewBox="0 0 20 20" className="absolute inset-x-0 bottom-0.5 mx-auto w-4 max-w-full lg:bottom-1.5 lg:w-6">
                    <path d="M4 10.5L8.4 15L16.4 5.4" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </div>
            );
          })}
        </div>
        <div className="absolute inset-x-0 border-t-2 border-dashed border-primary" style={{ bottom: `${(normal / hasta) * 100}%` }} />
      </div>
      <p className="mt-1 flex items-center gap-1.5 whitespace-nowrap text-sm font-medium leading-none lg:mt-2">
        <span aria-hidden="true" className="w-4 border-t-2 border-dashed border-primary lg:w-6" />
        {rodamiento.normal}
      </p>
    </div>
  );
}

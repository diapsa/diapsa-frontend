import type { KeyboardEvent, ReactNode } from "react";
import { NBSP } from "../../ultrasonido/textos";
import idap from "../idap.module.css";

/** Además de lo de siempre, ninguna "y", "o" o "a" se queda sola al final del renglón, ni la letra de una bomba al principio. */
export const junta = (t: string) =>
  NBSP(t)
    .replace(/ ([yoa]) /g, " $1\u00a0")
    .replace(/bomba ([AB])/g, "bomba\u00a0$1");

const PASO: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

/** Flechas, Inicio y Fin para recorrer un grupo de botones y abrir cada uno. */
export const flechas = (e: KeyboardEvent<HTMLElement>) => {
  const botones = [...e.currentTarget.querySelectorAll<HTMLButtonElement>("button:not(:disabled)")];
  const aqui = botones.indexOf(document.activeElement as HTMLButtonElement);
  const paso = PASO[e.key];
  if (aqui < 0 || (!paso && e.key !== "Home" && e.key !== "End")) return;
  e.preventDefault();
  const sigue = botones[e.key === "Home" ? 0 : e.key === "End" ? botones.length - 1 : (aqui + paso + botones.length) % botones.length];
  sigue.focus();
  sigue.click();
};

/** Todas las opciones comparten lugar y la más alta aparta el espacio: nada brinca al cambiar. */
export function Aparta({ opciones, abierta, className = "" }: { opciones: ReactNode[]; abierta: number; className?: string }) {
  return (
    <div className={`grid grid-cols-[minmax(0,1fr)] ${className}`}>
      {opciones.map((o, i) => (
        <div key={i} aria-hidden={i !== abierta} className={`col-start-1 row-start-1 min-w-0 ${i === abierta ? idap.entra : "invisible"}`}>
          {o}
        </div>
      ))}
    </div>
  );
}

export const Frase = ({ grande, texto }: { grande: string; texto: string }) => (
  <>
    <p className="text-balance text-[1.6875rem] font-extrabold leading-[1.02] tracking-[-.035em] sm:text-4xl sm:leading-none xl:text-[2.75rem] xl:leading-none">{junta(grande)}</p>
    <p className="mt-1.5 text-pretty text-base leading-[1.3] sm:text-xl sm:leading-snug xl:mt-2.5 xl:text-[1.1875rem]">{junta(texto)}</p>
  </>
);

/** Dos opciones pegadas, como las de la pantalla. */
export function Interruptor({ aria, opciones, abierta, alTocar }: { aria: string; opciones: string[]; abierta: number; alTocar: (i: number) => void }) {
  return (
    <div role="group" aria-label={aria} onKeyDown={flechas} className="flex shrink-0">
      {opciones.map((o, i) => (
        <button
          key={o}
          type="button"
          aria-pressed={i === abierta}
          onClick={() => alTocar(i)}
          className={`relative min-h-11 cursor-pointer whitespace-nowrap border-2 border-primary px-3 text-base font-bold leading-none transition-colors first:rounded-l-xs last:-ml-0.5 last:rounded-r-xs focus-visible:z-10 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-secondary-dark sm:px-5 sm:text-lg ${i === abierta ? "bg-primary text-white" : "bg-white hover:bg-[#dfe9f0]"}`}
        >
          {o}
        </button>
      ))}
    </div>
  );
}

/** Lo de arriba de cada pantalla: la frase, su nombre y su interruptor. En celular el nombre se omite cuando la pantalla ya lo dice. */
export function Cabeza({ frases, abierta, titulo, sobra = false, children }: { frases: { grande: string; texto: string }[]; abierta: number; titulo?: ReactNode; sobra?: boolean; children?: ReactNode }) {
  return (
    <div className="mb-3 grid gap-x-8 gap-y-3 sm:mb-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
      <Aparta abierta={abierta} opciones={frases.map((f) => <Frase key={f.grande} grande={f.grande} texto={f.texto} />)} />
      {titulo && (
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-2 lg:flex-col lg:items-end">
          <div className={`text-base font-extrabold leading-tight tracking-tight sm:text-xl sm:leading-tight lg:text-right ${sobra ? "max-sm:sr-only" : ""}`}>{titulo}</div>
          {children}
        </div>
      )}
    </div>
  );
}

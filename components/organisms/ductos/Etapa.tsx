import datos from "@/data/seguridad-de-ductos.json";

/**
 * Lo que DIAPSA ya hace y lo que se prueba en el tramo, siempre con las mismas
 * palabras. Se distinguen por relleno, borde y signo, no solo por color, y van
 * redondas para que no parezcan botones.
 * `claro`: va sobre azul.
 */
export default function Etapa({ de, claro = false, className = "" }: { de: "hoy" | "prueba"; claro?: boolean; className?: string }) {
  const hoy = de === "hoy";
  return (
    <p
      className={`inline-flex min-h-8 max-w-full items-center gap-2 rounded-full border-2 px-3 py-1 text-base font-bold leading-tight max-[22rem]:gap-1.5 max-[22rem]:rounded-3xl max-[22rem]:px-2 max-[22rem]:text-sm max-[22rem]:tracking-[-.02em] ${hoy ? `bg-primary text-white ${claro ? "border-white" : "border-primary"}` : "border-dashed border-secondary bg-white text-primary"} ${className}`}
    >
      <svg viewBox="0 0 24 24" className="h-4.5 w-4.5 shrink-0" aria-hidden="true">
        <path d={hoy ? "M4 12.8l5.4 5.4L20.4 6.4" : "M12 5a7 7 0 1 1 0 14 7 7 0 0 1 0-14z"} fill="none" stroke={hoy ? "var(--secondary)" : "currentColor"} strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {datos.etapas[de]}
    </p>
  );
}

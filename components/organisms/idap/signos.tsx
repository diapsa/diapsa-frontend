import { ESTADOS, type Estado } from "./estados";

/** Cada estado tiene su figura además de su color: octágono, triángulo, rombo y círculo. */
const FIGURA: Record<Estado, { forma: string; dentro: string; fondo: string; trazo: string }> = {
  alarma: { forma: "M8 2.5h8L21.5 8v8L16 21.5H8L2.5 16V8z", dentro: "M12 7v6M12 16.6v.1", fondo: "#d11f2d", trazo: "#fff" },
  precaucion: { forma: "M12 2.6L22.2 20.6H1.8z", dentro: "M12 9v5M12 17.2v.1", fondo: "#ffd60a", trazo: "#1c1600" },
  observacion: { forma: "M12 1.8L22.2 12L12 22.2L1.8 12z", dentro: "M12 7.6v5.2M12 16.2v.1", fondo: "#f59e0b", trazo: "#1c1600" },
  bueno: { forma: "M12 2.2a9.8 9.8 0 1 0 0 19.6 9.8 9.8 0 0 0 0-19.6z", dentro: "M7.4 12.4l3.2 3.2 6-6.6", fondo: "#15803d", trazo: "#fff" },
};
const FONDO: Record<Estado, string> = { alarma: "bg-[#c81e2b] text-white", precaucion: "bg-[#ffd60a] text-[#1c1600]", observacion: "bg-[#f7a823] text-[#1c1600]", bueno: "bg-[#15803d] text-white" };

/** La figura suelta, para usarla dentro de otro SVG de 24 por 24. */
export const Figura = ({ de }: { de: Estado }) => {
  const f = FIGURA[de];
  const oscuro = f.trazo !== "#fff";
  return (
    <>
      <path d={f.forma} fill={f.fondo} stroke={oscuro ? "#5b4300" : f.fondo} strokeWidth={oscuro ? 1.4 : 1} strokeLinejoin="round" />
      <path d={f.dentro} fill="none" stroke={f.trazo} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </>
  );
};

export const Signo = ({ de, className = "h-5 w-5" }: { de: Estado; className?: string }) => (
  <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} aria-hidden="true">
    <Figura de={de} />
  </svg>
);

/** Figura y palabra sobre el color del estado. */
export const Sello = ({ de, className = "" }: { de: Estado; className?: string }) => (
  <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-xs px-2 py-1 text-base font-bold leading-none ${FONDO[de]} ${className}`}>
    <svg viewBox="0 0 24 24" className="h-4.5 w-4.5 shrink-0" aria-hidden="true">
      <path d={FIGURA[de].forma} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
      <path d={FIGURA[de].dentro} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
    {ESTADOS[de]}
  </span>
);

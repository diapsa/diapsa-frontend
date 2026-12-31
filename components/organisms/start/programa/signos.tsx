import type { ReactNode } from "react";

export type Marca = "bien" | "falta" | "precaucion" | "pendiente";
const DIBUJO: Record<Marca, ReactNode> = {
  bien: (
    <>
      <circle cx="12" cy="12" r="10" fill="#15703f" />
      <path d="M7.2 12.4l3.3 3.3 6.3-6.9" stroke="#fff" strokeWidth="2.8" />
    </>
  ),
  precaucion: (
    <>
      <path d="M12 2.6L22.4 20.8H1.6z" fill="#ffd60a" stroke="#4a3700" strokeWidth="1.6" />
      <path d="M12 9v5M12 17.3v.1" stroke="#1c1600" strokeWidth="2.6" />
    </>
  ),
  pendiente: (
    <>
      <circle cx="12" cy="12" r="9.6" fill="#fff" stroke="#002e46" strokeWidth="2.4" />
      <path d="M12 6.8V12l3.6 2.4" stroke="#002e46" strokeWidth="2.4" />
    </>
  ),
  falta: (
    <>
      <circle cx="12" cy="12" r="9.6" fill="#fff" stroke="#a04f00" strokeWidth="2.6" />
      <path d="M12 7v5.6M12 16.6v.1" stroke="#a04f00" strokeWidth="2.8" />
    </>
  ),
};

/** Cada estado con su figura; la palabra va siempre al lado. */
export const Signo = ({ de, className = "h-5 w-5" }: { de: Marca; className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" strokeLinecap="round" strokeLinejoin="round" className={`shrink-0 ${className}`} aria-hidden="true">
    {DIBUJO[de]}
  </svg>
);

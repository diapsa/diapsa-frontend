import Link from "next/link";
import type { DudaAlPie } from "@/types/servicio";

const COLUMNAS = ["", "", "lg:grid-cols-2", "lg:grid-cols-3", "lg:grid-cols-2"];

/** Las dudas cortas que cierran un apartado, una junto a la otra. */
export default function Dudas({ dudas, claro = false }: { dudas: DudaAlPie[]; claro?: boolean }) {
  return (
    <div className={`grid gap-x-12 gap-y-3 border-t pt-4 text-base leading-snug lg:text-[1.0625rem] ${COLUMNAS[dudas.length] ?? ""} ${claro ? "border-white/25 text-white" : "border-primary/20 text-primary"}`}>
      {dudas.map((d) => (
        <p key={d.pregunta}>
          <strong className="font-extrabold">{d.pregunta}</strong> {d.texto}{" "}
          {d.enlace && (
            <Link href={d.enlace.href} prefetch={false} className={`inline-block font-bold underline decoration-secondary decoration-2 underline-offset-4 ${claro ? "hover:text-secondary" : "hover:text-secondary-dark"}`}>
              {d.enlace.texto}
            </Link>
          )}
        </p>
      ))}
    </div>
  );
}

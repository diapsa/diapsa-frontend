import type { ServiceRemoto } from "@/types/servicio";

/** Sin botones que tocar, las cinco alarmas en lista. */
export default function SinJs({ guardia: g, titulo }: { guardia: ServiceRemoto["guardia"]; titulo: string }) {
  return (
    <>
      <h3 className="mt-6 text-2xl font-extrabold tracking-tight">{titulo}</h3>
      <ol className="mt-3 grid gap-5 text-lg leading-snug lg:grid-cols-2">
        {g.alarmas.map((a) => (
          <li key={a.id} className="border-t-2 border-white/60 pt-3">
            {a.hora}, {a.equipo}. {a.midio}
            <strong className="block text-2xl font-extrabold tracking-tight text-secondary">{a.grande}</strong>
            {a.como} {a.hizo}
          </li>
        ))}
      </ol>
      <p className="mt-5 text-2xl font-extrabold">{g.final.grande}</p>
    </>
  );
}

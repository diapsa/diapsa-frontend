import T from "./textos.json";

/** Sin botones que tocar: la foto que abre y las ocho frases, por momento. */
export default function SinJs() {
  const abre = T.abre as keyof typeof T.fotos;
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/images/diapsa-start/formacion/${abre}.webp`} alt={T.fotos[abre].alt} width={625} height={489} className="mt-5 w-full max-w-2xl" />
      {T.grupos.map((g) => (
        <div key={g.nombre} className="mt-6">
          <h3 className="text-2xl font-extrabold tracking-tight">{g.nombre}</h3>
          <ul className="mt-3 grid gap-5 text-lg leading-snug lg:grid-cols-2">
            {g.fotos.map((id) => {
              const f = T.fotos[id as keyof typeof T.fotos];
              return (
                <li key={id} className="border-t-2 border-primary pt-3">
                  <strong className="block text-xl font-extrabold tracking-tight">{f.titulo}</strong>
                  {f.texto}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </>
  );
}

import { PREGUNTAS, TEXTOS } from "./datos";

/** Sin botones que tocar, las cuatro preguntas con su respuesta. */
export default function SinJs() {
  return (
    <>
      <p className="mt-4 text-lg font-bold">{TEXTOS.preguntas.sin_javascript}</p>
      <ul className="mt-4 grid gap-6 text-lg leading-snug lg:grid-cols-2">
        {PREGUNTAS.map((q) => (
          <li key={q.id} className="border-t-2 border-primary pt-3">
            {q.pregunta}
            <strong className="block text-2xl font-extrabold tracking-tight">{q.grande}</strong>
            {q.texto}
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm">{TEXTOS.preguntas.rotulo}</p>
    </>
  );
}

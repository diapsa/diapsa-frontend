/**
 * Pregunta
 * Una pregunta frecuente que se abre con un clic, sin JavaScript. En su propio
 * archivo porque la usan varias páginas de servicio y no deben cargar las demás
 * piezas de Alineación y Balanceo.
 */
const Pregunta = ({ question, answer }: { question: string; answer: string }) => (
  <details className="group/p">
    <summary className="flex min-h-13 cursor-pointer list-none items-center justify-between gap-4 py-2.5 text-lg font-bold leading-snug text-primary focus-visible:outline-3 focus-visible:outline-secondary [&::-webkit-details-marker]:hidden">
      {question}
      <span aria-hidden="true" className="shrink-0 text-2xl font-extrabold leading-none text-secondary-dark transition-transform duration-200 group-open/p:rotate-45">
        +
      </span>
    </summary>
    <p className="pb-5 text-base leading-relaxed text-gray-700 lg:text-lg">{answer}</p>
  </details>
);

export default Pregunta;

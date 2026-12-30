/** Pegada a la mesa y siempre a la vista: juntar reportes no le quita la urgencia a una alarma. */
export default function Seguridad({ fuerte, texto }: { fuerte: string; texto: string }) {
  return (
    <p className="border-2 border-t-0 border-primary bg-[#fff0d3] px-3 py-3 text-pretty text-lg leading-snug max-lg:-mx-3 lg:px-5">
      <strong className="font-extrabold tracking-tight lg:text-xl lg:leading-snug">{fuerte}</strong> {texto}
    </p>
  );
}

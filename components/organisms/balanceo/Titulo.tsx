/**
 * Título de apartado. Sobre marino, la segunda parte va en naranja; sobre
 * fondo claro el naranja no se lee, así que va en marino con subrayado naranja.
 */
export default function Titulo({ id, titulo, resalte, claro = false }: { id: string; titulo: string; resalte: string; claro?: boolean }) {
  return (
    <h2 id={id} className={`text-[2.1rem] font-extrabold uppercase tracking-[-.025em] lg:text-[clamp(2.5rem,3.6vw,3.5rem)] ${claro ? "leading-[.98] text-white" : "leading-[1.12] text-primary"}`}>
      {titulo}{" "}
      <span className={claro ? "text-secondary" : "box-decoration-clone bg-[linear-gradient(var(--secondary),var(--secondary))] bg-[length:100%_.12em] bg-[position:0_96%] bg-no-repeat"}>{resalte}</span>
    </h2>
  );
}

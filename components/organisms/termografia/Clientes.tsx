import Image from "next/image";
import { CON_LOGO } from "../balanceo/Prueba";

/** Quién ya mide, al pie del informe. En celular los logotipos se deslizan. */
export default function Clientes({ titulo }: { titulo: string }) {
  return (
    <div className="mt-6 items-center gap-x-10 border-t border-primary/20 pt-5 lg:grid lg:grid-cols-[9.5rem_minmax(0,1fr)]">
      <p className="text-base font-bold leading-tight lg:text-lg lg:leading-tight">{titulo}</p>
      <ul tabIndex={0} aria-label={titulo} className="mt-3 grid items-center gap-y-3 focus-visible:outline-3 focus-visible:outline-primary max-lg:-mx-5 max-lg:auto-cols-[5.5rem] max-lg:grid-flow-col max-lg:grid-rows-2 max-lg:gap-x-5 max-lg:overflow-x-auto max-lg:px-5 max-lg:pb-3 lg:mt-0 lg:grid-cols-9 lg:gap-x-6">
        {CON_LOGO.map((c) => (
          <li key={c.name} className="flex justify-center">
            <Image src={c.logo} alt={c.name} width={120} height={40} className="h-8 w-auto max-w-full object-contain opacity-60 brightness-0 lg:h-9" />
          </li>
        ))}
      </ul>
    </div>
  );
}

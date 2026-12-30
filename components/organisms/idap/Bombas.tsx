import Image from "next/image";
import { Signo } from "./signos";
import css from "./idap.module.css";

/** Las dos bombas del ejemplo. La B lleva el estado de la pregunta abierta y la A siempre está bien. */
export default function Bombas({ alarma }: { alarma: boolean }) {
  return (
    <div className="relative" aria-hidden="true">
      <Image src="/images/servicios/idap/par-de-bombas.webp" alt="" width={720} height={598} sizes="22rem" className="h-auto w-full" />
      {alarma && <span className={css.anillo} />}
      <span className={`${css.letra} left-[13%] top-[27%]`}>
        <Signo de={alarma ? "alarma" : "bueno"} className="h-6 w-6" />B
      </span>
      <span className={`${css.letra} left-[36%] top-[8%]`}>
        <Signo de="bueno" className="h-6 w-6" />A
      </span>
    </div>
  );
}

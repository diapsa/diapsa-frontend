import type { ServiceUltrasonido } from "@/types/servicio";
import Aire from "./Aire";
import Franjas from "./Franjas";
import Grafica from "./Grafica";
import { Disparos, ListaFugas, Puertas } from "./Lados";
import { Respuesta } from "./Lectura";
import Rodamiento from "./Rodamiento";
import Tablero from "./Tablero";
import { pon } from "./textos";

/** Sin JavaScript no hay detector que mover: las cuatro respuestas se leen seguidas, cada una con su dibujo ya terminado. */
export default function SinJs({ juego }: { juego: ServiceUltrasonido["juego"] }) {
  const { aire, rodamiento, tablero } = juego;
  const fugas = aire.puntos.filter((p) => p.hacer).sort((a, b) => b.nivel - a.nivel);
  const [primera, puerta] = [fugas[0], tablero.puertas[1]];
  const casos = [
    {
      nombre: aire.nombre,
      dibujo: <Aire id="us-na" x={primera.x} nivel={primera.nivel / 60} alto halladas={fugas.map((f) => f.id)} alt={pon(aire.alt, "lugar", primera.nombre)} />,
      respuesta: <Respuesta estado={aire.estados[3]} />,
      lado: <ListaFugas aire={aire} orden={fugas} />,
    },
    ...rodamiento.motores.map((motor) => {
      const van = motor.id === "motor3" ? 4 : 2;
      const e = motor.estados[van];
      return {
        nombre: `${rodamiento.nombre}. ${motor.nombre}`,
        dibujo: (
          <div className="relative">
            <Rodamiento id={`us-n${motor.id}`} disparos={van} nivel={e.nivel} normal={20} danado={motor.id === "motor8"} revela aprieta={false} alto={e.nivel > 24} alt={pon(rodamiento.alt, "n", van)} />
            <Grafica rodamiento={rodamiento} motor={motor} van={van} className="absolute bottom-[42%] left-[52%] right-[1.5%] top-[2.5%]" />
          </div>
        ),
        respuesta: <Respuesta estado={e} enlace={e.enlace} sigue={e.sigue} />,
        lado: <Disparos rodamiento={rodamiento} motor={motor} van={van} />,
      };
    }),
    {
      nombre: tablero.nombre,
      dibujo: <Tablero id="us-nt" x={puerta.x} nivel={puerta.nivel} alto oida libranza={false} alt={pon(tablero.alt, "lugar", puerta.nombre)} />,
      respuesta: <Respuesta estado={tablero.estados[1]} />,
      lado: <Puertas tablero={tablero} oidas={tablero.puertas.map((p) => p.id)} />,
    },
  ];
  return (
    <div className="mt-6 grid gap-8 lg:grid-cols-2">
      {casos.map((c) => (
        <div key={c.nombre} className="border-2 border-primary">
          <h3 className="px-5 py-3 text-2xl font-extrabold tracking-tight">{c.nombre}</h3>
          <div className="overflow-hidden bg-[#e8f1f8]">{c.dibujo}</div>
          <div className="bg-primary px-5 py-4 text-white">{c.respuesta}</div>
          <div className="px-5 py-4">{c.lado}</div>
        </div>
      ))}
      <div className="grid gap-3 lg:col-span-2">
        {(["aire", "rodamiento", "tablero"] as const).map((id) => (
          <Franjas key={id} juego={juego} id={id} />
        ))}
      </div>
    </div>
  );
}

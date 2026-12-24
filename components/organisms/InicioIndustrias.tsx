import datos from "@/data/industrias.json";
import detalles from "@/data/inicio-industrias.json";
import { getIndustria } from "@/lib/industrias";
import IndustriasVisor, { type FichaIndustria } from "@/components/organisms/IndustriasVisor";

/**
 * InicioIndustrias
 * Las industrias que atiende DIAPSA. Hasta el 2026-12-23 eran once pastillas
 * iguales; Emiliano pidió mejorarlo. Ahora cada giro enseña su foto, sus
 * equipos críticos y qué los vigila en línea, y todo lleva a su página.
 *
 * El nombre y el orden salen de data/industrias.json, la foto de la página de
 * cada industria (lib/industrias.ts) y lo demás de data/inicio-industrias.json.
 * El id "industrias" lo usan las migas de las páginas de industria.
 */

const FICHAS: FichaIndustria[] = datos.industrias.flatMap(({ nombre, slug }) => {
  const foto = getIndustria(slug)?.hero.foto;
  const detalle = (detalles as unknown as Record<string, Pick<FichaIndustria, "equipos" | "enLinea">>)[slug];
  return foto && detalle ? [{ nombre, slug, foto, equipos: detalle.equipos, enLinea: detalle.enLinea }] : [];
});

export default function InicioIndustrias() {
  return (
    <section id="industrias" className="w-full scroll-mt-24 bg-white py-12 lg:py-16" aria-labelledby="inicio-industrias">
      <div className="mx-auto max-w-7xl px-6">
        <h2 id="inicio-industrias" className="text-3xl font-extrabold leading-tight text-primary lg:text-4xl">
          CONOCEMOS <span className="text-secondary">TU INDUSTRIA</span>
        </h2>
        <p className="mt-2 max-w-2xl text-lg leading-relaxed text-tertiary">
          Cada giro tiene sus equipos críticos y sus modos de falla. Entra al tuyo.
        </p>
        <IndustriasVisor fichas={FICHAS} />
      </div>
    </section>
  );
}

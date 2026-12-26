import datos from "@/data/industrias.json";
import detalles from "@/data/inicio-industrias.json";
import { getIndustria } from "@/lib/industrias";

/**
 * Los once giros con su foto y sus equipos críticos. Los usan la portada
 * (InicioIndustrias) y Monitoreo de Condición (MosaicoIndustrias). El nombre y
 * el orden salen de data/industrias.json, la foto de la página de cada
 * industria (lib/industrias.ts) y los equipos de data/inicio-industrias.json.
 */
export type FichaIndustria = { nombre: string; slug: string; foto: string; equipos: string[] };

export const FICHAS_INDUSTRIA: FichaIndustria[] = datos.industrias.flatMap(({ nombre, slug }) => {
  const foto = getIndustria(slug)?.hero.foto?.src;
  const equipos = (detalles as unknown as Record<string, { equipos: string[] }>)[slug]?.equipos;
  return foto && equipos ? [{ nombre, slug, foto, equipos }] : [];
});

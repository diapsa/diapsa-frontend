/**
 * Qué servicios de monitoreo de condición revisan cada tipo de equipo, para
 * el selector de /servicios/monitoreo-condicion.
 *
 * No es una lista libre: cada cruce sale de "cobertura.equipos" en el JSON
 * del servicio (data/servicios). Arco eléctrico y tierras no traen esa lista;
 * su cruce sale de su propia página (tableros y subestaciones; red de tierras
 * de la subestación). Si cambia la cobertura de un servicio, cambia aquí.
 */
export type EquipoCondicion = { id: string; nombre: string; servicios: string[] };

export const EQUIPOS_CONDICION: EquipoCondicion[] = [
  { id: "motores", nombre: "Motores eléctricos", servicios: ["vibraciones-mecanicas", "alineacion-balanceo", "analisis-de-ultrasonido", "termografia-infrarroja", "diagnostico-de-maquinaria"] },
  { id: "bombas", nombre: "Bombas", servicios: ["vibraciones-mecanicas", "alineacion-balanceo", "analisis-de-ultrasonido", "analisis-de-aceite", "diagnostico-de-maquinaria"] },
  { id: "ventiladores", nombre: "Ventiladores", servicios: ["vibraciones-mecanicas", "alineacion-balanceo", "diagnostico-de-maquinaria"] },
  { id: "compresores", nombre: "Compresores", servicios: ["vibraciones-mecanicas", "alineacion-balanceo", "analisis-de-ultrasonido", "analisis-de-aceite", "diagnostico-de-maquinaria"] },
  { id: "reductores", nombre: "Reductores", servicios: ["vibraciones-mecanicas", "alineacion-balanceo", "analisis-de-aceite", "diagnostico-de-maquinaria"] },
  { id: "tableros", nombre: "Tableros", servicios: ["termografia-infrarroja", "calidad-de-energia", "arco-electrico", "analisis-de-ultrasonido"] },
  { id: "subestaciones", nombre: "Subestaciones", servicios: ["termografia-infrarroja", "termografia-con-drones", "analisis-de-ultrasonido", "calidad-de-energia", "tierras-fisicas", "arco-electrico"] },
  { id: "transformadores", nombre: "Transformadores", servicios: ["analisis-de-aceite", "termografia-infrarroja", "analisis-de-ultrasonido", "calidad-de-energia"] },
  { id: "vapor", nombre: "Aire y vapor", servicios: ["analisis-de-ultrasonido", "termografia-infrarroja"] },
  { id: "solares", nombre: "Paneles solares", servicios: ["termografia-con-drones"] },
];

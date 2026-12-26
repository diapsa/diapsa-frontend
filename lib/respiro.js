/**
 * Armar una escena 3D sin trabar la página. Las escenas grandes llaman a
 * `respiro()` entre equipo y equipo: si ya llevan más de 8 ms seguidos, le
 * devuelven el turno al navegador (para que siga el desplazamiento o el toque)
 * y continúan después. Regresa true si la escena ya no se necesita.
 */
export function crearRespiro(cancelada) {
  let desde = performance.now();
  return async () => {
    if (performance.now() - desde > 8) {
      await (globalThis.scheduler?.yield ? globalThis.scheduler.yield() : new Promise((r) => setTimeout(r)));
      desde = performance.now();
    }
    return Boolean(cancelada && cancelada());
  };
}

/**
 * `renderer.compile` por partes: un material a la vez y con respiros. En la
 * versión de three del sitio (r128) la compilación detiene la página, y hacerla
 * toda junta es el tirón más largo al montar una escena. A cada llamada se le
 * da la escena completa (sus luces y sombras definen el sombreador), pero con
 * un solo objeto que recorrer. Regresa true si la escena ya no se necesita.
 */
export async function compilarPorPartes(renderer, scene, camera, respiro) {
  const vistos = new Set(), pendientes = [];
  scene.traverse((o) => {
    if (!o.material) return;
    const nuevos = [].concat(o.material).filter((m) => !vistos.has(m.uuid + Boolean(o.isInstancedMesh)));
    if (!nuevos.length) return;
    nuevos.forEach((m) => vistos.add(m.uuid + Boolean(o.isInstancedMesh)));
    pendientes.push(o);
  });
  for (const o of pendientes) {
    const vista = Object.create(scene);
    vista.traverse = (f) => f(o);
    renderer.compile(vista, camera);
    if (await respiro()) return true;
  }
  return false;
}

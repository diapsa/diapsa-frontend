/** true si WebGL no tiene tarjeta de video detrás (o no hay WebGL). */
export function webglPorSoftware(): boolean {
  try {
    const c = document.createElement("canvas");
    // Con esta opción el navegador niega el contexto si dibujaría por software.
    const gl = c.getContext("webgl", { failIfMajorPerformanceCaveat: true });
    if (!gl) return true;
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const nombre = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(nombre);
  } catch {
    return true;
  }
}

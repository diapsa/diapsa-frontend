/**
 * El taller donde se arman las máquinas de la planta 3D de
 * /servicios/monitoreo-continuo: materiales, piezas y su contorno.
 *
 * Cada máquina junta todas sus piezas en tres mallas (pintura, metal y hule)
 * con el color en los vértices, más una de contorno en marino. Así la planta
 * completa se dibuja con unas cuantas llamadas y no con cientos.
 *
 * `res`, el tamaño del lienzo que comparten todas, puede traer `fondo`, `tinta`,
 * `ambiente` y `tonos` (un color por otro) para otra luz; sin ellos queda la de día.
 */
import { BackSide, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, Color, CylinderGeometry, Group, LatheGeometry, LineCurve3, Matrix4, Mesh, MeshStandardMaterial, QuadraticBezierCurve3, ShaderMaterial, SphereGeometry, TubeGeometry, Vector2, Vector3 } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export const NARANJA = 0xfc9f01;
export const C = {
  motor: 0x33779f,
  claro: 0xb9cad5,
  medio: 0x93abbb,
  oscuro: 0x49667b,
  marino: 0x123f5a,
  concreto: 0xd8e0e6,
  hule: 0x2b3a45,
  porcelana: 0xeef2f4,
  tablero: 0xdbe4ea,
  sensor: NARANJA,
};
/** El fondo de la caja donde vive la planta. Lo que se atenúa se acerca a él. */
export const FONDO = 0xdfe9f0;

export const lineal = (hex) => new Color(hex).convertSRGBToLinear();

/* ---------- geometrías ---------- */
export const caja = (w, h, d) => new BoxGeometry(w, h, d);
/** Caja de cantos redondos, para láminas y carcasas. */
export const canto = (w, h, d, r = 0.04) => new RoundedBoxGeometry(w, h, d, 1, r);
export const cil = (r, h, s = 20, r2 = r) => new CylinderGeometry(r2, r, h, s, 1);
export const bola = (r, s = 14) => new SphereGeometry(r, s, Math.round(s * 0.7));
export const torno = (perfil, s = 32) => new LatheGeometry((perfil[0][1] > perfil[perfil.length - 1][1] ? [...perfil].reverse() : perfil).map(([x, y]) => new Vector2(x, y)), s);
/** Lo que se hizo de pie sobre Y queda acostado sobre X. */
export const acuesta = (g) => g.rotateZ(-Math.PI / 2);
/** Lo que se hizo de pie sobre Y queda viendo hacia Z. */
export const deFrente = (g) => g.rotateX(Math.PI / 2);

/** Tubería por una lista de puntos, con codos de radio `rc`. */
export function tubo(puntos, r, rc = r * 2.2, s = 16) {
  const p = puntos.map((q) => new Vector3(...q));
  const tramos = [];
  let desde = p[0];
  for (let i = 1; i < p.length; i++) {
    const ultimo = i === p.length - 1;
    const va = p[i].clone().sub(p[i - 1]).normalize();
    const hasta = ultimo ? p[i] : p[i].clone().addScaledVector(va, -rc);
    tramos.push(new TubeGeometry(new LineCurve3(desde, hasta), 1, r, s));
    if (!ultimo) {
      const sigue = p[i].clone().addScaledVector(p[i + 1].clone().sub(p[i]).normalize(), rc);
      tramos.push(new TubeGeometry(new QuadraticBezierCurve3(hasta, p[i], sigue), 8, r, s));
      desde = sigue;
    }
  }
  return tramos;
}

/** Normales suaves en lo curvo y firmes en las aristas. */
function suaviza(geo, tope = Math.cos((38 * Math.PI) / 180)) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  const pos = g.attributes.position.array;
  const n = pos.length / 3;
  const caras = new Float32Array(pos.length);
  const donde = new Map();
  const [a, b, c] = [new Vector3(), new Vector3(), new Vector3()];
  for (let i = 0; i < n; i += 3) {
    a.fromArray(pos, i * 3);
    b.fromArray(pos, i * 3 + 3).sub(a);
    c.fromArray(pos, i * 3 + 6).sub(a);
    b.cross(c);
    const largo = b.length() || 1;
    for (let k = 0; k < 3; k++) {
      caras.set([b.x / largo, b.y / largo, b.z / largo], (i + k) * 3);
      const q = (i + k) * 3;
      const clave = `${Math.round(pos[q] * 2e3)},${Math.round(pos[q + 1] * 2e3)},${Math.round(pos[q + 2] * 2e3)}`;
      if (!donde.has(clave)) donde.set(clave, []);
      donde.get(clave).push(i + k);
    }
  }
  const normal = new Float32Array(pos.length);
  const todas = new Float32Array(pos.length);
  for (const grupo of donde.values())
    for (const i of grupo) {
      const [x, y, z] = [caras[i * 3], caras[i * 3 + 1], caras[i * 3 + 2]];
      let [sx, sy, sz, tx, ty, tz] = [0, 0, 0, 0, 0, 0];
      for (const j of grupo) {
        const [u, v, w] = [caras[j * 3], caras[j * 3 + 1], caras[j * 3 + 2]];
        tx += u; ty += v; tz += w;
        if (u * x + v * y + w * z > tope) { sx += u; sy += v; sz += w; }
      }
      const s = Math.hypot(sx, sy, sz) || 1;
      const t = Math.hypot(tx, ty, tz) || 1;
      normal.set([sx / s, sy / s, sz / s], i * 3);
      todas.set([tx / t, ty / t, tz / t], i * 3);
    }
  const sale = new BufferGeometry();
  sale.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  sale.setAttribute("normal", new BufferAttribute(normal, 3));
  /* hacia dónde crece el contorno: igual en todas las caras de una esquina */
  sale.setAttribute("sale", new BufferAttribute(todas, 3));
  return sale;
}

/* ---------- materiales ---------- */
const ACABADOS = { pintura: { roughness: 0.52, metalness: 0.05 }, metal: { roughness: 0.34, metalness: 0.55 }, hule: { roughness: 0.92, metalness: 0 } };
const sRGB = (hex) => { const c = new Color(hex); return new Vector3(c.r, c.g, c.b); };

/** Un juego de materiales por máquina: comparten cuánto se atenúa. */
function materiales(res) {
  const { fondo = FONDO, tinta = 0x0e3550, ambiente = 1 } = res;
  const apaga = { value: 0 };
  const tapa = (m) => {
    m.onBeforeCompile = (s) => {
      s.uniforms.uApaga = apaga;
      s.uniforms.uFondo = { value: sRGB(fondo) };
      s.fragmentShader = s.fragmentShader
        .replace("void main() {", "uniform float uApaga; uniform vec3 uFondo;\nvoid main() {")
        .replace("#include <dithering_fragment>", "#include <dithering_fragment>\ngl_FragColor.rgb = mix(gl_FragColor.rgb, uFondo, uApaga);");
    };
    m.customProgramCacheKey = () => "planta";
    return m;
  };
  const hechos = Object.fromEntries(Object.entries(ACABADOS).map(([k, o]) => [k, tapa(new MeshStandardMaterial({ vertexColors: true, envMapIntensity: (k === "metal" ? 0.85 : 0.46) * ambiente, ...o }))]));
  const contorno = new ShaderMaterial({
    side: BackSide,
    uniforms: { uApaga: apaga, uFondo: { value: sRGB(fondo) }, uTinta: { value: sRGB(tinta) }, uRes: res, uGrosor: { value: 1 }, uTope: { value: 0.016 } },
    vertexShader: `attribute vec3 sale; uniform vec4 uRes; uniform float uGrosor; uniform float uTope;
      void main() {
        vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        vec4 q = projectionMatrix * modelViewMatrix * vec4(position + sale * uTope, 1.0);
        vec2 d = (q.xy / q.w - p.xy / p.w) * uRes.xy * 0.5;
        float l = length(d);
        float px = min(l, uRes.z) * uGrosor;
        if (l > 0.0001) p.xy += d / l * px / uRes.xy * 2.0 * p.w;
        p.z += 0.0004 * p.w;
        gl_Position = p;
      }`,
    fragmentShader: "uniform vec3 uTinta; uniform vec3 uFondo; uniform float uApaga; void main() { gl_FragColor = vec4(mix(uTinta, uFondo, uApaga * .9), 1.0); }",
  });
  return { hechos, contorno, apaga };
}

/**
 * Abre un taller: `pon` agrega piezas y `cierra` entrega la máquina armada.
 * `res` lleva el tamaño del lienzo y el grueso del contorno en píxeles.
 */
export function abre(res) {
  const montones = { pintura: [], metal: [], hule: [] };
  const mat = materiales(res);
  const m4 = new Matrix4();
  /* `sinLinea`: lo pintado en el piso no lleva contorno */
  const pon = (geo, acabado, color, x = 0, y = 0, z = 0, gira, sinLinea) => {
    if (Array.isArray(geo)) return geo.forEach((g) => pon(g, acabado, color, x, y, z, gira, sinLinea));
    const g = suaviza(geo);
    if (gira) for (const k of ["X", "Y", "Z"]) if (gira[k.toLowerCase()]) for (const a of ["position", "normal", "sale"]) g.attributes[a].applyMatrix4(m4[`makeRotation${k}`](gira[k.toLowerCase()]));
    g.translate(x, y, z);
    montones[acabado].push([g, lineal(res.tonos?.[color] ?? color), sinLinea]);
  };
  const cierra = () => {
    const grupo = new Group();
    const junta = (piezas, claves) => {
      const total = piezas.reduce((n, [g]) => n + g.attributes.position.count, 0);
      const sale = new BufferGeometry();
      for (const k of claves) {
        const todo = new Float32Array(total * 3);
        let i = 0;
        for (const [g] of piezas) { todo.set(g.attributes[k].array, i); i += g.attributes[k].array.length; }
        sale.setAttribute(k, new BufferAttribute(todo, 3));
      }
      return sale;
    };
    for (const [k, piezas] of Object.entries(montones)) {
      if (!piezas.length) continue;
      const g = junta(piezas, ["position", "normal"]);
      const color = new Float32Array(g.attributes.position.count * 3);
      let i = 0;
      for (const [p, c] of piezas) for (let n = p.attributes.position.count; n--; i += 3) { color[i] = c.r; color[i + 1] = c.g; color[i + 2] = c.b; }
      g.setAttribute("color", new BufferAttribute(color, 3));
      const malla = new Mesh(g, mat.hechos[k]);
      malla.castShadow = malla.receiveShadow = true;
      grupo.add(malla);
    }
    const linea = new Mesh(junta(Object.values(montones).flat().filter(([, , sin]) => !sin), ["position", "sale"]), mat.contorno);
    grupo.add(linea);
    Object.values(montones).flat().forEach(([g]) => g.dispose());
    return Object.assign(grupo, { apaga: mat.apaga, tinta: mat.contorno.uniforms });
  };
  return { pon, cierra };
}

/** Una mancha redonda y difusa: sombra de contacto, brillo o halo de calor. */
export function mancha(tonos, lado = 128) {
  const lienzo = document.createElement("canvas");
  lienzo.width = lienzo.height = lado;
  const c = lienzo.getContext("2d");
  const g = c.createRadialGradient(lado / 2, lado / 2, 0, lado / 2, lado / 2, lado / 2);
  tonos.forEach(([a, t]) => g.addColorStop(a, t));
  c.fillStyle = g;
  c.fillRect(0, 0, lado, lado);
  return new CanvasTexture(lienzo);
}

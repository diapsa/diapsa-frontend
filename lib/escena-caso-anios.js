/**
 * La planta año por año, en 3D (2026-12-22). Emiliano pidió una opción
 * interactiva o con movimiento para ilustrar los casos de éxito.
 *
 * Qué se ve: una planta vista desde arriba con 196 equipos. Cada equipo es
 * un bloque cuyo color y altura dicen su estado ese año: verde y bajo si
 * está normal, ámbar si está en precaución, rojo y alto si está en alarma.
 * Al cambiar de año los bloques rojos se van apagando, que es lo que el caso
 * cuenta. Se gira arrastrando.
 *
 * Los bloques no son equipos reales: son la proporción de cada estado en el
 * año, repartida en 196 casillas (cada una vale cerca de medio punto
 * porcentual). Un estado con al menos una condición conserva una casilla,
 * para que "quedaron 2" no se dibuje como "no quedó ninguna". Las cifras
 * exactas van a un lado, en texto.
 *
 * Mismo montaje que las demás escenas (lib/escena-*.js): recibe THREE ya
 * cargado, dibuja dentro del contenedor y regresa cómo limpiarse.
 */

const LADO = 14;
const PASO = 1.3;
const ESTADOS = {
  alarma: { color: 0xef4444, alto: 2.0 },
  precaucion: { color: 0xfbbf24, alto: 1.0 },
  bueno: { color: 0x10b981, alto: 0.4 },
};

/** Reparte n casillas en proporción a los valores (restos mayores) y deja al menos una a cada valor que no sea cero. */
function repartir(valores, n) {
  const total = valores.reduce((a, b) => a + b, 0) || 1;
  const exactos = valores.map((v) => (v * n) / total);
  const base = exactos.map(Math.floor);
  let falta = n - base.reduce((a, b) => a + b, 0);
  const porResto = exactos.map((e, i) => [e - base[i], i]).sort((a, b) => b[0] - a[0]);
  for (let k = 0; k < falta; k++) base[porResto[k % porResto.length][1]]++;
  valores.forEach((v, i) => {
    if (v > 0 && base[i] === 0) {
      base[i] = 1;
      base[base.indexOf(Math.max(...base))]--;
    }
  });
  return base;
}

/** Números al azar repetibles: la planta se ve igual en cada visita. */
function azar(semilla) {
  let a = semilla;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function montarPlantaPorAnio(THREE, contenedor, { anios, alGirar }) {
  const total = LADO * LADO;
  const reducir = window.matchMedia('(prefers-reduced-motion: reduce)');

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  const lienzo = renderer.domElement;
  lienzo.style.cssText = 'display:block;width:100%;height:100%;cursor:grab;touch-action:pan-y;';
  contenedor.appendChild(lienzo);

  const escena = new THREE.Scene();
  const camara = new THREE.PerspectiveCamera(30, 4 / 3, 0.1, 200);
  escena.add(new THREE.HemisphereLight(0xffffff, 0xb9c4cf, 0.95));
  const sol = new THREE.DirectionalLight(0xffffff, 0.55);
  sol.position.set(12, 22, 8);
  escena.add(sol);

  // El piso de la planta
  const ancho = LADO * PASO + 1.6;
  const piso = new THREE.Mesh(new THREE.BoxGeometry(ancho, 0.5, ancho), new THREE.MeshLambertMaterial({ color: 0xdde5ec }));
  piso.position.y = -0.25;
  escena.add(piso);
  const zocalo = new THREE.Mesh(new THREE.BoxGeometry(ancho + 0.8, 0.3, ancho + 0.8), new THREE.MeshLambertMaterial({ color: 0x003853 }));
  zocalo.position.y = -0.65;
  escena.add(zocalo);

  // Los equipos: una sola malla con 196 copias
  const caja = new THREE.BoxGeometry(0.86, 1, 0.86);
  caja.translate(0, 0.5, 0); // crece desde el piso
  const bloques = new THREE.InstancedMesh(caja, new THREE.MeshLambertMaterial({ color: 0xffffff }), total);
  escena.add(bloques);

  const dado = azar(20261222);
  const orden = Array.from({ length: total }, (_, i) => i);
  for (let i = total - 1; i > 0; i--) {
    const j = Math.floor(dado() * (i + 1));
    [orden[i], orden[j]] = [orden[j], orden[i]];
  }
  const rango = new Array(total);
  orden.forEach((casilla, r) => { rango[casilla] = r; });

  const centro = ((LADO - 1) * PASO) / 2;
  const equipos = Array.from({ length: total }, (_, i) => {
    const x = (i % LADO) * PASO - centro;
    const z = Math.floor(i / LADO) * PASO - centro;
    return {
      x, z,
      alto: ESTADOS.bueno.alto, altoMeta: ESTADOS.bueno.alto,
      color: new THREE.Color(ESTADOS.bueno.color), colorMeta: new THREE.Color(ESTADOS.bueno.color),
      enAlarma: false,
      espera: 0, // segundos antes de empezar a cambiar: da el efecto de ola
      retraso: (Math.hypot(x, z) / centro) * 0.35 + dado() * 0.15,
      fase: dado() * Math.PI * 2,
    };
  });

  function irA(indice, alInstante) {
    const a = anios[Math.max(0, Math.min(anios.length - 1, indice))];
    const [nAlarma, nPrecaucion] = repartir([a.alarma, a.precaucion, a.bueno], total);
    equipos.forEach((e, i) => {
      const r = rango[i];
      const estado = r < nAlarma ? 'alarma' : r < nAlarma + nPrecaucion ? 'precaucion' : 'bueno';
      e.altoMeta = ESTADOS[estado].alto;
      e.colorMeta.setHex(ESTADOS[estado].color);
      e.enAlarma = estado === 'alarma';
      e.espera = alInstante ? 0 : e.retraso;
      if (alInstante) { e.alto = e.altoMeta; e.color.copy(e.colorMeta); }
    });
    despertar();
  }

  // Cámara en órbita: se gira arrastrando
  let giro = -0.7, altura = 0.62, radio = 52;
  function colocarCamara() {
    camara.position.set(Math.sin(giro) * Math.cos(altura) * radio, Math.sin(altura) * radio, Math.cos(giro) * Math.cos(altura) * radio);
    camara.lookAt(0, -0.8, 0); // un poco abajo del piso: deja aire para los bloques altos
  }

  const copia = new THREE.Object3D();
  let anterior = 0, raf = 0, visible = true, arrastrando = false, tocada = false;

  function cuadro(ahora) {
    raf = 0;
    const dt = Math.min(0.05, anterior ? (ahora - anterior) / 1000 : 0.016);
    anterior = ahora;
    const k = 1 - Math.exp(-dt * 5.5);
    let moviendo = false;
    for (let i = 0; i < total; i++) {
      const e = equipos[i];
      if (e.espera > 0) { e.espera -= dt; moviendo = true; }
      else {
        if (Math.abs(e.altoMeta - e.alto) > 0.002) { e.alto += (e.altoMeta - e.alto) * k; moviendo = true; } else e.alto = e.altoMeta;
        e.color.lerp(e.colorMeta, k);
      }
      // Los equipos en alarma laten un poco
      const late = e.enAlarma && !reducir.matches ? 1 + 0.07 * Math.sin(ahora / 260 + e.fase) : 1;
      copia.position.set(e.x, 0, e.z);
      copia.scale.set(1, e.alto * late, 1);
      copia.updateMatrix();
      bloques.setMatrixAt(i, copia.matrix);
      bloques.setColorAt(i, e.color);
    }
    bloques.instanceMatrix.needsUpdate = true;
    if (bloques.instanceColor) bloques.instanceColor.needsUpdate = true;
    if (!arrastrando && !tocada && !reducir.matches) giro += dt * 0.12; // gira sola hasta que alguien la toma
    colocarCamara();
    renderer.render(escena, camara);
    // Con movimiento reducido solo se dibuja mientras algo cambia
    if (visible && (!reducir.matches || moviendo || arrastrando)) raf = requestAnimationFrame(cuadro);
  }
  function despertar() {
    if (!raf && visible) { anterior = 0; raf = requestAnimationFrame(cuadro); }
  }

  function ajustar() {
    const w = contenedor.clientWidth || 1, h = contenedor.clientHeight || 1;
    renderer.setSize(w, h, false);
    camara.aspect = w / h;
    // En pantallas angostas la cámara se aleja para que quepa toda la planta
    radio = camara.aspect < 1.5 ? 52 * (1.5 / camara.aspect) : 52;
    camara.updateProjectionMatrix();
    despertar();
  }

  let ultimoX = 0, ultimoY = 0;
  const alBajar = (ev) => {
    arrastrando = true; ultimoX = ev.clientX; ultimoY = ev.clientY;
    lienzo.style.cursor = 'grabbing';
    try { lienzo.setPointerCapture(ev.pointerId); } catch { /* sin captura también funciona */ }
    despertar();
  };
  const alMover = (ev) => {
    if (!arrastrando) return;
    giro -= (ev.clientX - ultimoX) * 0.008;
    altura = Math.max(0.3, Math.min(1.15, altura + (ev.clientY - ultimoY) * 0.005));
    ultimoX = ev.clientX; ultimoY = ev.clientY;
    if (!tocada) { tocada = true; if (alGirar) alGirar(); }
    despertar();
  };
  const alSoltar = () => { arrastrando = false; lienzo.style.cursor = 'grab'; };
  lienzo.addEventListener('pointerdown', alBajar);
  lienzo.addEventListener('pointermove', alMover);
  lienzo.addEventListener('pointerup', alSoltar);
  lienzo.addEventListener('pointercancel', alSoltar);

  const ro = new ResizeObserver(ajustar); ro.observe(contenedor);
  const io = new IntersectionObserver((e) => {
    visible = e.some((x) => x.isIntersecting) && !document.hidden;
    if (visible) despertar();
  });
  io.observe(contenedor);
  const alOcultar = () => { visible = !document.hidden; if (visible) despertar(); };
  document.addEventListener('visibilitychange', alOcultar);
  reducir.addEventListener('change', despertar);

  irA(0, true);
  ajustar();

  return {
    irA,
    limpiar() {
      cancelAnimationFrame(raf); raf = 0; visible = false;
      ro.disconnect(); io.disconnect();
      document.removeEventListener('visibilitychange', alOcultar);
      reducir.removeEventListener('change', despertar);
      lienzo.removeEventListener('pointerdown', alBajar);
      lienzo.removeEventListener('pointermove', alMover);
      lienzo.removeEventListener('pointerup', alSoltar);
      lienzo.removeEventListener('pointercancel', alSoltar);
      [piso, zocalo, bloques].forEach((o) => { o.geometry.dispose(); o.material.dispose(); });
      renderer.dispose();
      lienzo.remove();
    },
  };
}

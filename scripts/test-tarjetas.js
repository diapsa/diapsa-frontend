#!/usr/bin/env node

/**
 * Revisa que ninguna tarjeta de guía o artículo repita una foto.
 *
 * En cada página del mapa del sitio compara las fotos de las tarjetas que
 * llevan al blog con las del cuerpo de esa página, y las tarjetas entre sí.
 * Marca el mismo archivo y también la misma foto guardada con otro nombre,
 * tamaño o en espejo. No reconoce otros recortes ni otra toma de la misma
 * escena: eso se sigue viendo a ojo.
 *
 * Uso, con el sitio encendido: node scripts/test-tarjetas.js [http://localhost:3000]
 * Con el CMS apagado el mapa local no sale; se toma de otra dirección:
 *   node scripts/test-tarjetas.js http://localhost:3000 https://www.grupodiapsa.com.mx
 * Sale con 1 si encuentra repetidas o si alguna página quedó sin revisar (con el
 * CMS apagado, los cursos y las guías que viven ahí dan 500). Es revisión a mano,
 * no parte del despliegue.
 */

/* eslint-disable @typescript-eslint/no-require-imports */
const fs = require('fs');
const path = require('path');

const RAIZ = path.join(__dirname, '..');
const BASE = (process.argv[2] || 'http://localhost:3000').replace(/\/$/, '');
const MAPA = (process.argv[3] || BASE).replace(/\/$/, '');
const PARECIDO = 10; // bits distintos de 64: la misma foto a otro tamaño llega a 8, dos distintas empiezan en 14

let sharp = null;
try {
  sharp = require('sharp');
} catch {
  console.log('Sin sharp: solo se comparan nombres de archivo.');
}

const rutaDe = (src) => {
  const s = src.replace(/&amp;/g, '&');
  return s.includes('/_next/image') ? new URL(s, BASE).searchParams.get('url') : s;
};

/** Imágenes y carteles de video de un trozo de HTML, sin logotipos ni fondos. */
function fotos(html) {
  const todas = [...html.matchAll(/<(?:img|video)\b[^>]*?\s(?:src|poster)="([^"]+)"/g)].map((m) => rutaDe(m[1]));
  return [...new Set(todas)].filter((f) => f && !f.startsWith('data:') && !/logo|\.svg|\.mp4/i.test(f));
}

/** Fotos del JSON de la página: así entran los carruseles que carga el navegador. */
function fotosDeDatos(ruta) {
  const m = ruta.match(/^\/(servicios|industrias)\/(?:.*\/)?([^/]+)$/);
  const archivo = m && path.join(RAIZ, 'data', m[1], `${m[2]}.json`);
  if (!archivo || !fs.existsSync(archivo)) return [];
  const datos = JSON.parse(fs.readFileSync(archivo, 'utf8'));
  delete datos.guias;
  return JSON.stringify(datos).match(/\/(?:images|videos)\/[^"]+\.(?:webp|jpe?g|png|avif)/g) ?? [];
}

const huellas = new Map();
const sinHuella = new Set();

/** Pide una dirección y, si falla la conexión, lo intenta una vez más. */
const pedir = (url) => fetch(url).catch(() => fetch(url));

/** El archivo de public, o la foto bajada a memoria si vive en otro lado. */
async function abrir(src) {
  if (src.startsWith('/')) return path.join(RAIZ, 'public', decodeURI(src));
  const r = await pedir(src);
  if (!r.ok) throw new Error(String(r.status));
  return Buffer.from(await r.arrayBuffer());
}

/** Huella de 64 bits de una foto, derecha y en espejo. */
async function huella(src) {
  if (!sharp) return null;
  if (!huellas.has(src)) {
    const foto = abrir(src);
    const leer = async (espejo) => {
      const base = await sharp(await foto).rotate().flop(espejo).toBuffer();
      const p = await sharp(base).greyscale().resize(9, 8, { fit: 'fill', fastShrinkOnLoad: false }).raw().toBuffer();
      return Array.from({ length: 64 }, (_, i) => p[i + (i >> 3)] > p[i + (i >> 3) + 1]);
    };
    huellas.set(
      src,
      Promise.all([leer(false), leer(true)]).catch(() => {
        sinHuella.add(src);
        return null;
      }),
    );
  }
  return huellas.get(src);
}

async function esLaMisma(a, b) {
  if (a === b) return 'mismo archivo';
  const [x, y] = await Promise.all([huella(a), huella(b)]);
  if (!x || !y) return null;
  const distintos = (p, q) => p.filter((bit, i) => bit !== q[i]).length;
  return Math.min(distintos(x[0], y[0]), distintos(x[1], y[0])) <= PARECIDO ? 'misma foto con otro archivo' : null;
}

async function revisar(ruta) {
  const r = await pedir(BASE + ruta);
  if (!r.ok) return { ruta, error: r.status };
  const html = (await r.text()).replace(/<script\b[\s\S]*?<\/script>/g, '');
  const tarjetas = [];
  const cuerpo = html.replace(/<a\b[^>]*\shref="(\/blog\/[^"#?]+)"[^>]*>([\s\S]*?)<\/a>/g, (_, href, dentro) => {
    for (const foto of fotos(dentro)) {
      if (!tarjetas.some((t) => t.href === href && t.foto === foto)) tarjetas.push({ href, foto });
    }
    return '';
  });
  const delCuerpo = [...new Set([...fotos(cuerpo), ...fotosDeDatos(ruta)])];
  const fallas = [];
  for (const [i, t] of tarjetas.entries()) {
    for (const foto of delCuerpo) {
      const como = await esLaMisma(t.foto, foto);
      if (como) fallas.push(`${t.href}: ${t.foto} ya está en el cuerpo (${como}: ${foto})`);
    }
    for (const otra of tarjetas.slice(i + 1)) {
      const como = otra.href !== t.href && (await esLaMisma(t.foto, otra.foto));
      if (como) fallas.push(`${t.href} y ${otra.href} enseñan la misma foto (${como}: ${otra.foto})`);
    }
  }
  return { ruta, tarjetas: tarjetas.length, fallas };
}

async function main() {
  const mapa = await (await pedir(`${MAPA}/sitemap.xml`)).text();
  const rutas = [...new Set([...mapa.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname))].filter(
    (r) => !r.startsWith('/productos/'),
  );
  if (rutas.length === 0) throw new Error('el mapa del sitio salió vacío (con el CMS apagado, da otra dirección como segundo dato)');

  const cola = [...rutas];
  const res = [];
  await Promise.all(
    Array.from({ length: 5 }, async () => {
      while (cola.length) {
        const ruta = cola.shift();
        res.push(await revisar(ruta).catch((e) => ({ ruta, error: e.message })));
      }
    }),
  );

  const errores = res.filter((r) => r.error);
  const malas = res.filter((r) => r.fallas?.length);
  const conTarjetas = res.filter((r) => r.tarjetas).length;
  for (const r of errores) console.log(`Sin revisar ${r.ruta}: ${r.error}`);
  for (const f of sinHuella) console.log(`Foto que no se pudo comparar por parecido: ${f}`);
  for (const r of malas) console.log(`\n${r.ruta}\n  ${r.fallas.join('\n  ')}`);
  console.log(`\n${res.length - errores.length} páginas revisadas, ${conTarjetas} con tarjetas, ${malas.length} con fotos repetidas, ${errores.length} sin revisar.`);
  if (malas.length || errores.length || sinHuella.size || conTarjetas === 0) process.exitCode = 1;
}

main().catch((e) => {
  console.error(`No se pudo revisar ${BASE}: ${e.message}`);
  process.exitCode = 1;
});

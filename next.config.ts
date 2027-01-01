import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { NextConfig } from "next";

/**
 * Carpeta con la versión compilada. En el servidor se turnan .next-a y .next-b
 * para publicar sin tumbar la que está en línea (scripts/desplegar.sh). Sin el
 * archivo .next-activa, como en local, es la de siempre.
 */
function carpetaCompilada(): string {
  if (process.env.SITIO_COMPILACION) return process.env.SITIO_COMPILACION;
  try {
    return readFileSync(join(process.cwd(), ".next-activa"), "utf8").trim() || ".next";
  } catch {
    return ".next";
  }
}

const nextConfig: NextConfig = {
  distDir: carpetaCompilada(),
  images: {
    remotePatterns: [
      {
        protocol: 'http',
        hostname: 'diapsa-cms.test',
        pathname: '/storage/**',
      },
      {
        protocol: 'http',
        hostname: 'cms-dipasa.test',
        pathname: '/storage/**',
      },
      {
        protocol: 'https',
        hostname: 'cms.grupodiapsa.com.mx',
        pathname: '/storage/**',
      },
      {
        protocol: 'https',
        hostname: 'diapsa-storage.sfo3.cdn.digitaloceanspaces.com',
        pathname: '/**',
      },
      {
        protocol: 'http',
        hostname: 'localhost',
        pathname: '/storage/**',
      }
    ],
    // Desactivar optimización en desarrollo para permitir IPs privadas
    unoptimized: process.env.NEXT_IMAGE_UNOPTIMIZED === 'true',
    // Los anchos de siempre más 1320: sin él, un celular grande (430 px a 3x)
    // salta de 1200 a 1920 y baja una cuarta parte de más por foto.
    deviceSizes: [640, 750, 828, 1080, 1200, 1320, 1920, 2048, 3840],
    // 60 solo para fondos velados; el 75 es el de todas las demás.
    qualities: [60, 75],
  },

  /**
   * Los archivos de public salen sin caché si no se dice otra cosa. Con esto
   * el navegador y la red de distribución los guardan cuatro horas. Una foto
   * que se reemplaza debe llevar nombre nuevo. No usar s-maxage: lo hereda el
   * optimizador de imágenes y deja de servir la copia mientras la renueva.
   * Tampoco Cloudflare-CDN-Cache-Control: Next quita Cache-Control cuando el
   * archivo no existe, pero ese otro lo deja, y el 404 se guardaría cuatro horas.
   */
  async headers() {
    return [
      {
        source: '/:carpeta(images|videos|files|fichas)/:ruta*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=14400' },
        ],
      },
    ];
  },

  /**
   * Redirecciones 301 (permanentes) del sitio anterior hacia las páginas
   * actuales. Se usa statusCode: 301 explícito (con `permanent: true` Next
   * emitiría 308); ambos son permanentes, pero mantenemos 301 por consistencia
   * con el mapa de migración.
   *
   * Cada URL se declara con y sin slash final. Con la config por defecto
   * (trailingSlash: false) Next normaliza "/ruta/" -> "/ruta" antes de aplicar
   * estas reglas, por lo que la variante con slash encadena un salto extra pero
   * igualmente llega al destino; la dejamos declarada de forma explícita.
   *
   * NOTA: pronto llega el resto del mapa desde Search Console; agregar las
   * nuevas entradas dentro de este mismo bloque, ordenadas por sección.
   */
  async redirects() {
    return [
      // --- Página vieja de cámaras (borrada 2026-09-28) ---
      // Las cámaras HIKMICRO viven ahora en la tienda de /productos. Los
      // modelos que siguen a la venta van a su ficha; los demás, al catálogo.
      {
        source: '/camaras/hikmikro-m11',
        destination: '/productos/camaras-termograficas/hikmicro-m11',
        statusCode: 301,
      },
      {
        source: '/camaras/hikmikro-m11w',
        destination: '/productos/camaras-termograficas/hikmicro-m11w',
        statusCode: 301,
      },
      {
        source: '/camaras/hikmikro-m20',
        destination: '/productos/camaras-termograficas/hikmicro-m20',
        statusCode: 301,
      },
      {
        source: '/camaras/hikmikro-m20w',
        destination: '/productos/camaras-termograficas/hikmicro-m20w',
        statusCode: 301,
      },
      {
        source: '/camaras/hikmikro-m31',
        destination: '/productos/camaras-termograficas/hikmicro-m31',
        statusCode: 301,
      },
      {
        source: '/camaras/hikmikro-sp60',
        destination: '/productos/camaras-termograficas/hikmicro-sp60',
        statusCode: 301,
      },
      {
        source: '/camaras/:slug*',
        destination: '/productos?categoria=camaras-termograficas',
        statusCode: 301,
      },

      // --- Cursos y certificaciones ---
      {
        source: '/cursos-y-certificaciones/curso-vibraciones-mecanicas',
        destination: '/cursos/vibraciones-mecanicas-curso-de-certificacion',
        statusCode: 301,
      },
      {
        source: '/cursos-y-certificaciones/curso-vibraciones-mecanicas/',
        destination: '/cursos/vibraciones-mecanicas-curso-de-certificacion',
        statusCode: 301,
      },

      // --- Redirects de URLs duplicadas de cursos (sufijo -2) ---
      // Redirige URLs antiguas con sufijo '-2' a sus versiones canónicas sin sufijo.
      // Estas URLs duplicadas fueron creadas accidentalmente y generaban 404.
      // Patrón regex: captura cualquier slug de curso que termine en '-2' y redirige
      // a la versión sin el sufijo, manteniendo el resto del slug intacto.
      {
        source: '/cursos/:slug(.*)-2',
        destination: '/cursos/:slug',
        statusCode: 301,
      },
      {
        source: '/cursos/:slug(.*)-2/',
        destination: '/cursos/:slug',
        statusCode: 301,
      },

      // --- Webinar en plural, que se comparte a mano ---
      // OJO: Next compara estas rutas SIN distinguir mayúsculas. Una regla
      // '/Webinar' -> '/webinar' también atrapa '/webinar' y hace un bucle
      // infinito (la página se cayó así el 2026-09-28). Las variantes con
      // mayúsculas las resuelve middleware.ts, que sí las distingue.
      {
        source: '/webinars',
        destination: '/webinar',
        statusCode: 301,
      },

      // --- Servicios renombrados ---
      {
        source: '/servicios/monitoreo-condicion/estudios-electricos',
        destination: '/servicios/monitoreo-condicion/calidad-de-energia',
        statusCode: 301,
      },
      {
        source: '/servicios/monitoreo-condicion/estudios-electricos/',
        destination: '/servicios/monitoreo-condicion/calidad-de-energia',
        statusCode: 301,
      },

      // --- Servicios que también respondían bajo monitoreo-condicion ---
      // Cada uno tiene su propia ruta; estas eran copias de la misma página.
      {
        source: '/servicios/monitoreo-condicion/camaras-termicas',
        destination: '/servicios/monitoreo-continuo/camaras-termicas',
        statusCode: 301,
      },
      {
        source: '/servicios/monitoreo-condicion/dga-en-linea',
        destination: '/servicios/monitoreo-continuo/dga-en-linea',
        statusCode: 301,
      },
      {
        source: '/servicios/monitoreo-condicion/diagnostico-remoto',
        destination: '/servicios/monitoreo-continuo/diagnostico-remoto',
        statusCode: 301,
      },
      {
        source: '/servicios/monitoreo-condicion/sensores-acusticos',
        destination: '/servicios/monitoreo-continuo/sensores-acusticos',
        statusCode: 301,
      },
      {
        source: '/servicios/monitoreo-condicion/sensores-vibracion',
        destination: '/servicios/monitoreo-continuo/sensores-vibracion',
        statusCode: 301,
      },
      {
        source: '/servicios/monitoreo-condicion/diagnostico-situacional',
        destination: '/servicios/diagnostico-situacional',
        statusCode: 301,
      },
      {
        source: '/servicios/monitoreo-condicion/monitoreo-continuo',
        destination: '/servicios/monitoreo-continuo',
        statusCode: 301,
      },

      // --- Servicios y soluciones ---
      {
        source: '/servicios-y-soluciones/termografia-infrarroja',
        destination: '/servicios/monitoreo-condicion/termografia-infrarroja',
        statusCode: 301,
      },
      {
        source: '/servicios-y-soluciones/termografia-infrarroja/',
        destination: '/servicios/monitoreo-condicion/termografia-infrarroja',
        statusCode: 301,
      },
      {
        source: '/servicios-y-soluciones/vibraciones-mecanicas',
        destination: '/servicios/monitoreo-condicion/vibraciones-mecanicas',
        statusCode: 301,
      },
      {
        source: '/servicios-y-soluciones/vibraciones-mecanicas/',
        destination: '/servicios/monitoreo-condicion/vibraciones-mecanicas',
        statusCode: 301,
      },
    ];
  },
};

export default nextConfig;

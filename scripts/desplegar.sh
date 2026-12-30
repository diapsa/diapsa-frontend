#!/usr/bin/env bash
# Publica la versión que ya está en esta carpeta sin tumbar la que está en línea.
#
# Antes se borraba .next y luego se compilaba: durante minutos el sitio seguía
# encendido sin sus archivos y varias páginas daban 404 (2026-12-29). Ahora hay
# dos carpetas que se turnan, .next-a y .next-b:
#   1. se compila en la que no está en uso;
#   2. se enciende en un puerto interno y se le piden páginas;
#   3. solo si contesta bien, .next-activa apunta a ella y se recarga PM2;
#   4. si ya en línea falla, o la publicación se corta ahí, se regresa a la anterior.
# next.config.ts lee .next-activa al arrancar. El cambio dura lo que tarda Next
# en encender: PM2 apaga un proceso y prende el otro.
#
# Lo que no cubre: public/ y node_modules son los mismos para las dos versiones.
# Al subir de versión Next conviene publicar en una hora tranquila.
set -euo pipefail
cd "$(dirname "$0")/.."

PUERTO="${PUERTO:-3050}"
PUERTO_PRUEBA="${PUERTO_PRUEBA:-3059}"
APUNTADOR=".next-activa"
# Páginas que salen de los archivos del repositorio: no dependen del CMS.
PAGINAS=(
  "/"
  "/contacto"
  "/servicios/monitoreo-condicion"
  "/servicios/monitoreo-condicion/termografia-infrarroja"
  "/servicios/monitoreo-continuo/camaras-termicas"
)

# Una publicación a la vez, también si la anterior quedó viva sin conexión.
exec 9> .next-candado
if command -v flock > /dev/null && ! flock -n 9; then
  echo "ERROR: hay otra publicación en curso. No se tocó nada."
  exit 1
fi

apunta() { printf '%s\n' "$1" > "$APUNTADOR.tmp" && mv -f "$APUNTADOR.tmp" "$APUNTADOR"; }
recarga() { pm2 reload ecosystem.config.js --update-env 9>&-; }

# El hosting (cPanel) pone un caché de NGINX delante de Node y respeta el
# s-maxage de un año que Next manda en las páginas estáticas. Sin esto, las URLs
# ya visitadas siguen sirviendo el HTML de la versión que se acaba de quitar.
limpia_cache() {
  echo "Limpia el caché de NGINX (cPanel)"
  uapi --output=jsonpretty NginxCaching clear_cache \
    || echo "uapi no disponible: limpiar el caché de NGINX a mano en cPanel"
}

ANTERIOR=".next"
if [ -f "$APUNTADOR" ]; then ANTERIOR="$(tr -d '[:space:]' < "$APUNTADOR")"; fi
# Si una publicación se cortó a medias, el apuntador puede no decir la verdad:
# manda lo que de veras contesta, para no borrar la carpeta que está en línea.
PORTADA="$(curl -s -m 10 "http://127.0.0.1:$PUERTO/" || true)"
for carpeta in .next .next-a .next-b; do
  if [ -s "$carpeta/BUILD_ID" ] && grep -qF -- "$(cat "$carpeta/BUILD_ID")" <<< "$PORTADA"; then
    if [ "$carpeta" != "$ANTERIOR" ]; then
      echo "El apuntador decía $ANTERIOR y contesta $carpeta: se corrige"
      ANTERIOR="$carpeta"
      apunta "$ANTERIOR"
    fi
    break
  fi
done
NUEVA=".next-a"
if [ "$ANTERIOR" = ".next-a" ]; then NUEVA=".next-b"; fi

if curl -s -o /dev/null -m 5 "http://127.0.0.1:$PUERTO_PRUEBA/"; then
  echo "ERROR: el puerto de prueba $PUERTO_PRUEBA está ocupado. No se tocó nada."
  exit 1
fi

CAMBIANDO=""
regresa() {
  CAMBIANDO=""
  apunta "$ANTERIOR"
  recarga || true
  limpia_cache
}

PRUEBA_PID=""
CALENTAR_PID=""
REGISTRO="$(mktemp)"
termina_prueba() {
  if [ -n "$PRUEBA_PID" ]; then
    kill "$PRUEBA_PID" 2>/dev/null || true
    wait "$PRUEBA_PID" 2>/dev/null || true
    PRUEBA_PID=""
  fi
}
al_salir() {
  # Si se perdió la conexión, escribir en ella mataría el regreso: va a un archivo.
  trap '' HUP INT TERM PIPE
  if [ -n "$CAMBIANDO" ]; then regresa > .next-regreso.log 2>&1; fi
  if [ -n "$CALENTAR_PID" ]; then kill "$CALENTAR_PID" 2>/dev/null || true; fi
  termina_prueba
  rm -f "$REGISTRO"
}
trap al_salir EXIT
trap 'exit 1' HUP INT TERM PIPE

codigo() { curl -s -o /dev/null -m 15 -w '%{http_code}' "$1" || true; }

# revisa <base> <version>: espera a que conteste esa versión y le pide todo.
revisa() {
  local base="$1" version="$2" html="" i ruta c archivo mal=0
  for i in $(seq 1 15); do
    html="$(curl -s -m 5 "$base/" || true)"
    if grep -qF -- "$version" <<< "$html"; then break; fi
    html=""
    sleep 1
  done
  if [ -z "$html" ]; then echo "  la versión $version no contesta en $base"; return 1; fi

  for ruta in "${PAGINAS[@]}"; do
    c="$(codigo "$base$ruta")"
    echo "  $c $ruta"
    if [ "$c" != "200" ]; then mal=1; fi
  done

  # Una página puede dar 200 y verse rota si faltan sus estilos.
  archivo="$(grep -oE '/_next/static/[^"\\ ]+\.css' <<< "$html" | head -n 1 || true)"
  c="$(codigo "$base$archivo")"
  echo "  $c estilos"
  if [ -z "$archivo" ] || [ "$c" != "200" ]; then mal=1; fi
  return "$mal"
}

echo "En línea: $ANTERIOR. Se compila en: $NUEVA"
rm -rf "$NUEVA"
# tsconfig.json revisa los tipos de .next: los de una versión vieja harían
# fallar la compilación al quitar una página. El sitio encendido no los usa.
rm -rf .next/types
SITIO_COMPILACION="$NUEVA" npm run build
# Next anota la carpeta nueva en tsconfig.json y eso estorba al siguiente git pull.
git checkout -- tsconfig.json
VERSION="$(cat "$NUEVA/BUILD_ID")"

echo "Prueba interna de la versión $VERSION"
SITIO_COMPILACION="$NUEVA" node node_modules/next/dist/bin/next start -p "$PUERTO_PRUEBA" -H 127.0.0.1 > "$REGISTRO" 2>&1 9>&- &
PRUEBA_PID=$!
if ! revisa "http://127.0.0.1:$PUERTO_PRUEBA" "$VERSION"; then
  tail -n 20 "$REGISTRO"
  echo "ERROR: la versión nueva no pasó la prueba. El sitio sigue con la anterior."
  exit 1
fi
# Las páginas del CMS quedan guardadas en $NUEVA antes de salir en línea.
# Aparte y esperándolo: si la publicación se corta, todo se suelta de inmediato.
bash scripts/calentar.sh "http://127.0.0.1:$PUERTO_PRUEBA" 9>&- &
CALENTAR_PID=$!
wait "$CALENTAR_PID" || true
CALENTAR_PID=""
termina_prueba

echo "Cambio a $NUEVA"
CAMBIANDO=1
apunta "$NUEVA"
if ! recarga || ! revisa "http://127.0.0.1:$PUERTO" "$VERSION"; then
  echo "ERROR: la versión nueva falló en línea. Se regresa a $ANTERIOR."
  regresa
  if [ -s "$ANTERIOR/BUILD_ID" ] && revisa "http://127.0.0.1:$PUERTO" "$(cat "$ANTERIOR/BUILD_ID")"; then
    echo "El sitio quedó con la versión anterior."
  else
    echo "ERROR: la versión anterior tampoco contesta bien. Hay que entrar al servidor."
  fi
  exit 1
fi
CAMBIANDO=""
limpia_cache

# Se guarda la anterior para poder regresar; la carpeta de antes ya no se usa.
if [ "$ANTERIOR" != ".next" ]; then rm -rf .next; fi
echo "Listo: en línea la versión $VERSION"

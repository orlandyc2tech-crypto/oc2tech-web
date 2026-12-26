# La aplicación instalable

La misma página, instalada. No hay otra versión: usa los archivos y catálogos publicados. Abre en `herramientas/` y cubre las 9 herramientas y el asistente. Los artículos, la portada y el hub no se guardan y necesitan internet.

## Apagar el modo sin conexión

1. Abrir `sw.js` y cambiar `const SIN_CONEXION = true;` por `const SIN_CONEXION = false;`.
2. Publicar.

Cada equipo borra su copia la próxima vez que abra la página con internet. La página y la aplicación siguen funcionando con conexión. Para encenderlo otra vez, volver a poner `true`.

**No borrar `sw.js` ni quitarle la parte de `RECIBIR`**, ni con el modo apagado. Android sigue ofreciendo OC²Tech en el menú de compartir mientras esté instalada, y sin ese archivo el texto compartido viajaría a GitHub.

## Cómo funciona

- **Con internet:** cada archivo se pide a la red preguntando si cambió. La copia no se usa, salvo que la red no conteste en 10 segundos.
- **Sin internet:** se abre la copia y la página lo avisa arriba, con su fecha.
- **La copia:** al abrir una herramienta se compara `lista.json` con lo guardado y se baja solo lo distinto, a una caja nueva. La vieja se borra cuando la nueva está completa.
- **Ahorro de datos encendido en el teléfono:** la copia no se baja hasta que instalen la aplicación.
- **Compartir desde Android:** el texto llega por POST, `sw.js` lo atrapa, lo tiene en la memoria hasta un minuto y se lo entrega a `estafa/`. No pasa por la dirección, no se guarda y no se envía. iPhone no permite esto a las páginas instaladas.

## En cada publicación

`node asistente/crear-indice.js` crea también `app/lista.json`. Hay que subirlos, junto con `asistente/indice.js`. Si solo cambió algo que no está en el índice, basta `node app/crear-lista.js`.

## Herramienta nueva

1. Agregarla en `PAGINAS`, dentro de `crear-lista.js`, y en `sin-conexion.html`.
2. Copiar en su `<head>` las 4 líneas que siguen al icono (`manifest`, `apple-touch-icon`, título y color) y, antes de `</body>`, `<script src="../app/app.js" defer></script>`.

## Archivos

- `../sw.js`: el modo sin conexión y el texto compartido. Tiene que estar en la raíz.
- `app.js`: avisos y botón «Instalar». `oc2tech.webmanifest`: nombre, iconos, accesos directos y menú de compartir.
- `sin-conexion.html`: lo que se ve al abrir un artículo sin internet.
- Las pruebas están en `aplicacion()`, dentro de `datos/vigilante.mjs`.

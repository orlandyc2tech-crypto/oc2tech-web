# Asistente de la página (fase 1)

Un buscador en el navegador. Sin servidor, sin claves, sin guardar nada.

## Poner el botón en una página

Una sola etiqueta justo antes de `</body>`. Cambia solo la ruta:

| Página | Etiqueta |
| --- | --- |
| `index.html`, `sobre.html` y demás de la raíz | `<script src="asistente/boton.js" defer></script>` |
| `articulos/…`, `televisores/`, `hub/`… | `<script src="../asistente/boton.js" defer></script>` |
| `hub/servicios/`, `hub/my-craft-house/` | `<script src="../../asistente/boton.js" defer></script>` |
| `404.html` | `<script src="/asistente/boton.js" defer></script>` |

- El botón trae sus propios estilos: no hay que tocar `estilo.css`.
- Se coloca solo encima de las barras fijas `.barra`, `.fijo`, `.compbar` y `#barra`. Si una herramienta nueva usa otro nombre, se añade en `BARRAS`, dentro de `boton.js`.
- En `estafa/` la página prohíbe las conexiones. El botón lo detecta y pasa a ser un enlace a `asistente/`. No hay que cambiar esa política.
- `privacidad.html`: el texto está en `ficha.json`, campo `guarda`.

## Recrear el índice

Hay que hacerlo **en cada publicación**, después de cambiar un texto, un precio o un catálogo y antes de subirlo:

```
node asistente/crear-indice.js            # escribe asistente/indice.json y app/lista.json: hay que subir los dos
node asistente/crear-indice.js --revisar  # no escribe; termina con error si el índice quedó viejo
node asistente/probar.js                  # unas 160 preguntas de control; termina con error si alguna falla
```

Necesita Node y Playwright. Encuentra solo las páginas de la raíz, `articulos/`, `hub/` y cada carpeta con `index.html`. Falla si una página queda sin texto o si el índice pasa de 300 KB.

## Página o herramienta nueva

1. Recrear el índice. Con eso ya se encuentra.
2. Si hay preguntas que deben abrirla, añadir su regla en `REGLAS` (`datos.js`).
3. Si quiere ejemplos propios, añadir 4 en `EJEMPLOS` (`datos.js`). Sin ellos usa los generales.
4. Añadir una o dos preguntas en `probar.js` y correrlo.

## Archivos

- `boton.js`: el botón. Es lo único que carga cada página.
- `ventana.js`: la ventana. `contestar()` es el único punto que hay que cambiar para otra forma de responder.
- `motor.js`: el buscador. `datos.js`: sinónimos, reglas y ejemplos.
- `index.html`, `pagina.js`, `pagina.css`: la página `asistente/`.

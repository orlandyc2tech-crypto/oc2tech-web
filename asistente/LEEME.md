# Guarapo, el asistente de la página (fase 1)

Un buscador en el navegador. Sin servidor, sin claves, sin guardar nada.

## Poner a Guarapo en una página

Una sola etiqueta justo antes de `</body>`. Cambia solo la ruta:

| Página | Etiqueta |
| --- | --- |
| `index.html`, `sobre.html` y demás de la raíz | `<script src="asistente/boton.js" defer></script>` |
| `articulos/…`, `televisores/`, `hub/`… | `<script src="../asistente/boton.js" defer></script>` |
| `hub/servicios/`, `hub/my-craft-house/` | `<script src="../../asistente/boton.js" defer></script>` |
| `404.html` | `<script src="/asistente/boton.js" defer></script>` |

- Trae sus propios estilos: no hay que tocar `estilo.css`.
- Entra cuando la página ya cargó. Saluda una vez por visita, a los 4 segundos o en cuanto el globo tenga sitio, y el globo se va a los 7. No guarda nada para saberlo: mira si la persona llegó desde otra página del sitio.
- Se esconde mientras alguien escribe y respeta a quien pide menos movimiento.
- Lo que dice en cada página está en `FRASES`, dentro de `guarapo.js`. Debe prometer buscar, nunca conversar.
- Nunca tapa un botón ni un enlace. Con la página quieta sube hasta el primer sitio libre y, si no hay, se aparta hasta que lo haya. El globo espera al primer sitio donde cabe y se cierra si al bajar empieza a tapar algo. De una tarjeta grande o la miniatura de un video cuenta el texto, no la imagen. Lo prueba `sinTapar`, en el vigilante.
- Se coloca solo encima de las barras fijas `.barra`, `.fijo`, `.compbar` y `#barra`. Si una herramienta nueva usa otro nombre, se añade en `BARRAS`, dentro de `boton.js`.
- En `estafa/` la página prohíbe las conexiones. Guarapo lo detecta y pasa a ser un enlace a `asistente/`. No hay que cambiar esa política.
- `privacidad.html`: el texto está en `ficha.json`, campo `guarda`.

## Recrear el índice

Hay que hacerlo **en cada publicación**, después de cambiar un texto, un precio o un catálogo y antes de subirlo:

```
node asistente/crear-indice.js            # escribe asistente/indice.json, asistente/indice.js y app/lista.json: hay que subir los tres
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

- `boton.js`: cuándo entra, saluda y se esconde. Es lo único que carga cada página.
- `guarapo.js`: sus estados y sus frases. `guarapo/`: sus imágenes, una por estado. `fijo.webp` es la única que se copia para usar sin internet.
- `ventana.js`: la ventana. `contestar` es el único punto que hay que cambiar para otra forma de responder.
- `consulta.js`: carga el índice y el motor para la ventana y para la búsqueda de la cabecera.
- `indice.js`: el mismo `indice.json`, para `estafa/`.
- `motor.js`: el buscador. `datos.js`: sinónimos, reglas y ejemplos.
- `index.html`, `pagina.js`, `pagina.css`: la página `asistente/`.

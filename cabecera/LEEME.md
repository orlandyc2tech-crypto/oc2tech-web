# La cabecera

Una sola, igual en todas las páginas. En celular: 3 rayitas, logo y lupa. Desde 1000 px de ancho: secciones y barra de búsqueda a la vista. Sigue arriba al bajar.

## Cambiarla

- **La fila** (logo, secciones de computadora, botones): en `poner.js`, y después `node cabecera/poner.js`, que la escribe en todos los `.html`. No cambiarla a mano dentro de una página: el vigilante lo avisa.
- **El menú de las 3 rayitas**: la lista `MENU`, arriba en `cabecera.js`. No hay que tocar las páginas.
- **Los estilos**: en `estilo.css`, sección «Cabecera».

## Página nueva

Poner estas 2 marcas justo después de `<body>` y correr `node cabecera/poner.js`:

```
<!-- cabecera: la escribe cabecera/poner.js, no cambiar aquí -->
<!-- /cabecera -->
```

Si es una herramienta, añadirla también en `MENU`. Una categoría nueva de artículos va en `MENU` y en los filtros de `articulos/index.html`; su enlace es `articulos/#articulos-nombre`.

## Segunda fila

El armador, el Hub y las herramientas que ya tenían menú propio lo llevan debajo, en `<nav class="cab-propio">`, después de la marca de cierre. No se queda fija al bajar.

## Piezas fijas

`--cab` es el alto de la cabecera y `--tira` el de la segunda fila. Todo lo que use `position: sticky` dentro de una página empieza en `top: var(--cab)` o más abajo.

## La búsqueda

Es la de Guarapo: `asistente/consulta.js` carga el mismo índice y el mismo motor. `sugerir()`, en `asistente/motor.js`, es lo que contesta mientras se escribe. «Preguntarle a Guarapo» avisa con el evento `oc2-preguntar`, que recoge `asistente/boton.js`. En `estafa/`, que prohíbe las conexiones, el índice llega como programa (`asistente/indice.js`) y la pregunta se abre en `asistente/`.

## Cerrar

X, tocar fuera, Escape y el botón de atrás. Al abrir se añade un paso al historial, para que «atrás» cierre en lugar de salir. Al cerrar de otra forma, ese paso se quita.

Las pruebas están en `cabeceras()`, dentro de `datos/vigilante.mjs`.

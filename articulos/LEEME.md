# Los artículos

`index.html` es la página con todos: la lista completa, del más nuevo al más viejo, con buscador y filtros (`lista.js`). La portada enseña solo los 6 primeros.

## Artículo nuevo

1. Crear `articulos/NOMBRE.html` copiando uno reciente. Así trae los 2 botones «Compartir» (`data-compartir`) y `../js/compartir.js`.
2. Poner su tarjeta **arriba del todo** en la lista de `articulos/index.html`, copiando la forma de las demás. `data-tema`: hardware, gaming, smartphones o software. `data-busca`: palabras que la gente usaría y que no están en el título, sin acentos.
3. Correr `node datos/portada.mjs`. Copia a la portada los 6 primeros y pone el primero en «Lo más reciente». Esas dos partes de `index.html` no se cambian a mano.
4. Lo de siempre: `sitemap.xml` (también el `lastmod` de `articulos/`), `datos/vigilancia.json` y `node asistente/crear-indice.js`.

Si cambia el título o el resumen de un artículo, se cambia en su tarjeta de `articulos/index.html` y se repite el paso 3.

El vigilante falla si un artículo no está en la lista, si está 2 veces o si la portada no tiene los 6 primeros.

## Enlaces a un tema

`articulos/#articulos-gaming`. Los de antes, `index.html#articulos-gaming`, llevan ahí solos. `index.html#articulos` sigue siendo la sección de la portada.

## La serie «Cómo funciona»

`como-funciona/index.html` reúne los artículos que explican algo desde cero. Uno nuevo de esta serie necesita 2 cosas más: su tarjeta en el grupo que le toque (mismo título que en `articulos/index.html`) y, al final del artículo, el enlace «Toda la serie «Cómo funciona»». El vigilante falla si falta una de las dos. Las cifras escritas en letra («Once…») se cambian a mano.

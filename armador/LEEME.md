# Armador de PC: cómo agregar un grupo de piezas

El catálogo está en `piezas.js`. La pantalla muestra primero los modelos («RTX 5070 de 12 GB») y después las marcas y versiones. Una pieza nueva entra sola en su modelo por sus datos (en gráficas, `chip` y `vram`): no hay que tocar la pantalla.

El grupo acordado para cada repaso semanal, desde el 2 de enero de 2027: 6 gráficas, 5 placas madre, 3 fuentes y 3 procesadores.

## Pasos

1. **Escoger.** Buscar en Newegg qué se vende nuevo y con existencias, vendido por la tienda. Dar prioridad a modelos con una sola versión en el armador y a zócalos con pocas placas. Sin piezas Crucial.
2. **Verificar en la página del fabricante.** Ninguna medida sale de una tienda ni de memoria. Si falta un dato que se pide abajo, esa pieza no entra.
   - Gráfica: largo, alto y grosor en mm, consumo, conector y fuente recomendada.
   - Placa: zócalo, chip, formato, tipo de memoria, ranuras, máximo de GB, cada M.2 con su generación, SATA, Wi-Fi y si actualiza la BIOS sin procesador.
   - Fuente: vatios, formato, largo, conector 12V-2x6, cables de 8 pines (6+2) para gráfica y certificación.
   - Procesador: núcleos, hilos, GHz máximos, consumo base y máximo, gráficos, disipador incluido y tipo de memoria.
3. **Escribirla en `piezas.js`**, copiando la línea de una pieza parecida, justo debajo de las de su modelo. El nombre empieza por la marca. El `id` es nuevo, en minúsculas y sin signos, y no se cambia nunca: va en los enlaces que la gente ya guardó.
   - `costo` va de 1 (económica) a 4 (la más cara) y es relativo a su categoría.
   - Gráfica con conector de 16 pines: `h: 1, adapt: N` (N = cables de 8 pines que usa el adaptador, según la ficha de esa misma tarjeta). Si la ficha no lo dice, `adapt: null`: la página muestra «sin dato». Nunca se copia de otra tarjeta. Con conectores de 8 pines: `p8: N`.
   - `m2: [5, 4, 3]` es la generación de cada ranura. `wifi: 0` si no trae. `flash: 1` solo si el fabricante lo anuncia.
   - Si `actualizar/datos.js` ya tiene ese procesador o gráfica, usar el mismo `id`.
4. **Gráficas:** poner `[grosor, alto]` en la tabla `GR` de `modelos3d.js`.
5. **Precio** en `precios.js`, como `[mínimo, máximo]`, y la fecha y la fuente en su comentario. Si el precio ya está en `actualizar/datos.js`, se cambia allí. Después se anota en el historial, con su tienda: `node datos/historial.mjs faltan > /tmp/filas.csv`, se completan la tienda y de dónde se leyó, y `node datos/historial.mjs anotar /tmp/filas.csv`.
6. **Fechas:** `revisado` en `piezas.js` y `FECHA` en `armador.js`.
7. **Imagen y revisión:**
   ```
   HERRAMIENTAS=/tmp/h/node_modules node datos/armador-imagenes.mjs crear
   node datos/armador-imagenes.mjs revisar
   ```
   Mirar las imágenes nuevas antes de publicarlas.
8. **Combinaciones.** Antes de empezar, `node datos/probar-motores.mjs guardar /tmp/antes.json`; al terminar, `node datos/probar-motores.mjs comparar /tmp/antes.json`. Tiene que decir «0 incumplen» en todas: «¿Qué actualizo primero?» usa este mismo catálogo.
9. **Publicar** como cualquier otro cambio: `node asistente/crear-indice.js`, `node asistente/probar.js`, `node datos/vigilante.mjs codigo`, y subir también `asistente/indice.json` y `app/lista.json`.

Si una pieza no queda completa, no se publica y se le dice a Neo cuál fue.

## Archivos

- `piezas.js` catálogo, zócalos, tiendas y reglas de agrupar (`modelo`)
- `motor.js` compatibilidad y sugerencias
- `propias.js` piezas que escribe el visitante («La mía no está en la lista») y el enlace para compartirlas
- `armador.js` pantallas; `pc3d.js` y `modelos3d.js` escena y modelos 3D en mm

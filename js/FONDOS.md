# Fondos con hardware

`fondo.js` dibuja pistas de circuito y piezas en 3D detrás del contenido. Muestra aprobada por Neo: https://claude.ai/artifact/3zFHdWhqdsxAjQKDrrtY4m

## Ponerlo en una página

1. Una sola etiqueta, antes de `asistente/boton.js`: `<script src="../js/fondo.js" defer></script>`.
   - `data-fuerza=".58"` es la intensidad media (portada y hub). Sin ella va en suave (.3).
   - `data-en=".banda, .ar-sec"` pone solo pistas en esas secciones, aunque la herramienta las escriba después.
   - `data-espera` (portada): no dibuja ni baja nada hasta el primer movimiento de scroll, para que abrir la página cueste lo mismo que sin fondo.
2. En la sección: `data-fondo="grafica"` (procesador, grafica, telefono, televisor o camara) o `data-fondo="pistas"`.
   - `data-hasta=".standfirst + *"`: el fondo termina ahí. Obligatorio en los artículos, para que nunca quede detrás del texto largo.
   - `data-ancla="#video"`: la pieza acompaña a ese elemento y no a la sección entera.
   - `data-hueco`: en celular la pieza va en un espacio al final de la sección (`estilo.css`, y `HUECO` en `fondo.js`). La pieza nunca pasa del alto de ese espacio: una pieza nueva necesita su línea en `VISIBLE` (`fondo.js`) y en `PIEZAS` de la prueba `fondos` (`datos/vigilante.mjs`).

## Reglas

- Portada: las 5 piezas. Herramientas: solo la pieza de su tema; si ya tienen un modelo 3D, solo pistas. Hub: la cámara en los comerciales.
- El dibujo casi se borra detrás de cada texto (`LIMPIA`). No bajarlo: es lo que mantiene el contraste en los dos temas.
- El dibujo se adapta al equipo: si se atrasa al bajar, pierde detalle, y si ni así alcanza, el fondo se retira solo (`DETALLE`).
- Las piezas se bajan después de la página y cuando su sección está por verse. Al alejarse se sueltan de la memoria.
- Con «reducir movimiento» el fondo queda quieto. Con ahorro de datos o red 2G queda quieto y no se baja ninguna pieza: solo pistas. Sin internet, igual.

## Hacer otra pieza

El programa de Blender está en `fuente/` dentro de la muestra (`fondos.txt` y `guarapo.txt`, que se guardan como `.py`). Sale una imagen de 3600 x 1800 con 24 cuadros de 600 x 450, en 6 columnas y 4 filas, sobre fondo transparente. Va en `img/fondos/NOMBRE.webp`, y para celular la misma a 2400 x 1200 en `NOMBRE-m.webp`.

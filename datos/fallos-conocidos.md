# Fallos conocidos

Lo que el revisor de la página busca cada semana. Cada fallo nuevo se añade aquí con su fecha. Si una máquina puede medirlo, se convierte además en una prueba de `datos/vigilante.mjs`, para que no vuelva.

| Fallo | Dónde mirar | Lo prueba el vigilante |
| --- | --- | --- |
| La primera opción recomendada no cumple lo que pidió la persona | Los 5 selectores | Sí: `datos/probar-motores.mjs` |
| Una frase explica lo contrario de lo que muestra el resultado | Los «por qué» de cada resultado y los avisos | En parte: «¿Qué actualizo primero?», en `datos/probar-motores.mjs` |
| Un precio de otro año usado como actual | Catálogos y artículos. Ejemplo real: el Alienware a $1,449.99 era una oferta de diciembre de 2025 | No |
| 2 páginas dan cifras distintas para lo mismo sin explicar por qué | Artículos, herramientas, portada y asistente | No |
| El título o la descripción del video afirma algo que el artículo desmiente | YouTube contra `articulos/` | No |
| El asistente contesta con algo que no tiene que ver | `asistente/` | En parte: `asistente/probar.js` |
| Texto cortado en una imagen, un botón o un menú en celular | 360 y 390 píxeles | Botones y menús, sí. Imágenes, no |
| El contenido salta mientras carga | Con programas y letras que llegan tarde | Sí: salto máximo de 0.10 |
| Una página publicada que no está en la portada, en Herramientas o en el sitemap | `index.html`, `herramientas/`, `hub/`, `sitemap.xml` | Sí |
| Una fecha vencida, o un «este mes» que ya pasó | Pies, títulos, portada y `datos/vigilancia.json` | Pies, títulos con el año y las cifras de la portada, sí. Lo demás, no |

## Encontrados después

| Fecha | Fallo | Dónde estaba | Ahora lo prueba |
| --- | --- | --- | --- |
| 24 dic 2026 | El contenido saltaba al cargar, sobre todo con mala señal | actualizar, asistente, carga, estafa, herramientas, internet, laptops, primer-dia y telefonos | Vigilante |
| 24 dic 2026 | Un enlace a una fuente dejó de existir (Juniper) | internet | Vigilante, los lunes |
| 24 dic 2026 | Decía «Bien» en un punto que medía 0 Mbps, y no avisaba de que no había conexión | internet | `probar-motores.mjs`, 4,800 casos |
| 24 dic 2026 | Decía «sale de sus mediciones» sin que hubieran medido nada | internet | `probar-motores.mjs` |
| 24 dic 2026 | Aceptaba sin avisar más velocidad lejos que al lado del router | internet | No |
| 24 dic 2026 | El asistente no entendía «q», «yamo» o «seris s», no reconocía una llamada del banco que pide el pin, y contestaba otra cosa sobre pantallas marcadas, laptops usadas y datos borrados | asistente | `asistente/probar.js`, 11 preguntas más |
| 24 dic 2026 | El texto culpaba siempre a la pieza recomendada y el panel decía otra cosa. Con juegos «De los dos», el panel y el estado de cada pieza solo miraban los exigentes | actualizar | `probar-motores.mjs`, 73,728 casos |
| 31 dic 2026 | Si el botón no recibe el foco, como puede pasar en iPhone, el resultado se escondía nada más aparecer | estafa | Vigilante |
| 31 dic 2026 | No veía señales en un peaje falso, en «paypa1» o «amaz0n» ni en «deposita 200 y retiras 2000» | estafa | `probar-motores.mjs`, 13 mensajes |
| 31 dic 2026 | Contestaba la batería de la MacBook Air a quien preguntaba por el iPhone Air, y la luz de la sala a quien preguntaba cuánta luz gasta una tele; no entendía «cuánto dura la batería», una fuente para una gráfica, un peaje ni un carro que maneja solo | asistente | `asistente/probar.js`, 8 preguntas más |
| 31 dic 2026 | Escribía «ia local» y «3d, cad y render» en minúsculas | armador | No |
| 31 dic 2026 | Con pantalla de 600 píxeles, la frase de arriba pasaba de una línea a dos al llegar las letras y empujaba todo; solo a veces | carga | Vigilante |

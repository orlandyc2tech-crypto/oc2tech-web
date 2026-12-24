/* Catálogo del selector de televisores de OC²Tech. Modelos que se venden en Estados Unidos.

   Para actualizar: cambiar "revisado", los precios y las líneas de cada televisor.
   Para agregar uno: copiar un bloque completo y darle un id nuevo.

   tam      tamaño en pulgadas: [precio de lista, precio visto, fecha en que se vio]
            null = no se encontró. El presupuesto usa el precio visto y, si falta, el de lista.
   panel    oled, rgb (LCD con luz de tres colores), mini (LCD Mini LED) o led (LCD sencillo)
   nits     brillo HDR medido en una ventana del 10 %; fuente = quién lo midió y en qué tamaño
   h21      entradas HDMI que aceptan 4K a 120 Hz o más; hz = máximo en 4K
   dv       acepta Dolby Vision
   Notas de 1 a 5, valoración propia a partir de las fichas y de pruebas publicadas:
   negro, brillo, refl (control de reflejos), lat (cómo se ve de lado), juego, mov (movimiento) */
window.TVS = {
  revisado: "24 de diciembre de 2026",

  /* {q} se reemplaza por el modelo. afiliado: texto que se agrega al final del
     enlace si algún día hay cuenta de afiliado. Vacío = enlace normal. */
  tiendas: [
    { id: "amazon", nombre: "Amazon", url: "https://www.amazon.com/s?k={q}", afiliado: "" },
    { id: "bestbuy", nombre: "Best Buy", url: "https://www.bestbuy.com/site/searchpage.jsp?st={q}", afiliado: "" },
    { id: "walmart", nombre: "Walmart", url: "https://www.walmart.com/search?q={q}", afiliado: "" },
    { id: "target", nombre: "Target", url: "https://www.target.com/s?searchTerm={q}", afiliado: "" },
    { id: "bh", nombre: "B&H", url: "https://www.bhphotovideo.com/c/search?q={q}", afiliado: "" }
  ],
  oficial: {
    LG: "https://www.lg.com/us/tvs", Samsung: "https://www.samsung.com/us/tvs/", Sony: "https://electronics.sony.com/tv-video/televisions/c/all-tvs",
    TCL: "https://us.tcl.com/", Hisense: "https://www.hisense-usa.com/", Roku: "https://www.roku.com/products/roku-tv", Vizio: "https://www.vizio.com/"
  },
  paneles: {
    oled: { n: "OLED", d: "Cada punto se enciende y se apaga solo. Negro completo, sin halos." },
    rgb: { n: "RGB Mini LED", d: "LCD con miles de luces rojas, verdes y azules detrás. Mucho color y brillo." },
    mini: { n: "Mini LED", d: "LCD con luces pequeñas que se atenúan por zonas. Muy brillante, con algún halo." },
    led: { n: "LED sencillo", d: "LCD con una luz que sube o baja entera. El negro se ve gris a oscuras." }
  },

  televisores: [
    /* ---------- OLED ---------- */
    { id: "b6", n: "LG B6", marca: "LG", ano: 2026, panel: "oled", nits: 780, fuente: "Tom's Guide, 65 pulgadas", h21: 4, hz: 120, dv: true, sis: "webOS",
      negro: 5, brillo: 2.6, refl: 1.5, lat: 4.6, juego: 4.6, mov: 4.6,
      tam: { 48: [1199.99, 599, "22 dic"], 65: [1999.99, 1299.99, "24 dic"], 77: [2799.99, 2299.99, "7 dic"], 83: [4499.99, 2799.99, "22 dic"] },
      bien: "Negro completo y cuatro entradas rápidas para consolas en el OLED básico de LG.",
      ojo: ["Refleja como un espejo con luces encendidas, según TechRadar.", "Sonido flojo: 20 W y pocos graves.", "También sale en 55 pulgadas; esa versión no está aquí porque no se encontró un precio confiable."] },
    { id: "c6", n: "LG C6", marca: "LG", ano: 2026, panel: "oled", nits: 1355, fuente: "Tom's Guide, 65 pulgadas", h21: 4, hz: 165, dv: true, sis: "webOS",
      negro: 5, brillo: 3.4, refl: 3.4, lat: 4.6, juego: 5, mov: 4.7,
      tam: { 42: [1399.99, 1099.99, "7 dic"], 48: [1599.99, 1199.99, "7 dic"], 55: [1999.99, 1249.99, "24 dic"], 65: [2699.99, 1399.99, "16 dic"], 77: [3699.99, 2299.99, "22 dic"], 83: [5299.99, 3299.99, "22 dic"] },
      bien: "OLED con un 74 % más de brillo HDR medido que el B6 y tamaños desde 42 pulgadas.",
      ojo: ["Sonido débil para su precio.", "Solo los de 77 y 83 pulgadas llevan el panel más brillante, el del G6."] },
    { id: "g6", n: "LG G6", marca: "LG", ano: 2026, panel: "oled", nits: 2932, fuente: "Tom's Guide, 65 pulgadas", h21: 4, hz: 165, dv: true, sis: "webOS",
      negro: 5, brillo: 4.6, refl: 4.3, lat: 4.8, juego: 5, mov: 4.8,
      tam: { 55: [2499.99, 1899.99, "16 dic"], 65: [3399.99, 2299.99, "22 dic"], 77: [4499.99, 3499.99, "16 dic"], 83: [6499.99, null, null] },
      bien: "El OLED más brillante de esta lista en la prueba de Tom's Guide, con buen control de reflejos.",
      ojo: ["El pedestal se vende aparte: viene pensado para la pared.", "Sin HDR10+."] },
    { id: "s85h", n: "Samsung S85H", marca: "Samsung", ano: 2026, panel: "oled", nits: 770, fuente: "Tom's Guide", h21: 4, hz: 120, dv: false, sis: "Tizen",
      negro: 5, brillo: 2.6, refl: 1.5, lat: 4.6, juego: 4.5, mov: 4.6,
      tam: { 48: [1199.99, 799.99, "16 dic"], 55: [1499.99, 999.99, "16 dic"], 65: [1999.99, 1199.99, "16 dic"], 77: [2799.99, 1999.99, "10 dic"], 83: [4499.99, 2999.99, "10 dic"] },
      bien: "OLED con cuatro entradas a 120 Hz, de los más baratos por pulgada.",
      ojo: ["Sin tratamiento antirreflejo: sufre en cuartos con mucha luz.", "Samsung no usa Dolby Vision, el formato HDR de Netflix y Disney+. Esos contenidos se ven en HDR10 o HDR10+."] },
    { id: "s90h", n: "Samsung S90H", marca: "Samsung", ano: 2026, panel: "oled", nits: 1500, fuente: "Forbes, 65 pulgadas", h21: 4, hz: 165, dv: false, sis: "Tizen",
      negro: 4.8, brillo: 3.5, refl: 4.6, lat: 4.6, juego: 5, mov: 4.7,
      tam: { 42: [1399.99, 1099.99, "10 dic"], 48: [1599.99, 1199.99, "10 dic"], 55: [1999.99, 1399.99, "10 dic"], 65: [2699.99, 1599.99, "16 dic"], 77: [3699.99, 2499.99, "16 dic"], 83: [5299.99, 3299.99, "16 dic"] },
      bien: "OLED con pantalla mate: The Shortcut casi no vio reflejos junto a una ventana.",
      ojo: ["Sin Dolby Vision.", "Samsung no garantiza el mismo tipo de panel OLED en todos los tamaños."] },
    { id: "s95h", n: "Samsung S95H", marca: "Samsung", ano: 2026, panel: "oled", nits: 2721, fuente: "Tom's Guide", h21: 4, hz: 165, dv: false, sis: "Tizen",
      negro: 4.8, brillo: 4.5, refl: 4.8, lat: 5, juego: 5, mov: 4.8,
      tam: { 55: [2499.99, 1999.99, "22 dic"], 65: [3399.99, 2299.99, "22 dic"], 77: [4499.99, 3499.99, "22 dic"], 83: [6499.99, 4999.99, "22 dic"] },
      bien: "Mucho brillo y la pantalla mate que mejor apaga los reflejos, según Tom's Guide.",
      ojo: ["El marco ancho tipo cuadro no gusta a todos.", "Sin Dolby Vision."] },
    { id: "b82", n: "Sony Bravia 8 II", marca: "Sony", ano: 2025, panel: "oled", nits: 1633, fuente: "Tom's Guide", h21: 2, hz: 120, dv: true, sis: "Google TV",
      negro: 5, brillo: 3.7, refl: 2.4, lat: 5, juego: 3.3, mov: 4.7,
      tam: { 55: [2999.99, null, null], 65: [3299.99, 2399.99, "23 dic"] },
      bien: "Color muy amplio, buena imagen de lado y buen sonido propio.",
      ojo: ["Modelo de 2025, con solo dos entradas HDMI 2.1 y una de ellas ocupa la barra de sonido.", "El antirreflejo se queda corto en cuartos claros."] },
    { id: "rokuoled", n: "Roku Pro Series OLED", marca: "Roku", ano: 2026, panel: "oled", nits: 462, fuente: "TechRadar", h21: 2, hz: 120, dv: true, sis: "Roku",
      negro: 5, brillo: 1.8, refl: 1.6, lat: 4.5, juego: 3.6, mov: 4.5, tiendas: ["amazon"],
      tam: { 55: [999.99, 899, "15 dic"], 65: [1199.99, null, null] },
      bien: "OLED con el sistema de Roku, el más sencillo de manejar.",
      ojo: ["Midió 462 nits, el OLED menos brillante de esta lista.", "TechRadar duda de que sus cuatro HDMI acepten 4K a 120 Hz: confirmó dos."] },

    /* ---------- RGB Mini LED ---------- */
    { id: "b92", n: "Sony Bravia 9 II", marca: "Sony", ano: 2026, panel: "rgb", nits: 3903, fuente: "Tom's Guide", h21: 2, hz: 120, dv: true, sis: "Google TV",
      negro: 4.3, brillo: 5, refl: 4.5, lat: 3.3, juego: 3.6, mov: 4,
      tam: { 65: [3599.99, 3299.99, "23 dic"], 75: [4599.99, null, null], 85: [6499.99, null, null] },
      bien: "El más brillante de la lista, con pantalla mate y buen sonido.",
      ojo: ["Solo dos entradas HDMI 2.1.", "De lado aparecen halos alrededor de lo brillante."] },
    { id: "b72", n: "Sony Bravia 7 II", marca: "Sony", ano: 2026, panel: "rgb", nits: 2077, fuente: "Tom's Guide, 65 pulgadas", h21: 2, hz: 120, dv: true, sis: "Google TV",
      negro: 3.9, brillo: 4.1, refl: 2, lat: 3, juego: 3.6, mov: 3.8,
      tam: { 50: [1599.99, 999.99, "24 dic"], 55: [2099.99, 1199.99, "24 dic"], 65: [2599.99, 1499.99, "23 dic"], 75: [3099.99, 1999.99, "24 dic"], 85: [3999.99, 2799.99, "24 dic"] },
      bien: "Luz RGB desde 50 pulgadas y color muy trabajado.",
      ojo: ["Pantalla brillante: refleja en escenas oscuras con luces encendidas.", "Solo dos entradas HDMI 2.1."] },
    { id: "r95h", n: "Samsung R95H", marca: "Samsung", ano: 2026, panel: "rgb", nits: 2163, fuente: "Tom's Guide", h21: 4, hz: 165, dv: false, sis: "Tizen",
      negro: 4, brillo: 4.2, refl: 4.4, lat: 3.2, juego: 5, mov: 4,
      tam: { 65: [3199.99, 2499.99, "10 dic"], 75: [4499.99, 3799.99, "10 dic"], 85: [6499.99, 5499.99, "10 dic"] },
      bien: "Pantalla mate, colores amplios y cuatro entradas a 165 Hz.",
      ojo: ["Cuesta como un OLED de gama alta.", "Sin Dolby Vision y con altavoces flojos."] },
    { id: "r85h", n: "Samsung R85H", marca: "Samsung", ano: 2026, panel: "rgb", nits: 1000, aprox: true, fuente: "SamMobile", h21: 4, hz: 144, dv: false, sis: "Tizen",
      negro: 3.5, brillo: 3.4, refl: 3.4, lat: 1.6, juego: 4.6, mov: 3.2,
      tam: { 55: [1599.99, 999.99, "10 dic"], 65: [2099.99, 1199.99, "10 dic"], 75: [2799.99, 1499.99, "10 dic"], 85: [3999.99, 2499.99, "10 dic"] },
      bien: "Luz RGB con cuatro entradas rápidas por debajo del precio de sus rivales.",
      ojo: ["SamMobile lo pone entre los peores de su precio visto de lado, con un tono rojizo.", "Apenas pasa de 1,000 nits, poco para un RGB.", "Sin Dolby Vision."] },
    { id: "ur8", n: "Hisense UR8", marca: "Hisense", ano: 2026, panel: "rgb", nits: 3542, fuente: "Tom's Guide, 75 pulgadas", h21: 4, hz: 180, dv: true, sis: "Google TV",
      negro: 4, brillo: 4.6, refl: 4.2, lat: 2.8, juego: 4.6, mov: 3.5,
      tam: { 55: [1499.99, null, null], 65: [1999.99, 999.99, "17 dic"], 75: [2499.99, 1400, "17 dic"], 85: [3499.99, 2000, "17 dic"], 100: [5999.99, 3500, "17 dic"] },
      bien: "Pantalla mate, mucho brillo y cuatro HDMI 2.1.",
      ojo: ["La exactitud de color queda por detrás de Samsung y TCL en la prueba de TechRadar.", "Se nota pérdida de textura en movimientos rápidos."] },

    /* ---------- Mini LED ---------- */
    { id: "qm8l", n: "TCL QM8L", marca: "TCL", ano: 2026, panel: "mini", nits: 3719, fuente: "Tom's Guide, 75 pulgadas", h21: 4, hz: 144, dv: true, sis: "Google TV",
      negro: 4.3, brillo: 4.8, refl: 2.4, lat: 2.5, juego: 4.5, mov: 3,
      tam: { 65: [2499.99, 999.99, "24 dic"], 75: [2999.99, 1397, "22 dic"], 85: [3999.99, 1999.99, "24 dic"], 98: [5999.99, 2999.99, "24 dic"] },
      bien: "Más de 3,700 nits medidos y negros profundos para un LCD.",
      ojo: ["La pantalla brillante deja ver el reflejo directo de una ventana.", "Pierde calidad en los asientos de los lados."] },
    { id: "qm7l", n: "TCL QM7L", marca: "TCL", ano: 2026, panel: "mini", nits: 2270, fuente: "Tom's Guide, 75 pulgadas", h21: 2, hz: 144, dv: true, sis: "Google TV",
      negro: 4.1, brillo: 4.2, refl: 1.8, lat: 2, juego: 3.8, mov: 2.6,
      tam: { 55: [1199.99, 699.99, "24 dic"], 65: [1499.99, 847.99, "24 dic"], 75: [1999.99, 1199.99, "23 dic"], 85: [2499.99, null, null], 98: [3999.99, null, null] },
      bien: "Mucho brillo y buen contraste por su precio.",
      ojo: ["Refleja ventanas y lámparas, sobre todo en escenas oscuras.", "En su modo de juego deja estela en lo que se mueve rápido."] },
    { id: "qm6k", n: "TCL QM6K", marca: "TCL", ano: 2025, panel: "mini", nits: 695, fuente: "Tom's Guide", h21: 2, hz: 144, dv: true, sis: "Google TV",
      negro: 3.6, brillo: 2.9, refl: 2, lat: 2.2, juego: 3.3, mov: 3,
      tam: { 55: [599.99, 497.99, "24 dic"], 65: [799.99, 547.99, "24 dic"], 75: [999.99, null, null], 85: [1499.99, null, null], 98: [2299.99, null, null] },
      bien: "Mini LED de 144 Hz de los más baratos.",
      ojo: ["Modelo de 2025, con menos brillo que los nuevos.", "Respuesta algo más lenta en juegos: 13.1 ms."] },
    { id: "u7sg", n: "Hisense U7SG", marca: "Hisense", ano: 2026, panel: "mini", nits: 2867, fuente: "Tom's Guide, 65 pulgadas", h21: 4, hz: 165, dv: true, sis: "Google TV",
      negro: 3.6, brillo: 4.5, refl: 4.1, lat: 2.4, juego: 4.8, mov: 3.4,
      tam: { 55: [1299.99, null, null], 65: [1499.99, 847.99, "24 dic"], 75: [1999.99, 1299.99, "10 dic"], 85: [2499.99, 1700, "17 dic"], 100: [4499.99, 3000, "17 dic"] },
      bien: "Pantalla mate, brillo alto, cuatro HDMI 2.1 y altavoces por encima de lo normal.",
      ojo: ["Los negros son flojos para su precio, según Tom's Guide.", "Las opciones de privacidad vienen activadas a favor de la marca: revísenlas al instalar."] },
    { id: "u6sf", n: "Hisense U6SF Pro", marca: "Hisense", ano: 2026, panel: "mini", nits: 1265, fuente: "Tom's Guide", h21: 2, hz: 144, dv: true, sis: "Fire TV",
      negro: 3.6, brillo: 3.7, refl: 4, lat: 2, juego: 3.7, mov: 2.5,
      tam: { 55: [849.99, 599.99, "24 dic"], 65: [1099.99, 649.99, "24 dic"], 75: [1399.99, 749, "15 dic"], 85: [1999.99, 1099.99, "3 dic"], 100: [3499.99, 1999.99, "3 dic"] },
      bien: "Pantalla mate y Mini LED a precio de gama baja. Es el económico preferido de RTINGS.",
      ojo: ["Halos visibles en escenas oscuras.", "Fire TV muestra bastante publicidad y va lento.", "Deja estela en deportes y juegos rápidos."] },
    { id: "qn90h", n: "Samsung QN90H", marca: "Samsung", ano: 2026, panel: "mini", nits: null, fuente: "", h21: 4, hz: 144, dv: false, sis: "Tizen",
      negro: 3.8, brillo: 4, refl: 4.3, lat: 2.5, juego: 4.6, mov: 3.6,
      tam: { 65: [null, 1199.99, "24 dic"], 75: [null, 1499.99, "10 dic"], 85: [null, 1999.99, "10 dic"] },
      bien: "Pantalla mate y cuatro entradas a 144 Hz para cuartos claros.",
      ojo: ["No encontramos una medición publicada de su brillo: sus notas son una estimación.", "Sin Dolby Vision."] },
    { id: "qn70h", n: "Samsung QN70H", marca: "Samsung", ano: 2026, panel: "mini", nits: 484, fuente: "Netzwelt, 65 pulgadas", h21: 0, hz: 60, dv: false, sis: "Tizen",
      negro: 2.2, brillo: 2.3, refl: 2, lat: 2, juego: 2, mov: 2.4,
      tam: { 43: [599.99, 479.99, "10 dic"], 50: [749.99, 599.99, "10 dic"], 55: [899.99, 749.99, "10 dic"], 65: [1199.99, 799.99, "10 dic"], 75: [1499.99, 999.99, "10 dic"], 85: [2299.99, 1599.99, "10 dic"] },
      bien: "Color preciso de fábrica y tamaños desde 43 pulgadas.",
      ojo: ["Dice Mini LED, pero atenúa por pocas franjas: el negro mejora poco.", "60 Hz y ninguna entrada HDMI 2.1.", "Sin Dolby Vision."] },
    { id: "qd7", n: "Hisense QD7", marca: "Hisense", ano: 2025, panel: "mini", nits: 659, fuente: "Tom's Guide, 65 pulgadas", h21: 0, hz: 60, dv: true, sis: "Fire TV",
      negro: 3, brillo: 2.5, refl: 1.8, lat: 2.2, juego: 2.2, mov: 2.3,
      tam: { 55: [499.99, 449.99, "24 dic"], 65: [599.99, 569.39, "24 dic"] },
      bien: "Colores bastante fieles y mejora bien los canales de baja calidad.",
      ojo: ["Se queda corto en cuartos con mucha luz.", "60 Hz en estos tamaños.", "Fire TV tardó unos 50 segundos en arrancar en la prueba de Tom's Guide."] },

    { id: "vqm", n: "Vizio Mini LED Quantum 4K", marca: "Vizio", ano: 2026, panel: "mini", nits: 781, fuente: "Tom's Guide, 65 pulgadas", h21: 0, hz: 60, dv: true, sis: "Vizio OS", tiendas: ["walmart"],
      negro: 2.8, brillo: 2.7, refl: 1.7, lat: 3, juego: 2.4, mov: 1.9,
      tam: { 43: [null, 228, "24 dic"], 50: [null, 248, "24 dic"], 55: [null, 248, "24 dic"], 65: [398, 358, "24 dic"], 75: [null, 498, "24 dic"], 85: [null, 768, "24 dic"] },
      bien: "Atenúa por zonas y tiene gama amplia de color por el precio de un LED sencillo. Es el recomendado de RTINGS por menos de $300.",
      ojo: ["Vizio OS trae mucha publicidad, y configurarlo pide una cuenta de Walmart.", "Se ven halos en los subtítulos y borroso el movimiento rápido.", "Sonido débil, casi sin graves.", "Se vende en Walmart y Sam's Club, y algunos tamaños se agotan."] },

    /* ---------- LED sencillo ---------- */
    { id: "b32", n: "Sony Bravia 3 II", marca: "Sony", ano: 2026, panel: "led", nits: 520, fuente: "Tom's Guide, 65 pulgadas", h21: 4, hz: 120, dv: true, sis: "Google TV",
      negro: 1.9, brillo: 2.6, refl: 2, lat: 2.5, juego: 4.4, mov: 3.2,
      tam: { 43: [599.99, 548, "24 dic"], 50: [699.99, 598, "24 dic"], 55: [799.99, 648, "24 dic"], 65: [899.99, 749.99, "23 dic"], 75: [1199.99, 998, "24 dic"], 85: [1599.99, 1098, "24 dic"], 100: [3099.99, 2097, "24 dic"] },
      bien: "Cuatro entradas a 120 Hz desde 43 pulgadas y buen tratamiento de la imagen.",
      ojo: ["No atenúa por zonas: a oscuras el negro se ve gris.", "Sonido básico, sin graves."] },
    { id: "frame", n: "Samsung The Frame (2026)", marca: "Samsung", ano: 2026, panel: "led", nits: null, fuente: "", h21: 4, hz: 144, dv: false, sis: "Tizen", arte: true, q: "Samsung The Frame 2026 LS03H",
      negro: 1.8, brillo: 2.4, refl: 4.5, lat: 2.4, juego: 3.9, mov: 2.4,
      tam: { 55: [1199.99, 887.99, "21 dic"], 65: [1499.99, 1199.99, "10 dic"], 75: [1999.99, 1599.99, "10 dic"], 85: [2999.99, 2499.99, "10 dic"] },
      bien: "Pantalla mate que muestra cuadros cuando no la usan, con soporte plano incluido.",
      ojo: ["Se paga el diseño: por el mismo dinero hay imagen mucho mejor.", "Sin atenuación por zonas, el negro se ve gris a oscuras.", "Los 30 cuadros del mes son gratis; la colección completa es de pago."] },
    { id: "u8000h", n: "Samsung U8000H", marca: "Samsung", ano: 2026, panel: "led", nits: null, fuente: "", h21: 0, hz: 60, dv: false, sis: "Tizen",
      negro: 1.6, brillo: 1.7, refl: 2, lat: 2, juego: 1.8, mov: 2.2,
      tam: { 43: [249.99, 229.99, "10 dic"], 50: [299.99, 249.99, "10 dic"], 55: [349.99, 299.99, "10 dic"], 65: [399.99, 329.99, "10 dic"], 75: [null, 499.99, "10 dic"], 85: [null, 699.99, "10 dic"] },
      bien: "Lo básico en 4K, con muchos tamaños y precio bajo.",
      ojo: ["Sin atenuación por zonas ni gama amplia de color: el HDR casi no se nota.", "Tres HDMI, todos a 60 Hz."] },
    { id: "q8f32", n: "Samsung Q8F de 32 pulgadas", marca: "Samsung", ano: 2025, panel: "led", nits: null, fuente: "", h21: null, hz: null, dv: false, sis: "Tizen", q: "Samsung QN32Q8F",
      negro: 1.7, brillo: 2, refl: 2, lat: 2, juego: 2, mov: 2.4,
      tam: { 32: [499.99, 499.99, "22 dic"] },
      bien: "Uno de los pocos de 32 pulgadas en 4K, y el recomendado por RTINGS en ese tamaño.",
      ojo: ["Caro para su tamaño: hay modelos de 32 pulgadas en Full HD por menos de la mitad.", "Modelo de 2025. Samsung anuncia 144 Hz solo desde un PC compatible: confirmen las entradas antes de comprar para juegos."] }
  ]
};

/* Catálogo del selector de smartphones de OC²Tech. Modelos que se venden en Estados Unidos.

   Para actualizar: cambiar "revisado", los precios y las líneas de cada teléfono.
   Para agregar uno: copiar un bloque completo, darle un id nuevo (solo letras
   minúsculas y números) y cambiar los datos.

   precio   precio de lista en dólares de la versión más barata (gb = su almacenamiento)
   oferta   rebaja vista en una fecha concreta; borrarla cuando caduque
   h        horas en la prueba de batería de Tom's Guide (12.58 = 12 h 35 min). null = sin prueba
   he       si h es null: batería estimada de 1 a 5
   cam, video, perf   valoración propia de 1 a 5, a partir de la ficha y de pruebas publicadas
   zoom     aumento óptico con cámara propia (0 = no tiene teleobjetivo)
   seg      años de parches de seguridad prometidos; sis = versiones nuevas del sistema
   hasta    año en que terminaría esa promesa
   sim      true = acepta SIM física, false = solo eSIM, null = por confirmar */
window.TEL = {
  revisado: "24 de diciembre de 2026",

  /* {q} se reemplaza por el nombre del modelo. afiliado: texto que se agrega al
     final del enlace si algún día hay cuenta de afiliado. Vacío = enlace normal. */
  tiendas: [
    { id: "amazon", nombre: "Amazon", url: "https://www.amazon.com/s?k={q}", afiliado: "" },
    { id: "bestbuy", nombre: "Best Buy", url: "https://www.bestbuy.com/site/searchpage.jsp?st={q}", afiliado: "" },
    { id: "walmart", nombre: "Walmart", url: "https://www.walmart.com/search?q={q}", afiliado: "" },
    { id: "target", nombre: "Target", url: "https://www.target.com/s?searchTerm={q}", afiliado: "" },
    { id: "bh", nombre: "B&H", url: "https://www.bhphotovideo.com/c/search?q={q}", afiliado: "" }
  ],
  oficial: {
    Apple: "https://www.apple.com/iphone/",
    Samsung: "https://www.samsung.com/us/smartphones/",
    Google: "https://store.google.com/us/category/phones?hl=en-US",
    Motorola: "https://www.motorola.com/us/",
    Nothing: "https://us.nothing.tech/products/phone-4a-pro"
  },

  telefonos: [
    /* ---------- Apple ---------- */
    { id: "ip17e", n: "iPhone 17e", marca: "Apple", so: "iPhone", precio: 699, gb: 256, pulg: 6.1, hz: 60, peso: 169, ram: 8, chip: "A19",
      mah: null, h: 12.58, carga: "50% en 30 min", ina: 15, cam: 3.8, video: 4, zoom: 0, camaras: "48 MP principal", perf: 4,
      seg: 5, sis: null, hasta: 2031, sim: false, sd: false, jack: false, lapiz: false, ip: "IP68", dib: "una",
      bien: "El iPhone actual más barato, con 256 GB de base.", foto: "Buen detalle y buenas fotos de noche con su única cámara trasera.",
      ojo: ["La pantalla se queda en 60 Hz; casi todos sus rivales dan 120 Hz.", "Sin cámara ultra gran angular para grupos y espacios cerrados."] },
    { id: "ip17", n: "iPhone 17", marca: "Apple", so: "iPhone", precio: 899, gb: 256, pulg: 6.3, hz: 120, peso: 177, ram: 8, chip: "A19",
      mah: null, h: 12.78, carga: "50% en 20 min", ina: 25, cam: 4.2, video: 4.5, zoom: 0, camaras: "48 MP principal, 48 MP ultra gran angular", perf: 4.3,
      seg: 5, sis: null, hasta: 2030, sim: false, sd: false, jack: false, lapiz: false, ip: "IP68", dib: "dos",
      bien: "Pantalla de 120 Hz y dos cámaras de 48 MP en un cuerpo de 177 gramos.", foto: "La cámara principal destaca con poca luz.",
      ojo: ["Con 8 GB de RAM se queda sin dos funciones de Siri AI: las voces más expresivas y el dictado avanzado.", "El acercamiento es un recorte del sensor, sin teleobjetivo propio."] },
    { id: "ip18pro", n: "iPhone 18 Pro", marca: "Apple", so: "iPhone", precio: 1199, gb: 256, pulg: 6.3, hz: 120, peso: 211, ram: 12, chip: "A20 Pro",
      mah: null, h: 16.28, carga: "50% en 15 min", ina: 25, cam: 4.8, video: 5, zoom: 4, camaras: "48 MP principal de apertura variable, 48 MP ultra gran angular, 48 MP teleobjetivo", perf: 5,
      seg: 5, sis: null, hasta: 2031, sim: false, sd: false, jack: false, lapiz: false, ip: "IP68", dib: "meseta",
      bien: "Tamaño compacto con las mismas cámaras que el Pro Max.", foto: "Tres cámaras de 48 MP y una principal de apertura variable.",
      ojo: ["Pesa 211 gramos, bastante para su tamaño.", "Cuesta $300 más que el iPhone 17."] },
    { id: "ip18pm", n: "iPhone 18 Pro Max", marca: "Apple", so: "iPhone", precio: 1299, gb: 256, pulg: 6.9, hz: 120, peso: 249, ram: 12, chip: "A20 Pro",
      mah: null, h: 18.45, carga: "50% en 15 min", ina: 25, cam: 4.8, video: 5, zoom: 4, camaras: "48 MP principal de apertura variable, 48 MP ultra gran angular, 48 MP teleobjetivo", perf: 5,
      seg: 5, sis: null, hasta: 2031, sim: false, sd: false, jack: false, lapiz: false, ip: "IP68", dib: "meseta",
      bien: "La batería más duradera entre los teléfonos caros de esta lista.", foto: "Tres cámaras de 48 MP y una principal de apertura variable.",
      ojo: ["Son 249 gramos. Pruébenlo en la mano antes de comprar."] },
    { id: "ipduo", n: "iPhone Duo", marca: "Apple", so: "iPhone", precio: 1999, gb: 256, pulg: 7.6, fuera: 5.4, hz: 120, peso: 254, ram: 12, chip: "A20 Pro",
      mah: null, h: 13.33, carga: "Sin dato", ina: 25, cam: 4.2, video: 4.6, zoom: 0, camaras: "48 MP principal, 48 MP ultra gran angular", perf: 5, pliega: "libro",
      seg: 5, sis: null, hasta: 2031, sim: false, sd: false, jack: false, lapiz: false, ip: "IP68", dib: "libro",
      bien: "El primer iPhone plegable: 7.6 pulgadas abierto y 5.4 cerrado.", foto: "Dos cámaras de 48 MP, sin teleobjetivo.",
      ojo: ["No tiene Face ID ni teleobjetivo.", "Es la primera generación y pesa 254 gramos."] },

    /* ---------- Samsung ---------- */
    { id: "a17", n: "Samsung Galaxy A17 5G", marca: "Samsung", so: "Android", precio: 269.99, gb: 128, pulg: 6.7, hz: 90, peso: 192, ram: 4, chip: "Exynos 1330",
      mah: 5000, h: 7.87, carga: "25 W", ina: 0, cam: 2, video: 1.2, zoom: 0, camaras: "50 MP principal, 5 MP ultra gran angular, 2 MP macro", perf: 1,
      seg: 6, sis: 6, hasta: 2031, sim: true, sd: true, jack: false, lapiz: false, ip: "IP54", dib: "columna",
      bien: "Seis años de actualizaciones por menos de $300.", foto: "Correcta de día; de noche salen oscuras.",
      ojo: ["Lento: se traba hasta al abrir la cámara, según la prueba de Tom's Guide.", "La batería quedó en 7 h 52 min, muy por debajo de la media.", "El video no pasa de 1080p."] },
    { id: "a27", n: "Samsung Galaxy A27 5G", marca: "Samsung", so: "Android", precio: 379.99, gb: 128, pulg: 6.7, hz: 120, peso: 200, ram: 6, chip: "Snapdragon 6 Gen 3",
      mah: 5000, h: null, he: 2.4, carga: "25 W", ina: 0, cam: 2.4, video: 2.2, zoom: 0, camaras: "50 MP principal, 5 MP ultra gran angular, 2 MP macro", perf: 2,
      seg: 6, sis: 6, hasta: 2032, sim: true, sd: true, jack: false, lapiz: false, ip: "IP64", dib: "columna",
      bien: "Pantalla AMOLED de 120 Hz, ranura microSD y soporte hasta 2032.", foto: "La principal tiene estabilización óptica; las otras dos aportan poco.",
      ojo: ["6 GB de RAM dan poco margen para seis años de uso."] },
    { id: "a37", n: "Samsung Galaxy A37 5G", marca: "Samsung", so: "Android", precio: 489.99, gb: 128, pulg: 6.7, hz: 120, peso: 196, ram: 6, chip: "Exynos 1480",
      mah: 5000, h: null, he: 2.6, carga: "45 W", ina: 0, cam: 2.9, video: 2.6, zoom: 0, camaras: "50 MP principal, 8 MP ultra gran angular, 5 MP macro", perf: 2,
      seg: 6, sis: 6, hasta: 2032, sim: true, sd: false, jack: false, lapiz: false, ip: "IP68", dib: "columna",
      bien: "Resistencia IP68 y seis años de soporte.", foto: "La principal rinde bien incluso con poca luz; las demás, solo de día.",
      ojo: ["Tirones en uso normal y un chip de hace dos años, según Android Authority.", "La versión de 128 GB trae 6 GB de RAM y no acepta microSD."] },
    { id: "a57", n: "Samsung Galaxy A57 5G", marca: "Samsung", so: "Android", precio: 599.99, gb: 128, pulg: 6.7, hz: 120, peso: 179, ram: 8, chip: "Exynos 1680",
      mah: 5000, h: 11.22, carga: "45 W", ina: 0, cam: 3.2, video: 2.9, zoom: 0, camaras: "50 MP principal, 12 MP ultra gran angular, 5 MP macro", perf: 2.8,
      seg: 6, sis: 6, hasta: 2032, sim: true, sd: false, jack: false, lapiz: false, ip: "IP68", dib: "columna",
      bien: "Pantalla grande en solo 179 gramos.", foto: "Buen detalle, con colores apagados.",
      ojo: ["Sin carga inalámbrica ni microSD.", "Cuesta igual que el Pixel 10a, que duró cuatro horas más en la misma prueba."] },
    { id: "s26fe", n: "Samsung Galaxy S26 FE", marca: "Samsung", so: "Android", precio: 699.99, gb: 128, pulg: 6.7, hz: 120, peso: 193, ram: 8, chip: "Exynos 2500",
      mah: 4900, h: null, he: 3, carga: "45 W", ina: 15, cam: 3.7, video: 3.6, zoom: 3, camaras: "50 MP principal, 12 MP ultra gran angular, 8 MP teleobjetivo", perf: 3.7,
      seg: 7, sis: 7, hasta: 2033, sim: true, sd: false, jack: false, lapiz: false, ip: "IP68", dib: "columna",
      bien: "Teleobjetivo, carga inalámbrica y siete años de soporte por $300 menos que el S26.", foto: "Entre el A57 y el S26. El teleobjetivo de 8 MP rinde poco.",
      ojo: ["128 GB de base y sin microSD. La de 256 GB sube a unos $800."] },
    { id: "s26", n: "Samsung Galaxy S26", marca: "Samsung", so: "Android", precio: 999.99, gb: 256, pulg: 6.3, hz: 120, peso: 167, ram: 12, chip: "Snapdragon 8 Elite Gen 5",
      mah: 4300, h: 11.47, carga: "25 W", ina: 15, cam: 4.1, video: 4.2, zoom: 3, camaras: "50 MP principal, 12 MP ultra gran angular, 10 MP teleobjetivo", perf: 4.6,
      seg: 7, sis: 7, hasta: 2033, sim: true, sd: false, jack: false, lapiz: false, ip: "IP68", dib: "columna",
      bien: "El más ligero de los de gama alta de esta lista: 167 gramos.", foto: "Buen video estabilizado y teleobjetivo de 3 aumentos.",
      ojo: ["Batería de 4,300 mAh: 11 h 28 min, menos que el iPhone 17 y el Pixel 11.", "Subió $100 en octubre."] },
    { id: "s26p", n: "Samsung Galaxy S26+", q: "Samsung Galaxy S26 Plus", marca: "Samsung", so: "Android", precio: 1199.99, gb: 256, pulg: 6.7, hz: 120, peso: 190, ram: 12, chip: "Snapdragon 8 Elite Gen 5",
      mah: 4900, h: 13.22, carga: "45 W", ina: 20, cam: 4.1, video: 4.2, zoom: 3, camaras: "50 MP principal, 12 MP ultra gran angular, 10 MP teleobjetivo", perf: 4.6,
      seg: 7, sis: 7, hasta: 2033, sim: true, sd: false, jack: false, lapiz: false, ip: "IP68", dib: "columna",
      bien: "Pantalla grande de alta resolución en 190 gramos.", foto: "Las mismas cámaras que el S26.",
      ojo: ["Está a $200 del S26 Ultra, que tiene más cámaras y más batería."] },
    { id: "s26u", n: "Samsung Galaxy S26 Ultra", marca: "Samsung", so: "Android", precio: 1399.99, gb: 256, pulg: 6.9, hz: 120, peso: 214, ram: 12, chip: "Snapdragon 8 Elite Gen 5",
      oferta: { p: 1049, t: "El 22 de diciembre Samsung.com lo tenía en $1,049, según SamMobile." },
      mah: 5000, h: 16.17, carga: "60 W", ina: 25, cam: 4.8, video: 4.5, zoom: 5, camaras: "200 MP principal, 50 MP ultra gran angular, teleobjetivos de 10 MP (3x) y 50 MP (5x)", perf: 5,
      seg: 7, sis: 7, hasta: 2033, sim: true, sd: false, jack: false, lapiz: true, ip: "IP68", dib: "ultra",
      bien: "Dos teleobjetivos, lápiz incluido y la carga por cable más rápida de Samsung.", foto: "La mayor variedad de cámaras de la lista: 200 MP y dos teleobjetivos.",
      ojo: ["Es el no plegable más caro de la lista y ocupa toda la mano."] },
    { id: "flip8", n: "Samsung Galaxy Z Flip8", marca: "Samsung", so: "Android", precio: 1199.99, gb: 256, pulg: 6.9, fuera: 4.1, hz: 120, peso: 180, ram: 12, chip: "Gama alta de 2026",
      mah: 4300, h: 12.83, carga: "25 W", ina: 15, cam: 3.8, video: 3.9, zoom: 0, camaras: "50 MP principal, 12 MP ultra gran angular", perf: 4.3, pliega: "concha",
      seg: 7, sis: 7, hasta: 2033, sim: true, sd: false, jack: false, lapiz: false, ip: "IP48", dib: "concha",
      bien: "Se dobla a la mitad y trae siete años de soporte.", foto: "Las cámaras traseras sirven para selfies con la pantalla exterior.",
      ojo: ["IP48: aguanta agua, pero no polvo fino ni arena.", "Una pantalla plegable cuesta más de reparar que una rígida."] },
    { id: "fold8", n: "Samsung Galaxy Z Fold8", marca: "Samsung", so: "Android", precio: 1899.99, gb: 256, pulg: 7.6, fuera: 5.5, hz: 120, peso: 201, ram: 12, chip: "Snapdragon 8 Elite Gen 5",
      mah: 4800, h: 12.32, carga: "45 W", ina: 20, cam: 4, video: 4.1, zoom: 0, camaras: "50 MP principal, 50 MP ultra gran angular", perf: 4.8, pliega: "libro",
      seg: 7, sis: 7, hasta: 2033, sim: true, sd: false, jack: false, lapiz: false, ip: "IP48", dib: "libro",
      bien: "Una tableta de 7.6 pulgadas en 201 gramos.", foto: "Dos cámaras de 50 MP, sin teleobjetivo.",
      ojo: ["IP48: aguanta agua, pero no polvo fino ni arena.", "Una pantalla plegable cuesta más de reparar que una rígida."] },

    /* ---------- Google ---------- */
    { id: "p10a", n: "Google Pixel 10a", marca: "Google", so: "Android", precio: 599, gb: 128, pulg: 6.3, hz: 120, peso: 183, ram: 8, chip: "Tensor G4",
      mah: 5100, h: 15.27, carga: "50% en 30 min", ina: 10, cam: 3.7, video: 3.3, zoom: 0, camaras: "48 MP principal, 13 MP ultra gran angular", perf: 2.9,
      seg: 7, sis: 7, hasta: 2033, sim: null, sd: false, jack: false, lapiz: false, ip: "IP68", dib: "barra",
      bien: "Compacto, con más de 15 horas de batería y soporte hasta 2033.", foto: "Mejor que la mayoría de su precio, casi igual a la del Pixel 9a.",
      ojo: ["Subió de $499 a $599 en octubre.", "128 GB sin microSD, y el mismo procesador del Pixel 9a."] },
    { id: "p10", n: "Google Pixel 10", marca: "Google", so: "Android", precio: 799, gb: 128, pulg: 6.3, hz: 120, peso: 204, ram: 12, chip: "Tensor G5",
      oferta: { p: 499, t: "El 22 de diciembre Amazon lo tenía en $499 (128 GB, un solo color), según Droid Life." },
      mah: 4970, h: 13.22, carga: "30 W", ina: 15, cam: 3.9, video: 3.6, zoom: 5, camaras: "48 MP principal, 13 MP ultra gran angular, 10.8 MP teleobjetivo", perf: 3.2,
      seg: 7, sis: 7, hasta: 2032, sim: false, sd: false, jack: false, lapiz: false, ip: "IP68", dib: "barra",
      bien: "Zoom óptico de 5 aumentos y 12 GB de RAM. Es el modelo de 2025 y se ve rebajado con frecuencia.", foto: "Tres cámaras, con un teleobjetivo de 5 aumentos poco común en su precio.",
      ojo: ["Salió en agosto de 2025: le queda un año menos de soporte que al Pixel 11.", "A precio de lista conviene poco; esperen una rebaja."] },
    { id: "p11", n: "Google Pixel 11", marca: "Google", so: "Android", precio: 899, gb: 256, pulg: 6.3, hz: 120, peso: 197, ram: 12, chip: "Tensor G6",
      mah: 4985, h: 12.75, carga: "30 W", ina: 25, cam: 4.1, video: 3.7, zoom: 5, camaras: "48 MP principal, ultra gran angular, 10.8 MP teleobjetivo", perf: 3.6,
      seg: 7, sis: 7, hasta: 2033, sim: false, sd: false, jack: false, lapiz: false, ip: "IP68", dib: "barra",
      bien: "Zoom óptico de 5 aumentos y 256 GB de base.", foto: "La más versátil frente al iPhone 17 y el Galaxy S26, según Tom's Guide.",
      ojo: ["Las fotos diarias se parecen mucho a las del Pixel 10, que se consigue más barato."] },
    { id: "p11pro", n: "Google Pixel 11 Pro", marca: "Google", so: "Android", precio: 1099, gb: 256, pulg: 6.3, hz: 120, peso: 204, ram: 12, chip: "Tensor G6",
      mah: 4850, h: 13.42, carga: "30 W", ina: 25, cam: 4.7, video: 4.1, zoom: 5, camaras: "50 MP principal, 48 MP ultra gran angular, 48 MP teleobjetivo", perf: 3.8,
      seg: 7, sis: 7, hasta: 2033, sim: false, sd: false, jack: false, lapiz: false, ip: "IP68", dib: "barra",
      bien: "Cámaras de gama alta sin pasar de 6.3 pulgadas.", foto: "La principal compite con la del S26 Ultra y mejora con poca luz.",
      ojo: ["Duró menos que el Pixel 10 Pro en la misma prueba."] },
    { id: "p11xl", n: "Google Pixel 11 Pro XL", marca: "Google", so: "Android", precio: 1299, gb: 256, pulg: 6.8, hz: 120, peso: 226, ram: 12, chip: "Tensor G6",
      mah: 5115, h: 14.47, carga: "45 W", ina: 25, cam: 4.7, video: 4.1, zoom: 5, camaras: "50 MP principal, 48 MP ultra gran angular, 48 MP teleobjetivo", perf: 3.8,
      seg: 7, sis: 7, hasta: 2033, sim: false, sd: false, jack: false, lapiz: false, ip: "IP68", dib: "barra",
      bien: "Las cámaras del 11 Pro con más pantalla y más batería.", foto: "La principal compite con la del S26 Ultra y mejora con poca luz.",
      ojo: ["El S26 Ultra y el iPhone 18 Pro Max duraron más en la misma prueba."] },

    /* ---------- Motorola y Nothing ---------- */
    { id: "motog", n: "Moto G (2026)", q: "Motorola Moto G 2026", marca: "Motorola", so: "Android", precio: 299.99, gb: 128, pulg: 6.7, hz: 120, peso: 202, ram: 4, chip: "Dimensity 6300",
      mah: 5200, h: 19.17, carga: "30 W", ina: 0, cam: 1.8, video: 1.5, zoom: 0, camaras: "50 MP principal, 2 MP macro", perf: 1.2,
      seg: 3, sis: 2, hasta: 2028, sim: true, sd: true, jack: true, lapiz: false, ip: "Sin dato", dib: "cuadro",
      bien: "19 horas de batería, microSD y entrada de audífonos.", foto: "Básica. Una sola cámara útil.",
      ojo: ["Pantalla HD+ de 720p, baja para 6.7 pulgadas.", "Los parches de seguridad acaban a los tres años.", "Salió en $199.99 y subió $100 en abril."] },
    { id: "motopower", n: "Moto G Power (2026)", q: "Motorola Moto G Power 2026", marca: "Motorola", so: "Android", precio: 399.99, gb: 128, pulg: 6.8, hz: 120, peso: 208, ram: 8, chip: "Dimensity 6300",
      mah: 5200, h: 18.37, carga: "30 W", ina: 0, cam: 2.3, video: 1.6, zoom: 0, camaras: "50 MP principal, 8 MP ultra gran angular", perf: 1.5,
      seg: 3, sis: 2, hasta: 2029, sim: true, sd: true, jack: true, lapiz: false, ip: "IP68/IP69", dib: "cuadro",
      bien: "18 horas de batería, 8 GB de RAM y resistencia al agua.", foto: "Básica, con ultra gran angular.",
      ojo: ["Lleva el mismo procesador que el Moto G, que cuesta $100 menos.", "Los parches de seguridad acaban a los tres años."] },
    { id: "motostylus", n: "Moto G Stylus (2026)", q: "Motorola Moto G Stylus 2026", marca: "Motorola", so: "Android", precio: 499.99, gb: 128, pulg: 6.7, hz: 120, peso: 192, ram: 8, chip: "Snapdragon 6 Gen 3",
      mah: 5200, h: null, he: 3.9, carga: "68 W", ina: 15, cam: 2.9, video: 2.5, zoom: 0, camaras: "50 MP principal, 13 MP ultra gran angular", perf: 2.1,
      seg: 3, sis: 2, hasta: 2029, sim: true, sd: true, jack: true, lapiz: true, ip: "IP68/IP69", dib: "cuadro",
      bien: "Lápiz, microSD, entrada de audífonos y carga inalámbrica en un mismo teléfono.", foto: "Mejor contraste que el Galaxy A17; lejos de un Pixel.",
      ojo: ["Los parches de seguridad acaban a los tres años.", "Android Authority solo lo recomienda a quien necesite el lápiz, la microSD o la entrada de audífonos."] },
    { id: "razr26", n: "Motorola Razr (2026)", q: "Motorola Razr 2026", marca: "Motorola", so: "Android", precio: 799.99, gb: 128, pulg: 6.9, fuera: 3.6, hz: 120, peso: 188, ram: 8, chip: "Dimensity 7450X",
      mah: 4800, h: 14.72, carga: "30 W", ina: 15, cam: 3, video: 2.8, zoom: 0, camaras: "50 MP principal, 50 MP ultra gran angular", perf: 2.2, pliega: "concha",
      seg: 4, sis: 3, hasta: 2030, sim: true, sd: false, jack: false, lapiz: false, ip: "IP48", dib: "concha",
      bien: "El plegable más barato de la lista.", foto: "Las cámaras traseras sirven para selfies con la pantalla exterior.",
      ojo: ["Procesador de gama media que a veces se traba, según Android Central.", "Las páginas de Motorola se contradicen sobre los años de parches. Aquí va el dato de su soporte: cuatro."] },
    { id: "n4apro", n: "Nothing Phone (4a) Pro", marca: "Nothing", so: "Android", precio: 499, gb: 128, pulg: 6.83, hz: 144, peso: 210, ram: 8, chip: "Snapdragon 7 Gen 4",
      mah: 5080, h: null, he: 3.5, carga: "50 W", ina: 0, cam: 3.6, video: 2.9, zoom: 3.5, camaras: "50 MP principal, 50 MP teleobjetivo, 8 MP ultra gran angular", perf: 2.8, tiendas: ["amazon", "bestbuy"],
      seg: 6, sis: 3, hasta: 2032, sim: true, sd: false, jack: false, lapiz: false, ip: "IP65", dib: "meseta",
      bien: "Teleobjetivo de 3.5 aumentos por $499.", foto: "Con zoom superó al Pixel 10 en la prueba de Tom's Guide; de noche quedó algo por debajo.",
      ojo: ["En Verizon puede hacer falta registrar el IMEI a mano. Confirmen antes de comprar.", "Seis años de parches, pero solo tres versiones nuevas de Android.", "Sin carga inalámbrica."] }
  ]
};

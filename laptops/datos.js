/* Catálogo de "Qué laptop les conviene". Modelos que se venden en Estados Unidos.
   Regla para entrar: ficha oficial y una prueba independiente. Sin las 2, no entra.

   Para actualizar: cambiar "revisado", los precios (visto) y las líneas de cada laptop.
   Para agregar una: copiar un bloque, darle un id nuevo y poner su imagen en img/<id>.webp.

   cpu, perf   procesador y nivel de 1 a 5. El nivel es una valoración propia
   gpu         0 = integrada, 1 = RTX 5050, 2 = RTX 5060, 3 = RTX 5070; gpuT = texto
   ram, slots  GB de RAM y ranuras para ampliarla (0 = soldada); ramT = texto
   ssd         GB de espacio de la versión con el precio visto
   nits        brillo medido en la prueba. null = sin dato
   lb          peso en libras de la ficha oficial
   lector      "SD", "microSD" o null; num = teclado numérico; giro = 2 en 1
   h           horas en la prueba de batería. null = sin dato. hT = texto si hace falta aclarar
   prueba      medio, fecha y enlace de la prueba independiente
   lista       precio de lista; visto = precio visto en Estados Unidos, tienda, fecha y enlace
   nota        diferencia entre la unidad probada y la que se vende, si la hay */
window.LAP = {
  revisado: "24 de diciembre de 2026",

  /* {q} se reemplaza por el nombre del modelo. afiliado: texto para el final del enlace. Vacío = enlace normal. */
  tiendas: [
    { id: "amazon", nombre: "Amazon", url: "https://www.amazon.com/s?k={q}", afiliado: "" },
    { id: "bestbuy", nombre: "Best Buy", url: "https://www.bestbuy.com/site/searchpage.jsp?st={q}", afiliado: "" },
    { id: "walmart", nombre: "Walmart", url: "https://www.walmart.com/search?q={q}", afiliado: "" },
    { id: "bh", nombre: "B&H", url: "https://www.bhphotovideo.com/c/search?q={q}", afiliado: "" }
  ],

  /* Reacondicionadas: garantías y precios de ejemplo, con su fuente */
  usadas: [
    { n: "Apple, reacondicionadas certificadas", d: "Garantía de 1 año. La MacBook Air de 13\" con M5 estaba en $1,099 el 21 de diciembre. Ese día salía más barata nueva en oferta: comparen antes.", url: "https://www.apple.com/shop/refurbished/mac/macbook-air-16gb", so: "macOS" },
    { n: "Dell Refurbished", d: "Garantía de 100 días. Por $49 más se extiende a 360 días en laptops.", url: "https://www.dellrefurbished.com/limited-warranty", so: "Windows" }
  ],

  fuentes: [
    ["Precios y rebajas de Best Buy, Walmart, Amazon y Dell", "https://www.dealnews.com/c49/Computers/Laptops/f1457/Gaming/"],
    ["Rebajas de laptops, Tom's Hardware, 22 de diciembre de 2026", "https://www.tomshardware.com/laptops/gaming-laptops/best-gaming-laptop-deals-rtx-5090-5080-5060"],
    ["Subida de precios de Apple, MacRumors, 25 de junio de 2026", "https://www.macrumors.com/2026/06/25/apple-just-raised-macbook-neo-prices/"],
    ["Laptops y memoria en 2027, TrendForce citado por APPDOOK, 10 de octubre de 2026", "https://appdook.com/news/trendforce-notebook-prices-2027-memory-costs-mac"],
    ["Fechas y presentaciones del CES 2027, The Shortcut, 21 de diciembre de 2026", "https://www.theshortcut.com/p/ces"]
  ],

  laptops: [
    /* ---------- ChromeOS ---------- */
    { id: "acer516", n: "Acer Chromebook Plus 516", marca: "Acer", so: "ChromeOS", cpu: "Intel Core i3-1315U", perf: 2.5, gpu: 0, gpuT: "integrada", ram: 8, slots: 0, ramT: "8 GB soldados", ssd: 128,
      pulg: 16, res: "1920 × 1200", panel: "IPS", hz: 60, nits: 311, tactil: false, lb: 3.75, puertos: "2 USB-C, 2 USB-A, HDMI", lector: null, num: true, h: 11, hT: "cerca de 11 h",
      prueba: { m: "PCWorld", f: "27 de julio de 2026", url: "https://www.pcworld.com/article/3196007/acer-chromebook-plus-516-review-it-isnt-pretty-but-its-pretty-fast.html" }, oficial: "https://www.acer.com/us-en/chromebooks/acer-chromebook-plus-cb516-1h/pdp/NX.J6GAA.001",
      lista: 649, visto: { p: 329, t: "Best Buy", f: "30 de noviembre", url: "https://www.pcworld.com/article/1377179/best-cyber-monday-chromebook-deals-2026.html" }, color: "#8E98A8",
      bien: "Pantalla de 16 pulgadas y teclado completo por el precio más bajo de la lista.", ojo: ["Sin pantalla táctil ni lector de tarjetas.", "El precio visto es de Cyber Monday: confirmen si sigue."] },
    { id: "lencb15", n: "Lenovo Chromebook Plus i 15", marca: "Lenovo", so: "ChromeOS", cpu: "Intel Core 3 N355", perf: 2, gpu: 0, gpuT: "integrada", ram: 8, slots: 0, ramT: "8 GB soldados", ssd: 128,
      pulg: 15.3, res: "1920 × 1200", panel: "IPS", hz: 120, nits: 379, tactil: true, lb: 3.44, puertos: "2 USB-C, 2 USB-A, HDMI", lector: "microSD", num: true, h: 8.08,
      prueba: { m: "Tom's Guide", f: "5 de julio de 2026", url: "https://www.tomsguide.com/computing/chromebooks/lenovo-chromebook-15i-tn10-review" }, oficial: "https://psref.lenovo.com/Product/Lenovo/Lenovo_Chrome_15ITN10?tab=spec",
      lista: 629, visto: { p: 379, t: "Best Buy", f: "21 de diciembre", url: "https://chromeunboxed.com/the-best-last-minute-chromebook-and-googlebook-deals-you-can-still-grab/" }, color: "#5E7FA8",
      bien: "Táctil, con teclado numérico y lector microSD por menos de $400.", ojo: ["Fue la de menos batería entre los Chromebook de la lista.", "El teclado no se ilumina."] },
    { id: "spin514", n: "Acer Chromebook Plus Spin 514", marca: "Acer", so: "ChromeOS", cpu: "MediaTek Kompanio Ultra 910", perf: 3, gpu: 0, gpuT: "integrada", ram: 12, slots: 0, ramT: "12 GB soldados", ssd: 256, giro: true,
      pulg: 14, res: "1920 × 1200", panel: "IPS", hz: 120, nits: null, tactil: true, lb: 2.9, puertos: "2 USB-C, 2 USB-A", lector: null, num: false, h: 14.9,
      prueba: { m: "Tom's Guide", f: "3 de septiembre de 2025", url: "https://www.tomsguide.com/computing/chromebooks/acer-chromebook-plus-spin-514-review" }, oficial: "https://news.acer.com/acer-chromebook-plus-spin-514-first-acer-chromebook-with-mediatek-kompanio-ultra-processor",
      lista: 999, visto: { p: 549, t: "Best Buy", f: "21 de diciembre", url: "https://chromeunboxed.com/the-best-last-minute-chromebook-and-googlebook-deals-you-can-still-grab/" }, color: "#7C8799",
      bien: "Se dobla como tableta y tiene la mejor batería entre los Chromebook de la lista.", ojo: ["Sin HDMI: para un monitor hace falta un adaptador USB-C.", "Sin lector de tarjetas."],
      nota: "La prueba se hizo con la pantalla OLED de 2.8K. La versión de Best Buy trae otra pantalla, así que su brillo queda sin dato y la batería puede variar." },

    /* ---------- Windows, hasta $1,000 ---------- */
    { id: "slim3x", n: "Lenovo IdeaPad Slim 3x 15", marca: "Lenovo", so: "Windows", cpu: "Snapdragon X X1-26-100", perf: 3, gpu: 0, gpuT: "integrada", ram: 16, slots: 0, ramT: "16 GB soldados", ssd: 256,
      pulg: 15.3, res: "1920 × 1200", panel: "IPS", hz: 60, nits: 296, tactil: true, lb: 3.42, puertos: "1 USB-C, 2 USB-A, HDMI", lector: "SD", num: true, h: 16.48,
      prueba: { m: "Tom's Guide", f: "31 de julio de 2025", url: "https://www.tomsguide.com/computing/laptops/lenovo-ideapad-slim-3x-review" }, oficial: "https://psref.lenovo.com/syspool/Sys/PDF/IdeaPad/IdeaPad_Slim_3_15Q8X10/IdeaPad_Slim_3_15Q8X10_Spec.pdf",
      lista: 849.99, visto: { p: 549.99, t: "Best Buy", f: "13 de diciembre", url: "https://stackthedeal.com/deals/lenovo-ideapad-slim-3x-15-3-2k-touchscreen-laptop-snapdragon-x-549-99/" }, color: "#8D97A6",
      bien: "Más de 16 horas de batería medida por menos de $600.", ojo: ["Pantalla poco brillante: cuesta verla cerca de una ventana.", "Procesador Snapdragon: algunos programas, controladores y juegos hechos para Intel o AMD no funcionan."] },
    { id: "slim3i", n: "Lenovo IdeaPad Slim 3i 15 (2026)", marca: "Lenovo", so: "Windows", cpu: "Intel Core 7 350", perf: 3.5, gpu: 0, gpuT: "integrada", ram: 16, slots: 1, ramT: "16 GB en una ranura, hasta 32 GB", ssd: 256,
      pulg: 15.3, res: "1920 × 1200", panel: "IPS", hz: 120, nits: 408, tactil: true, lb: 3.51, puertos: "1 USB-C, 2 USB-A, HDMI", lector: "SD", num: true, h: 10.55,
      prueba: { m: "Tom's Guide", f: "4 de agosto de 2026", url: "https://www.tomsguide.com/computing/laptops/lenovo-ideapad-slim-3i-15-2026-review" }, oficial: "https://psref.lenovo.com/syspool/Sys/PDF/IdeaPad/IdeaPad_Slim_3_15IWC11/IdeaPad_Slim_3_15IWC11_Spec.PDF",
      lista: 930, visto: { p: 550, t: "Best Buy", f: "16 de diciembre", url: "https://www.dealnews.com/products/Lenovo/Lenovo-Idea-Pad-Slim-3-i-15-3-2-K-Touchscreen-Laptop/537283.html" }, color: "#6F7F95",
      bien: "La RAM va en una ranura y se puede ampliar, algo raro a este precio.", ojo: ["Solo 256 GB de espacio en la versión rebajada.", "Cuerpo de plástico y teclado sin luz en la unidad probada."] },
    { id: "omni3", n: "HP OmniBook 3 16 (Snapdragon X)", marca: "HP", so: "Windows", cpu: "Snapdragon X X1-26-100", perf: 3, gpu: 0, gpuT: "integrada", ram: 16, slots: 0, ramT: "16 GB soldados", ssd: 512,
      pulg: 16, res: "1920 × 1200", panel: "IPS", hz: 60, nits: 328, tactil: false, lb: 3.65, puertos: "2 USB-C, 2 USB-A, HDMI", lector: null, num: true, h: 18, hT: "más de 18 h",
      prueba: { m: "Notebookcheck", f: "7 de octubre de 2026", url: "https://www.notebookcheck.net/Efficient-16-GB-RAM-laptop-for-less-than-700-HP-OmniBook-3-16-review.1365529.0.html" }, oficial: "https://www.hp.com/us-en/shop/pdp/hp-omnibook-3-laptop-next-gen-ai-16-bz000-16-c48xfav-1",
      lista: 699.99, visto: { p: 649, t: "Amazon", f: "16 de diciembre", url: "https://www.notebookcheck.net/Efficient-16-GB-RAM-laptop-for-less-than-700-HP-OmniBook-3-16-review.1365529.0.html" }, color: "#B8BEC8",
      bien: "Pantalla de 16 pulgadas, 512 GB y más de 18 horas de batería medida.", ojo: ["Pantalla de colores pobres y teclado sin luz.", "Procesador Snapdragon: algunos programas, controladores y juegos hechos para Intel o AMD no funcionan."] },
    { id: "xps13", n: "Dell XPS 13 (2026)", marca: "Dell", so: "Windows", cpu: "Intel Core 5 320", perf: 2.5, gpu: 0, gpuT: "integrada", ram: 16, slots: 0, ramT: "16 GB soldados", ssd: 512,
      pulg: 13.4, res: "2560 × 1600", panel: "IPS", hz: 120, nits: 398, tactil: true, lb: 2.2, puertos: "2 USB-C", lector: null, num: false, h: 14.43,
      prueba: { m: "Tom's Guide", f: "25 de julio de 2026", url: "https://www.tomsguide.com/computing/laptops/dell-xps-13-2026-review" }, oficial: "https://www.dell.com/en-my/shop/laptop-notebook-computers/xps-13-laptop-2026/spd/xps13dx13260laptop",
      lista: 999.99, visto: { p: 699.99, t: "Best Buy", f: "10 de diciembre", url: "https://slickdeals.net/f/20513961-dell-xps-13-4-3k-touchscreen-laptop-intel-core-5-series-3-320-2026-16gb-memory-512gb-storage-sky-699-99" }, color: "#9AA3B1",
      bien: "La más ligera de la lista: 1 kg, y aun así pasó de 14 horas de batería.", ojo: ["Solo 2 puertos USB-C, sin entrada de audífonos.", "Hay una versión más barata con 8 GB soldados: no se confundan al pagar."],
      nota: "La unidad probada tenía 8 GB de RAM. El precio visto es de la versión con 16 GB." },
    { id: "yoga7i", n: "Lenovo Yoga 7i 2 en 1 16", marca: "Lenovo", so: "Windows", cpu: "Intel Core Ultra 7 256V", perf: 3.5, gpu: 0, gpuT: "integrada", ram: 16, slots: 0, ramT: "16 GB soldados", ssd: 512, giro: true,
      pulg: 16, res: "1920 × 1200", panel: "IPS", hz: 60, nits: 316, tactil: true, lb: 4.23, puertos: "2 Thunderbolt 4, 1 USB-A, HDMI", lector: "microSD", num: true, h: 13.32,
      prueba: { m: "Laptop Mag", f: "5 de junio de 2025", url: "https://www.laptopmag.com/laptops/2-in-1-laptops/lenovo-yoga-7i-2-in-1-16-2025-review" }, oficial: "https://psref.lenovo.com/syspool/Sys/PDF/Yoga/Yoga_7_2_in_1_16ILL10/Yoga_7_2_in_1_16ILL10_Spec.pdf",
      lista: 1199.99, visto: { p: 749.99, t: "Best Buy", f: "23 de diciembre", url: "https://www.bestbuy.com/product/lenovo-yoga-7i-2-in-1-16-2k-touchscreen-laptop-core-ultra-7-processor-256v-2024-16gb-memory-512gb-ssd-copilot-pc-luna-grey/JJGH3KXVK7/sku/6671006" }, color: "#7A8494",
      bien: "Se dobla como tableta y junta táctil, teclado numérico y lector microSD.", ojo: ["Pesa 1.92 kg: es para la mesa más que para la mochila.", "Pantalla de 60 Hz con brillo justo."] },
    { id: "yoga7a", n: "Lenovo Yoga 7a 2 en 1 14 (2026)", marca: "Lenovo", so: "Windows", cpu: "AMD Ryzen AI 5 430", perf: 3, gpu: 0, gpuT: "integrada", ram: 16, slots: 0, ramT: "16 GB soldados", ssd: 512, giro: true,
      pulg: 14, res: "1920 × 1200", panel: "OLED", hz: 60, nits: 384, tactil: true, lb: 3.04, puertos: "2 USB-C, 1 USB-A, HDMI", lector: "microSD", num: false, h: 6, hT: "6 a 7 h navegando",
      prueba: { m: "Ultrabookreview", f: "14 de agosto de 2026", url: "https://www.ultrabookreview.com/76324-lenovo-yoga-7a-2in1-ryzen-review/" }, oficial: "https://psref.lenovo.com/syspool/Sys/PDF/Yoga/Yoga_7_2_in_1_14AGP11/Yoga_7_2_in_1_14AGP11_Spec.pdf",
      lista: 1299.99, visto: { p: 749.99, t: "Best Buy", f: "23 de diciembre", url: "https://stackthedeal.com/deals/lenovo-yoga-7a-2-in-1-14-oled-laptop-749-99/" }, color: "#4E5C73",
      bien: "Pantalla OLED táctil que se dobla como tableta, en 1.38 kg.", ojo: ["Navegando duró entre 6 y 7 horas: hay que cargar el cargador.", "Procesador de 4 núcleos en la versión rebajada."],
      nota: "La unidad probada tenía un Ryzen AI 7 445, más potente que el Ryzen AI 5 430 del precio visto." },
    { id: "omni5", n: "HP OmniBook 5 14 (2026)", marca: "HP", so: "Windows", cpu: "Intel Core 5 320", perf: 2.5, gpu: 0, gpuT: "integrada", ram: 16, slots: 0, ramT: "16 GB soldados", ssd: 512,
      pulg: 14, res: "1920 × 1200", panel: "OLED", hz: 60, nits: 272, tactil: true, lb: 2.56, puertos: "2 USB-C, HDMI", lector: null, num: false, h: 19.87,
      prueba: { m: "Tom's Hardware", f: "7 de diciembre de 2026", url: "https://www.tomshardware.com/laptops/ultrabooks-ultraportables/hp-omnibook-5-review" }, oficial: "https://www.hp.com/us-en/shop/pdp/hp-omnibook-5-laptopai-14-mh0513nr",
      lista: 999.99, visto: { p: 899.99, t: "Best Buy", f: "23 de diciembre", url: "https://www.bestbuy.com/product/hp-omnibook-5-14-2k-oled-touchscreen-laptop-intel-core-5-series-3-2026-16gb-memory-512gb-storage-smoke-silver/J3Z2V95SXT" }, color: "#3F5F96",
      bien: "Casi 20 horas de batería medida en 1.16 kg.", ojo: ["Pantalla oscura: 272 nits.", "Sin puertos USB-A y lenta en tareas pesadas."] },
    { id: "slim5x", n: "Lenovo IdeaPad Slim 5x 15 (2026)", marca: "Lenovo", so: "Windows", cpu: "Snapdragon X2 Plus", perf: 4, gpu: 0, gpuT: "integrada", ram: 16, slots: 0, ramT: "16 GB soldados", ssd: 512,
      pulg: 15.3, res: "1920 × 1200", panel: "IPS", hz: 60, nits: 385, tactil: true, lb: 3.28, puertos: "2 USB-C, 2 USB-A, HDMI", lector: "microSD", num: false, h: 15.4,
      prueba: { m: "Tom's Guide", f: "2026", url: "https://tomsguide.com/computing/laptops/lenovo-ideapad-slim-5x-gen-11-review" }, oficial: "https://www.lenovo.com/us/en/p/laptops/ideapad/ideapad-slim-series/lenovo-ideapad-slim-5x-gen-11-15-inch-snapdragon/len101i0145",
      lista: 1500, visto: { p: 969.99, t: "Lenovo.com", f: "21 de diciembre", url: "https://www.lenovo.com/us/en/p/laptops/ideapad/ideapad-slim-series/lenovo-ideapad-slim-5x-gen-11-15-inch-snapdragon/len101i0145" }, color: "#55657F",
      bien: "Potente y con 15 horas de batería en 1.49 kg, con pantalla de 15 pulgadas.", ojo: ["Se vendió a $508 el 27 de noviembre: si no hay apuro, esperen una rebaja.", "Procesador Snapdragon: algunos programas, controladores y juegos hechos para Intel o AMD no funcionan."] },

    /* ---------- macOS ---------- */
    { id: "neo", n: "Apple MacBook Neo 13", marca: "Apple", so: "macOS", cpu: "Apple A18 Pro", perf: 3, gpu: 0, gpuT: "integrada", ram: 8, slots: 0, ramT: "8 GB soldados", ssd: 256,
      pulg: 13, res: "2408 × 1506", panel: "IPS", hz: 60, nits: 480, tactil: false, lb: 2.7, puertos: "2 USB-C (uno de ellos USB 2)", lector: null, num: false, h: 13.47,
      prueba: { m: "Tom's Guide", f: "12 de marzo de 2026", url: "https://www.tomsguide.com/computing/macbooks/apple-macbook-neo-review" }, oficial: "https://www.apple.com/bh/macbook-neo/specs/",
      lista: 699, visto: { p: 629, t: "Amazon", f: "24 de diciembre", url: "https://www.tomshardware.com/laptops/gaming-laptops/best-gaming-laptop-deals-rtx-5090-5080-5060" }, color: "#D9C36A",
      bien: "La Mac más barata, con pantalla brillante y más de 13 horas de batería.", ojo: ["El teclado no se ilumina.", "Uno de sus 2 puertos USB-C es lento (USB 2)."] },
    { id: "air13", n: "Apple MacBook Air 13 (M5)", marca: "Apple", so: "macOS", cpu: "Apple M5", perf: 4.5, gpu: 0, gpuT: "integrada", ram: 16, slots: 0, ramT: "16 GB soldados", ssd: 512,
      pulg: 13.6, res: "2560 × 1664", panel: "IPS", hz: 60, nits: 458, tactil: false, lb: 2.7, puertos: "2 Thunderbolt 4, MagSafe", lector: null, num: false, h: 15.47,
      prueba: { m: "Tom's Guide", f: "9 de marzo de 2026", url: "https://www.tomsguide.com/computing/macbooks/macbook-air-m5-review" }, oficial: "https://support.apple.com/126320",
      lista: 1299, visto: { p: 999, t: "Best Buy", f: "24 de diciembre", url: "https://www.macrumors.com/guide/macbook-pro-air-deals/" }, color: "#9FB6CF",
      bien: "Muy potente para su peso: 1.22 kg, sin ventilador y con 15 horas de batería.", ojo: ["Solo 2 puertos USB-C, los dos del mismo lado.", "Pantalla de 60 Hz."] },
    { id: "air15", n: "Apple MacBook Air 15 (M5)", marca: "Apple", so: "macOS", cpu: "Apple M5", perf: 4.5, gpu: 0, gpuT: "integrada", ram: 16, slots: 0, ramT: "16 GB soldados", ssd: 512,
      pulg: 15.3, res: "2880 × 1864", panel: "IPS", hz: 60, nits: 454, tactil: false, lb: 3.3, puertos: "2 Thunderbolt 4, MagSafe", lector: null, num: false, h: 15.5,
      prueba: { m: "Tom's Guide", f: "marzo de 2026", url: "https://www.tomsguide.com/best-picks/best-macbook" }, oficial: "https://support.apple.com/en-ca/126321",
      lista: 1499, visto: { p: 1199, t: "Best Buy", f: "23 de diciembre", url: "https://www.macrumors.com/guide/macbook-pro-air-deals/" }, color: "#2E3A4D",
      bien: "La misma potencia de la Air de 13, con una pantalla más cómoda.", ojo: ["Sin teclado numérico, aunque le sobra ancho.", "Solo 2 puertos USB-C y pantalla de 60 Hz."] },
    { id: "pro14", n: "Apple MacBook Pro 14 (M6)", marca: "Apple", so: "macOS", cpu: "Apple M6", perf: 5, gpu: 0, gpuT: "integrada", ram: 16, slots: 0, ramT: "16 GB soldados", ssd: 1024,
      pulg: 14.2, res: "3024 × 1964", panel: "Mini-LED", hz: 120, nits: 571, tactil: false, lb: 3.4, puertos: "3 Thunderbolt 4, HDMI, MagSafe", lector: "SD", num: false, h: 19.08,
      prueba: { m: "Tom's Guide", f: "5 de noviembre de 2026", url: "https://tomsguide.com/computing/macbooks/apple-macbook-pro-m6-review" }, oficial: "https://support.apple.com/en-ca/148300",
      lista: 1999, visto: { p: 1849, t: "Amazon", f: "24 de diciembre", url: "https://www.macrumors.com/guide/macbook-pro-air-deals/" }, color: "#4A4F59",
      bien: "La más rápida de la lista, con pantalla de 120 Hz y 19 horas de batería.", ojo: ["Cara para tareas de oficina: la Air alcanza.", "Con 16 GB soldados, piensen en la versión de 24 GB si editan proyectos grandes."] },

    /* ---------- Windows, más de $1,000 ---------- */
    { id: "dell14s", n: "Dell 14S (2026)", marca: "Dell", so: "Windows", cpu: "Intel Core Ultra 7 355", perf: 4, gpu: 0, gpuT: "integrada", ram: 16, slots: 0, ramT: "16 GB soldados", ssd: 512,
      pulg: 14, res: "1920 × 1200", panel: "OLED", hz: 60, nits: 269, tactil: true, lb: 3.28, puertos: "2 Thunderbolt 4, 2 USB-A, HDMI", lector: null, num: false, h: 20.68,
      prueba: { m: "Tom's Hardware", f: "24 de julio de 2026", url: "https://www.tomshardware.com/laptops/dell-14s-review" }, oficial: "https://www.dell.com/en-us/shop/laptop-computers/spd/dell14sds14260",
      lista: 1599.99, visto: { p: 1599.99, t: "Dell.com", f: "24 de diciembre", url: "https://www.dell.com/en-us/shop/laptop-computers/spd/dell14sds14260" }, color: "#33425C",
      bien: "Pasó de 20 horas de batería y conserva USB-A y HDMI.", ojo: ["Pantalla oscura: 269 nits.", "Sin rebaja en la fecha revisada: hay rivales con más por menos."] },
    { id: "fw13", n: "Framework Laptop 13 Pro", marca: "Framework", so: "Windows", cpu: "Intel Core Ultra 5 325", perf: 3.5, gpu: 0, gpuT: "integrada", ram: 16, slots: 1, ramT: "16 GB en un módulo LPCAMM2 que se cambia", ssd: 512,
      pulg: 13.5, res: "2880 × 1920", panel: "IPS", hz: 120, nits: 709, tactil: true, lb: 3.17, puertos: "4 módulos a elegir (USB-C, USB-A, HDMI…)", lector: null, num: false, h: 15.92,
      prueba: { m: "Tom's Hardware", f: "27 de julio de 2026", url: "https://www.tomshardware.com/laptops/framework-laptop-13-pro-review" }, oficial: "https://frame.work/laptop13pro",
      lista: 1599, visto: { p: 1599, t: "Frame.work", f: "24 de diciembre", url: "https://frame.work/laptop13pro" }, color: "#A7AFBC",
      bien: "Se repara y se amplía en casa: RAM, espacio, batería y puertos.", ojo: ["Cuesta más que una rival cerrada con lo mismo adentro.", "El lector de tarjetas es un módulo que se compra aparte."],
      nota: "La unidad probada tenía un Core Ultra X9 388H, más potente que el del precio visto: la batería puede variar." },

    /* ---------- Para jugar ---------- */
    { id: "cyborg", n: "MSI Cyborg A15 (RTX 5050)", marca: "MSI", so: "Windows", cpu: "AMD Ryzen 7 260", perf: 4, gpu: 1, gpuT: "RTX 5050 de 8 GB, limitada a 45 W en la prueba", ram: 16, slots: 2, ramT: "16 GB, con 2 ranuras", ssd: 512, gruesa: true, oscuro: true,
      pulg: 15.6, res: "1920 × 1080", panel: "IPS", hz: 144, nits: 272, tactil: false, lb: 4.63, puertos: "1 USB-C, 3 USB-A, HDMI, red por cable", lector: null, num: true, h: 5.4,
      prueba: { m: "Notebookcheck", f: "3 de febrero de 2026", url: "https://www.notebookcheck.net/MSI-Cyborg-15-review-The-perfect-budget-gaming-laptop-for-2026.1218188.0.html" }, oficial: "https://www.msi.com/Laptop/Cyborg-A15-B2HWX",
      lista: 1699, visto: { p: 899, t: "Walmart", f: "22 de diciembre", url: "https://www.dealnews.com/c49/Computers/Laptops/f1457/Gaming/" }, color: "#2A303B",
      bien: "La entrada más barata de la lista para jugar en PC.", ojo: ["Su tarjeta gráfica trabaja con menos potencia que en otras laptops.", "Pantalla oscura: 272 nits."],
      nota: "La unidad probada tenía un Intel Core 7 240H en lugar del Ryzen 7 260: la batería puede variar." },
    { id: "loq15", n: "Lenovo LOQ 15 (RTX 5060)", marca: "Lenovo", so: "Windows", cpu: "AMD Ryzen 7 250", perf: 4, gpu: 2, gpuT: "RTX 5060 de 8 GB y hasta 115 W", ram: 16, slots: 2, ramT: "16 GB, con 2 ranuras", ssd: 512, gruesa: true, oscuro: true,
      pulg: 15.3, res: "1920 × 1200", panel: "IPS", hz: 165, nits: 277, tactil: false, lb: 4.8, puertos: "1 USB-C, 3 USB-A, HDMI, red por cable", lector: null, num: true, h: null,
      prueba: { m: "Notebookcheck", f: "11 de julio de 2026", url: "https://www.notebookcheck.net/Eyesore-or-eye-catcher-Lenovo-LOQ-15-gaming-laptop-review.1338691.0.html" }, oficial: "https://psref.lenovo.com/syspool/Sys/PDF/LOQ/LOQ_15AHP11/LOQ_15AHP11_Spec.html",
      lista: 1625, visto: { p: 1099.99, t: "Walmart", f: "22 de diciembre", url: "https://www.dealnews.com/c49/Computers/Laptops/f1457/Gaming/" }, color: "#39414F",
      bien: "Una RTX 5060 a buena potencia por $1,100.", ojo: ["Pesa 2.18 kg, sin contar el cargador.", "Pantalla oscura: 277 nits."] },
    { id: "legion5a", n: "Lenovo Legion 5a 15 (RTX 5070)", marca: "Lenovo", so: "Windows", cpu: "AMD Ryzen 7 250", perf: 4, gpu: 3, gpuT: "RTX 5070 de 8 GB y hasta 115 W", ram: 16, slots: 2, ramT: "16 GB, con 2 ranuras y hasta 32 GB", ssd: 512, gruesa: true, oscuro: true,
      pulg: 15.3, res: "2560 × 1600", panel: "OLED", hz: 165, nits: 504, tactil: false, lb: 4.12, puertos: "2 USB-C, 3 USB-A, HDMI, red por cable", lector: null, num: true, h: 4, hT: "4 a 7 h navegando",
      prueba: { m: "Ultrabookreview", f: "2 de octubre de 2026", url: "https://www.ultrabookreview.com/76635-lenovo-legion-5a-review/" }, oficial: "https://psref.lenovo.com/syspool/Sys/PDF/Legion/Legion_5_15AHP11/Legion_5_15AHP11_Spec.PDF",
      lista: 1399, visto: { p: 1299, t: "Walmart", f: "24 de diciembre", url: "https://www.dealnews.com/c49/Computers/Laptops/f1457/Gaming/" }, color: "#59616E",
      bien: "La mejor pantalla entre las de jugar: OLED, 165 Hz y 504 nits medidos.", ojo: ["Batería corta: entre 4 y 7 horas navegando.", "Solo 512 GB: 3 o 4 juegos grandes la llenan."],
      nota: "La unidad probada tenía una RTX 5060 y un Ryzen AI 7 450. La del precio visto trae una RTX 5070 y un Ryzen 7 250." }
  ]
};

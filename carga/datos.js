/* Datos de "¿Por qué carga lento?". Revisados el día de "revisado", cada uno con su fuente.

   w        vatios de referencia con cable. clase dice de dónde sale ese número:
            max    = potencia máxima que publica la marca
            pide   = la marca no publica el máximo, pero dice qué cargador hace falta
            trae   = la marca no publica el máximo; es la potencia del cargador que lo acompaña
            medido = sin dato oficial; es una medición publicada por un medio
   sis      pd    = le basta USB Power Delivery
            pps   = necesita PPS para su carga más rápida
            turbo = la marca solo promete el máximo con su cargador TurboPower
   c5       si = la marca pide un cable de 5 A; duda = no aclara si basta uno de 60 W
   ina      vatios sin cable. 0 = no tiene. null = la marca no lo publica
   adapt    vatios del adaptador que hace falta para llegar a ese "ina"
   min      por debajo de esta potencia la marca no garantiza que cargue bien
   compra   vatios del cargador que hay que buscar, si no es igual a w
   prueba   dato de tiempo publicado por la marca con ese cargador
   poco     consume tan poco que sirve cualquier cargador en buen estado */
window.CD = {
  revisado: "24 de diciembre de 2026",

  tipos: [["telefono", "Teléfono"], ["tableta", "Tableta"], ["laptop", "Laptop"], ["consola", "Consola portátil"], ["audifonos", "Audífonos"]],

  equipos: [
    /* ---------- Teléfonos: los 25 del selector ---------- */
    { id: "ip17e", tipo: "telefono", marca: "Apple", n: "iPhone 17e", w: 20, clase: "pide", sis: "pd", ina: 15, adapt: 20, prueba: "hasta 50% en unos 30 minutos", f: ["apple-iphone"] },
    { id: "ip17", tipo: "telefono", marca: "Apple", n: "iPhone 17", w: 40, clase: "pide", sis: "pd", ina: 25, adapt: 30, prueba: "hasta 50% en unos 20 minutos", avs: 1, f: ["apple-iphone"] },
    { id: "ip18pro", tipo: "telefono", marca: "Apple", n: "iPhone 18 Pro", w: 60, clase: "pide", sis: "pd", ina: 25, adapt: 35, prueba: "hasta 50% en unos 15 minutos", avs: 1, f: ["apple-iphone"] },
    { id: "ip18pm", tipo: "telefono", marca: "Apple", n: "iPhone 18 Pro Max", w: 60, clase: "pide", sis: "pd", ina: 25, adapt: 35, prueba: "hasta 50% en unos 15 minutos", avs: 1, f: ["apple-iphone"] },
    { id: "ipduo", tipo: "telefono", marca: "Apple", n: "iPhone Duo", w: 60, clase: "pide", sis: "pd", ina: 25, adapt: 35, prueba: "hasta 50% en unos 20 minutos", avs: 1, f: ["apple-iphone"] },
    { id: "a17", tipo: "telefono", marca: "Samsung", n: "Galaxy A17 5G", w: 25, clase: "max", sis: "pps", ina: 0, f: ["samsung-a"] },
    { id: "a27", tipo: "telefono", marca: "Samsung", n: "Galaxy A27 5G", w: 25, clase: "max", sis: "pps", ina: 0, f: ["samsung-a"] },
    { id: "a37", tipo: "telefono", marca: "Samsung", n: "Galaxy A37 5G", w: 45, clase: "max", sis: "pps", c5: "duda", ina: 0, f: ["samsung-a"] },
    { id: "a57", tipo: "telefono", marca: "Samsung", n: "Galaxy A57 5G", w: 45, clase: "max", sis: "pps", c5: "duda", ina: 0, f: ["samsung-a"] },
    { id: "s26fe", tipo: "telefono", marca: "Samsung", n: "Galaxy S26 FE", w: 45, clase: "max", sis: "pps", c5: "duda", ina: 15, prueba: "hasta 69% en unos 30 minutos", f: ["samsung-s26", "samsung-s26fe"] },
    { id: "s26", tipo: "telefono", marca: "Samsung", n: "Galaxy S26", w: 25, clase: "max", sis: "pps", ina: 15, prueba: "hasta 55% en unos 30 minutos", f: ["samsung-s26", "samsung-s26n"] },
    { id: "s26p", tipo: "telefono", marca: "Samsung", n: "Galaxy S26+", w: 45, clase: "max", sis: "pps", c5: "duda", ina: 20, prueba: "hasta 69% en unos 30 minutos", f: ["samsung-s26", "samsung-s26n"] },
    { id: "s26u", tipo: "telefono", marca: "Samsung", n: "Galaxy S26 Ultra", w: 60, clase: "max", sis: "pps", ina: 25, adapt: 45, prueba: "hasta 75% en unos 30 minutos", f: ["samsung-s26", "samsung-s26n", "samscopes"] },
    { id: "flip8", tipo: "telefono", marca: "Samsung", n: "Galaxy Z Flip8", w: 25, clase: "max", sis: "pps", ina: 15, prueba: "hasta 55% en unos 30 minutos", f: ["samsung-z8"] },
    { id: "fold8", tipo: "telefono", marca: "Samsung", n: "Galaxy Z Fold8", w: 45, clase: "max", sis: "pps", ina: 20, prueba: "hasta 63% en unos 30 minutos", f: ["samsung-z8"] },
    { id: "p10a", tipo: "telefono", marca: "Google", n: "Pixel 10a", w: 45, clase: "pide", sis: "pps", ina: 10, prueba: "hasta 50% en unos 30 minutos", f: ["google-10a", "google-pixel"] },
    { id: "p10", tipo: "telefono", marca: "Google", n: "Pixel 10", w: 30, clase: "pide", sis: "pps", ina: 15, prueba: "hasta 55% en unos 30 minutos", f: ["google-10"] },
    { id: "p11", tipo: "telefono", marca: "Google", n: "Pixel 11", w: 30, clase: "pide", sis: "pps", ina: 25, adapt: 35, prueba: "hasta 55% en unos 30 minutos", f: ["google-11"] },
    { id: "p11pro", tipo: "telefono", marca: "Google", n: "Pixel 11 Pro", w: 30, clase: "pide", sis: "pps", ina: 25, adapt: 35, prueba: "hasta 55% en unos 30 minutos", f: ["google-11pro"] },
    { id: "p11xl", tipo: "telefono", marca: "Google", n: "Pixel 11 Pro XL", w: 45, clase: "pide", sis: "pps", ina: 25, adapt: 35, prueba: "hasta 75% en unos 30 minutos",
      nota: "Para su velocidad más alta, el PPS del cargador tiene que llegar a 21 V. Con uno de 67 W que no llegaba, Android Authority midió unos 25 W.", f: ["google-11pro", "bgr-11xl"] },
    { id: "motog", tipo: "telefono", marca: "Motorola", n: "Moto G (2026)", w: 30, clase: "max", sis: "turbo", ina: 0, f: ["moto-g"] },
    { id: "motopower", tipo: "telefono", marca: "Motorola", n: "Moto G Power (2026)", w: 30, clase: "max", sis: "turbo", compra: 33, ina: 0, f: ["moto-power"] },
    { id: "motostylus", tipo: "telefono", marca: "Motorola", n: "Moto G Stylus (2026)", w: 68, clase: "max", sis: "turbo", ina: 15, f: ["moto-stylus"] },
    { id: "razr26", tipo: "telefono", marca: "Motorola", n: "Razr (2026)", w: 30, clase: "max", sis: "turbo", ina: 15, f: ["moto-razr"] },
    { id: "n4apro", tipo: "telefono", marca: "Nothing", n: "Phone (4a) Pro", w: 50, clase: "max", sis: "pps", ina: 0, nota: "En la prueba de GSMArena, con un cargador de 68 W, el pico fue de unos 42 W.", f: ["gsm-4apro"] },

    /* ---------- Tabletas ---------- */
    { id: "ipadpro", tipo: "tableta", marca: "Apple", n: "iPad Pro (M5)", w: 60, clase: "pide", sis: "pd", ina: 0, prueba: "hasta 50% en unos 30 minutos", f: ["apple-ipad"] },
    { id: "ipadair", tipo: "tableta", marca: "Apple", n: "iPad Air de 11 pulgadas (M4)", w: 20, clase: "trae", sis: "pd", ina: 0, f: ["apple-air"] },
    { id: "ipad", tipo: "tableta", marca: "Apple", n: "iPad (A16)", w: 20, clase: "trae", sis: "pd", ina: 0, f: ["apple-a16"] },
    { id: "tabs11", tipo: "tableta", marca: "Samsung", n: "Galaxy Tab S11", w: 45, clase: "max", sis: "pps", c5: "si", ina: 0, f: ["samsung-tab", "samsung-tipos"] },
    { id: "tabs11u", tipo: "tableta", marca: "Samsung", n: "Galaxy Tab S11 Ultra", w: 45, clase: "max", sis: "pps", c5: "si", ina: 0, f: ["samsung-tab", "samsung-tipos"] },

    /* ---------- Laptops ---------- */
    { id: "mba", tipo: "laptop", marca: "Apple", n: "MacBook Air (2022 o posterior)", w: 70, clase: "pide", sis: "pd", ina: 0, magsafe: 1, prueba: "hasta 50% en unos 30 minutos", f: ["apple-mac"] },
    { id: "mbp14", tipo: "laptop", marca: "Apple", n: "MacBook Pro de 14 pulgadas (2021 o posterior)", w: 96, clase: "pide", sis: "pd", ina: 0, magsafe: 1, prueba: "hasta 50% en unos 30 minutos", f: ["apple-mac"] },
    { id: "mbp16", tipo: "laptop", marca: "Apple", n: "MacBook Pro de 16 pulgadas (2021 o posterior)", w: 140, clase: "pide", sis: "pd", ina: 0, magsafe: 1, prueba: "hasta 50% en unos 30 minutos",
      nota: "Con cable USB-C de 240 W, Apple da ese dato desde el modelo de noviembre de 2023. En los anteriores hace falta el cable MagSafe 3.", f: ["apple-mac"] },
    { id: "sl13", tipo: "laptop", marca: "Microsoft", n: "Surface Laptop de 13.8 pulgadas (7.ª y 8.ª edición)", w: 60, min: 39, clase: "pide", sis: "pd", ina: 0, f: ["surface"] },
    { id: "sl15", tipo: "laptop", marca: "Microsoft", n: "Surface Laptop de 15 pulgadas (7.ª y 8.ª edición)", w: 60, min: 45, clase: "pide", sis: "pd", ina: 0, f: ["surface"] },
    { id: "slu", tipo: "laptop", marca: "Microsoft", n: "Surface Laptop Ultra", w: 140, min: 115, clase: "pide", sis: "pd", ina: 0, f: ["surface"] },
    { id: "x1c14", tipo: "laptop", marca: "Lenovo", n: "ThinkPad X1 Carbon Gen 14", w: 65, clase: "pide", sis: "pd", ina: 0, prueba: "hasta 80% en 1 hora, con la laptop apagada o en suspensión", f: ["lenovo-x1"] },

    /* ---------- Consolas portátiles ---------- */
    { id: "switch2", tipo: "consola", marca: "Nintendo", n: "Switch 2, en portátil", w: 17, clase: "medido", sis: "pd", compra: 30, ina: 0,
      nota: "ChargerLAB probó casi 100 cargadores y la consola nunca pasó de unos 17 W en portátil. Para jugar en la tele, Nintendo pide un adaptador de 54 W o más en la base.", f: ["chargerlab", "nintendo"] },
    { id: "deck", tipo: "consola", marca: "Valve", n: "Steam Deck", w: 45, clase: "trae", sis: "pd", ina: 0, f: ["steamdeck"] },
    { id: "allyx", tipo: "consola", marca: "ASUS", n: "ROG Xbox Ally X", w: 65, clase: "trae", sis: "pd", ina: 0, f: ["ally"] },
    { id: "go2", tipo: "consola", marca: "Lenovo", n: "Legion Go 2", w: 65, clase: "trae", sis: "pd", ina: 0, f: ["legion"] },

    /* ---------- Audífonos ---------- */
    { id: "airpods", tipo: "audifonos", marca: "Apple", n: "AirPods Pro 3 (estuche)", w: null, sis: "pd", ina: null, poco: 1, f: ["airpods"] },
    { id: "xm6", tipo: "audifonos", marca: "Sony", n: "WH-1000XM6", w: 7.5, clase: "pide", sis: "pd", ina: 0, poco: 1, nota: "Sony pide un adaptador USB de 1.5 A o más. A 5 V son 7.5 W.", f: ["sony"] }
  ],

  vatios: [5, 10, 12, 15, 18, 20, 25, 30, 33, 45, 60, 65, 68, 100, 140],

  /* v: vatios que admite. de: puerto del cargador donde entra. a5: lleva chip y pasa de 3 A */
  cables: [
    { id: "ac", n: "USB-A a USB-C", d: "Punta rectangular de un lado", v: 15, de: "a", corto: "USB-A a C" },
    { id: "cc", n: "C a C sin marca", d: "No dice los vatios", v: 60, de: "c", corto: "C a C sin marca" },
    { id: "cc60", n: "C a C de 60 W", d: "Dice 60 W o 3 A", v: 60, de: "c", corto: "C a C de 60 W" },
    { id: "cc100", n: "C a C de 100 W", d: "Dice 100 W o 5 A", v: 100, a5: 1, de: "c", corto: "C a C de 100 W" },
    { id: "cc240", n: "C a C de 240 W", d: "Dice 240 W", v: 240, a5: 1, de: "c", corto: "C a C de 240 W" },
    { id: "magsafe3", n: "MagSafe 3", d: "El magnético de MacBook", v: 140, a5: 1, de: "c", corto: "MagSafe 3" },
    { id: "ina", n: "Sin cable", d: "Base inalámbrica", de: "ac", corto: "Base inalámbrica" }
  ],
  bases: [["25", "Qi2 de 25 W"], ["15", "Qi2 o MagSafe de 15 W"], ["qi", "Qi sin imanes"]],
  gbps: [["", "No dice"], ["0.48", "480 Mbps"], ["5", "5 Gbps"], ["10", "10 Gbps"], ["20", "20 Gbps"], ["40", "40 Gbps"], ["80", "80 Gbps"]],

  situaciones: [["usando", "Lo usan mientras carga"], ["caliente", "Está caliente"], ["ochenta", "Ya pasó del 80%"], ["otros", "Hay otro aparato en el mismo cargador"]],
  peligros: [["hinchada", "La batería está hinchada"], ["quemado", "Huele a quemado"], ["derrite", "El cable o el puerto se derrite"]],

  /* Límites comunes cuando el cargador y el equipo no comparten sistema */
  comun: { pd: 18, usba: 7.5, usbaSamsung: 15, usbaApple: 12, sin5: 25, qi: 5 },

  fuentes: {
    "apple-iphone": ["Apple, carga rápida del iPhone (octubre de 2026)", "https://support.apple.com/en-us/102574"],
    "apple-ipad": ["Apple, carga rápida del iPad (julio de 2026)", "https://support.apple.com/en-us/125066"],
    "apple-air": ["Apple, ficha del iPad Air (M4)", "https://support.apple.com/en-us/126471"],
    "apple-a16": ["Apple, ficha del iPad (A16)", "https://support.apple.com/en-us/122240"],
    "apple-mac": ["Apple, carga rápida del MacBook", "https://support.apple.com/en-us/102378"],
    "samsung-a": ["Samsung, comparación de los Galaxy A", "https://www.samsung.com/us/support/answer/ANS10010489/"],
    "samsung-s26": ["Samsung, comparación de los Galaxy S26", "https://www.samsung.com/us/support/answer/ANS10010342/"],
    "samsung-s26n": ["Samsung, anuncio de los Galaxy S26", "https://news.samsung.com/ca/samsung-unveils-galaxy-s26-series-our-most-intuitive-galaxy-ai-phone-yet"],
    "samsung-s26fe": ["Samsung, anuncio del Galaxy S26 FE", "https://news.samsung.com/ca/samsung-galaxy-s26-fe-delivering-the-latest-samsung-experience-focused-on-what-matters-most"],
    "samsung-z8": ["Samsung, anuncio de los Galaxy Z8", "https://news.samsung.com/us/samsung-galaxy-z-fold8-ultra-fold8-and-flip8-foldables-perfected-for-every-way-of-living/"],
    "samsung-tab": ["Samsung, anuncio de la Galaxy Tab S11", "https://news.samsung.com/us/samsung-unveils-galaxy-tab-s11-series/"],
    "samsung-tipos": ["Samsung, qué cargador acepta cada Galaxy", "https://www.samsung.com/ie/support/mobile-devices/which-type-of-charger-does-my-galaxy-device-accept/"],
    "samsung-45": ["Samsung, adaptador de 45 W", "https://www.samsung.com/uk/mobile-accessories/45w-power-adapter-black-usb-c-ep-t4511xbeggb/"],
    "samsung-rapida": ["Samsung, cómo activar la carga rápida", "https://www.samsung.com/uk/support/mobile-devices/enable-fast-charging-and-fast-wireless-charging-samsung-galaxy/"],
    "samscopes": ["Samscopes, carga del Galaxy S26 Ultra", "https://samscopes.com/galaxy-s26-ultra-charging-guide/"],
    "google-10a": ["Google, ficha del Pixel 10a", "https://store.google.com/us/product/pixel_10a_specs?hl=en_US"],
    "google-10": ["Google, ficha del Pixel 10", "https://store.google.com/us/product/pixel_10_specs?hl=en-US"],
    "google-11": ["Google, ficha del Pixel 11", "https://store.google.com/us/product/pixel_11_specs?hl=en-US"],
    "google-11pro": ["Google, ficha del Pixel 11 Pro", "https://store.google.com/us/product/pixel_11_pro_specs?hl=en-US"],
    "google-pixel": ["Google, fichas de los Pixel", "https://support.google.com/pixelphone/answer/7158570?hl=en"],
    "google-carga": ["Google, cómo aprovechar la carga", "https://support.google.com/pixelphone/answer/17412942?hl=en"],
    "bgr-11xl": ["BGR, con la prueba de Android Authority (agosto de 2026)", "https://tech.yahoo.com/phones/articles/pixel-11-pro-xls-usb-202922131.html"],
    "moto-g": ["Motorola, Moto G (2026)", "https://www.motorola.com/us/en/p/phones/moto-g/moto-g-2026/pmipmhz42mm"],
    "moto-power": ["Motorola, Moto G Power (2026)", "https://www.motorola.com/us/en/p/phones/moto-g/moto-g-power-2026/pmipmjb42mv"],
    "moto-stylus": ["Motorola, Moto G Stylus (2026)", "https://www.motorola.com/us/en/p/phones/moto-g/g-stylus-2026/pmipmjg43mp"],
    "moto-razr": ["Motorola, Razr (2026)", "https://www.motorola.com/us/en/p/phones/razr/razr-2026/pmipmjl44m7"],
    "gsm-4apro": ["GSMArena, prueba del Phone (4a) Pro", "https://m.gsmarena.com/nothing_phone_4a_pro-review-2949p3.php"],
    "surface": ["Microsoft, requisitos de carga de Surface Laptop", "https://support.microsoft.com/en-US/surface/battery/surface-charging-requirements-and-power-supplies-surface-laptop"],
    "lenovo-x1": ["Lenovo, ficha del X1 Carbon Gen 14", "https://psref.lenovo.com/syspool/Sys/PDF/ThinkPad/ThinkPad_X1_Carbon_Gen_14_Aura_Edition/ThinkPad_X1_Carbon_Gen_14_Aura_Edition_Spec.pdf"],
    "chargerlab": ["ChargerLAB, prueba de la Switch 2", "https://www.chargerlab.com/compatibility-test-of-nintendo-switch-2/"],
    "nintendo": ["Nintendo, cómo cargar la Switch 2", "https://en-americas-support.nintendo.com/app/answers/detail/a_id/68457"],
    "steamdeck": ["Valve, ficha de la Steam Deck", "https://www.steamdeck.com/en/tech/deck"],
    "ally": ["ASUS, ficha de la ROG Xbox Ally X", "https://rog.asus.com/us/gaming-handhelds/rog-ally/rog-xbox-ally-x-2025/spec/"],
    "legion": ["Lenovo, ficha de la Legion Go 2", "https://psref.lenovo.com/syspool/Sys/PDF/Legion/Legion_Go_8ASP2/Legion_Go_8ASP2_Spec.html"],
    "airpods": ["Apple, ficha de los AirPods Pro 3", "https://apple.com/airpods-pro/specs/"],
    "sony": ["Sony, ficha de los WH-1000XM6", "https://www.sony.co.uk/headphones/products/wh-1000xm6/spec"],
    "aa-pd": ["Android Authority, USB Power Delivery", "https://www.androidauthority.com/usb-power-delivery-need-to-know-3602089/"],
    "aa-samsung": ["Android Authority, carga rápida de Samsung", "https://www.androidauthority.com/samsung-super-fast-charging-1015778/"],
    "plugable": ["Plugable, potencia de cada tipo de USB", "https://kb.plugable.com/en_US/usb-charging-battery-powered-devices"],
    "acroname": ["Acroname, cables de 3 A y de 5 A", "https://acroname.com/blog/cable-shopping-guide-why-are-usb-c-cable-names-so-confusing"],
    "usbif": ["USB-IF, etiquetas de los cables", "https://usb.org/node/596"],
    "apple-60": ["Apple, cable USB-C de 60 W", "https://www.apple.com/shop/product/mw493am/a/60w-usb-c-charge-cable-1-m"],
    "belkin": ["Belkin, guía de Qi2 de 25 W", "https://www.belkin.com/company/blog/25w-wireless-charging-guide/"],
    "microchip": ["Microchip, niveles de potencia de Qi", "https://onlinedocs.microchip.com/oxy/GUID-FE7FEB39-D29A-409B-802C-5BAC89CF0EAD-en-US-4/GUID-E6684DF5-6203-443B-A99F-C69DC9628517.html"],
    "apple-litio": ["Apple, cómo carga una batería de litio", "https://www.apple.com/batteries/why-lithium-ion"],
    "apple-calor": ["Apple, equipos demasiado calientes o fríos", "https://support.apple.com/en-us/118431"],
    "epa": ["EPA, baterías de litio dañadas", "https://www.epa.gov/recycle/frequent-questions-lithium-ion-batteries"]
  }
};

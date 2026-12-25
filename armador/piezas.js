/* Catálogo del armador de PC de OC²Tech.
   Medidas y límites tomados de las fichas de los fabricantes.
   Para agregar una pieza: copiar una línea de su categoría, darle un id nuevo
   (solo letras minúsculas y números) y cambiar los datos. Otra versión del mismo
   modelo aparece sola dentro de él. El nombre empieza por la marca.
   costo: 1 a 5, relativo a las demás piezas de la misma categoría. No es un precio. */
window.OC2 = {
  revisado: "24 de diciembre de 2026",

  /* Tiendas. {q} se reemplaza por el nombre exacto de la pieza.
     afiliado: texto que se agrega al final del enlace si algún día hay cuenta
     de afiliado (por ejemplo "&tag=codigo-20"). Vacío = enlace normal. */
  tiendas: [
    { id: "amazon", nombre: "Amazon", url: "https://www.amazon.com/s?k={q}", afiliado: "" },
    { id: "newegg", nombre: "Newegg", url: "https://www.newegg.com/p/pl?d={q}", afiliado: "" },
    { id: "bestbuy", nombre: "Best Buy", url: "https://www.bestbuy.com/site/searchpage.jsp?st={q}", afiliado: "" },
    { id: "bh", nombre: "B&H", url: "https://www.bhphotovideo.com/c/search?q={q}", afiliado: "" },
    { id: "microcenter", nombre: "Micro Center", url: "https://www.microcenter.com/search/search_results.aspx?Ntt={q}", afiliado: "" },
    { id: "walmart", nombre: "Walmart", url: "https://www.walmart.com/search?q={q}", afiliado: "" }
  ],

  categorias: [
    { id: "cpu", nombre: "Procesador", base: true,
      que: "Ejecuta los programas y decide qué placas madre sirven, porque cada zócalo es distinto.",
      mirar: "El zócalo, si trae gráficos integrados y si incluye disipador. Para juegos pesa la memoria caché (los modelos X3D). Para renderizar o compilar pesan los núcleos." },
    { id: "placa", nombre: "Placa madre", base: true,
      que: "Conecta todo. Su zócalo define el procesador y su tipo de RAM define la memoria.",
      mirar: "El tamaño (ATX, micro-ATX o mini-ITX), las ranuras M.2, el Wi-Fi y un botón para actualizar el BIOS sin procesador." },
    { id: "ram", nombre: "Memoria RAM", base: true,
      que: "Guarda lo que está en uso. Cuando falta, el sistema recurre al SSD y todo se frena.",
      mirar: "Un kit de dos módulos, para activar el doble canal. DDR4 y DDR5 no son intercambiables: la muesca está en otro lugar." },
    { id: "gpu", nombre: "Tarjeta gráfica", base: true, opcional: "Se puede omitir si el procesador trae gráficos integrados y no van a jugar ni a renderizar.",
      que: "Dibuja los juegos y acelera el video, el 3D y la IA local.",
      mirar: "La memoria de video (VRAM), el largo en milímetros, los conectores de energía y la fuente que pide el fabricante." },
    { id: "ssd", nombre: "SSD principal", base: true,
      que: "Aquí van el sistema y los programas.",
      mirar: "1 TB como punto de partida. Un modelo Gen4 basta para casi todos los usos. Gen5 se nota al mover archivos enormes." },
    { id: "caja", nombre: "Gabinete", base: true,
      que: "Aloja las piezas y define cuánto aire reciben.",
      mirar: "El largo máximo de tarjeta gráfica, la altura máxima del disipador, los radiadores que acepta y cuántos ventiladores incluye." },
    { id: "disipador", nombre: "Disipador", base: true,
      que: "Saca el calor del procesador. Si se queda corto, el procesador baja su velocidad.",
      mirar: "La altura frente al límite del gabinete y la potencia del procesador. Los líquidos necesitan espacio para el radiador." },
    { id: "fuente", nombre: "Fuente de poder", base: true,
      que: "Alimenta todo el equipo. Una fuente justa provoca apagones con carga.",
      mirar: "Los vatios que pide la tarjeta gráfica, los conectores que trae y el formato: ATX para gabinetes normales, SFX para los pequeños." },
    { id: "ssd2", nombre: "Segundo disco", 
      que: "Espacio adicional para archivos, juegos o copias de seguridad.",
      mirar: "Si es M.2, que quede una ranura libre. Si es de 3.5 pulgadas, que el gabinete tenga bahía." },
    { id: "vent", nombre: "Ventiladores",
      que: "Mueven el aire dentro del gabinete.",
      mirar: "Varios gabinetes se venden sin ventiladores. Hacen falta al menos uno que meta aire y otro que lo saque." },
    { id: "so", nombre: "Sistema operativo",
      que: "Sin él, el PC enciende pero no hace nada útil.",
      mirar: "Windows 11 Pro agrega BitLocker, Escritorio remoto como equipo de destino y unión a dominio. Para casa basta Home." },
    { id: "monitor", nombre: "Monitor",
      que: "Su resolución decide cuánta tarjeta gráfica hace falta.",
      mirar: "Resolución, frecuencia y tipo de panel. Aquí se busca por características, no por un modelo concreto." }
  ],

  /* Primero se elige el modelo y después la marca y la versión. Cada función dice a qué
     modelo pertenece una pieza: k agrupa, n es el nombre que se ve y q lo que se busca en
     las tiendas. Una pieza nueva entra sola en su modelo por sus datos (chip, vram, w...).
     Las categorías que no están aquí se muestran pieza por pieza. */
  modelo: {
    gpu: p => ({ k: p.chip + p.vram, n: `${p.chip} de ${p.vram} GB`, q: `${p.chip} ${p.vram}GB graphics card` }),
    placa: p => ({ k: p.chip + p.ram, n: `${p.chip} para ${p.socket}${p.socket === "LGA1700" ? ` con ${p.ram}` : ""}`, q: `${p.chip} ${p.socket}${p.socket === "LGA1700" ? " " + p.ram : ""} motherboard` }),
    ram: p => ({ k: [p.tipo, p.gb, p.mhz].join(), n: `${p.gb} GB ${p.tipo}-${p.mhz}`, q: `${p.gb}GB (${p.mod}x${p.gb / p.mod}GB) ${p.tipo}-${p.mhz} desktop memory` }),
    ssd: p => ({ k: p.tb + "," + p.gen, n: `${p.tb} TB NVMe Gen${p.gen}`, q: `${p.tb}TB NVMe Gen${p.gen} M.2 SSD` }),
    ssd2: p => p.gen ? { k: p.tb + "," + p.gen, n: `${p.tb} TB NVMe Gen${p.gen}`, q: `${p.tb}TB NVMe Gen${p.gen} M.2 SSD` } : { k: p.tb + "hdd", n: `Disco duro de ${p.tb} TB`, q: `${p.tb}TB 3.5 inch SATA hard drive` },
    fuente: p => ({ k: p.w + p.ff, n: `${p.w} W ${p.ff}`, q: `${p.w}W ${p.ff} power supply 80 Plus` })
  },

  piezas: {
    cpu: [
      { id: "r55600", n: "AMD Ryzen 5 5600", costo: 1, socket: "AM4", nuc: 6, hil: 12, ghz: 4.4, tdp: 65, w: 76, igpu: 0, stock: 1, fam: "5000", ram: ["DDR4"], uso: "La entrada más barata. Plataforma AM4, sin más generaciones por delante." },
      { id: "r55600gt", n: "AMD Ryzen 5 5600GT", costo: 1, socket: "AM4", nuc: 6, hil: 12, ghz: 4.6, tdp: 65, w: 88, igpu: "Radeon Vega 7", stock: 1, fam: "5000G", ram: ["DDR4"], uso: "Oficina, estudio y video sin comprar tarjeta gráfica." },
      { id: "r75700x", n: "AMD Ryzen 7 5700X", costo: 2, socket: "AM4", nuc: 8, hil: 16, ghz: 4.6, tdp: 65, w: 76, igpu: 0, stock: 0, fam: "5000", ram: ["DDR4"], uso: "Ocho núcleos con bajo consumo para mejorar un equipo AM4 sin cambiar la placa." },
      { id: "r75800x3d", n: "AMD Ryzen 7 5800X3D", costo: 3, socket: "AM4", nuc: 8, hil: 16, ghz: 4.5, tdp: 105, w: 142, igpu: 0, stock: 0, fam: "5000", ram: ["DDR4"], x3d: 1, uso: "Para quien ya tiene DDR4 y quiere el tope de juegos en AM4." },
      { id: "r58600g", n: "AMD Ryzen 5 8600G", costo: 2, socket: "AM5", nuc: 6, hil: 12, ghz: 5.0, tdp: 65, w: 88, igpu: "Radeon 760M", stock: 1, fam: "8000", ram: ["DDR5"], uso: "Gráficos integrados con margen para juegos ligeros en 1080p." },
      { id: "r57600x", n: "AMD Ryzen 5 7600X", costo: 1, socket: "AM5", nuc: 6, hil: 12, ghz: 5.3, tdp: 105, w: 142, igpu: "básicos", stock: 0, fam: "7000", ram: ["DDR5"], uso: "La entrada a AM5, que permite cambiar solo el procesador más adelante." },
      { id: "r57500x3d", n: "AMD Ryzen 5 7500X3D", costo: 2, socket: "AM5", nuc: 6, hil: 12, ghz: 4.5, tdp: 65, w: 88, igpu: "básicos", stock: 0, fam: "7500X3D", ram: ["DDR5"], x3d: 1, uso: "Caché 3D de 96 MB con bajo consumo. Pensado para jugar." },
      { id: "r59600x", n: "AMD Ryzen 5 9600X", costo: 2, socket: "AM5", nuc: 6, hil: 12, ghz: 5.4, tdp: 65, w: 88, igpu: "básicos", stock: 0, fam: "9000", ram: ["DDR5"], uso: "Seis núcleos Zen 5. Equilibrado para uso general." },
      { id: "r79700x", n: "AMD Ryzen 7 9700X", costo: 3, socket: "AM5", nuc: 8, hil: 16, ghz: 5.5, tdp: 65, w: 88, igpu: "básicos", stock: 0, fam: "9000", ram: ["DDR5"], uso: "Ocho núcleos con consumo contenido. Trabajo y juego por igual." },
      { id: "r79800x3d", n: "AMD Ryzen 7 9800X3D", costo: 4, socket: "AM5", nuc: 8, hil: 16, ghz: 5.2, tdp: 120, w: 162, igpu: "básicos", stock: 0, fam: "9000", ram: ["DDR5"], x3d: 1, uso: "Entre los más rápidos en juegos. Para render o compilar, un 9900X trae cuatro núcleos más." },
      { id: "r79850x3d", n: "AMD Ryzen 7 9850X3D", costo: 5, socket: "AM5", nuc: 8, hil: 16, ghz: 5.6, tdp: 120, w: 162, igpu: "básicos", stock: 0, fam: "9850X3D", ram: ["DDR5"], x3d: 1, uso: "El 9800X3D con 400 MHz más de frecuencia máxima." },
      { id: "r99900x", n: "AMD Ryzen 9 9900X", costo: 4, socket: "AM5", nuc: 12, hil: 24, ghz: 5.6, tdp: 120, w: 162, igpu: "básicos", stock: 0, fam: "9000", ram: ["DDR5"], uso: "Doce núcleos para edición, compilación y 3D." },
      { id: "r99950x3d", n: "AMD Ryzen 9 9950X3D", costo: 5, socket: "AM5", nuc: 16, hil: 32, ghz: 5.7, tdp: 170, w: 230, igpu: "básicos", stock: 0, fam: "9000", ram: ["DDR5"], x3d: 1, uso: "Dieciséis núcleos y caché 3D. Para quien trabaja y juega en el mismo equipo." },
      { id: "i514400f", n: "Intel Core i5-14400F", costo: 1, socket: "LGA1700", nuc: 10, hil: 16, ghz: 4.7, tdp: 65, w: 148, igpu: 0, stock: 1, fam: "14", ram: ["DDR4", "DDR5"], uso: "Económico y con opción de DDR4. Plataforma sin más generaciones por delante." },
      { id: "i514600k", n: "Intel Core i5-14600K", costo: 2, socket: "LGA1700", nuc: 14, hil: 20, ghz: 5.3, tdp: 125, w: 181, igpu: "Intel UHD 770", stock: 0, fam: "14", ram: ["DDR4", "DDR5"], uso: "Catorce núcleos y opción de DDR4. Juegos y trabajo en LGA1700." },
      { id: "i714700k", n: "Intel Core i7-14700K", costo: 4, socket: "LGA1700", nuc: 20, hil: 28, ghz: 5.6, tdp: 125, w: 253, igpu: "Intel UHD 770", stock: 0, fam: "14", ram: ["DDR4", "DDR5"], uso: "Veinte núcleos para trabajo pesado. Exige un disipador grande." },
      { id: "u5225", n: "Intel Core Ultra 5 225", costo: 2, socket: "LGA1851", nuc: 10, hil: 10, ghz: 4.9, tdp: 65, w: 121, igpu: "Intel Graphics (2 Xe)", stock: "?", fam: "200", ram: ["DDR5"], uso: "Oficina y negocio con gráficos integrados." },
      { id: "u5250kp", n: "Intel Core Ultra 5 250K Plus", costo: 2, socket: "LGA1851", nuc: 18, hil: 18, ghz: 5.3, tdp: 125, w: 159, igpu: "Intel Graphics (4 Xe)", stock: 0, fam: "200P", ram: ["DDR5"], uso: "Dieciocho núcleos en la gama media. Fuerte en trabajo multinúcleo." },
      { id: "u7270kp", n: "Intel Core Ultra 7 270K Plus", costo: 3, socket: "LGA1851", nuc: 24, hil: 24, ghz: 5.5, tdp: 125, w: 250, igpu: "Intel Graphics (4 Xe)", stock: 0, fam: "200P", ram: ["DDR5"], uso: "Veinticuatro núcleos. Exige un disipador grande." }
    ],
    placa: [
      { id: "b550mpro", n: "MSI B550M PRO-VDH WIFI", costo: 1, socket: "AM4", chip: "B550", ff: "mATX", ram: "DDR4", slots: 4, max: 128, m2: [4, 3], sata: 4, wifi: "Wi-Fi 5", flash: 1 },
      { id: "b550tuf", n: "ASUS TUF GAMING B550-PLUS WIFI II", costo: 2, socket: "AM4", chip: "B550", ff: "ATX", ram: "DDR4", slots: 4, max: 128, m2: [4, 3], sata: 6, wifi: "Wi-Fi 6", flash: 1 },
      { id: "b550mp6e", n: "MSI PRO B550M-P WIFI6E", costo: 1, socket: "AM4", chip: "B550", ff: "mATX", ram: "DDR4", slots: 4, max: 128, m2: [4, 3], sata: 4, wifi: "Wi-Fi 6E" },
      { id: "b550mitx", n: "ASRock B550M-ITX/ac", costo: 3, socket: "AM4", chip: "B550", ff: "ITX", ram: "DDR4", slots: 2, max: 64, m2: [4], sata: 4, wifi: "Wi-Fi 5" },
      { id: "b650mhdv", n: "ASRock B650M-HDV/M.2", costo: 1, socket: "AM5", chip: "B650", ff: "mATX", ram: "DDR5", slots: 2, max: 128, m2: [5, 4], sata: 4, wifi: 0, flash: 1 },
      { id: "b850mrs", n: "ASRock B850M Pro RS WiFi", costo: 2, socket: "AM5", chip: "B850", ff: "mATX", ram: "DDR5", slots: 4, max: 256, m2: [5, 4, 4], sata: 4, wifi: "Wi-Fi 6E", flash: 1 },
      { id: "b850aorus", n: "Gigabyte B850 AORUS ELITE WIFI7", costo: 3, socket: "AM5", chip: "B850", ff: "ATX", ram: "DDR5", slots: 4, max: 256, m2: [5, 4, 4], sata: 4, wifi: "Wi-Fi 7", flash: 1 },
      { id: "b850tomahawk", n: "MSI MAG B850 TOMAHAWK MAX WIFI", costo: 3, socket: "AM5", chip: "B850", ff: "ATX", ram: "DDR5", slots: 4, max: 256, m2: [5, 5, 4, 4], sata: 4, wifi: "Wi-Fi 7", flash: 1 },
      { id: "x870etomahawk", n: "MSI MAG X870E TOMAHAWK MAX WIFI", costo: 5, socket: "AM5", chip: "X870E", ff: "ATX", ram: "DDR5", slots: 4, max: 256, m2: [5, 5, 4, 4], sata: 4, wifi: "Wi-Fi 7", flash: 1 },
      { id: "b850istrix", n: "ASUS ROG STRIX B850-I GAMING WIFI", costo: 4, socket: "AM5", chip: "B850", ff: "ITX", ram: "DDR5", slots: 2, max: 128, m2: [5, 5], sata: 2, wifi: "Wi-Fi 7", flash: 1 },
      { id: "b760mp", n: "MSI PRO B760M-P DDR4", costo: 1, socket: "LGA1700", chip: "B760", ff: "mATX", ram: "DDR4", slots: 4, max: 128, m2: [4, 4], sata: 4, wifi: 0 },
      { id: "b760mayw", n: "ASUS B760M-AYW WIFI D4 II", costo: 1, socket: "LGA1700", chip: "B760", ff: "mATX", ram: "DDR4", slots: 2, max: 64, m2: [4, 4], sata: 4, wifi: "Wi-Fi 6" },
      { id: "b760mprors", n: "ASRock B760M Pro RS WiFi", costo: 2, socket: "LGA1700", chip: "B760", ff: "mATX", ram: "DDR5", slots: 4, max: 256, m2: [4, 4, 4], sata: 4, wifi: "Wi-Fi 6E" },
      { id: "b760gplus", n: "MSI B760 GAMING PLUS WIFI", costo: 2, socket: "LGA1700", chip: "B760", ff: "ATX", ram: "DDR5", slots: 4, max: 256, m2: [4, 4], sata: 4, wifi: "Wi-Fi 6E" },
      { id: "b860mtuf", n: "ASUS TUF GAMING B860M-PLUS WIFI", costo: 2, socket: "LGA1851", chip: "B860", ff: "mATX", ram: "DDR5", slots: 4, max: 256, m2: [5, 4, 4], sata: 4, wifi: "Wi-Fi 7" },
      { id: "b860tomahawk", n: "MSI MAG B860 TOMAHAWK WIFI", costo: 3, socket: "LGA1851", chip: "B860", ff: "ATX", ram: "DDR5", slots: 4, max: 256, m2: [5, 4, 4], sata: 4, wifi: "Wi-Fi 7" },
      { id: "z890tuf", n: "ASUS TUF GAMING Z890-PLUS WIFI", costo: 4, socket: "LGA1851", chip: "Z890", ff: "ATX", ram: "DDR5", slots: 4, max: 256, m2: [5, 4, 4, 4], sata: 4, wifi: "Wi-Fi 7" },
      { id: "z890iedge", n: "MSI MPG Z890I EDGE TI WIFI", costo: 5, socket: "LGA1851", chip: "Z890", ff: "ITX", ram: "DDR5", slots: 2, max: 128, m2: [5, 4, 4, 4], sata: 2, wifi: "Wi-Fi 7" }
    ],
    ram: [
      { id: "vulcan16d4", n: "TEAMGROUP T-Force Vulcan Z 16GB (2x8GB) DDR4-3200 CL16", costo: 1, tipo: "DDR4", gb: 16, mod: 2, mhz: 3200, cl: 16 },
      { id: "lpx32d4", n: "Corsair Vengeance LPX 32GB (2x16GB) DDR4-3200 CL16", costo: 2, tipo: "DDR4", gb: 32, mod: 2, mhz: 3200, cl: 16 },
      { id: "fury16d5", n: "Kingston FURY Beast 16GB (2x8GB) DDR5-6000 CL36", costo: 1, tipo: "DDR5", gb: 16, mod: 2, mhz: 6000, cl: 36 },
      { id: "flare32d5", n: "G.Skill Flare X5 32GB (2x16GB) DDR5-6000 CL36", costo: 2, tipo: "DDR5", gb: 32, mod: 2, mhz: 6000, cl: 36 },
      { id: "veng32d5", n: "Corsair Vengeance 32GB (2x16GB) DDR5-6000 CL30", costo: 3, tipo: "DDR5", gb: 32, mod: 2, mhz: 6000, cl: 30 },
      { id: "veng64d5", n: "Corsair Vengeance 64GB (2x32GB) DDR5-6000 CL30", costo: 4, tipo: "DDR5", gb: 64, mod: 2, mhz: 6000, cl: 30 },
      { id: "flare128d5", n: "G.Skill Flare X5 128GB (2x64GB) DDR5-6000 CL34", costo: 5, tipo: "DDR5", gb: 128, mod: 2, mhz: 6000, cl: 34 }
    ],
    gpu: [
      { id: "rtx5050", n: "ASUS Dual GeForce RTX 5050 8GB", costo: 1, marca: "NVIDIA", chip: "RTX 5050", vram: 8, mm: 203, w: 130, psu: 550, p8: 1, res: "1080p", fans: 2 },
      { id: "rx7600", n: "XFX Speedster SWFT210 Radeon RX 7600 8GB", costo: 1, marca: "AMD", chip: "RX 7600", vram: 8, mm: 241, w: 165, psu: 550, p8: 1, res: "1080p", fans: 2 },
      { id: "b580", n: "ASRock Intel Arc B580 Challenger 12GB OC", costo: 1, marca: "Intel", chip: "Arc B580", vram: 12, mm: 249, w: 190, psu: 650, p8: 1, res: "1080p", fans: 2 },
      { id: "rtx5060", n: "ASUS Dual GeForce RTX 5060 8GB OC", costo: 2, marca: "NVIDIA", chip: "RTX 5060", vram: 8, mm: 228, w: 145, psu: 550, p8: 1, res: "1080p", fans: 2 },
      { id: "rtx5060msi", n: "MSI GeForce RTX 5060 8G SHADOW 2X OC", costo: 2, marca: "NVIDIA", chip: "RTX 5060", vram: 8, mm: 197, w: 145, psu: 550, p8: 1, res: "1080p", fans: 2 },
      { id: "rx9060xt", n: "Sapphire Pulse Radeon RX 9060 XT 16GB", costo: 2, marca: "AMD", chip: "RX 9060 XT", vram: 16, mm: 240, w: 170, psu: 450, p8: 1, res: "1440p", fans: 2 },
      { id: "rx9060xtgb", n: "Gigabyte Radeon RX 9060 XT GAMING OC 16G", costo: 2, marca: "AMD", chip: "RX 9060 XT", vram: 16, mm: 281, w: 170, psu: 450, p8: 1, res: "1440p", fans: 3 },
      { id: "rtx5060ti", n: "ASUS Dual GeForce RTX 5060 Ti 16GB OC", costo: 2, marca: "NVIDIA", chip: "RTX 5060 Ti", vram: 16, mm: 229, w: 180, psu: 550, p8: 1, res: "1440p", fans: 2 },
      { id: "rtx5060tigb", n: "Gigabyte GeForce RTX 5060 Ti WINDFORCE OC 16G", costo: 2, marca: "NVIDIA", chip: "RTX 5060 Ti", vram: 16, mm: 208, w: 180, psu: 650, p8: 1, res: "1440p", fans: 2 },
      { id: "rx9070", n: "Sapphire Pulse Radeon RX 9070 16GB", costo: 3, marca: "AMD", chip: "RX 9070", vram: 16, mm: 280, w: 220, psu: 650, p8: 2, res: "1440p", fans: 2 },
      { id: "rtx5070", n: "ASUS Prime GeForce RTX 5070 12GB", costo: 3, marca: "NVIDIA", chip: "RTX 5070", vram: 12, mm: 304, w: 250, psu: 750, h: 1, adapt: 2, res: "1440p", fans: 3 },
      { id: "rtx5070msi", n: "MSI GeForce RTX 5070 12G VENTUS 3X OC", costo: 3, marca: "NVIDIA", chip: "RTX 5070", vram: 12, mm: 302, w: 250, psu: 650, h: 1, adapt: null, res: "1440p", fans: 3 },
      { id: "rx9070xt", n: "Sapphire Pulse Radeon RX 9070 XT 16GB", costo: 3, marca: "AMD", chip: "RX 9070 XT", vram: 16, mm: 320, w: 304, psu: 750, p8: 2, res: "4K", fans: 3 },
      { id: "rx9070xtas", n: "ASRock Radeon RX 9070 XT Steel Legend 16GB", costo: 3, marca: "AMD", chip: "RX 9070 XT", vram: 16, mm: 298, w: 304, psu: 800, p8: 2, res: "4K", fans: 3 },
      { id: "rtx5070ti", n: "ASUS Prime GeForce RTX 5070 Ti 16GB", costo: 4, marca: "NVIDIA", chip: "RTX 5070 Ti", vram: 16, mm: 304, w: 300, psu: 750, h: 1, adapt: 2, res: "4K", fans: 3 },
      { id: "rtx5070tigb", n: "Gigabyte GeForce RTX 5070 Ti GAMING OC 16G", costo: 4, marca: "NVIDIA", chip: "RTX 5070 Ti", vram: 16, mm: 342, w: 300, psu: 750, h: 1, adapt: 3, res: "4K", fans: 3 },
      { id: "rtx5080", n: "ASUS Prime GeForce RTX 5080 16GB", costo: 4, marca: "NVIDIA", chip: "RTX 5080", vram: 16, mm: 304, w: 360, psu: 850, h: 1, adapt: 3, res: "4K", fans: 3 },
      { id: "rtx5090", n: "ASUS TUF Gaming GeForce RTX 5090 32GB OC", costo: 5, marca: "NVIDIA", chip: "RTX 5090", vram: 32, mm: 348, w: 575, psu: 1000, h: 1, adapt: 4, res: "4K", fans: 3 }
    ],
    ssd: [
      { id: "nv31t", n: "Kingston NV3 1TB NVMe", costo: 1, tb: 1, gen: 4, tipo: "M.2 NVMe" },
      { id: "sn71001t", n: "WD_BLACK SN7100 1TB NVMe", costo: 2, tb: 1, gen: 4, tipo: "M.2 NVMe" },
      { id: "evoplus1t", n: "Samsung 990 EVO Plus 1TB NVMe", costo: 2, tb: 1, gen: 4, tipo: "M.2 NVMe" },
      { id: "nv32t", n: "Kingston NV3 2TB NVMe", costo: 3, tb: 2, gen: 4, tipo: "M.2 NVMe" },
      { id: "sn71002t", n: "WD_BLACK SN7100 2TB NVMe", costo: 3, tb: 2, gen: 4, tipo: "M.2 NVMe" },
      { id: "s990pro2t", n: "Samsung 990 PRO 2TB NVMe", costo: 4, tb: 2, gen: 4, tipo: "M.2 NVMe" },
      { id: "sn81002t", n: "WD_BLACK SN8100 2TB NVMe Gen5", costo: 4, tb: 2, gen: 5, tipo: "M.2 NVMe" },
      { id: "sn81004t", n: "WD_BLACK SN8100 4TB NVMe Gen5", costo: 5, tb: 4, gen: 5, tipo: "M.2 NVMe" }
    ],
    caja: [
      { id: "q300lv2", n: "Cooler Master Q300L V2", costo: 1, ff: ["mATX", "ITX"], gpu: 360, alt: 159, psu: ["ATX", "SFX"], psuMm: 160, rad: { frente: [240], atras: [120] }, bah: 1, fans: 1, tam: "mATX" },
      { id: "montechxr", n: "Montech XR", costo: 1, ff: ["ATX", "mATX", "ITX"], gpu: 420, alt: 175, psu: ["ATX"], psuMm: 230, rad: { techo: [240, 360], atras: [140] }, bah: 2, fans: 3, tam: "ATX" },
      { id: "air903", n: "Montech AIR 903 BASE", costo: 1, ff: ["ATX", "mATX", "ITX"], gpu: 400, alt: 180, psu: ["ATX"], psuMm: 240, rad: { techo: [240, 360], frente: [240, 360] }, bah: 2, fans: 3, tam: "ATX" },
      { id: "a3matx", n: "Lian Li A3-mATX", costo: 1, ff: ["mATX", "ITX"], gpu: 415, alt: 165, psu: ["ATX", "SFX"], psuMm: 220, rad: { techo: [240, 360], lateral: [360] }, bah: 1, fans: 0, tam: "mATX" },
      { id: "frame4000d", n: "Corsair FRAME 4000D", costo: 2, ff: ["ATX", "mATX", "ITX"], gpu: 430, alt: 170, psu: ["ATX"], psuMm: 220, rad: { techo: [240, 360], frente: [240, 360], lateral: [240, 360] }, bah: 2, fans: 0, tam: "ATX" },
      { id: "h5flow", n: "NZXT H5 Flow 2024", costo: 2, ff: ["ATX", "mATX", "ITX"], gpu: 410, alt: 170, psu: ["ATX"], psuMm: 200, rad: { techo: [240], frente: [240, 360] }, bah: 1, fans: 2, tam: "ATX" },
      { id: "lancool217", n: "Lian Li LANCOOL 217", costo: 3, ff: ["ATX", "mATX", "ITX"], gpu: 380, alt: 180, psu: ["ATX"], psuMm: 220, rad: { techo: [240, 360] }, bah: 2, fans: 5, tam: "ATX" },
      { id: "north", n: "Fractal Design North (vidrio templado)", q: "Fractal Design North Tempered Glass", costo: 3, ff: ["ATX", "mATX", "ITX"], gpu: 355, alt: 145, psu: ["ATX"], psuMm: 255, rad: { techo: [240], frente: [240, 360] }, bah: 2, fans: 2, tam: "ATX" },
      { id: "h9flow", n: "NZXT H9 Flow 2025", costo: 4, ff: ["ATX", "mATX", "ITX"], gpu: 459, alt: 165, psu: ["ATX"], psuMm: 200, rad: { techo: [240, 360], frente: [240, 360], abajo: [240, 360] }, bah: 2, fans: 4, tam: "ATX" },
      { id: "nr200pv2", n: "Cooler Master NR200P V2", costo: 3, ff: ["ITX"], gpu: 356, gpuComodo: 334, alt: 67, psu: ["SFX"], psuMm: 130, rad: { techo: [240] }, bah: 1, fans: 1, tam: "ITX" },
      { id: "terra", n: "Fractal Design Terra", costo: 4, ff: ["ITX"], gpu: 322, alt: 48, psu: ["SFX"], psuMm: 130, rad: { lateral: [120] }, bah: 0, fans: 0, sinFan: 1, tam: "ITX" }
    ],
    disipador: [
      { id: "stock", n: "El que viene con el procesador", incluido: 1, costo: 0, tipo: "Incluido", alt: 54, cap: 90 },
      { id: "assassinx", n: "Thermalright Assassin X 120 Refined SE", costo: 1, tipo: "Aire", alt: 148, cap: 150, fans: 1 },
      { id: "axp90", n: "Thermalright AXP90-X47", costo: 1, tipo: "Aire bajo", alt: 47, cap: 125, fans: 1 },
      { id: "pa120se", n: "Thermalright Peerless Assassin 120 SE", costo: 1, tipo: "Aire", alt: 155, cap: 220, fans: 2 },
      { id: "ps120se", n: "Thermalright Phantom Spirit 120 SE", costo: 2, tipo: "Aire", alt: 154, cap: 235, fans: 2 },
      { id: "nhd15g2", n: "Noctua NH-D15 G2", costo: 5, tipo: "Aire", alt: 168, cap: 260, fans: 2 },
      { id: "lf240", n: "ARCTIC Liquid Freezer III Pro 240", costo: 3, tipo: "Líquido", rad: 240, cap: 250, fans: 2 },
      { id: "lf360", n: "ARCTIC Liquid Freezer III Pro 360", costo: 3, tipo: "Líquido", rad: 360, cap: 320, fans: 3 },
      { id: "kraken360", n: "NZXT Kraken Plus 360 RGB", costo: 5, tipo: "Líquido", rad: 360, cap: 300, fans: 3 }
    ],
    fuente: [
      { id: "mwe550", n: "Cooler Master MWE Bronze 550 V3", costo: 1, w: 550, ff: "ATX", mm: 140, h: 0, p8: 2, ef: "Bronze" },
      { id: "mwe650", n: "Cooler Master MWE Bronze 650 V3", costo: 1, w: 650, ff: "ATX", mm: 140, h: 0, p8: 4, ef: "Bronze" },
      { id: "rm650e", n: "Corsair RM650e 2025", costo: 2, w: 650, ff: "ATX", mm: 140, h: 1, p8: 1, p8a: 2, ef: "Gold" },
      { id: "rm750e", n: "Corsair RM750e 2025", costo: 2, w: 750, ff: "ATX", mm: 140, h: 1, p8: 2, p8a: 2, ef: "Gold" },
      { id: "pp13m750", n: "be quiet! Pure Power 13 M 750W", costo: 2, w: 750, ff: "ATX", mm: 160, h: 1, p8: 4, ef: "Gold" },
      { id: "rm850e", n: "Corsair RM850e 2025", costo: 3, w: 850, ff: "ATX", mm: 140, h: 1, p8: 2, p8a: 2, ef: "Gold" },
      { id: "a850gls", n: "MSI MAG A850GLS PCIE5", costo: 3, w: 850, ff: "ATX", mm: 150, h: 1, p8: 4, ef: "Gold" },
      { id: "century850", n: "Montech Century II 850W", costo: 2, w: 850, ff: "ATX", mm: 140, h: 1, p8: 4, ef: "Gold" },
      { id: "rm1000e", n: "Corsair RM1000e 2025", costo: 4, w: 1000, ff: "ATX", mm: 140, h: 1, p8: 2, p8a: 2, ef: "Gold" },
      { id: "hx1200i", n: "Corsair HX1200i 2025", costo: 5, w: 1200, ff: "ATX", mm: 200, h: 2, p8: 5, ef: "Platinum" },
      { id: "sf750", n: "Corsair SF750 SFX", costo: 3, w: 750, ff: "SFX", mm: 100, h: 1, p8: 2, ef: "Platinum" },
      { id: "sf850", n: "Corsair SF850 SFX", costo: 4, w: 850, ff: "SFX", mm: 100, h: 1, p8: 3, ef: "Platinum" },
      { id: "sf1000", n: "Corsair SF1000 SFX", costo: 5, w: 1000, ff: "SFX", mm: 100, h: 1, p8: 4, ef: "Platinum" }
    ],
    ssd2: [
      { id: "x2nv31t", n: "Kingston NV3 1TB NVMe", costo: 1, tb: 1, gen: 4, tipo: "M.2 NVMe" },
      { id: "x2nv32t", n: "Kingston NV3 2TB NVMe", costo: 2, tb: 2, gen: 4, tipo: "M.2 NVMe" },
      { id: "x2sn71002t", n: "WD_BLACK SN7100 2TB NVMe", costo: 3, tb: 2, gen: 4, tipo: "M.2 NVMe" },
      { id: "x2barra4t", n: "Seagate BarraCuda 4TB 3.5\" SATA", costo: 1, tb: 4, tipo: "Disco duro SATA" },
      { id: "x2iron8t", n: "Seagate IronWolf 8TB 3.5\" SATA", costo: 3, tb: 8, tipo: "Disco duro SATA" }
    ],
    vent: [
      { id: "p12x5", n: "ARCTIC P12 PWM PST 5 Pack", costo: 1, cant: 5, mm: 120 },
      { id: "p14x5", n: "ARCTIC P14 PWM PST 5 Pack", costo: 1, cant: 5, mm: 140 },
      { id: "nfa12", n: "Noctua NF-A12x25 PWM", costo: 3, cant: 1, mm: 120 }
    ],
    so: [
      { id: "w11home", n: "Microsoft Windows 11 Home", costo: 2, lic: "De pago" },
      { id: "w11pro", n: "Microsoft Windows 11 Pro", costo: 3, lic: "De pago" },
      { id: "linux", n: "Linux (Ubuntu, Fedora o Mint)", costo: 0, lic: "Gratis", oficial: "https://ubuntu.com/download/desktop", oficialN: "Descargar Ubuntu" }
    ],
    monitor: [
      { id: "m1080", n: "Monitor 24\" 1080p IPS de 144 Hz o más", q: "24 inch 1080p IPS monitor 144Hz", costo: 1, res: "1080p", hz: 144 },
      { id: "mofi", n: "Monitor 27\" 4K IPS de 60 Hz para trabajo", q: "27 inch 4K IPS monitor 60Hz USB-C", costo: 2, res: "4K", hz: 60 },
      { id: "m1440", n: "Monitor 27\" 1440p IPS de 165 Hz o más", q: "27 inch 1440p IPS monitor 165Hz", costo: 2, res: "1440p", hz: 165 },
      { id: "m1440oled", n: "Monitor 27\" 1440p OLED de 240 Hz", q: "27 inch 1440p OLED monitor 240Hz", costo: 4, res: "1440p", hz: 240 },
      { id: "m4k", n: "Monitor 27\" 4K de 144 Hz o más", q: "27 inch 4K gaming monitor 144Hz", costo: 3, res: "4K", hz: 144 },
      { id: "m4koled", n: "Monitor 32\" 4K OLED de 240 Hz", q: "32 inch 4K OLED monitor 240Hz", costo: 5, res: "4K", hz: 240 }
    ]
  }
};

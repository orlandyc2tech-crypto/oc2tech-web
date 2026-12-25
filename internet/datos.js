/* Datos de "¿Por qué va lento mi internet?". Cada cifra lleva su fuente.
   Al actualizar: abrir las fuentes otra vez y cambiar "revisado". Lo marcado como
   criterio propio no sale de una fuente, y la página lo dice. */
window.IND = {
  revisado: "24 de diciembre de 2026",

  /* ---------- Preguntas ---------- */
  sintomas: [["lento", "Va lento"], ["corta", "Se corta"], ["juegos", "Los juegos responden tarde"], ["video", "Los videos se paran"]],
  equipos: [["todos", "En todos"], ["uno", "En uno solo"]],
  cuando: [["siempre", "A cualquier hora"], ["noche", "Solo de noche"]],
  medidas: [
    ["cable", "Con cable", "Una laptop, PC o consola conectada al router con cable de red."],
    ["cerca", "Al lado del router", "Por Wi-Fi, a 1 o 2 metros y sin paredes en medio."],
    ["lejos", "Donde falla", "Por Wi-Fi y con el mismo equipo, en el lugar del problema."]
  ],

  /* ---------- Umbrales del diagnóstico ---------- */
  umbral: {
    linea: .8,          /* criterio propio: por cable se espera al menos el 80% de lo contratado */
    mitad: .5,          /* criterio propio: menos de la mitad cuenta como caída */
    puerto100: [90, 96],/* un enlace de 100 Mbps marca entre 90 y 95 en las pruebas: digitalcitizen */
    puerto1000: [900, 960], /* el mismo recorte en un enlace de 1,000 Mbps */
    basta: 100,         /* 4 videos 4K de Disney+ a la vez: 4 x 25 Mbps */
    planBajo: 25,       /* un video 4K de Disney+ */
    pingSube: 30,       /* criterio propio: por debajo, la subida se considera normal */
    pingGrave: 100      /* Cloudflare: diferencia propia de una mala conexión */
  },

  /* ---------- Cobertura ---------- */
  /* Pérdida = base + 20 x log10(metros) + paredes. Base: espacio libre a 1 metro. */
  bandas: {
    "2.4": { n: "2.4 GHz", f: 2.44, base: 40, d: "Llega más lejos y atraviesa mejor las paredes, pero es la más lenta y la que más se llena." },
    "5": { n: "5 GHz", f: 5.5, base: 47, d: "Más rápida que la de 2.4. Pierde más con cada pared." },
    "6": { n: "6 GHz", f: 6.5, base: 48, d: "Muy rápida cerca del router. Necesita un router y un equipo compatibles." }
  },
  /* Materiales de la Rec. UIT-R P.2040-4 (septiembre de 2025), tabla 3:
     [permitividad a, conductividad c, exponente d]. Con f en GHz: sigma = c x f^d. */
  materiales: {
    concreto: [5.24, .0462, .7822],
    ladrillo: [3.91, .0238, .16],
    yeso: [2.73, .0085, .9395],
    contrachapado: [2.71, .33, 0]
  },
  /* Capas en metros. Los grosores son supuestos nuestros para una pared común.
     Los dB los calcula motor.js con la fórmula de la misma recomendación.
     Control: a 6.75 GHz la cuenta da 2.4 dB en tablaroca y 12.3 en bloque; un estudio
     de 2024 (arXiv 2405.01362) midió 2.1 en una pared de yeso de 13.7 cm y 13.4 en una de bloque de 22 cm. */
  paredes: {
    tablaroca: { n: "Tablaroca", capas: [["yeso", .0127], ["yeso", .0127]], piso: "madera", grosor: .11, d: "Drywall: 2 láminas de yeso de 12.7 mm" },
    ladrillo: { n: "Ladrillo", capas: [["ladrillo", .12]], piso: "losa", grosor: .14, d: "12 cm de ladrillo" },
    bloque: { n: "Bloque", capas: [["concreto", .032], ["concreto", .032]], piso: "losa", grosor: .2, d: "Bloque hueco: 2 caras de 3.2 cm de concreto" },
    concreto: { n: "Concreto", capas: [["concreto", .15]], piso: "losa", grosor: .18, d: "15 cm de concreto macizo" }
  },
  entrepisos: {
    madera: { n: "madera", capas: [["contrachapado", .018], ["yeso", .0127]] },
    losa: { n: "losa de concreto de 15 cm", capas: [["concreto", .15]] }
  },
  /* Supuestos propios: un router que emite 20 dBm y 10 dB de reserva por muebles, personas y la antena del equipo */
  emision: 20, reserva: 10,
  /* -70 dBm: un iPhone empieza a buscar otro punto (Apple) y Juniper deja de considerarlo aceptable. -80: criterio propio. */
  bien: -70, justo: -80,

  tamanos: { chica: { n: "60 m²", w: 9.2, d: 6.5 }, media: { n: "100 m²", w: 11.9, d: 8.4 }, grande: { n: "150 m²", w: 14.5, d: 10.3 } },
  /* Paredes interiores de cada plano, de 0 a 1: [x1, y1, x2, y2, dónde va la puerta] */
  planos: {
    2: [[.52, 0, .52, 1, .7]],
    3: [[.56, 0, .56, 1, .3], [.56, .54, 1, .54, .2]],
    4: [[.5, 0, .5, .5, .7], [.5, .5, .5, 1, .3], [0, .5, .5, .5, .7], [.5, .5, 1, .5, .3]],
    6: [[.34, 0, .34, .5, .7], [.34, .5, .34, 1, .3], [.67, 0, .67, .5, .7], [.67, .5, .67, 1, .3], [0, .5, .34, .5, .7], [.34, .5, .67, .5, .5], [.67, .5, 1, .5, .3]]
  },

  /* ---------- ¿Cuánta velocidad necesitan? Mbps de bajada y de subida ---------- */
  usos: [
    { id: "hd", n: "Película en HD", q: "Netflix o Disney+, 1080p", b: 5, s: 0, f: ["netflix", "disney"] },
    { id: "n4k", n: "Netflix en 4K", q: "", b: 15, s: 0, f: ["netflix"] },
    { id: "yt4k", n: "YouTube en 4K", q: "", b: 20, s: 0, f: ["youtube"] },
    { id: "d4k", n: "Disney+ en 4K", q: "", b: 25, s: 0, f: ["disney"] },
    { id: "zoom", n: "Videollamada", q: "Zoom, 1080p", b: 3.8, s: 3.8, f: ["zoom"] },
    { id: "juego", n: "Juego en línea", q: "Consola Nintendo", b: 3, s: 1, f: ["nintendo"] },
    { id: "nube", n: "Juego por la nube", q: "GeForce NOW, 1080p a 60", b: 25, s: 0, f: ["geforce"] },
    { id: "camara", n: "Cámara de seguridad", q: "Ring, 1080p", b: 0, s: 2, f: ["ring"] }
  ],

  /* ---------- Fuentes, consultadas el día de "revisado" ---------- */
  fuentes: {
    itu: ["UIT-R P.2040-4, materiales de construcción (2025)", "https://www.itu.int/dms_pubrec/itu-r/rec/p/R-REC-P.2040-4-202509-I!!PDF-E.pdf"],
    nyu: ["Pérdidas medidas a 6.75 GHz (2024)", "https://arxiv.org/html/2405.01362v1"],
    apple: ["Apple, cuándo un equipo busca otro punto Wi-Fi", "https://support.apple.com/102002"],
    juniper: ["Juniper, intensidad de la señal", "https://www.juniper.net/documentation/us/en/software/mist/mist-wireless/topics/topic-map/rssi-fast-roaming.html"],
    bandas: ["Microsoft, el Wi-Fi y la distribución de la casa", "https://support.microsoft.com/it-IT/Windows/Experience/Connectivity-Networking/wi-fi-and-your-home-layout"],
    windows: ["Microsoft, problemas de Wi-Fi en Windows", "https://support.microsoft.com/help/10741"],
    google: ["Google, dónde poner el router", "https://support.google.com/googlehome/answer/7183150?hl=en"],
    xfinity: ["Xfinity, mejorar la red de la casa", "https://www.xfinity.com/support/articles/improve-your-wireless-home-network"],
    intel: ["Intel, un puerto que se queda en 100 Mbps", "https://www.intel.com/content/www/us/en/support/articles/000058908/ethernet-products.html"],
    puerto: ["Digital Citizen, 94 Mbps en un plan de gigabit (noviembre de 2026)", "https://www.digitalcitizen.life/ethernet-stuck-at-100-mbps-gigabit-plan-fix/"],
    tplink: ["TP-Link, punto de acceso o repetidor (octubre de 2026)", "https://www.tp-link.com/us/blog/2856/"],
    cloudflare: ["Cloudflare, cómo funciona su prueba", "https://blog.cloudflare.com/how-does-cloudflares-speed-test-really-work/"],
    acm: ["Communications of the ACM, routers con demasiada cola", "https://cacm.acm.org/?p=227381"],
    epb: ["EPB, por qué baja de noche (septiembre de 2026)", "https://epb.com/get-connected/tech-support/why-your-internet-slows-down-at-night/"],
    engadget: ["Engadget, el Wi-Fi por la noche (octubre de 2026)", "https://engadget.com/2284612/wifi-speeds-drop-evening-reason-why"],
    netflix: ["Netflix", "https://help.netflix.com/en/node/306"],
    youtube: ["YouTube", "https://support.google.com/youtube/answer/78358?hl=en"],
    disney: ["Disney+", "https://help.disneyplus.com/article/disneyplus-recommended-speeds?redirect=false"],
    zoom: ["Zoom", "https://library.zoom.com/admin-corner/network-management/quality-of-service-and-network-best-practices-explainer/calculating-bandwidth-usage-for-zoom-meetings-and-phone"],
    nintendo: ["Nintendo", "https://www.nintendo.com/au/support/articles/issues-with-latency-while-playing-online-eg-characters-jump-around-slow-response-lag/"],
    geforce: ["GeForce NOW", "https://nvidia.com/en-us/geforce-now/system-reqs/"],
    ring: ["Ring", "https://ring.com/support/articles/92bd2/Understanding-wifi-recommendations-for-Ring-devices"]
  }
};

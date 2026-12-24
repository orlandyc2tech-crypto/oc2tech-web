/* Datos de "Primer día". Cada revisión lleva su fuente y la fecha en que se consultó.
   Al actualizar: cambiar "revisado" y las fechas de TIENDAS (son de la temporada 2026). */
window.PD = {
  revisado: "24 de diciembre de 2026",

  equipos: [
    { id: "monitor", n: "Monitor" },
    { id: "pc", n: "PC de escritorio" },
    { id: "laptop", n: "Laptop" },
    { id: "tv", n: "Televisor" },
    { id: "consola", n: "Consola" },
    { id: "telefono", n: "Teléfono" }
  ],

  /* Una pregunta más por equipo */
  preguntas: {
    tv: { n: "¿De qué marca es el televisor?", ops: [["samsung", "Samsung"], ["lg", "LG"], ["sony", "Sony"], ["tcl", "TCL"], ["hisense", "Hisense"], ["otra", "Otra"]] },
    consola: { n: "¿Qué consola es?", ops: [["xbox", "Xbox Series X o S"], ["ps5", "PS5"], ["otra", "Otra"]] },
    telefono: { n: "¿Qué teléfono es?", ops: [["iphone", "iPhone"], ["s26u", "Galaxy S26 Ultra"], ["otro", "Otro"]] }
  },

  /* de: equipos a los que les toca. si: respuesta que hace falta.
     ruta: camino del menú, o un camino por respuesta (la clave "" sirve para el resto). */
  revisiones: [
    { id: "hz", de: ["monitor", "pc"], t: "Subir la pantalla a su frecuencia más alta",
      ruta: ["Configuración", "Sistema", "Pantalla", "Pantalla avanzada"],
      d: "Al conectar un monitor nuevo, Windows suele elegir 60 Hz. En “Elige una frecuencia de actualización”, marquen la más alta. Si el número de la caja no aparece, casi siempre es el cable o el puerto: HDMI 2.0 llega a 4K, pero a 60 Hz. Prueben con el cable que venía en la caja o con DisplayPort.",
      prueba: "hz", f: ["microsoft-hz", "newegg"] },
    { id: "cable", de: ["monitor", "pc"], t: "Conectar el monitor a la tarjeta gráfica",
      ruta: ["Parte trasera de la PC"], dibujo: "puertos",
      d: "El cable entra igual en la placa madre y en la tarjeta gráfica. En la placa pueden terminar usando la gráfica integrada del procesador. Si la PC no tiene tarjeta gráfica aparte, la placa es el lugar correcto.", f: [] },
    { id: "ram", de: ["pc"], t: "Activar el perfil de la memoria RAM",
      ruta: ["BIOS", "Perfil EXPO (AMD) o XMP (Intel)"],
      d: "La memoria arranca a una velocidad segura, menor que la de la caja. A la BIOS se entra tocando Supr o F2 al encender. La mejora cambia según el juego: con un Ryzen 9 9900X y una RTX 5090 a 1440p, PC Gamer midió 94 cuadros por segundo en Cyberpunk 2077 con 4,800 y con 6,000. En Hogwarts Legacy pasó de 140 a 157. Técnicamente es un overclock: si la PC se cuelga, vuelvan a la BIOS y apáguenlo.", f: ["corsair", "pcgamer"] },
    { id: "clave", de: ["pc", "laptop"], t: "Guardar la clave de recuperación de Windows", clave: true,
      ruta: ["aka.ms/myrecoverykey"], enlace: "https://aka.ms/myrecoverykey",
      d: "Muchas PC nuevas con Windows 11 cifran el disco solas. Si después cambian una pieza o actualizan la BIOS, pueden pedir una clave de 48 dígitos. Entren con la cuenta de Microsoft de esa PC, cópienla en papel y guárdenla lejos del equipo. Microsoft no puede recuperar una clave perdida, y restablecer Windows borra los archivos. Si no aparece ninguna, puede estar en la cuenta de quien configuró la PC, o el disco no está cifrado.",
      ojo: "No escriban esa clave en ninguna página. Aquí nunca se la vamos a pedir.", f: ["microsoft-clave", "dell"] },
    { id: "teclado", de: ["laptop"], t: "Probar el teclado, los puertos y la cámara",
      d: "Toquen todas las teclas en la prueba de esta página. Después conecten algo en cada puerto y abran la aplicación Cámara.", prueba: "teclado", f: [] },
    { id: "ahorro", de: ["tv"], t: "Quitar el ahorro de energía",
      ruta: {
        samsung: ["Configuración", "Todos los ajustes", "General y privacidad", "Energía y ahorro de energía"],
        lg: ["Todos los ajustes", "General", "OLED Care", "Device Self Care", "Energy Saving"],
        sony: ["Botón de ajustes rápidos", "Eco Dashboard"],
        tcl: ["Imagen", "Eye Health Protection", "Adaptive Brightness"],
        hisense: ["Menú de imagen", "Automatic Light Sensor"],
        "": ["Menú de imagen o de energía", "Ahorro de energía o Eco"] },
      nota: { lg: "La parte de OLED Care es de los OLED desde 2021. En otros LG, busquen “Ahorro de energía” en el menú de imagen o en General." },
      d: "Casi todas las teles lo traen encendido y ajustan el brillo según la luz del cuarto. Si la imagen se ve apagada, empiecen por aquí.", f: ["tomsguide", "digitalcitizen"] },
    { id: "suavizado", de: ["tv"], t: "Apagar el suavizado de movimiento",
      ruta: {
        samsung: ["Configuración", "Imagen", "Configuración avanzada", "Auto Motion Plus o Picture Clarity"],
        lg: ["Todos los ajustes", "Imagen", "Ajustes avanzados", "Claridad", "TruMotion"],
        sony: ["Configuración", "Pantalla y sonido", "Imagen y sonido", "Imagen", "Motionflow"],
        tcl: ["Imagen", "Ajustes avanzados", "Motion Smoothing o Action Smoothing"],
        hisense: ["Configuración", "Pantalla y sonido", "Imagen", "Claridad", "Motion Enhancement"],
        "": ["Menú de imagen", "Movimiento o Motion"] },
      d: "El cine se graba a 24 cuadros por segundo y la tele inventa los que faltan. Por eso una película puede parecer telenovela. En deportes molesta menos. Si su tele trae modo Filmmaker, úsenlo para el cine.", f: ["tomsguide", "digitalcitizen", "samsung"] },
    { id: "juego", de: ["tv", "consola"], t: "Poner el modo juego en la tele",
      ruta: {
        samsung: ["Configuración", "Modo juego"],
        lg: ["Todos los ajustes", "General", "Game Optimizer"],
        sony: ["Tipo de contenido", "Juego"],
        tcl: ["Imagen", "Game Mode o Low Latency Mode"],
        hisense: ["Configuración", "Pantalla y sonido", "Imagen", "Modo de imagen", "Juego"],
        "": ["Menú de imagen", "Modo juego"] },
      d: "Solo si conectan una consola o una PC. En el LG C5, RTINGS midió 9.8 ms de retraso con el modo juego y 89.5 ms sin él, en 4K a 60 Hz.", nota: { samsung: "Samsung solo deja activarlo con la consola conectada." }, f: ["rtings", "digitalcitizen"] },
    { id: "xbox", de: ["consola"], si: "xbox", t: "Activar 120 Hz y VRR en la Xbox",
      ruta: ["Configuración", "General", "Opciones de TV y pantalla"],
      d: "Abran primero “Detalles de TV 4K”: es la lista de lo que su tele acepta por ese puerto. Si falta algo que la tele sí tiene, prueben otro puerto HDMI. Después pongan la frecuencia en 120 Hz. El VRR está en “Modos de video”.", f: ["xbox"] },
    { id: "ps5", de: ["consola"], si: "ps5", t: "Activar 120 Hz y VRR en la PS5",
      ruta: ["Ajustes", "Pantalla y video", "Salida de video"],
      d: "Revisen ahí la salida de 120 Hz y el VRR. Usen el cable HDMI de la caja y, si la tele lo tiene, el puerto HDMI 2.1. En algunos menús, “Ajustes” aparece como “Configuración”. Después busquen el modo rendimiento dentro de cada juego.", f: ["playstation"] },
    { id: "s26u", de: ["telefono"], si: "s26u", t: "Subir la resolución a 3,120 × 1,440",
      ruta: ["Ajustes", "Pantalla", "Resolución de pantalla"],
      d: "Sale de la caja en 2,340 × 1,080. Es para gastar menos batería, así que pueden volver atrás si les dura poco.", f: ["sammobile"] },
    { id: "iphone", de: ["telefono"], si: "iphone", t: "Revisar la protección en caso de robo",
      ruta: ["Ajustes", "Face ID y código", "Protección del dispositivo en caso de robo"],
      d: "Lejos de casa o del trabajo pide Face ID para lo más delicado y frena cambios como la contraseña de la cuenta de Apple. Desde iOS 26.4 viene encendida, pero hay usuarios que cuentan que en el suyo no pasó. En algunos iPhone, “Ajustes” aparece como “Configuración”.", f: ["apple", "macrumors"] },
    { id: "pixeles", de: ["monitor", "laptop", "tv", "telefono"], t: "Buscar puntos muertos en la pantalla",
      d: "Pongan la pantalla entera en negro, blanco, rojo, verde y azul, y busquen puntos que no cambien.", nota: { "": "Para la tele, abran esta página en su navegador o conecten una laptop por HDMI." }, notaDe: "tv", prueba: "pixeles", f: [] },
    { id: "sonido", de: ["laptop", "telefono"], t: "Probar los altavoces y la carga",
      d: "Comprueben que suenan los dos lados. Después conecten el cargador y miren que la batería suba.", prueba: "sonido", f: [] },
    { id: "caja", de: ["monitor", "pc", "laptop", "tv", "consola", "telefono"], ultimo: true, t: "Guardar la caja y el recibo",
      d: "Hasta que venza el plazo para devolver. Si fue un regalo, pidan el recibo. Más abajo pueden calcular la fecha.", ir: "fecha", f: ["bestbuy", "amazon"] }
  ],

  /* Frecuencias que se venden en pantallas de consumo */
  hz: [24, 30, 48, 50, 60, 75, 90, 100, 120, 144, 165, 180, 200, 240, 280, 300, 320, 360, 480, 500, 540],

  /* Plazos de la temporada 2026, Estados Unidos. Fechas en AAAA-MM-DD.
     fija: día límite. dias: plazo que cuenta el día de la compra como el primero. */
  tiendas: {
    bestbuy: { n: "Best Buy (EE. UU.)", desde: "2026-10-30", hasta: "2026-12-31", cubre: "compras del 30 de octubre al 31 de diciembre de 2026",
      tipos: [
        { id: "general", n: "Casi todo: TV, PC, monitor, consola", regla: { fija: "2027-01-15" },
          socio: [{ hasta: "2026-12-03", regla: { fija: "2027-01-31" } }, { hasta: "2026-12-31", regla: { dias: 60 } }] },
        { id: "linea", n: "Teléfono o equipo con línea", regla: { dias: 14 }, nota: "Incluye tabletas y relojes con línea celular. La membresía no alarga este plazo." },
        { id: "verizon", n: "Teléfono o equipo con línea de Verizon", regla: { dias: 30 } }
      ], f: "bestbuy", nota: "Hay productos con cargo por reposición o que no se devuelven. Los de otros vendedores (Marketplace) pueden tener otras reglas." },
    amazon: { n: "Amazon (EE. UU.)", desde: "2026-11-01", hasta: "2026-12-31", cubre: "compras del 1 de noviembre al 31 de diciembre de 2026",
      tipos: [
        { id: "general", n: "Casi todo", regla: { fija: "2027-01-31" } },
        { id: "apple", n: "Producto Apple", regla: { fija: "2027-01-15" } }
      ], f: "amazon", nota: "Hay excepciones. Confirmen la fecha en “Mis pedidos”." }
  },

  fuentes: {
    "microsoft-hz": ["Microsoft, frecuencia del monitor", "https://support.microsoft.com/en-us/windows/change-your-screen-refresh-rate-c8ea729e-0678-015c-c415-f806f04aae5a"],
    newegg: ["Newegg, frecuencia y cables", "https://www.newegg.com/insider/?p=92939"],
    corsair: ["Corsair, EXPO y XMP", "https://www.corsair.com/ww/en/explorer/diy-builder/memory/how-to-enable-xmpexpo-in-bios/"],
    pcgamer: ["PC Gamer, prueba del 10 de abril de 2026", "https://www.pcgamer.com/hardware/memory/rampocalypse-be-damned-ive-tested-a-range-of-games-to-see-if-slow-ddr5-will-ruin-my-gaming-experience"],
    "microsoft-clave": ["Microsoft, clave de recuperación", "https://support.microsoft.com/sv-SE/Windows/Security/encryption/find-your-bitlocker-recovery-key"],
    dell: ["Dell, cifrado automático", "https://www.dell.com/support/kbdoc/000204202"],
    tomsguide: ["Tom's Guide, 18 de mayo de 2026", "https://www.tomsguide.com/tvs/film-buff-change-these-3-tv-settings-if-you-want-your-movies-to-look-the-way-the-director-intended"],
    digitalcitizen: ["Digital Citizen, menús por marca, 9 de noviembre de 2026", "https://www.digitalcitizen.life/new-tv-picture-settings-samsung-lg-sony-tcl-hisense/"],
    samsung: ["Samsung, suavizado de movimiento", "https://samsung.com/us/support/answer/ANS10006969"],
    rtings: ["RTINGS, LG C5", "https://www.rtings.com/tv/reviews/lg/c5-oled"],
    xbox: ["Xbox Wire, opciones de TV", "https://news.xbox.com/en-us/2020/11/06/is-your-tv-ready-to-power-your-dreams/"],
    playstation: ["PlayStation, salida de video", "https://www.playstation.com/es-hn/support/hardware/ps5-4k-resolution-guide/"],
    sammobile: ["SamMobile, 12 de junio de 2026", "https://www.sammobile.com/news/samsung-galaxy-s26-ultra-display-tips-customisation-tricks/"],
    apple: ["Apple, protección en caso de robo", "https://support.apple.com/es-lamr/120340"],
    macrumors: ["MacRumors, 16 de febrero de 2026", "https://www.macrumors.com/2026/02/16/ios-26-4-stolen-device-protection/"],
    bestbuy: ["Best Buy, devoluciones", "https://www.bestbuy.com/returns"],
    amazon: ["Amazon, devoluciones de temporada", "https://www.aboutamazon.com/news/retail/amazon-holiday-return-policy"]
  }
};

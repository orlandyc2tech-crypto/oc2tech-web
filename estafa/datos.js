/* Datos de "¿Esto es una estafa?". Cada señal lleva la fuente que la respalda.
   Al actualizar: cambiar "revisado" y volver a abrir los enlaces de "paises". */
window.ED = {
  revisado: "24 de diciembre de 2026",

  /* q: qué situaciones preguntar primero, además de las comunes. pasos: qué hacer si no han dado nada todavía. */
  tipos: [
    { id: "paquete", n: "Un paquete", q: ["enlace", "pagoraro", "datos"],
      pasos: ["No toquen el enlace ni contesten.", "Entren ustedes a la página de la tienda o del correo, escribiéndola a mano, y busquen el envío con su número de seguimiento.", "Si no esperan nada, borren el mensaje."] },
    { id: "banco", n: "El banco", q: ["codigo", "cuentasegura", "efectivo", "enlace", "remoto"],
      pasos: ["No contesten ni llamen al número del mensaje.", "Llamen al número que está detrás de su tarjeta y pregunten si el aviso es de ellos.", "No muevan dinero para “protegerlo”. Ningún banco pide eso."] },
    { id: "familiar", n: "Un familiar con número nuevo", q: ["familiar", "secreto", "codigo"],
      pasos: ["Llamen al número de siempre de esa persona. Si no contesta, llamen a otro familiar.", "Pregunten algo que solo esa persona sepa. La voz también se puede imitar.", "No envíen dinero hasta hablar con ella."] },
    { id: "trabajo", n: "Una oferta de trabajo", q: ["pagarcobrar", "datos", "cheque"],
      pasos: ["No paguen nada: un empleador honesto no cobra por contratar.", "Busquen la empresa por su cuenta y pregunten por la vacante en su número oficial.", "No manden fotos de documentos hasta comprobar que la oferta existe."] },
    { id: "inversion", n: "Una inversión", q: ["ganancia", "pagoraro", "pagarcobrar"],
      pasos: ["No depositen, ni siquiera una cantidad pequeña “para probar”.", "Toda inversión puede perder dinero. Si prometen lo contrario, aléjense.", "Consulten con alguien de confianza que no gane nada con la venta."] },
    { id: "compra", n: "Comprar o vender algo", q: ["cheque", "codigo", "enlace"],
      pasos: ["Mantengan la conversación y el pago dentro de la aplicación donde vieron el anuncio.", "Si venden, comprueben el dinero en su cuenta antes de entregar. Una captura no sirve.", "Para cobrar no hace falta dar la clave ni un código."] },
    { id: "soporte", n: "Soporte técnico", q: ["remoto", "ventana", "pagoraro"],
      pasos: ["No llamen al número que aparece. Los avisos de verdad no piden llamar.", "Cierren el navegador. Si no se deja, reinicien el equipo.", "Si les preocupa el equipo, busquen ayuda en la página oficial de la marca o con alguien de confianza."] },
    { id: "premio", n: "Un premio", q: ["pagarcobrar", "datos", "enlace"],
      pasos: ["No paguen nada: los premios de verdad son gratis.", "Si no participaron en un sorteo, no ganaron.", "No den los datos de la cuenta para “depositarles” el premio."] },
    { id: "alquiler", n: "Un alquiler", q: ["antesver", "pagoraro", "datos"],
      pasos: ["No paguen antes de ver el lugar por dentro y de tener un contrato.", "Busquen la dirección en internet: si aparece con otro dueño u otro precio, aléjense.", "Comprueben que quien cobra es el dueño o su agencia."] }
  ],
  comunes: ["prisa", "codigo", "pagoraro", "remoto", "secreto", "enlace"],

  /* f: 2 = basta para "señales claras". 1 = alerta.
     q: cómo se pregunta. t: cómo se dice en el resultado. p: por qué importa. */
  senales: {
    codigo: { f: 2, q: "Piden un código que llegó por mensaje", t: "Pide un código que llegó por mensaje", p: "Con ese código entran en su cuenta. Es solo para ustedes: nadie más lo necesita.", s: "codigo" },
    pagoraro: { f: 2, q: "Quieren que paguen con tarjetas de regalo, criptomonedas o una transferencia inmediata", t: "Pide pagar de una forma difícil de recuperar", p: "Las tarjetas de regalo, las criptomonedas y las transferencias inmediatas casi nunca se recuperan.", s: "regalo" },
    remoto: { f: 2, q: "Piden instalar un programa para “ayudarles” o ver su pantalla", t: "Pide instalar un programa que controla su equipo", p: "Con ese programa ven su pantalla y pueden entrar en el banco como si fueran ustedes.", s: "soporte" },
    familiar: { f: 2, q: "Es un familiar desde un número nuevo y pide dinero", t: "Un familiar desde un número nuevo pide dinero", p: "Se hacen pasar por un hijo o un nieto. Comprueben llamando al número de siempre.", s: "familiar" },
    pagarcobrar: { f: 2, q: "Hay que pagar algo para recibir el premio, el trabajo o el préstamo", t: "Hay que pagar para poder cobrar", p: "Nadie serio cobra por entregar un premio, un trabajo o un préstamo.", s: "premio" },
    cuentasegura: { f: 2, q: "Piden mover el dinero a otra cuenta para “protegerlo”", t: "Pide mover el dinero para “protegerlo”", p: "Los bancos no piden eso. Esa otra cuenta es de quien les escribe.", s: "mover" },
    efectivo: { f: 2, q: "Piden mandar efectivo por correo o dárselo a un mensajero", t: "Pide mandar efectivo por correo o con un mensajero", p: "Ninguna agencia del gobierno ni ningún banco pide eso. Es un engaño en el que se hacen pasar por un funcionario que va a “proteger” su dinero.", s: "efectivo" },
    ventana: { f: 2, q: "Salió una ventana en la pantalla con un número para llamar", t: "Dice que su equipo tiene un problema y pide llamar", p: "Los avisos de seguridad de verdad no piden llamar a un teléfono.", s: "soporte" },
    antesver: { f: 2, q: "Piden dinero antes de dejarles ver el lugar", t: "Pide dinero antes de mostrar el lugar", p: "Es el engaño más común con alquileres: cobran por una casa que no es suya.", s: "alquiler" },
    cheque: { f: 2, q: "Mandaron dinero de más y piden devolver una parte", t: "Pide devolver una parte del dinero", p: "El pago o el cheque es falso. Cuando el banco lo descubre, el dinero devuelto ya salió de su bolsillo.", s: "trabajo" },
    enlacefalso: { f: 2, t: "El enlace no es del sitio que dice ser", p: "Usa el nombre de una empresa, pero lleva a una página de otra persona.", s: "correos" },
    enlace: { f: 2, q: "El enlace no es de la página que dice ser", t: "El enlace no es del sitio que dice ser", p: "Lleva a una página falsa, hecha para quedarse con sus datos.", s: "correos" },
    responderclave: { f: 2, t: "Pide enviar una clave o los datos de la tarjeta", p: "Ninguna empresa necesita que le escriban su contraseña o el código de la tarjeta.", s: "evitar" },
    prisa: { f: 1, q: "Meten prisa o amenazan con cerrar la cuenta o con una multa", t: "Mete prisa o amenaza", p: "Buscan que no piensen ni pregunten. Una empresa honesta les da tiempo.", s: "evitar" },
    secreto: { f: 1, q: "Piden que no se lo cuenten a nadie", t: "Pide guardar el secreto", p: "Quieren evitar que alguien les avise. Cuéntenselo a alguien hoy mismo.", s: "familiar" },
    ganancia: { f: 1, q: "Prometen ganar dinero sin riesgo", t: "Promete ganancias sin riesgo", p: "Toda inversión puede perder dinero. Quien garantiza lo contrario miente.", s: "inversion" },
    datos: { f: 1, q: "Piden datos personales, la clave o la tarjeta", t: "Pide datos personales, la clave o la tarjeta", p: "Entren ustedes a la página de siempre. No los den desde un mensaje.", s: "evitar" },
    pidecodigo: { f: 1, t: "Pide que le envíen un código", p: "Si es un código que les llegó por mensaje, no lo den: sirve para entrar en su cuenta.", s: "codigo" },
    numeronuevo: { f: 1, t: "Un familiar dice que cambió de número", p: "Puede ser verdad. Llamen al número de siempre antes de guardar el nuevo.", s: "familiar" },
    premio: { f: 1, t: "Dice que ganaron un premio", p: "Si no participaron en un sorteo, no pudieron ganarlo.", s: "premio" },
    trabajofacil: { f: 1, t: "Ofrece mucho dinero por poco trabajo", p: "Es el gancho habitual de los empleos falsos.", s: "trabajo" },
    paquete: { f: 1, t: "Pide un pago o datos por un paquete", p: "Puede ser un cargo de aduana real. Compruébenlo entrando ustedes a la página del envío.", s: "paquete" },
    peaje: { f: 1, t: "Pide pagar un peaje pendiente", p: "Es un engaño muy repetido en Estados Unidos. Compruébenlo entrando ustedes a la página de su peaje, sin usar el enlace.", s: "peaje" },
    donacion: { f: 1, t: "Pide una donación por una vía difícil de recuperar", p: "Hay colectas falsas que copian las de organizaciones de verdad. Busquen ustedes la página oficial y donen desde ahí.", s: "donacion" },
    urgetransfer: { f: 1, t: "Pide enviar dinero", p: "Una transferencia sale en segundos y cuesta mucho recuperarla. Hablen antes con la persona.", s: "evitar" },
    acortado: { f: 1, t: "El enlace está acortado", p: "No deja ver a qué página lleva.", s: "evitar" },
    raro: { f: 1, t: "El enlace tiene una forma rara", p: "Está escrito de un modo que oculta a dónde lleva.", s: "evitar" }
  },

  /* Marcas que más se imitan y sus dominios. Solo sirven para comparar un enlace pegado. */
  marcas: [
    { n: "USPS", p: ["usps"], d: ["usps.com"] },
    { n: "UPS", p: ["ups"], d: ["ups.com"] },
    { n: "FedEx", p: ["fedex"], d: ["fedex.com"] },
    { n: "DHL", p: ["dhl"], d: ["dhl.com", "dhl.es"] },
    { n: "Correos", p: ["correos"], d: ["correos.es", "correosexpress.com"] },
    { n: "Amazon", p: ["amazon"], d: ["amazon.com", "amazon.es", "amazon.com.mx", "a.co", "amzn.to"] },
    { n: "Mercado Libre", p: ["mercadolibre", "mercadopago"], d: ["mercadolibre.com", "mercadolibre.com.mx", "mercadolibre.com.ar", "mercadolibre.com.co", "mercadolibre.cl", "mercadolibre.com.pe", "mercadopago.com", "mercadopago.com.mx", "mercadopago.com.ar"] },
    { n: "PayPal", p: ["paypal"], d: ["paypal.com", "paypal.me"] },
    { n: "Netflix", p: ["netflix"], d: ["netflix.com"] },
    { n: "Apple", p: ["apple", "icloud"], d: ["apple.com", "icloud.com"] },
    { n: "Microsoft", p: ["microsoft"], d: ["microsoft.com", "aka.ms"] },
    { n: "Google", p: ["google"], d: ["google.com", "google.es", "goo.gl"] },
    { n: "WhatsApp", p: ["whatsapp"], d: ["whatsapp.com", "wa.me"] },
    { n: "Zelle", p: ["zelle"], d: ["zellepay.com", "zelle.com"] }
  ],
  acortadores: ["bit.ly", "tinyurl.com", "t.co", "is.gd", "v.gd", "cutt.ly", "rebrand.ly", "ow.ly", "goo.gl", "rb.gy", "shorturl.at", "acortar.link", "n9.cl", "t.ly", "s.id", "tiny.cc", "buff.ly", "lnkd.in", "shorturl.asia", "qrco.de"],
  /* Sitios donde cualquiera publica gratis: el nombre de quien publica va delante */
  alojados: ["github.io", "blogspot.com", "web.app", "firebaseapp.com", "vercel.app", "netlify.app", "pages.dev", "workers.dev", "weebly.com", "wixsite.com", "wordpress.com", "webflow.io", "glitch.me", "square.site"],
  /* Palabras que se juntan con el nombre de una empresa para parecer oficiales */
  gancho: ["pago", "pagos", "pagar", "verifica", "verificar", "verificacion", "verify", "segura", "seguro", "seguridad", "security", "secure", "login", "acceso", "cuenta", "clientes", "cliente", "soporte", "support", "entrega", "entregas", "delivery", "redelivery", "paquete", "paquetes", "package", "track", "tracking", "envio", "envios", "aduana", "customs", "bloqueo", "alerta", "alert", "premio", "bono", "gift", "update", "actualiza", "confirmar", "confirm", "refund", "reembolso", "help", "service", "billing", "online"],

  /* Las que casi nunca lleva el dominio de una empresa */
  ganchoFuerte: ["pago", "pagos", "pagar", "verifica", "verificar", "verificacion", "verify", "login", "acceso", "bloqueo", "premio", "bono", "multa", "multas", "confirmar", "confirm", "redelivery", "reembolso", "refund"],

  ejemplos: [
    { n: "Paquete", tipo: "paquete", t: "PaqueYa: su paquete está retenido por una dirección incompleta. Pague $1.99 en las próximas 12 horas o será devuelto: https://paqueya.entrega-pagos.example/confirmar" },
    { n: "Familiar", tipo: "familiar", t: "Hola mamá, se me rompió el celular y este es mi número nuevo. Necesito que me ayudes con una transferencia hoy mismo, mañana te la devuelvo. No le digas nada a papá." },
    { n: "Aviso normal", tipo: "banco", t: "Banco Ceiba: su código es 482913. No lo comparta con nadie. Nunca le llamaremos para pedírselo." }
  ],

  /* Abiertos o comprobados en una página oficial el día de "revisado".
     tel: [rótulo, número para marcar] */
  paises: [
    { id: "US", n: "Estados Unidos", l: [
      { n: "ReporteFraude.ftc.gov", u: "https://reportefraude.ftc.gov/", d: "Para denunciar cualquier estafa. Es de la FTC, la agencia que protege al consumidor, y está en español." },
      { n: "RobodeIdentidad.gov", u: "https://www.robodeidentidad.gov/", d: "Si dieron su número de Seguro Social o abrieron cuentas a su nombre. Les arma un plan paso a paso." },
      { n: "ic3.gov", u: "https://www.ic3.gov/", d: "El centro del FBI para delitos por internet. Está en inglés." }] },
    { id: "ES", n: "España", l: [
      { n: "Llamar al 017", tel: "017", d: "Ayuda de INCIBE, gratis y confidencial. Todos los días de 8:00 a 23:00. También por WhatsApp en el 900 116 117." },
      { n: "Cómo denunciar, según INCIBE", u: "https://www.incibe.es/ciudadania/ayuda/denuncia", d: "La denuncia se pone en la Policía Nacional, la Guardia Civil o la policía autonómica." }] },
    { id: "MX", n: "México", l: [
      { n: "Llamar a CONDUSEF: 55 5340 0999", tel: "+525553400999", d: "Defiende a los clientes de bancos y financieras." },
      { n: "Portal de Fraudes Financieros", u: "https://phpapps.condusef.gob.mx/fraudes_financieros/index.php", d: "Para reportar el fraude ante CONDUSEF." },
      { n: "Consulta y Reporta", u: "https://herramientaconsultayreporta.condusef.gob.mx", d: "Para ver si un teléfono ya tiene reportes y agregar el suyo." }] },
    { id: "CO", n: "Colombia", l: [
      { n: "A Denunciar", u: "https://adenunciar.policia.gov.co/adenunciar/default.aspx", d: "Denuncia virtual de la Policía y la Fiscalía. Elijan “Delitos informáticos”." },
      { n: "CAI Virtual", u: "https://caivirtual.policia.gov.co/", d: "La Policía orienta sobre llamadas, mensajes y páginas falsas." }] },
    { id: "AR", n: "Argentina", l: [
      { n: "Denunciar un delito informático", u: "https://www.argentina.gob.ar/servicio/denunciar-un-delito-informatico", d: "Página oficial con los pasos y lo que hay que llevar. Es gratis." },
      { n: "Llamar a la UFECI: (011) 5071-0040", tel: "+541150710040", d: "La fiscalía de ciberdelincuencia. También recibe denuncias en denunciasufeci@mpf.gov.ar." }] },
    { id: "PE", n: "Perú", l: [
      { n: "Llamar al 1818", tel: "1818", d: "Central Única de Denuncias del Ministerio del Interior. Gratis, a cualquier hora, e incluye delitos informáticos." }] },
    { id: "OT", n: "Otro país", l: [] }
  ],

  fuentes: {
    evitar: ["FTC: cómo evitar una estafa", "https://consumidor.ftc.gov/articulos/como-evitar-una-estafa"],
    hacer: ["FTC: qué hacer si lo estafaron", "https://consumidor.ftc.gov/articulos/que-hacer-si-lo-estafaron"],
    codigo: ["FTC: para qué sirve un código de verificación (en inglés)", "https://consumer.ftc.gov/consumer-alerts/2024/03/whats-verification-code-why-would-someone-ask-me-it"],
    regalo: ["FTC: estafas con tarjetas de regalo (en inglés)", "https://consumer.ftc.gov/articles/avoiding-and-reporting-gift-card-scams"],
    soporte: ["FTC: estafas de soporte técnico (en inglés)", "https://consumer.ftc.gov/articles/how-spot-avoid-and-report-tech-support-scams"],
    familiar: ["FTC: emergencias familiares falsas (en inglés)", "https://consumer.ftc.gov/articles/scammers-use-fake-emergencies-steal-your-money"],
    premio: ["FTC: premios y loterías falsos (en inglés)", "https://consumer.ftc.gov/articles/fake-prize-sweepstakes-and-lottery-scams"],
    prestamo: ["FTC: préstamos con pago por adelantado (en inglés)", "https://consumer.ftc.gov/articles/what-know-about-advance-fee-loans"],
    trabajo: ["FTC: empleos falsos (en inglés)", "https://consumer.ftc.gov/articles/job-scams"],
    inversion: ["FTC: inversiones falsas (en inglés)", "https://consumer.ftc.gov/articles/investment-scams"],
    alquiler: ["FTC: alquileres falsos (en inglés)", "https://consumer.ftc.gov/articles/rental-listing-scams"],
    mover: ["FTC: llamadas falsas del banco (en inglés)", "https://consumer.ftc.gov/consumer-alerts/2024/06/got-call-about-fraud-activity-your-bank-account-it-could-be-scammer"],
    paquete: ["Inspección Postal de EE. UU.: mensajes falsos de paquetes (en inglés)", "https://www.uspis.gov/news/scam-article/smishing-package-tracking-text-scams"],
    peaje: ["FTC: mensajes sobre peajes sin pagar (en inglés)", "https://consumer.ftc.gov/consumer-alerts/2025/01/got-text-about-unpaid-tolls-its-probably-scam"],
    correos: ["Correos: qué es el phishing", "https://www.correos.es/es/es/atencion-al-cliente/seguridad-de-la-informacion/phishing"],
    efectivo: ["FTC: llamadas falsas de su presidente, 17 de diciembre de 2026 (en inglés)", "https://consumer.ftc.gov/consumer-alerts/2026/12/scammers-are-still-pretending-be-chairman-andrew-ferguson"],
    donacion: ["FTC: colectas falsas que imitan a organizaciones reales, 28 de diciembre de 2026 (en inglés)", "https://consumer.ftc.gov/consumer-alerts/2026/12/scammers-impersonate-real-charities-crowdfunding-sites"]
  }
};

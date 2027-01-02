/* Lo que el asistente sabe antes de buscar: sinónimos, a qué herramienta va cada
   pregunta y las preguntas de ejemplo. Todo se escribe en minúsculas y sin acentos,
   salvo los ejemplos, que se leen en pantalla. */

/* Palabras que significan lo mismo. Con escribir una, busca las demás. */
export const SINONIMOS = [
  "tv tele teles televisor televisores television televisiones",
  "telefono celular celulares cel movil moviles smartphone smartphones telefonos",
  "laptop laptops portatil portatiles notebook",
  "pc computadora computador ordenador compu computadoras",
  "precio precios cuesta cuestan costo coste costaria costara vale valen valor cobran cobra",
  "barato barata baratos baratas economico economica",
  "caro cara caros caras subio subieron subida encarecio encarecieron",
  "baja bajan bajara bajaran bajada bajadas",
  "pesa pesan peso",
  "megas mega mbps velocidad",
  "fps cuadros fotogramas",
  "reconocer reconozco reconocerlo identificar identifico distinguir",
  "monitor monitores",
  "wifi wi-fi inalambrico inalambrica",
  "internet conexion",
  "grafica graficas gpu video-card",
  "procesador procesadores cpu micro",
  "ram memoria",
  "ssd disco almacenamiento",
  "lento lenta lentos despacio tarda demora",
  "bateria baterias pila autonomia",
  "estafa estafas fraude fraudes engano timo phishing estafaron estafador",
  "devolver devuelvo devolucion devoluciones reembolso retorno",
  "audifonos auriculares cascos airpods",
  "cargador cargadores",
  "carga cargar cargan cargando",
  "quemado quemar quema quemarse quemadura burn-in retencion",
  "consola consolas",
  "ps5 playstation play",
  "ps6 playstation6",
  "helix project-helix xbox-nueva",
  "correo email mail contacto contactar escribirles contactarlos",
  "reacondicionada reacondicionadas reacondicionado reacondicionados usada usado usadas usados refurbished",
  "actualizar actualizacion actualizaciones parche",
  "juegos jugar gaming juego gamer",
  "ley leyes congreso",
  "aguantar aguanta dura duran durar duracion",
  "camara camaras",
  "router enrutador modem",
  "denunciar denuncia reportar reporte",
  "taza tazas", "sticker stickers calcomania calcomanias pegatina pegatinas",
  "guardan guarda guardar almacenan", "privacidad datos-personales",
  "rapido rapida rapidos rapidas",
  "error errores fallo fallos correccion correcciones",
  "soldada soldado"
];

/* No dicen de qué trata la pregunta */
export const VACIAS = `a al algo alguien algun alguna ante aqui asi aun bien bueno buena cada como con cosa cosas cual cuales cuando cuanto cuanta cuantos cuantas
  da dan de debe debo deberia decir del desde dice dime diganme donde dos el ella ellos en entre era eres es esa ese eso esta estan estas este esto estos estoy existe explica explicame favor fue gracias ha hacer hace haces hacen hago han hasta hay hola
  ir la las le les lo los mas me mi mis mucho muy nada necesito necesita ni no nos o otra otro para pasa pasar pero poco por porque pregunta puede pueden puedo pues que quien quiero quisiera quiere
  sabe saber se sea segun ser si sin sirve sobre solo son su sus tal tambien tan te tener tengo ti tiene tienen todo todos trae traen tu tus un una uno unos unas usa usar uso va van vas ver y ya yo
  guarapo buenas buenos dias tardes noches ustedes saben the is of recomiendan recomienda recomiendas recomendacion mejor mejores compro comprar compra comprarme conviene elegir elijo escoger busco buscando
  funciona funcionan significa sale llega llego hacerlo haria siempre ahora hoy realmente verdad verdadero cierto real tema informacion info articulo hora sirven
  pongo poner pone hacia creen opinan mira miro mirar quito quitar grande`.split(/\s+/);

/* Suena a compra. No cuenta si pregunta por qué, cómo, cuándo o dónde */
const COMPRA = /\b(compr\w*|conviene\w*|recomiend\w*|recomendacion\w*|mejor(es)?|elegir|elijo|escoger|busco|buscando|quiero|necesito|regal\w*|presupuesto|barat\w*|economic\w*|que \w+ (me )?(sirve|vale la pena)|para (mi|un|una|el|la|los|jugar|ver|estudiar|trabajar|editar|universidad|escuela)|cual|para|con|tamano)\b/;

/* Cada regla: a dónde lleva, si es de compra, y las expresiones que la activan.
   Una regla solo funciona si su página está en el índice. */
export const REGLAS = [
  { u: "articulos/cancelacion-de-ruido.html", si: /\bcancela\w*\b.*\bruidos?\b|\bruidos?\b.*\b(cancela\w*|audifonos|auriculares)\b|\banc\b/, no: /\b(compr\w*|recomiend\w*)\b/ },
  { u: "articulos/por-que-la-ia-olvida.html", si: /\bventana de contexto\b|\b(ia|chatgpt|claude|gemini|inteligencia artificial)\b.*\b(olvid\w*|recuerd\w*|memoria)\b|\b(olvid\w*|recuerd\w*)\b.*\b(ia|chatgpt|claude|gemini|inteligencia artificial)\b/ },
  { u: "articulos/por-que-la-ia-inventa.html", si: /\b(ia|chatgpt|claude|gemini|inteligencia artificial)\b.*\b(mient\w*|mentir\w*|invent\w*|alucin\w*|equivoc\w*)\b|\b(mient\w*|invent\w*|alucin\w*)\b.*\b(ia|chatgpt|claude|gemini|inteligencia artificial)\b|\balucinacion\w*\b/ },
  { u: "articulos/gpu-miles-de-nucleos.html", si: /\b(ia|inteligencia artificial|grafica\w*|gpu)\b.*\bnucleos\b|\bnucleos\b.*\b(ia|inteligencia artificial|grafica\w*|gpu|cuda)\b|\bcuda\b|\bh100\b/ },
  { u: "articulos/nanometros-chips.html", si: /\bnanometros?\b|\b\d{1,2} ?nm\b/ },
  { u: "articulos/velocidad-internet-mbps.html", si: /\bmegabits?\b|\bmb ?s\b.*\bmbps\b|\bmbps\b.*\bmb ?s\b|\bmbps\b.*\b(que es|significa|son)\b|\b(que es|significan?|son)\b.*\bmbps\b|\b300 (megas|mbps)\b.*\b37\b/ },
  { u: "como-funciona/", si: /\bserie\b.*\bcomo funciona\b|\bcomo funciona\b.*\bserie\b|\bseccion como funciona\b|\bserie educativa\b/ },
  { u: "articulos/carga-80-por-ciento.html", si: /\b(carga\w*|bateria|frena|telefono|celular|limite)\b.*\b80\b|\b80\b.*\b(carga\w*|bateria|limite)\b/, no: /\b(laptop|hz|gb)\b/ },
  { u: "articulos/frio-bateria-telefono.html", si: /\b(telefono|celular|iphone|galaxy|pixel|bateria|carga\w*)\b.*\b(frio|nieve|helad[oa]|congelad[oa]|bajo cero)\b|\b(frio|nieve|helad[oa]|congelad[oa]|bajo cero)\b.*\b(telefono|celular|iphone|galaxy|pixel|bateria|carga\w*)\b/ },
  { u: "articulos/herramientas-cuando-no-comprar.html", si: /\b(nueve|9) herramientas\b|\bcuando no (comprar|gastar)\b|\bquien (hizo|creo|programo) (la|esta) (pagina|web)\b/ },
  { u: "articulos/codigo-qr-roto.html", si: /\bqr\b/, no: /\b(pague|robaron|estafaron)\b/ },
  { u: "articulos/mtt-s180-96-gb.html", si: /\bmoore threads\b|\bmtt\b|\bs180\b|\bgrafica\w* chinas?\b/ },
  { u: "ces-2027/", si: /\bces\b.*\b(hora\w*|cuando|dia|presenta\w*|anunci\w*|oficial\w*|filtr\w*|novedad\w*|marca\w*|falta|va|van|nvidia|amd|intel|samsung|lg|asus|rog|hisense|tcl|lenovo|motorola|sony|msi|gigabyte)\b|\b(sony|hora|cuando|presenta\w*|anunci\w*|novedad\w*|especial)\b.*\bces\b|\bshield tv\b/, no: /\b(compr\w*|esper\w*|conviene)\b/ },
  { u: "articulos/comprar-ahora-o-ces-2027.html", si: /\bces\b|\b(core )?ultra series 4\b|\blga ?1954\b|\bz990\b|\brtx spark\b/ },
  { u: "articulos/galaxy-s27-ultra-o-s26.html", si: /\bs27\b.*\b(ultra|pro|camara\w*|bateria|esper\w*|fecha|cuando|sale|precio)\b|\b(esper\w*|cuando|conviene)\b.*\bs27\b/ },
  { u: "articulos/bateria-silicio-carbono.html", si: /\bsilicio\b.*\b(carbono|bateria\w*|hincha\w*|telefono\w*)\b|\bbateria\w*\b.*\bsilicio\b|\boppo\b|\b12 ?000 ?mah\b/ },
  { u: "articulos/byd-manejo-ciudad-gratis.html", si: /\bbyd\b|\b(carro|auto|coche)s?\b.*\b(maneja|conduce)n? sol[oa]s?\b|\blidar\b|\bseagull\b|\bdolphin mini\b|\btesla\b.*\b(maneja\w*|manejo|conduc\w*|cobra|cuesta)\b/ },
  { u: "articulos/gafas-meta-luz.html", si: /\b(gafas|lentes)\b.*\b(meta|ray ?ban|oakley|camara|luz|graba\w*)\b|\b(ray ?ban|oakley)\b.*\b(meta|luz|graba\w*|prohib\w*)\b/ },
  { u: "articulos/chatgpt-skydive-windows.html", si: /\bskydive\b|\bchatgpt\b.*\b(mouse|pantalla|controla\w*|maneja\w*|windows|pc|computadora)\b/ },
  { u: "estafa/", h: "ya", si: /\bya (pague|di|deposite|transferi|envie|mande|puse|compre las tarjetas)|\bme (estafaron|robaron|enganaron|timaron)|\b(di|puse|entregue) (mis|los|el|la) (datos|clave|contrasena|tarjeta|codigo)|\bcai en (una|la) (estafa|trampa)/ },
  { u: "estafa/", si: /\b(mensaje|sms|texto|correo|llego|cobran|piden)\b.*\bpeajes?\b|\bpeajes?\b.*\b(mensaje|sms|texto|enlace)\b/ },
  { u: "estafa/", si: /\b(estafa|fraude|phishing|timo|engano|sospechos\w*)\b|\b(mensaje|correo|sms|texto|llamada|enlace|link|whatsapp)\b.*\b(raro|rara|extrano|falso|falsa|sospech\w*|confiable|segur\w*|verdad\w*|real)\b|\bme (escribio|llamo|escriben|llaman|escribieron|llamaron|llego)\b.*\b(banco|premio|paquete|codigo|dinero|multa|familiar|hijo|nieto)\b|\b(paquete) (retenido|detenido)|\bpiden? (un|el|mi) codigo\b|\bbanco\b.*\b(llamo|llamaron|escribio|pidio|piden?)\b|\b(pidio|pidieron|piden?)\b.*\b(pin|clave|contrasena)\b|\bpid(en|io|ieron|iendo) (un|el|mi) codigo\b|\btarjetas? de regalo\b/ },
  { u: "carga/", si: /\b(carga|cargan|cargar|cargando|cargador)\b.*\b(lento|lenta|despacio|tarda|demora|no carga|mucho|horas)\b|\b(lento|lenta|despacio|tarda|demora)\b.*\b(carga|cargar|cargando|cargador)\b|\bno (me )?carga\b|\b(que|cual) (cargador|cable)\b/, no: /\b(pagina|web|video|juego|copiar|copia|ssd|datos|externo|hdmi)\b/ },
  { u: "internet/", si: /\b(internet|wifi|router|conexion|red)\b.*\b(lento|lenta|lentos|malo|mala|mal|corta|cae|falla|debil|no llega|no funciona|despacio|velocidad|senal|cobertura|poner|pongo|colocar|ubicar|mejorar|arreglar)\b|\b(lento|lenta|mejorar|arreglar|donde|velocidad|senal|cobertura|cuantos megas|megas)\b.*\b(internet|wifi|router|conexion|red)\b|\b(ping|lag)\b.*\b(alto|juegos?|jugar|bajar)\b|\bse (me )?(cae|corta) (el|la) (internet|wifi|conexion)/ },
  /* Sin señal, mide 0, se va o no conecta. «Sin internet» a secas no cuenta: puede ser "ver Netflix sin internet" */
  { u: "internet/", si: new RegExp([
    /\b(internet|wifi|modem|router|conexion)\b.*\b(0|cero|cuarto|habitacion|recamara|patio|cocina|garaje|sotano|(segundo|otro) piso|piso de arriba|se (me )?(va|fue|cae|desconecta|pierde|traba|queda|congela)|va y viene|intermitente|inestable|pesim[oa]|fatal|no (me |se |nos )?(sirve|anda|jala|carga|conecta|agarra|coge|llega|alcanza|funciona|abre|hay|da))\b/,
    /\b(0|cero) (megas?|mbps|mega|de (internet|velocidad|wifi))\b/,
    /\b(prueba|test|medicion|speedtest|medidor|velocidad)\b.*\b(da|dio|sale|salio|marca|marco|mide|dice|midio|en)( \w+)? (0|cero)\b/,
    /\bno (me |se |nos )?(tengo|tenemos|hay|tiene|llega|agarra\w*|coge|cojo|pega|entra|alcanza|conecta\w*|funciona|sirve|jala|anda|da)( \w+){0,3} (wifi|internet)\b/,
    /\b(quede|quedo|quedamos|estoy|estamos|deja|dejo|sigo) (\w+ )?sin (\w+ )?(wifi|internet|conexion)\b/,
    /\b(sin|poc[oa]|mala) (senal de )?(wifi|internet)\b.*\b(cuarto|habitacion|recamara|sala|patio|cocina|garaje|sotano|piso|casa|arriba)\b/,
    /\bse (me |nos )?(va|fue|cae|corta|pierde|desconecta) ((el|la|del|al) )?(\w+ de )?(internet|wifi|conexion)\b/,
    /\b(pierd\w+|perdi) (\w+ )?(senal de |senal del )?(wifi|internet|conexion)\b/
  ].map(r => r.source).join("|")), no: /\b(laptops?|telefonos?|celular(es)?|tele|tv|televisor) (compro|me conviene|recomiend\w*)|\bnetflix sin\b/ },
  { u: "primer-dia/", trozo: "Subir la pantalla a su frecuencia más alta", si: /\b(pongo|poner(la|lo)?|pone|paso|pasar|pasa|activ\w*|sub(o|ir|irle|irla|irlo)|cambi(o|ar|arle)|configur\w*|ajust\w*|llega|esta|queda|sale|salen)\b.*\b\d+ hz\b|\b(subir|subo|cambiar|cambio|activar)\b.*\b(hz|hercios|tasa de refresco|frecuencia)\b.*\b(pantalla|monitor)\b/, no: /\b(ps5|ps4|xbox|consola|tele|teles|tv|televisor\w*|series[xs]|compr\w*|cable|hdmi|router|wifi|ram|telefono|celular|iphone|galaxy|grafica|procesador)\b/ },
  { u: "primer-dia/", si: /\b(devolver|devolucion)\b|\b(acabo de|recien) (comprar|estrenar|abrir|recibir|comprad[oa])|\b(estrene|estrenar|estreno|me regalaron|primer dia)\b|\b(que|como) (reviso|revisar|configurar|configuro|ajustar|ajusto)\b.*\b(tele|tv|televisor|monitor|consola|pc|laptop|telefono|celular)\b|\b(pixel|pixeles) muertos?\b/ },
  { u: "actualizar/", si: /\b(actualiz\w*|mejor(ar|o|arle)|ampliar|cambi(o|ar|arle)|upgrade|renovar)\b.*\b(pc|computadora|compu|ordenador|computador|equipo|grafica|procesador|cpu|gpu|pieza|ram|memoria)\b|\b(pc|computadora|compu|ordenador|computador)\b.*\b(lent[oa]|vieja|viejo|antigu[oa]|actualizar|mejorar)\b|\bque (actualizo|cambio|mejoro|pieza)\b/, no: /\b(windows|bios|telefono|laptop nueva)\b/ },
  { u: "armador/", si: /\bfuente\b.*\b(grafica|[2-9]0[5-9]0|[79][0-9]{2}0)\b|\b(grafica|[2-9]0[5-9]0|[79][0-9]{2}0)\b.*\bfuente\b/ },
  { u: "armador/", si: /\b(armar|armo|armado|ensamblar|montar|construir|build)\b.*\b(pc|computadora|compu|ordenador|computador|equipo|gamer)\b|\b(pc|computadora|ordenador|compu) (gamer|gaming|por piezas|para (jugar|editar|juegos|trabajar|streaming|disenar))\b|\b(que|cual) (pc|computadora|ordenador|compu|procesador|grafica|gpu|cpu|fuente|placa|gabinete|disipador)\b|\bcompatib\w*\b.*\b(placa|procesador|ram|grafica|caja|gabinete)\b/, },
  { u: "laptops/", compra: true, si: /\b(laptop|laptops|notebook|macbook|chromebook|portatil|portatiles)\b/, no: /\bconsolas? portatil|\b(cargador|cable)\b/ },
  { u: "televisores/", si: /\bpantalla para (la |el |mi |un )?(sala|cuarto|habitacion)|\btamano de (la )?(tele|tv|televisor)/ },
  { u: "televisores/", compra: true, si: /\b(tv|tele|teles|televisor|televisores|television|televisiones)\b/ },
  { u: "telefonos/", compra: true, si: /\b(telefono|telefonos|celular|celulares|cel|movil|moviles|smartphone|smartphones|iphone|android)\b/, no: /\b(cargador|cable)\b/ },
  { u: "articulos/ps6-project-helix.html", si: /\besper\w*\b.*\b(ps6|helix)\b/ },
  { u: "articulos/monitores-oled.html", si: /\b(pantalla|monitor|tele|tv|televisor)\b.*\b(quedo|quedaron|se ve)\b.*\b(marcad[ao]s?|quemad[ao]s?|sombras?)\b/ },
  { u: "articulos/armar-pc-ram.html", si: /\b\d+ (gb|gigas?)\b.*\bram\b.*\b(basta\w*|vasta\w*|alcanza\w*|suficientes?|sobra\w*)\b/ },
  { u: "articulos/ps5-o-xbox.html", compra: true, si: /\b(consola|consolas|ps5|playstation|xbox)\b/, no: /\b(ps6|helix|portatil)\b/ },
  { u: "articulos/monitores-oled.html", compra: true, si: /\bmonitor(es)?\b/ },
  { u: "articulos/cables-usb-c.html", compra: true, si: /\bcables?\b/ },
  { u: "articulos/tiktok-scroll-infinito.html", si: /\btiktok\b.*\b(scroll|multa\w*|europa|adictiv\w*|apagar|apela\w*)\b|\b(scroll infinito|multa\w*)\b.*\btiktok\b|\bscroll infinito\b/ },
  { u: "articulos/driver-nvme-windows-11.html", si: /\b(driver|controlador)\b.*\bnvme\b|\bnvme\b.*\b(nativo|driver|controlador|windows)\b/ },
  { u: "articulos/disco-1tb-931gb.html", si: /\b931\b|\bgibibytes?\b|\b(disco|ssd)\b.*\b(marca|muestra|aparece|falta|faltan|sale)\b.*\b(gb|tb|gigas|menos|espacio|capacidad)\b/ },
  { u: "hub/my-craft-house/", si: /\b(sticker|stickers|calcomanias?|pegatinas?|tazas?|toppers?|manualidad\w*|baby shower|souvenirs?|recuerdos? (para|de)|my craft house|craft house|recordatorios?|decoracion)\b/ },
  { u: "hub/servicios/", trozo: "Cómo trabajamos", si: /\b(cobran|cuesta|cuestan|precio|precios|tarifas?|vale)\b.*\b(paginas? web|sitios? web|comercial(es)?|logos?|volantes?|servicios|aplicacion a medida)\b/ },
  { u: "hub/servicios/", si: /\b(mi|un|para) negocio\b|\b(hacen|hacer|hagan|crear|quiero|necesito|cobran|cuesta)\b.*\b(paginas? web|sitios? web|comercial(es)?|anuncios?|logos?|volantes?|aplicacion(es)?|apps?)\b|\b(sus|los) servicios\b|\bque servicios\b/ },
  { u: "articulos/", si: /\b(todos|lista|listado|ver|cuales|donde|mas|ultimos|nuevos) (de )?(los |sus |son los |estan los )?articulos\b|^articulos$/ },
  { u: "sobre.html", trozo: "Sobre OC²Tech", si: /\b(quien (es|esta|eres|hace|hizo|lleva)|quienes son)\b|\borlandy\b/, no: /\btrump\b/ },
  { u: "sobre.html", h: "contacto", si: /\b(contact\w*|escribir(les)?|correo|email|redes sociales|instagram|tiktok|facebook)\b/, no: /\b(raro|falso|sospechos\w*|estafa|servicio|negocio|taza|sticker|llego)\b/ }
];
/* Temas sin nada publicado: qué más venden, recuperar lo borrado y cómo se le paga a OC²Tech.
   No se busca: se contesta que el tema todavía no está. Al encender la tienda (hub/config.js), quitar esto o cambiarlo por una regla. */
export const SIN_PUBLICAR = /\b(consum\w*|gast\w*)\b.*\b(luz|electricidad|corriente)\b|^(ustedes )?venden\b|\bse me borr\w+\b|\brecuper\w*\b.*\b(fotos?|archivos?|contactos)\b|\b(puedo|puede|pueden|podemos|como|donde) (pagar(les)?|pago|pagamos|abonar)\b|\b(formas?|metodos?|medios?|opciones) de pago\b|\b(aceptan|reciben|admiten|cobran con)\b.*\b(tarjetas?|paypal|zelle|efectivo|transferencias?)\b/;
/* Preguntan por el asistente, o solo saludan */
export const IDENTIDAD = /^(hola|buenas|buenos dias|buenas (tardes|noches)|saludos|hey|gracias|muchas gracias)$|\b(eres|son|es) (una? )?(persona|humano|robot|bot|ia|inteligencia artificial|chatgpt|claude|gemini)\b|\beres orlandy\b|^(quien|que) eres\b|\bcomo te llamas\b|\bcomo se llama (el|este) (asistente|personaje|perr\w+|muneco|chip)\b|\b(quien|que) es guarapo\b|^(hola |buenas )?guarapo$|^(que|en que) (puedes hacer|sabes|me puedes ayudar)/;
export const COMPRAR = COMPRA;

/* 4 preguntas por página. La clave es la carpeta o la página; "" es la portada y todo lo demás. */
export const EJEMPLOS = {
  "": ["¿Qué tele compro para un cuarto pequeño?", "¿Por qué va lento mi internet?", "Me llegó un mensaje raro del banco", "¿Los monitores OLED se queman?"],
  "televisores/": ["¿Qué es HDMI 2.1?", "¿El OLED se quema?", "¿Conviene esperar a los modelos de 2027?", "¿Cómo quito el suavizado de movimiento?"],
  "telefonos/": ["¿Qué es eSIM?", "¿Qué cargador necesita el Galaxy S26 Ultra?", "¿Cuánta batería tiene el iPhone 17?", "¿Qué miro si compro un teléfono barato?"],
  "laptops/": ["¿Alcanza con 8 GB de RAM?", "¿Qué es RAM soldada?", "¿Qué pasa con las laptops Snapdragon?", "¿Qué cargador necesita una MacBook Air?"],
  "armador/": ["¿Por qué está tan cara la RAM?", "¿Cuánto cuesta la RTX 5070?", "¿Conviene esperar a la próxima generación?", "¿Conviene un PC armado o prearmado?"],
  "actualizar/": ["¿Por qué está tan cara la RAM?", "¿Cuánto cuesta la RTX 5060?", "¿Cómo activo el perfil XMP?", "Quiero armar un PC desde cero"],
  "internet/": ["¿Cuánta velocidad necesita Netflix en 4K?", "¿Qué diferencia hay entre 2.4 y 5 GHz?", "¿Dónde pongo el router?", "No tengo cómo conectar un cable"],
  "carga/": ["¿Un cargador más potente daña el equipo?", "¿Por qué un cable carga rápido y copia lento?", "¿Qué cargador necesita la Switch 2?", "¿Cómo reconozco un cable USB-C rápido?"],
  "primer-dia/": ["¿Hasta cuándo puedo devolver en Best Buy?", "¿Cómo activo 120 Hz en la PS5?", "Encontré un punto que no cambia", "¿Cómo guardo la clave de Windows?"],
  "estafa/": ["Ya pagué, ¿qué hago?", "¿Dónde denuncio una estafa en México?", "Me pidieron un código", "¿Cómo leo un enlace?"],
  "hub/": ["¿Qué servicios tienen para negocios?", "¿Hacen páginas web?", "Quiero stickers para un cumpleaños", "¿Cómo trabajan?"],
  "articulos/ps5-o-xbox.html": ["¿Cuánto cuesta la PS5 digital?", "¿Qué se sabe de la PS6?", "¿Cómo activo 120 Hz en la Xbox?", "¿Fortnite necesita suscripción?"],
  "articulos/ps6-project-helix.html": ["¿Cuándo sale la PS6?", "¿Cuánto costaría Project Helix?", "¿PS5 o Xbox?", "¿Qué es Project Amethyst?"],
  "articulos/monitores-oled.html": ["¿Cuánto cuesta un monitor OLED?", "¿Los monitores OLED se queman?", "¿Cómo pongo mi monitor a 180 Hz?", "¿Cómo busco un pixel muerto?"],
  "articulos/cables-usb-c.html": ["¿Cómo reconozco un cable USB-C rápido?", "¿Un cargador más potente daña el equipo?", "¿Por qué carga lento mi teléfono?", "¿Qué es el e-marker?"],
  "articulos/armar-pc-ram.html": ["¿Por qué está tan cara la RAM?", "Quiero armar un PC para jugar", "¿Conviene un PC armado o prearmado?", "¿Qué actualizo primero en mi PC?"],
  "articulos/rastreo-chips-nvidia.html": ["¿Qué dice la ley S. 6088?", "¿Pueden apagar mi GeForce?", "¿Qué es Fleet Intelligence?", "¿Cómo un ping mide distancia?"],
  "articulos/telefonos-baratos.html": ["¿Qué miro si compro un teléfono barato?", "¿Por qué subió Xiaomi sus precios?", "¿Qué celular me conviene?", "¿Y Xiaomi, OnePlus o Honor?"],
  "articulos/driver-nvme-windows-11.html": ["¿Ya puedo instalar el controlador NVMe nativo?", "¿Por qué mi disco de 1 TB marca 931 GB?", "¿Qué trae la KB5135566?", "¿Qué actualizo primero en mi PC?"],
  "articulos/tiktok-scroll-infinito.html": ["¿Van a quitar el scroll infinito de TikTok?", "¿Cuánto es la multa a TikTok?", "¿Qué celular me conviene?", "Me llegó un mensaje raro del banco"],
  "como-funciona/": ["¿Cómo funciona la cancelación de ruido?", "¿Por qué la IA inventa cosas?", "¿Qué significan los nanómetros de un chip?", "¿Por qué mi disco de 1 TB marca 931 GB?"],
  "articulos/cancelacion-de-ruido.html": ["¿Cómo funciona la cancelación de ruido?", "¿Por qué el frío apaga mi teléfono?", "¿Por qué la IA inventa cosas?", "¿Qué celular me conviene?"],
  "articulos/por-que-la-ia-olvida.html": ["¿Qué es la ventana de contexto?", "¿Por qué la IA inventa cosas?", "¿Por qué la IA usa tantos núcleos?", "¿Qué es Skydive de ChatGPT?"],
  "articulos/por-que-la-ia-inventa.html": ["¿Por qué la IA inventa cosas?", "¿Por qué ChatGPT olvida lo que le dije?", "¿Por qué la IA usa tantos núcleos?", "Me llegó un mensaje raro del banco"],
  "articulos/gpu-miles-de-nucleos.html": ["¿Por qué la IA usa tantos núcleos?", "¿Qué significan los nanómetros de un chip?", "¿Qué es la MTT S180?", "¿Qué actualizo primero en mi PC?"],
  "articulos/nanometros-chips.html": ["¿Qué significan los nanómetros de un chip?", "¿Por qué la IA usa tantos núcleos?", "¿Qué actualizo primero en mi PC?", "¿Por qué mi disco de 1 TB marca 931 GB?"],
  "articulos/velocidad-internet-mbps.html": ["¿Qué significa Mbps?", "¿Por qué va lento mi internet?", "¿Cómo reconozco un cable USB-C rápido?", "¿Por qué mi disco de 1 TB marca 931 GB?"],
  "articulos/frio-bateria-telefono.html": ["¿Por qué el frío apaga mi teléfono?", "¿Puedo cargar el teléfono helado?", "¿Por qué mi teléfono frena la carga al 80%?", "¿Por qué carga lento mi teléfono?"],
  "articulos/herramientas-cuando-no-comprar.html": ["¿Cuáles son las nueve herramientas?", "¿Quién hizo esta página?", "¿Qué actualizo primero en mi PC?", "Me llegó un mensaje raro del banco"],
  "articulos/codigo-qr-roto.html": ["¿Por qué un código QR roto sigue funcionando?", "¿Cómo reconozco un QR falso?", "¿Cómo leo un enlace?", "¿Por qué mi disco de 1 TB muestra 931 GB?"],
  "articulos/mtt-s180-96-gb.html": ["¿Qué es la MTT S180?", "¿Qué tan rápida es la gráfica china de Moore Threads?", "¿Compro ahora o espero al CES?", "¿Qué actualizo primero en mi PC?"],
  "ces-2027/": ["¿A qué hora presenta Nvidia en el CES?", "¿Qué presenta Samsung en el CES?", "¿Sony va al CES?", "¿Compro ahora o espero al CES?"],
  "articulos/comprar-ahora-o-ces-2027.html": ["¿Compro ahora o espero al CES?", "¿A qué hora presenta Intel en el CES?", "¿Cuánto cuesta la RAM?", "¿Cuándo sale el Galaxy S27?"],
  "articulos/galaxy-s27-ultra-o-s26.html": ["¿Cuántas cámaras tendría el S27 Ultra?", "¿Cuándo sale el Galaxy S27?", "¿Qué celular me conviene?", "¿Por qué mi teléfono frena la carga al 80%?"],
  "articulos/bateria-silicio-carbono.html": ["¿Qué es una batería de silicio-carbono?", "¿Cuánta batería trae el Oppo A7 Ultra?", "¿Por qué mi teléfono frena la carga al 80%?", "¿Cuándo sale el Galaxy S27?"],
  "articulos/byd-manejo-ciudad-gratis.html": ["¿BYD maneja solo en la ciudad?", "¿Qué es el LiDAR?", "¿Cuándo se enciende la luz de las gafas de Meta?", "¿Qué es Skydive de ChatGPT?"],
  "articulos/gafas-meta-luz.html": ["¿Cuándo se enciende la luz de las gafas de Meta?", "¿Por qué prohibieron las gafas de Meta en Países Bajos?", "¿Cuánto es la multa a TikTok?", "¿Qué es Skydive de ChatGPT?"],
  "articulos/chatgpt-skydive-windows.html": ["¿Qué es Skydive de ChatGPT?", "¿Skydive guarda lo que ve en mi pantalla?", "¿Qué trae la KB5135566?", "Me llegó un mensaje raro del banco"],
  "articulos/carga-80-por-ciento.html": ["¿Por qué mi teléfono frena la carga al 80%?", "¿Conviene el límite del 80%?", "¿Un cargador más potente daña el equipo?", "¿Por qué carga lento mi teléfono?"],
  "articulos/disco-1tb-931gb.html": ["¿Por qué mi disco de 1 TB marca 931 GB?", "¿Qué es un gibibyte?", "¿Ya puedo instalar el controlador NVMe nativo?", "¿Por qué un cable carga rápido y copia lento?"],
  "articulos/windows-11-diciembre.html": ["¿Qué trae la KB5135566?", "¿Ya salió el buscador nuevo en español?", "¿Cómo guardo la clave de Windows?", "¿Qué actualizo primero en mi PC?"]
};

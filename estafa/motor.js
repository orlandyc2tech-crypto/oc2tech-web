/* Reglas de "¿Esto es una estafa?". No toca la pantalla, no guarda nada y no abre ningún enlace. */
window.EM = (function () {
  const D = window.ED;

  /* ---------- Texto ---------- */
  /* Quita lo invisible que se usa para esconder palabras y deshace los enlaces "desarmados" */
  const limpiar = t => String(t || "").replace(/[\u00AD\u200B-\u200F\u202A-\u202E\u2060-\u2064\uFEFF]/g, "").replace(/\bhxxp/gi, "http").replace(/\[\.\]|\(\.\)/g, ".");
  /* Minúsculas y sin tildes, con el mismo largo, para poder señalar el lugar exacto */
  const llano = t => Array.from({ length: t.length }, (_, i) => { const c = t[i], n = c.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); return n.length === 1 ? n : c; }).join("").replace(/[’´`]/g, "'").replace(/\s/g, " ");

  /* ---------- Enlaces ---------- */
  const SEGUNDO = new Set(["com", "co", "net", "org", "gob", "gov", "gub", "edu", "ac", "mil", "nom", "or", "ne", "go"]);
  function dominio(host) {
    const p = host.split("."), dos = p.slice(-2).join(".");
    if (D.alojados.includes(dos) && p.length > 2) return p.slice(-3).join(".");
    const n = p.length > 2 && p[p.length - 1].length === 2 && SEGUNDO.has(p[p.length - 2]) ? 3 : 2;
    return p.slice(-n).join(".");
  }
  const TLD = "com|net|org|info|biz|app|dev|io|top|xyz|online|site|shop|store|club|live|link|click|icu|vip|cc|me|ly|co|us|es|mx|ar|cl|pe|ec|uy|do|cu|gt|hn|ni|cr|pa|ve|bo|py|sv|pr|br|uk|ru|cn|gov|edu|gob|gd|gl|gy|at|ms|to|tk|ml|ga|cf|example|page|support|help|life|world|today|pro|tv|id|asia|de|fr|it|pt|eu|ca|cfd|sbs|lol|cyou|buzz|rest|bond|win|loan";
  const CON = /\b(?:https?:[\\/]{1,}|www\.)[^\s<>"“”«»]+/gi;
  const SIN = new RegExp(`(?<![\\w@.\\-/])(?:[a-z0-9\\u00a1-\\uffff](?:[a-z0-9\\u00a1-\\uffff-]*[a-z0-9\\u00a1-\\uffff])?\\.)+(?:${TLD})(?![\\w-]|\\.[a-z])(?:[:/?#][^\\s<>"“”«»]*)?`, "g");
  const CORREO = /(?<![\w.+-])[\w.+-]+@((?:[\w\u00a1-\uffff-]+\.)+[a-z]{2,24})\b/gi;
  const cortar = s => { s = s.replace(/[.,;:!?'’*_…]+$/, ""); while (/[)\]]$/.test(s) && s.split(/[(\[]/).length < s.split(/[)\]]/).length) s = s.slice(0, -1).replace(/[.,;:!?]+$/, ""); return s; };

  function enlaces(t) {
    const l = [], libre = (a, b) => !l.some(x => a < x.fin && b > x.ini);
    const poner = (m, correo) => { const s = cortar(m[0]); if (s.length > 3 && libre(m.index, m.index + s.length)) { const e = leer(s, correo); if (e) l.push({ ...e, ini: m.index, fin: m.index + s.length }); } };
    for (const m of t.matchAll(CON)) poner(m);
    for (const m of t.matchAll(CORREO)) poner(m, true);
    for (const m of t.matchAll(SIN)) poner(m);
    return l.sort((a, b) => a.ini - b.ini);
  }

  /* Devuelve { host, dominio, delante, avisos, correo }. delante = lo que va antes del dominio de verdad. */
  function leer(s, correo) {
    let u; const avisos = [], crudo = correo ? s.split("@").pop() : s;
    try { u = new URL(/^https?:/i.test(crudo) ? crudo : "http://" + crudo); } catch (e) { return null; }
    const host = u.hostname.replace(/\.$/, "");
    if (!host) return null;
    const ip = /^\d+(\.\d+){3}$/.test(host) || host[0] === "[";
    if (!ip && !host.includes(".")) return null;
    const dom = ip ? host : dominio(host);
    if (ip) avisos.push("ip");
    if (/(^|\.)xn--/.test(host)) avisos.push("xn");
    if (u.username || u.password) avisos.push("arroba");
    if (!ip && dom.includes("-") && trozos(dom).some(x => D.ganchoFuerte.includes(x))) avisos.push("nombre");
    if (D.acortadores.includes(dom)) avisos.push("corto");
    const mostrado = crudo.replace(/^https?:[\\/]+/i, "").split(/[\\/?#]/)[0].split("@").pop().replace(/:\d+$/, "");
    return { texto: s, host, dominio: dom, delante: host.slice(0, host.length - dom.length), escrito: mostrado, avisos, correo: !!correo, ip };
  }

  /* ¿El enlace usa el nombre de una empresa sin ser su página? */
  const trozos = s => s.split(/[.\-_]/).filter(Boolean);
  /* paypa1 y amaz0n: un número en el lugar de una letra */
  const disfraz = x => /\d/.test(x) && /[a-z]/.test(x) ? x.replace(/0/g, "o").replace(/1/g, "l").replace(/3/g, "e").replace(/5/g, "s") : "";
  function imita(e, quien) {
    if (e.avisos.includes("arroba") && /[\/]?[\w-]+\.[a-z]{2,}[^/]*@/i.test(e.texto)) return { fuerte: true, n: "" };
    if (e.ip || e.avisos.includes("corto")) return null;
    for (const m of D.marcas) {
      if (m.d.includes(e.dominio)) return null;
    }
    const base = e.dominio.split(".")[0], ganchos = trozos(e.host).some(x => D.gancho.includes(x));
    for (const m of D.marcas) {
      if (trozos(e.host).some(x => m.p.some(p => p.length > 4 && p === disfraz(x)))) return { fuerte: true, n: m.n };
      const suelto = trozos(e.host).some(x => m.p.includes(x.replace(/\d+$/, "")));
      const completo = m.d.some(d => (e.delante + base).includes(d) || e.delante.includes(d.replace(/\./g, "-")));
      if (completo || (suelto && base !== m.p[0] && ganchos)) return { fuerte: true, n: m.n };
      if (suelto) return { fuerte: false, n: m.n };
    }
    /* El nombre con el que se presenta el mensaje aparece delante del dominio, no en el dominio */
    if (quien && e.delante && trozos(e.delante).includes(quien) && !base.includes(quien)) return { fuerte: ganchos, n: quien };
    /* Se presenta como una marca conocida y el enlace es de otro sitio */
    const pres = quien && D.marcas.find(m => m.p.includes(quien));
    if (pres) return { fuerte: ganchos, n: pres.n };
    return null;
  }
  /* "PaqueYa: su paquete..." -> paqueya */
  const presentado = n => { const m = /^\W*([a-z0-9 .&-]{2,28}?)\s*[:\-–]\s/.exec(n); return m ? m[1].replace(/[^a-z0-9]/g, "") : ""; };

  /* ---------- Señales en el texto ---------- */
  /* Frases que avisan, en lugar de pedir: "nunca le pediremos su código" */
  const AVISA = /\b(nunca|jamas|never)\b|\bno (?:le |les |te |lo |la |los |se lo )?(?:pedimos|pediremos|pedira|solicitamos|solicitaremos|solicitara|compartas?|compartan|des|de|den|digas?|digan|envies?|reveles?|proporciones?|entregues?|entregue|reenvies?)\b|\b(?:do not|don't|won't|will not|not) (?:ask|share|give|forward|send|disclose)\b/;
  const PIDE = "(?:envi(?:a|e|en|ame|eme|enme|arme|arnos|enos)|mand(?:a|e|en|ame|eme|enme|arme|arnos|enos)|reenvi(?:a|e|en|ame|eme|enme|arme|arnos)|pas(?:ame|eme|enme|arme|as|arnos)|d(?:i|a)(?:me|nos)|d(?:i|e)game|decirme|darme|deme|dict(?:ame|eme|arme|a|e)|compart(?:e|a|ame|irme|eme|irnos|as)|respond(?:e|a|er) con|necesito|necesitamos|send|give|tell|text|forward|share|reply with)";
  const CODIGO = "(?:codigos?|pin|clave de \\d|otp|codes?|digitos)";
  const DINERO = /\b(?:dinero|plata|transferencias?|transfier\w+|transferir\w*|deposit\w+|bizum|zelle|pagar\w*|pago|prest(?:ar\w*|ame|es)|western union|moneygram|money|cash|pay|euros?|dolares|pesos|soles)\b|[$€]\s?\d/;
  const PIDEDINERO = /\b(?:necesit\w+|puedes|puede|podrias|podria|pudieras|me (?:haces|prestas|mandas|envias|pasas|ayudas|transfieres)|prest(?:ame|eme)|mand(?:ame|eme)|envi(?:ame|eme)|pas(?:ame|eme)|hazme|haceme|transfiere\w*|deposita\w*|can you|could you|send|need)\b/;
  const PAGAR = "(?:pag(?:a|ar|ue|uen|o|os)|abon(?:a|ar|e|o)|deposit(?:a|ar|e|o)|cubr(?:a|ir)|cancel(?:a|ar|e)|cost(?:o|e)|tarifa|cuota|comision|impuestos?|gastos?|pay|fee|tax(?:es)?|deposit)";
  const r = s => new RegExp(s, "g");

  const REGLAS = [
    /* Cada regla: señal, patrón, y condiciones sobre la frase (f) o el mensaje entero (n) */
    { id: "prisa", re: /\b(?:urgente\w*|ultimo aviso|ultima oportunidad|de inmediato|inmediatamente|cuanto antes|ahora mismo|hoy mismo|(?:en|dentro de) (?:las )?(?:proximas |siguientes )?\d+ (?:horas?|minutos?|h|min)\b|antes de \d+ (?:horas?|minutos?)|orden de (?:arresto|captura|detencion)|acciones? (?:legales?|judiciales?)|sera (?:arrestad|detenid|deportad|embargad|multad)[oa]|urgent(?:ly)?|immediately|right away|act now|final notice|last chance|within \d+ (?:hours?|minutes?)|arrest warrant|legal action)\b/g },
    { id: "prisa", re: /\b(?:cuenta|tarjeta|servicio|linea|acceso|perfil|suscripcion|licencia|account|card|service|access)\b.{0,40}\b(?:bloquead[oa]|suspendid[oa]|cerrad[oa]|cancelad[oa]|desactivad[oa]|eliminad[oa]|inhabilitad[oa]|restringid[oa]|bloqueara|suspendera|cerrara|cancelara|suspended|locked|closed|blocked|disabled|restricted|terminated)\b/g },
    { id: "codigo", avisa: 1, re: r(`\\b${PIDE}\\b.{0,45}\\b${CODIGO}\\b`), si: (f, n) => !EXCUSA.test(f) && /\b(?:lleg\w+|recib\w+|sms|verificacion|seis digitos|\d digitos|whatsapp|seguridad|confirmacion|verification|texted|otp|security|received|you (?:got|just got)|6-digit)\b/.test(f) },
    { id: "codigo", avisa: 1, re: /\bcodigo\b.{0,60}\b(?:me lo (?:pasas|mandas|envias|reenvias|das|dices|puedes \w+)|pasamelo|mandamelo|enviamelo|reenviamelo|damelo|dimelo|digamelo|enviemelo)\b/g, si: f => !EXCUSA.test(f) },
    { id: "pidecodigo", avisa: 1, re: r(`\\b${PIDE}\\b.{0,45}\\b${CODIGO}\\b`), si: f => !EXCUSA.test(f) },
    { id: "pagoraro", avisa: 1, re: /\b(?:pag\w+|abon\w+|pay\w*)\b.{0,50}\b(?:tarjetas? de regalo|gift ?cards?|google play|steam|itunes)\b/g },
    { id: "pagoraro", avisa: 1, re: /\b(?:compr\w+|consig\w+|buy|get|purchase)\b.{0,50}\b(?:tarjetas? (?:de )?(?:regalo|google play|steam|apple|itunes|amazon)|gift ?cards?)\b/g, si: (f, n) => /\b(?:raspa\w*|rasque\w*|scratch|(?:foto|codigos?|numeros?|picture|photo|codes?|numbers?)\b.{0,30}\b(?:reverso|atras|tarjetas?|back|cards?)|(?:envi|mand|pas|send|dime|deme)\w*.{0,30}\b(?:fotos?|codigos?|numeros?|pictures?|photos?|codes?|numbers?))\b/.test(n) },
    { id: "pagoraro", avisa: 1, re: /\b(?:pag(?:a|ar|ue|uen)|envi(?:a|ar|e|en)|deposit(?:a|ar|e|en|o)|transfier(?:a|e|an)|transferir|mand(?:a|ar|e|en)|pay|send|deposit|transfer)\b.{0,50}\b(?:bitcoins?|btc|usdt|cripto\w*|crypto\w*|ethereum|eth|cajero de bitcoin)\b/g },
    { id: "pagoraro", avisa: 1, re: /\b(?:solo|unicamente|only)\b.{0,40}\b(?:western union|moneygram|transferencia inmediata|wire transfer)\b|\b(?:western union|moneygram)\b.{0,40}\b(?:hoy|urgente|ya|now|today)\b/g },
    { id: "pagoraro", avisa: 1, re: /\b(?:pag\w+|pay)\b.{0,30}\b(?:ahora mismo|de inmediato|inmediatamente|en \d+ minutos|right now|immediately)\b.{0,25}\b(?:zelle|bizum|transferencia|cash app|venmo|wire)\b/g },
    { id: "remoto", avisa: 1, re: /\b(?:instal\w+|descarg\w+|baj(?:a|e|en|ar)|abr(?:a|e|an|ir)|download|install|open)\b.{0,60}\b(?:any ?desk|team ?viewer|rust ?desk|ultra ?viewer|quick ?support|screen ?connect|alpemix|supremo)\b|\b(?:instal\w+|descarg\w+|necesit\w+|permit\w+|d(?:a|e)(?:me|nos)|autoric\w+|give|allow|need)\b.{0,60}\b(?:control remoto|acceso remoto|remote access|remote control)\b|\bcompart(?:a|e|ir) (?:su|tu) pantalla\b/g },
    { id: "cuentasegura", avisa: 1, re: /\b(?:transf\w+|muev\w+|mov(?:er|emos)|pas(?:e|ar|a)|move|transfer)\b.{0,70}\b(?:cuenta (?:segura|de seguridad|de proteccion|protegida|temporal)|safe account|secure account|(?:para )?(?:protegerlo|resguardarlo|ponerlo a salvo)|to (?:protect|keep) it)\b/g },
    /* Un falso funcionario o banco que pide el dinero en una caja o con un mensajero. Pagar un pedido en efectivo es normal */
    { id: "efectivo", avisa: 1, re: /(?<!\b(?:te|le|les) )\b(?:envi(?:e|a|en|ar|arnos|enos)|mand(?:e|a|en|ar|arnos|enos)|met(?:a|e|er)|pong(?:a|an)|ponlo|entreg(?:ue|a|uen|ar)|d(?:e|ele|arle)|mail|send|put|hand|give)\b.{0,50}\b(?:efectivo|billetes|(?:todo )?(?:su|tu|el) dinero|ahorros|cash|(?:all )?your money|savings)\b(?:.{0,25}\b(?:en un[ao]? (?:cajas?|sobre|paquete)|in an? (?:shoe ?box|box|envelope|package))\b|.{0,25}\b(?:(?:al?|con) (?:el |un |una |la |nuestr[oa] )?mensajer[oa]|nuestro agente|courier|our agent)\b|.{0,6}\b(?:por correo(?! electronico)|by mail)\b)/g, si: (f, n) => /\b(?:ftc|comision federal|gobierno|policia|fiscal\w*|funcionari[oa]|presidente|detective|investiga\w*|banco|fraude|seguro social|proteger\w*|protejamos|limpiar su nombre|government|police|federal|officer|chairman|bank|fraud|investigation|protect|clear your name)\b/.test(n) && !/\b(?:su pedido|contra (?:re)?embolso|al recibir|your order|on delivery)\b/.test(n) },
    { id: "responderclave", avisa: 1, re: /\b(?:respond(?:a|e|er)|envi(?:a|e|enos|enoslo|ar|ame|eme)|mand(?:a|e|enos|ame|eme)|escrib(?:a|e)nos|indique(?:nos)?|diga(?:me|nos)|reply|send|tell)\b.{0,60}\b(?:contrasena|clave|cvv|cvc|numero de (?:su |tu |la )?tarjeta|(?:foto|datos) de (?:su |tu |la )?tarjeta|seguro social|password|ssn|social security|card number)\b/g, si: f => !/\btarjeta de (?:regalo|embarque|presentacion|cumpleanos)\b|\b(?:instrucciones|enlace|link|correo) para\b/.test(f) },
    { id: "datos", avisa: 1, re: /\b(?:confirm\w+|ingres\w+|verifi\w+|valid\w+|actualic\w+|actualiza|introdu\w+|complet\w+|proporcion\w+|verify|update|enter)\b.{0,50}\b(?:contrasena|clave|cvv|numero de (?:su |tu |la )?tarjeta|datos (?:de (?:su |tu |la )?(?:tarjeta|cuenta)|bancarios|personales|de pago)|seguro social|identidad|password|ssn|social security|card (?:number|details)|(?:bank|payment|billing|account) (?:information|details|info)|identity)\b|\b(?:solicit\w+|recib\w+|cobr\w+)\b.{0,30}\bcon (?:su|tu) tarjeta\b/g },
    { id: "secreto", re: /\bno (?:se )?(?:(?:lo|la|le|les|se lo) )?(?:digas?|cuentes?|digan|cuenten|coment\w+|mencion\w+)(?: \w+){0,3} (?:a |con )?(?:nadie|papa|mama|tu \w+|su \w+|mi \w+|familia|banco)\b|\bno hable(?:s)? con nadie\b|\b(?:guard\w+|mant\w+).{0,20}\bsecreto\b|\b(?:queda|quede) entre (?:nosotros|tu y yo)\b|\b(?:don't|do not) tell (?:anyone|anybody|your|mom|dad)\b|\bkeep (?:this|it) (?:a )?(?:secret|between us|quiet)\b/g },
    { id: "ganancia", re: /\b(?:deposit(?:a|e|as|en)|inviert(?:e|a|as|es|an)|invest)\b.{0,15}\d.{0,45}\b(?:retir(?:a|e|as|es|en|aras?)|recib(?:e|a|es|as|an|iras?)|gan(?:a|e|as|es|en|aras?)|obten(?:ga|gan|dras?)|withdraw|receive|get)\b.{0,20}\d|\b(?:gana\w*|rendimientos?|retornos?|rentabilidad|beneficios|profits?|returns?|income)\b.{0,40}\b(?:garantizad\w+|asegurad\w+|guaranteed|diari[ao]s?)\b|\bguaranteed (?:profits?|returns?|income)\b|\b(?:sin (?:ningun )?riesgo|cero riesgo|risk[- ]free|no risk)\b|\b(?:duplic|triplic|multiplic)\w+ (?:su|tu|el|your) (?:dinero|inversion|capital)\b|\bdouble your (?:money|investment)\b/g, si: f => !/\b(?:prueba|cancel\w*|devoluci\w+|trial|cancel)\b/.test(f) },
    { id: "ventana", avisa: 1, re: /\b(?:computadora|ordenador|equipo|pc|laptop|dispositivo|telefono|computer|device|windows)\b.{0,60}\b(?:infectad[oa]|virus|hackead[oa]|comprometid[oa]|bloquead[oa]|infected|hacked|compromised|locked)\b/g, si: (f, n) => /\b(?:llam(?:e|a|ar|en)|call|marque|comuniquese)\b/.test(n) && /\d[\d\s().-]{6,}\d/.test(n) },
    { id: "cheque", re: /\b(?:devuelv\w+|devolver\w*|regres(?:a|e|ame|eme)|reembols(?:a|e|ame|eme)|send back|return|refund)\b.{0,40}\b(?:diferencia|sobrante|exceso|resto|difference|extra|rest)\b/g, si: (f, n) => /\b(?:de mas|cheque|por error|equivoc\w+|check|overpa\w+|too much|deposit\w+)\b/.test(n) },
    { id: "antesver", re: /\b(?:deposito|reserva|senal|adelanto|anticipo|primer mes|apartar\w*|deposit|first month)\b/g, si: (f, n) => /\b(?:alquil\w+|arriend\w+|rent\w*|apartamento|departamento|piso|casa|habitacion|apartment|house|room)\b/.test(n) && /\b(?:antes de (?:ver|visitar|mostrar\w*|ensenar\w*)|(?:fuera del|en otro) pais|en el extranjero|no (?:se )?puedo? (?:mostrar\w*|ensenar\w*|visitar)|(?:llaves?|keys?).{0,30}(?:correo|mensajeria|paqueteria|mail|courier)|(?:despues|luego|y entonces).{0,30}\b(?:cita|visita|verl[ao]|mostramos|ensenamos)\b|out of (?:the )?(?:country|town)|before (?:viewing|seeing|you see))\b/.test(n) },
    { id: "trabajofacil", re: /\b(?:gan(?:a|e|ar|en|as)|earn|make)\b.{0,30}[$€]?\s?\d[\d.,]*.{0,20}\b(?:al dia|diarios?|por dia|por hora|a la semana|semanales|a day|per day|daily|per hour|weekly)\b|\b(?:dar(?:le)?|dando|poner) (?:me gusta|likes?)\b|\bliking videos\b/g },
    { id: "numeronuevo", re: /\b(?:(?:este es )?mi (?:numero nuevo|nuevo numero)|cambie (?:de|el|mi) (?:numero|celular|telefono|movil)|se me (?:rompio|dano|perdio|cayo|mojo|descompuso) el (?:celular|telefono|movil)|perdi (?:el|mi) (?:celular|telefono|movil)|te escribo (?:del?|desde) (?:el |un |otro )?(?:cel|celular|telefono|movil|numero)\b|new (?:phone )?number|(?:broke|lost|dropped) my phone)\b/g }
  ];
  const EXCUSA = /\bcodigo (?:qr|postal|promocional|de (?:descuento|invitacion|referid\w+|promocion|la puerta|puerta|area|reserva\w*|barras|vestimenta|la entrada|entrega|la entrega|recogida|seguimiento|rastreo|acceso al edificio))\b|\b(?:repartidor\w*|conductor|chofer|mensajero|driver|source code|door code|gate code|zip code|promo code|qr code|dress code|discount code)\b/;

  /* Combinaciones que necesitan leer el mensaje entero */
  function conjuntos(n, hay) {
    const s = [], pon = (id, re) => { const m = re.exec(n); s.push({ id, ini: m ? m.index : 0, fin: m ? m.index + m[0].length : 0 }); };
    const familia = /\b(?:mama|mami|papa|papi|abuel[oa]|abue|ti[oa]|hij[oa]|mom|dad|grandma|grandpa|mum)\b/;
    if (hay("numeronuevo") && DINERO.test(n) && PIDEDINERO.test(n)) pon("familiar", DINERO);
    else if (/\b(?:tu|su|your) (?:niet[oa]|hij[oa]|sobrin[oa]|grandson|granddaughter|son|daughter|nephew)\b/.test(n) && /\b(?:accidente|carcel|detenid[oa]|pres[oa]|fianza|hospital|accident|jail|bail)\b/.test(n) && DINERO.test(n)) pon("familiar", DINERO);
    else if (familia.test(n) && /\b(?:tuve un accidente|estoy (?:detenid[oa]|pres[oa]|en la (?:carcel|comisaria))|me (?:detuvieron|arrestaron)|fianza|i'?m in jail|bail)\b/.test(n) && DINERO.test(n)) pon("familiar", DINERO);
    /* Premio */
    const premio = /\b(?:gan(?:o|aste|aron)|ganador\w*|premi(?:o|ad[oa])|loteria|sorteo|herencia|seleccionad[oa]s? (?:para|como)|you(?:'ve| have)? won|winner|prize|lottery|inheritance)\b/;
    const cobra = "(?:recibir\\w*|reclamar\\w*|cobrar\\w*|liberar\\w*|entregar\\w*|enviar\\w*|envio|entrega|aprobar\\w*|desembols\\w*|desbloque\\w*|claim|receive|release|collect|get)";
    const paga = r(`\\b${PAGAR}\\b.{0,80}\\b${cobra}\\b|\\b(?:para|antes de|to|before) ${cobra}\\b.{0,80}\\b${PAGAR}\\b`);
    const otro = /\b(?:le|les|te) (?:pagamos|pagaremos|pagan|depositaremos|depositamos)\b|\bwe(?:'ll| will)? pay\b/;
    paga.lastIndex = 0; const mp = paga.exec(n);
    if (premio.test(n)) {
      if (mp && !otro.test(mp[0]) && !/\b(?:compr\w+|pedido|order)\b/.test(mp[0])) s.push({ id: "pagarcobrar", ini: mp.index, fin: mp.index + mp[0].length });
      else if (/\b(?:reclam\w+|cobr(?:ar|e|a)|claim|haga clic|entra|entre|visit\w*)\b/.test(n) && !/\bpuntos\b|\bpoints\b/.test(n)) pon("premio", premio);
    }
    /* Trabajo */
    const empleo = /\b(?:empleo|trabajo|vacante|contratad[oa]s?|contratacion|puesto|postulacion|reclutador\w*|job|hired|hiring|position)\b/;
    const cuota = /\b(?:pag(?:ar|ue|uen|a|o)|abon(?:ar|e|a)|deposit(?:ar|e|a|o)|compr(?:ar|e|a)|cost(?:o|e)|cuota|pay|buy|purchase|fee)\b.{0,60}\b(?:capacitacion|curso|entrenamiento|kit|uniforme|registro|inscripcion|equipo|materiales|examen|antecedentes|tramites?|training|starter|equipment|background check|registration)\b/;
    const mc = cuota.exec(n);
    if (empleo.test(n) && mc && !/\b(?:le|les|te|nosotros|empresa|we|company)(?:'ll| will)? (?:lo )?(?:pag|abon|cubr|pay|cover)\w*|\bpagad[oa]\b|\bpaid\b|\bgratis\b|\bsin costo\b|\bno (?:tiene|hay) (?:costo|que pagar)\b/.test(n)) s.push({ id: "pagarcobrar", ini: mc.index, fin: mc.index + mc[0].length });
    /* Préstamo */
    const mpr = r(`\\b${PAGAR}\\b.{0,80}\\b(?:para|antes de|to|before) (?:liberar|recibir|desembolsar|aprobar|depositar|entregar|activar|release|receive|get)\\w*`).exec(n);
    if (/\b(?:prestamo|credito|loan)\b/.test(n) && mpr) s.push({ id: "pagarcobrar", ini: mpr.index, fin: mpr.index + mpr[0].length });
    /* Paquete */
    if (/\b(?:paquetes?|envio|encomienda|entrega|aduana|package|parcel|delivery|customs)\b/.test(n)) {
      const m = /\b(?:pag(?:ue|ar|a|uen)|abone|tarifa|cargos?|fee|pay)\b.{0,30}(?:[$€]\s?\d[\d.,]*|\d[\d.,]* ?(?:euros|dolares|pesos|€))|\b(?:actualic\w+|confirm\w+|complet\w+|corrij\w+|update|confirm)\b.{0,40}\b(?:direccion|datos|address|details)\b/.exec(n);
      if (m) s.push({ id: "paquete", ini: m.index, fin: m.index + m[0].length });
    }
    /* Peaje sin pagar. Un recibo que solo informa no pide pagar */
    if (/\b(?:peajes?|tolls?|e-?z-?pass|sunpass|fastrak|txtag)\b/.test(n)) {
      const m = /\b(?:pag(?:ue|ar|a|uen|o)|abone|salde|regularice|pay|settle|payment)\b/.exec(n);
      if (m && /\b(?:pendientes?|impagos?|sin pagar|vencid[oa]s?|adeud\w+|debe|recargos?|multas?|unpaid|outstanding|overdue|owe|late fees?|past due)\b/.test(n)) s.push({ id: "peaje", ini: m.index, fin: m.index + m[0].length });
    }
    /* Donación con tarjetas de regalo, criptomonedas o giros. Una colecta normal ofrece otras formas */
    if (/\b(?:don(?:e|a|ar|en|acion|aciones|ativos?)|donate|donations?)\b/.test(n) && !AVISA.test(n) && !/\bno (?:aceptamos|recibimos)\b|\bwe don't (?:accept|take)\b/.test(n)) {
      const m = /\b(?:solo|unicamente|don(?:e|a|ar|en)|envi(?:e|a|en|ar)|mand(?:e|a|en|ar)|pag(?:ue|a|uen|ar)|only|donate|send|pay)\b.{0,50}\b(?:tarjetas? de regalo|gift ?cards?|bitcoins?|btc|usdt|cripto\w*|crypto\w*|western union|moneygram|wire transfer)\b/.exec(n);
      if (m) s.push({ id: "donacion", ini: m.index, fin: m.index + m[0].length });
    }
    /* Dinero ya mismo, sin otra explicación */
    if (hay("prisa") || hay("secreto")) { const m = /\b(?:transfier\w+|transferirme|hazme (?:un|una) (?:transferencia|deposito|bizum)|haga (?:un|una) (?:transferencia|deposito)|envi(?:ame|eme|a|e) (?:el |un )?(?:dinero|deposito)|una transferencia|send (?:me )?money|wire)\b/.exec(n); if (m) s.push({ id: "urgetransfer", ini: m.index, fin: m.index + m[0].length }); }
    if (familia.test(n) && s.some(x => x.id === "familiar")) return s.filter(x => x.id !== "urgetransfer");
    return s;
  }

  function frases(n) { const o = []; for (const m of n.matchAll(/(?:[^.!?;]|[.](?=\S))+[.!?;]*/g)) o.push([m.index, m[0]]); return o; }

  /* Lee un mensaje. Devuelve el texto limpio, las señales con su lugar y los enlaces. */
  function leerMensaje(texto) {
    const t = limpiar(texto).slice(0, 6000), n = llano(t), en = enlaces(t), marcas = [];
    /* Los enlaces se tapan para que sus palabras no cuenten como texto */
    let nn = n; en.forEach(e => { nn = nn.slice(0, e.ini) + "~".repeat(e.fin - e.ini) + nn.slice(e.fin); });
    frases(nn).forEach(([pos, f]) => REGLAS.forEach(g => {
      if (g.avisa && AVISA.test(f)) return;
      g.re.lastIndex = 0; const m = g.re.exec(f);
      if (m && (!g.si || g.si(f, nn))) marcas.push({ id: g.id, ini: pos + m.index, fin: pos + m.index + m[0].length });
    }));
    marcas.push(...conjuntos(nn, id => marcas.some(x => x.id === id)));
    const quien = presentado(n);
    en.forEach(e => {
      const i = imita(e, quien);
      if (i) { e.imita = i; marcas.push({ id: i.fuerte ? "enlacefalso" : "raro", ini: e.ini, fin: e.fin }); }
      if (e.avisos.includes("corto")) marcas.push({ id: "acortado", ini: e.ini, fin: e.fin });
      if (e.avisos.some(a => a !== "corto")) marcas.push({ id: "raro", ini: e.ini, fin: e.fin });
    });
    /* Lo fuerte tapa su versión suave */
    const hay = id => marcas.some(x => x.id === id), tapa = { pidecodigo: "codigo", numeronuevo: "familiar", raro: "enlacefalso", datos: "responderclave", premio: "pagarcobrar" };
    return { texto: t, marcas: marcas.filter(x => !(tapa[x.id] && hay(tapa[x.id]))).sort((a, b) => a.ini - b.ini), enlaces: en };
  }

  /* ---------- Resultado ---------- */
  /* r = { texto, marcadas: [ids], nada: bool }. nivel: "falta", "claras", "alerta" o "ninguna" */
  function revisar(r) {
    const m = leerMensaje(r.texto), hayTexto = /[\p{L}\p{N}]{2,}/u.test(m.texto), marcadas = r.marcadas || [];
    const ids = [...new Set([...marcadas, ...m.marcas.map(x => x.id)])].filter(id => !(id === "enlacefalso" && marcadas.includes("enlace")) && !(id === "pidecodigo" && marcadas.includes("codigo")));
    if (!hayTexto && !marcadas.length && !r.nada) return { nivel: "falta", senales: [], ...m };
    const senales = ids.map(id => ({ id, ...D.senales[id], enTexto: m.marcas.some(x => x.id === id || (id === "enlace" && x.id === "enlacefalso")) })).sort((a, b) => b.f - a.f);
    const nivel = senales.some(s => s.f === 2) || senales.length >= 3 ? "claras" : senales.length ? "alerta" : "ninguna";
    return { nivel, senales, ...m, corto: hayTexto && m.texto.trim().length < 25 };
  }
  const preguntas = tipo => { const t = D.tipos.find(x => x.id === tipo); return [...new Set([...(t ? t.q : []), ...D.comunes])]; };

  /* Trozos del mensaje para pintarlo con lo marcado. Cada trozo lleva la señal que lo marcó. */
  function trocear(m) {
    const o = []; let i = 0;
    m.marcas.filter(x => x.fin > x.ini).forEach(x => { if (x.ini < i) return; if (x.ini > i) o.push({ t: m.texto.slice(i, x.ini) }); o.push({ t: m.texto.slice(x.ini, x.fin), id: x.id }); i = x.fin; });
    if (i < m.texto.length) o.push({ t: m.texto.slice(i) });
    return o;
  }

  const TITULO = { claras: "Tiene señales claras de estafa", alerta: "Hay señales de alerta", ninguna: "No encontramos señales conocidas" };
  const FIJA = "Eso no demuestra que sea seguro. Llamen al número oficial que aparece en su tarjeta o en la página de la empresa.";
  /* Para compartir. Nunca lleva el mensaje pegado ni sus enlaces. */
  function resumen(r) {
    const o = [`Me llegó un mensaje raro y lo revisé. ${TITULO[r.nivel]}.`];
    if (r.senales.length) o.push("", ...r.senales.map(s => "• " + s.t)); else o.push(FIJA);
    o.push("", "Revisen los suyos aquí, sin registrarse: https://oc2techhub.com/estafa/");
    return o.join("\n");
  }
  return { revisar, preguntas, trocear, leerMensaje, leer, dominio, enlaces, resumen, TITULO, FIJA };
})();

/* Pantallas del selector de smartphones. Los datos están en catalogo.js y las reglas en motor.js. */
(function () {
  const D = window.TEL, M = window.MOTOR;
  const $ = s => document.querySelector(s);
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const PREG = [
    { k: "uso", c: "Uso", t: "¿Para quién o para qué es?", o: [["personal", "Uso personal", "Un poco de todo"], ["trabajo", "Trabajo o negocio", "Batería y soporte largo"], ["fotos", "Fotos y redes", "La cámara manda"], ["juegos", "Juegos", "Procesador primero"], ["mayor", "Una persona mayor", "Batería y precio"], ["hijo", "Un hijo o hija", "Gastar poco, durar años"]] },
    { k: "precio", c: "Precio", t: "¿Cuánto quieren gastar?", ay: "Precio de lista del teléfono desbloqueado, sin impuestos.", o: [["300", "Hasta $300", ""], ["500", "Hasta $500", ""], ["700", "Hasta $700", ""], ["1000", "Hasta $1,000", ""], ["libre", "Sin tope", ""]] },
    { k: "so", c: "Sistema", t: "¿iPhone o Android?", ay: "Si ya tienen apps pagadas, reloj o audífonos de una de las dos, cambiar cuesta más de lo que parece.", o: [["libre", "Me da igual", ""], ["iPhone", "iPhone", ""], ["Android", "Android", ""]] },
    { k: "tam", c: "Tamaño", t: "¿Qué tamaño prefieren?", o: [["libre", "Me da igual", "Sin plegables"], ["chico", "Compacto", "Hasta 6.3 pulgadas"], ["grande", "Grande", "6.7 pulgadas o más"], ["pliega", "Plegable", "Desde $800"]] },
    { k: "cam", c: "Cámara", t: "¿Qué le piden a la cámara?", ay: "Los megapíxeles dicen poco. Para acercar sin perder detalle hace falta un teleobjetivo, una cámara aparte.", o: [["basica", "Lo básico", "Documentos y recuerdos"], ["fotos", "Buenas fotos", "También de noche"], ["zoom", "Acercar", "Conciertos, deportes, escuela"], ["video", "Video", "Grabar y publicar"]] },
    { k: "bat", c: "Batería", t: "¿Cuánta batería necesitan?", o: [["normal", "Un día normal", "Cargan cada noche"], ["larga", "La mayor posible", "Muchas horas fuera de casa"]] },
    { k: "anos", c: "Años de uso", t: "¿Cuántos años quieren usarlo?", ay: "Sin parches de seguridad, un teléfono sigue encendiendo, pero queda expuesto y algunas apps de banco pueden dejar de funcionar.", o: [["0", "2 o 3 años", "Sirve cualquiera"], ["5", "Unos 5 años", "5 o más de parches"], ["7", "7 años", "Promesa por escrito"]] },
    { k: "extra", c: "Extras", t: "¿Algo imprescindible?", ay: "Marquen solo lo que de verdad usan. Cada marca descarta teléfonos.", multi: true, o: M.EXTRAS.map(x => [x.id, x.n, x.d]) }
  ];
  const BASE = { uso: "personal", precio: "700", so: "libre", tam: "libre", cam: "basica", bat: "normal", anos: "0", extra: [] };
  const valido = r => PREG.every(q => q.multi ? Array.isArray(r[q.k]) && r[q.k].every(v => q.o.some(o => o[0] === v)) : q.o.some(o => o[0] === r[q.k]));

  /* ---------- Estado, guardado solo en este navegador ---------- */
  const CLAVE = "oc2telefonos";
  const E = { r: { ...BASE }, visto: false, paso: "uso", hechas: [], mira: null, f: {}, orden: "precio", busca: "", comp: [], fab: false };
  try { const g = JSON.parse(localStorage.getItem(CLAVE)); if (g && valido({ ...BASE, ...g.r })) { E.r = { ...BASE, ...g.r }; E.visto = !!g.visto; if (Array.isArray(g.hechas)) E.hechas = g.hechas.filter(k => k in BASE); } } catch (e) { /* sin almacenamiento, funciona igual */ }
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify({ r: E.r, visto: E.visto, hechas: E.hechas })); } catch (e) {} };

  /* El aviso sale al volver a entrar o al cambiar de pantalla, nunca en medio de una respuesta: movería lo que están tocando */
  const guardado = () => E.visto || E.hechas.length || JSON.stringify(E.r) !== JSON.stringify(BASE) ? window.GUARDADO.linea("cero", "compartir") : "";

  /* ---------- Imágenes y modelos 3D ---------- */
  const T3 = window.TRES;
  const imagen = p => `<div class="arte"><img src="${T3.foto(p)}" width="300" height="320" alt="" loading="lazy"><button class="b2" data-a="ver3d" data-id="${p.id}" id="v-${p.id}">Ver en 3D<span class="sr"> el ${esc(p.n)}</span></button></div>`;
  const PARTES = { izq: [["cam", "Cámara"], ["bat", "Batería"], ["extra", "Puertos"]], der: [["uso", "Procesador"], ["anos", "Años de uso"], ["tam", "Pantalla"]] };
  /* Lo que trae un teléfono en cada parte */
  const TRAE = {
    uso: p => `${p.chip}, ${p.ram} GB de RAM.`,
    precio: p => `${M.usd(p.precio)} de lista, con ${p.gb} GB.`,
    so: p => p.so === "iPhone" ? "Usa iOS." : p.sis ? `Usa Android, con ${p.sis} versiones nuevas prometidas.` : "Usa Android.",
    tam: p => `${p.pulg} pulgadas${p.fuera ? ` abierto y ${p.fuera} cerrado` : ""}, ${p.hz} Hz, ${p.peso} g.`,
    cam: p => `${p.camaras}. ${p.foto}`,
    bat: p => `${p.mah ? p.mah.toLocaleString("en-US") + " mAh. " : "Apple no publica la capacidad. "}${p.h ? `Duró ${M.horas(p.h)} en la prueba de Tom's Guide. ` : "Sin prueba comparable. "}Carga por cable: ${p.carga}.`,
    anos: p => p.so === "iPhone" ? `Mínimo ${p.seg} años de parches, hasta ${p.hasta} o más.` : `${p.seg} años de parches prometidos, hasta ${p.hasta}.`,
    extra: p => { const l = M.EXTRAS.filter(x => x.ok(p)).map(x => x.n.toLowerCase().replace("sim", "SIM").replace("microsd", "microSD")); return `USB-C${l.length ? ", " + l.join(", ") : ""}. ${p.sim === false ? "Solo eSIM, sin tarjeta física. " : p.sim === null ? "SIM física por confirmar. " : ""}Agua y polvo: ${p.ip}.`; }
  };
  const VER = { uso: "uso", tam: "tam", cam: "cam", bat: "bat", anos: "anos", extra: "extra" };

  /* ---------- Ficha, precio y tiendas ---------- */
  const si = b => b ? "Sí" : "No";
  const FICHA = p => [
    ["Pantalla", `${p.pulg}"${p.fuera ? ` abierto, ${p.fuera}" cerrado` : ""}, ${p.hz} Hz`], ["Peso", p.peso + " g"], ["Medidas", p.mm.join(" × ") + " mm" + (p.pliega ? ", abierto" : "")], ["Memoria", `${p.ram} GB de RAM, ${p.gb} GB`], ["Procesador", p.chip],
    ["Prueba de batería", p.h ? M.horas(p.h) : "Sin prueba comparable"], ["Carga por cable", p.carga], ["Carga inalámbrica", p.ina ? p.ina + " W" : "No"],
    ["Cámaras traseras", p.camaras], ["Zoom óptico", p.zoom ? p.zoom + "x" : "No"],
    ["Parches de seguridad", p.so === "iPhone" ? `Mínimo ${p.seg} años, hasta ${p.hasta} o más` : `${p.seg} años, hasta ${p.hasta}`], ["Versiones nuevas", p.sis ? `${p.sis} de Android` : "Apple no da un número"],
    ["SIM", p.sim === null ? "Por confirmar" : p.sim ? "Acepta SIM física" : "Solo eSIM"], ["microSD", si(p.sd)], ["Entrada de audífonos", si(p.jack)], ["Agua y polvo", p.ip]
  ];
  const CORTA = ["Pantalla", "Peso", "Memoria", "Prueba de batería", "Zoom óptico", "Parches de seguridad", "SIM", "Carga inalámbrica"];
  const dl = f => `<dl class="ficha">${f.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>`;
  const precio = p => `<p class="precio"><b>${M.usd(p.precio)}</b> <small>de lista, ${p.gb} GB</small></p>${p.oferta ? `<p class="oferta">${esc(p.oferta.t)}</p>` : ""}`;
  function tiendas(p) {
    const l = D.tiendas.filter(t => !p.tiendas || p.tiendas.includes(t.id));
    return `<div class="tiendas">${l.map(t => `<a href="${esc(t.url.replace("{q}", encodeURIComponent((p.q || p.n) + " unlocked")) + t.afiliado)}" target="_blank" rel="noopener noreferrer${t.afiliado ? " sponsored" : ""}">${t.nombre}<span class="sr"> (busca ${esc(p.n)}, se abre en otra pestaña)</span></a>`).join("")}<a href="${D.oficial[p.marca]}" target="_blank" rel="noopener noreferrer">Sitio de ${p.marca}<span class="sr"> (se abre en otra pestaña)</span></a></div>`;
  }

  /* ---------- Pantallas ---------- */
  const PRE = [
    { t: "Gastar menos de $300", d: "Lo que se puede esperar y lo que no.", r: { precio: "300" } },
    { t: "Que dure siete años", d: "Con parches prometidos por escrito, hasta $700.", r: { precio: "700", anos: "7" } },
    { t: "La mejor cámara", d: "Fotos y redes, sin tope de precio.", r: { uso: "fotos", cam: "fotos", precio: "libre" } },
    { t: "Batería ante todo", d: "Para quien pasa el día en la calle.", r: { uso: "trabajo", bat: "larga", precio: "700" } }
  ];
  /* Panel de la pregunta activa, al lado del teléfono */
  const DESCARTA = ["precio", "so", "tam", "anos", "extra"];
  function panelHTML() {
    const i = PREG.findIndex(q => q.k === E.paso), q = PREG[i], s = M.elegir(E.r), p = mirado(s);
    const quedan = v => { const r = q.multi ? { ...E.r, extra: E.r.extra.includes(v) ? E.r.extra : [...E.r.extra, v] } : { ...E.r, [q.k]: v }, n = M.elegir(r).total; return `<small class="q${n ? "" : " cero"}">${n === 1 ? "Queda 1" : n ? `Quedan ${n}` : "No queda ninguno"}</small>`; };
    return `<div class="pasos" role="group" aria-label="Preguntas">${PREG.map(x => `<button type="button" data-a="paso" data-k="${x.k}" id="p-${x.k}" aria-pressed="${x.k === q.k}">${x.c}${E.hechas.includes(x.k) ? '<span aria-hidden="true"> ✓</span><span class="sr"> (respondida)</span>' : ""}</button>`).join("")}</div>
      <fieldset class="preg"><legend>${q.t}</legend>${q.ay ? `<p class="mini">${q.ay}</p>` : ""}
      <div class="ops${q.multi ? " multi" : ""}">${q.o.map(([v, n, d]) => `<label><input type="${q.multi ? "checkbox" : "radio"}" id="x-${q.k}-${v}" name="x-${q.k}" data-x="${q.k}" value="${v}"${(q.multi ? E.r[q.k].includes(v) : E.r[q.k] === v) ? " checked" : ""}><span><b>${n}</b>${d && !q.multi ? `<small>${d}</small>` : ""}${DESCARTA.includes(q.k) ? quedan(v) : ""}</span></label>`).join("")}</div></fieldset>
      <p class="trae"><b>${esc(p.n)}:</b> ${esc(TRAE[q.k](p))}</p>
      <div class="actions">${i < PREG.length - 1 ? `<button type="button" class="btn b2" data-a="paso" data-k="${PREG[i + 1].k}" id="sig">Siguiente: ${PREG[i + 1].c.toLowerCase()}</button>` : ""}<button type="button" class="btn btn-primary" data-a="ver" id="verx">Ver mis opciones</button></div>
      <div class="vivo"><p>${s.total ? `<b>${s.total}</b> de ${D.telefonos.length} ${s.total === 1 ? "cumple" : "cumplen"}. Los que más se ajustan:` : "Ninguno cumple con todo. Lo más cercano:"}</p><div>${s.picks.map(x => `<button type="button" data-a="mirar" data-id="${x.p.id}" id="m-${x.p.id}" aria-pressed="${x.p === p}"><img src="${T3.foto(x.p)}" width="48" height="51" alt=""><span><b>${esc(x.p.n)}</b><small>${M.usd(x.p.precio)}</small></span></button>`).join("")}</div></div>`;
  }
  /* El teléfono en pantalla: el que tocaron abajo o el que más se ajusta */
  const mirado = s => { const x = s.picks.find(k => k.p.id === E.mira) || s.picks[0]; return x.p; };
  function explorar(mover) {
    $("#panel").innerHTML = panelHTML();
    const x = tres.expl; x.poner(mirado(M.elegir(E.r))); x.marcar(E.paso);
    x.textos(Object.fromEntries(PREG.map(q => [q.k, q.multi ? (E.r.extra.length ? E.r.extra.length + (E.r.extra.length === 1 ? " marcado" : " marcados") : "") : E.hechas.includes(q.k) ? q.o.find(o => o[0] === E.r[q.k])[1] : ""])));
    if (mover) x.ver(E.paso === "precio" || E.paso === "so" ? (E.paso === "so" ? "frente" : "atras") : VER[E.paso]);
  }
  function irPaso(k) {
    E.paso = k; explorar(true); const a = $("#panel fieldset"), r = a.getBoundingClientRect();
    if (r.top > innerHeight - 160) a.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }

  /* Un solo teléfono en 3D, dentro del cuadro de diálogo */
  function ver3d(p, parte = "cam") {
    const d = $("#dialogo"); d.setAttribute("aria-label", p.n + " en 3D");
    d.innerHTML = `<div class="dh"><h2>${esc(p.n)}</h2><button class="x" data-a="cerrar" aria-label="Cerrar">×</button></div><div class="expl"><div data-hueco="uno"></div><div class="panel"><div id="dato" aria-live="polite"></div>${precio(p)}${tiendas(p)}<p class="mini">Modelo propio, hecho con las medidas publicadas. Colores y piezas interiores son orientativos${p.pliega ? "" : ": la distribución real cambia en cada teléfono"}.</p></div></div>`;
    if (!d.open) d.showModal();
    if (tres.uno) tres.uno.destruir();
    const nombres = Object.fromEntries([...PARTES.izq, ...PARTES.der]);
    const x = tres.uno = new T3.Explorador({ partes: PARTES, alTocar: k => poner(k) });
    const poner = (k, sinGiro) => { x.marcar(k); if (!sinGiro) x.ver(VER[k]); $("#dato").innerHTML = `<h3>${nombres[k]}</h3><p>${esc(TRAE[k](p))}</p>`; };
    d.querySelector("[data-hueco]").replaceWith(x.el); x.poner(p); poner(parte, true); x.ver("atras");
  }

  function vInicio() {
    return `<section class="ar-hero"><div class="ar-wrap">
      <div class="tit"><h1>Toquen una parte del teléfono y elijan</h1><p>El modelo cambia con cada respuesta. De ${D.telefonos.length} teléfonos salen hasta tres opciones, con lo que ganan, lo que ceden y dónde buscarlas. <a href="#perfil">Prefiero responder en una lista</a></p>${guardado()}</div>
      <div class="expl"><div data-hueco="expl"></div><div id="panel" class="panel">${panelHTML()}</div></div>
      </div></section>
    <section class="ar-sec"><div class="ar-wrap"><h2>Ir directo a una respuesta</h2><p class="intro">Después pueden cambiar cualquier pregunta.</p>
      <div class="pre">${PRE.map((x, i) => `<button data-a="pre" data-i="${i}"><b>${x.t}</b><span>${x.d}</span></button>`).join("")}</div></div></section>
    <section class="ar-sec alt"><div class="ar-wrap faq"><h2>Antes de comprar</h2>
      <details><summary>¿Qué es eSIM y por qué importa?</summary><p>Es una línea que se activa por internet, sin tarjeta. Los iPhone y casi todos los Pixel recientes comprados en Estados Unidos solo aceptan eSIM. Si el teléfono va para otro país, confirmen primero que la operadora de allá la ofrezca. El Pixel 10a y los Samsung y Motorola de esta lista conservan la ranura.</p></details>
      <details><summary>¿Desbloqueado o de una operadora?</summary><p>Los enlaces buscan la versión desbloqueada (“unlocked”), que funciona con cualquier compañía compatible. Uno rebajado por una operadora suele venir atado a ella durante meses. Lean esa condición antes de pagar.</p></details>
      <details><summary>¿Los precios están al día?</summary><p>Son precios de lista en Estados Unidos, revisados el ${D.revisado}. No cambian solos: la página no puede consultar las tiendas. En 2026 Apple, Samsung, Google y Motorola subieron varios por el costo de la memoria, y en estas fechas hay rebajas. El que vale es el que vean en la tienda.</p></details>
      <details><summary>¿Los enlaces garantizan que esté disponible?</summary><p>No. Abren una búsqueda del modelo. Miren quién vende y quién envía, que diga nuevo y no reacondicionado, y que la capacidad sea la que quieren.</p></details>
      <details><summary>¿De dónde salen los datos?</summary><p>Pantalla, peso, cámaras y años de soporte vienen de Apple, Samsung, Google y Nothing. Los de Motorola, de medios especializados. Las horas de batería son de la <a href="https://www.tomsguide.com/us/smartphones-best-battery-life,review-2857.html" target="_blank" rel="noopener noreferrer">prueba de Tom's Guide</a>, que navega por 5G sin parar: sirve para comparar modelos, no para predecir su día. Donde falta esa prueba, la ficha lo dice y la batería cuenta como una estimación propia.</p></details>
      <details><summary>¿Cómo se decide el orden?</summary><p>El presupuesto, el sistema, el tamaño, los años y lo imprescindible descartan. Lo que queda se ordena por cámara, batería, potencia, soporte, precio y peso, y sus respuestas deciden cuánto cuenta cada cosa. Las notas de cámara, video y potencia son una valoración propia, hecha con las fichas y con pruebas publicadas. Ninguna marca paga por aparecer.</p></details>
      <details><summary>¿Y Xiaomi, OnePlus o Honor?</summary><p>Xiaomi y Honor no venden sus teléfonos oficialmente en Estados Unidos, así que la garantía y las redes no están aseguradas. OnePlus se retiró de ese mercado en 2026 y dejó su página solo para soporte.</p></details>
      <details><summary>¿Conviene esperar al Galaxy S27?</summary><p>Rumor: se presentaría el 17 de febrero de 2027 y llegaría a las tiendas a finales de ese mes, según un filtrador citado por <a href="https://www.sammobile.com/news/galaxy-s27-unpacked-announcement-date-leaks/" target="_blank" rel="noopener noreferrer">SamMobile, 30 de diciembre de 2026</a>. Otro filtrador hablaba de principios de enero, según <a href="https://www.theshortcut.com/p/samsung-unpacked" target="_blank" rel="noopener noreferrer">The Shortcut</a>. Samsung no ha confirmado ninguna fecha. Si buscan un S26 y no hay apuro, la salida del modelo nuevo suele empujar rebajas en el anterior. <a href="../articulos/galaxy-s27-ultra-o-s26.html">Qué cambiaría y a quién le conviene esperar</a>.</p></details>
    </div></section>`;
  }

  function vPerfil() {
    return `<section class="ar-sec"><div class="ar-wrap"><h1>Un teléfono según su uso</h1><p class="intro">Si algo les da igual, dejen la opción marcada.</p>${guardado()}
      <form id="fperfil">${PREG.map(q => `<fieldset><legend>${q.t}</legend>${q.ay ? `<p class="mini">${q.ay}</p>` : ""}<div class="ops${q.multi ? " multi" : ""}">${q.o.map(([v, n, d]) => `<label><input type="${q.multi ? "checkbox" : "radio"}" id="q-${q.k}-${v}" name="${q.k}" value="${v}"${(q.multi ? E.r[q.k].includes(v) : E.r[q.k] === v) ? " checked" : ""}><span><b>${n}</b>${d ? `<small>${d}</small>` : ""}</span></label>`).join("")}</div></fieldset>`).join("")}
      <button class="btn btn-primary" type="submit" id="ver">Ver mis opciones</button></form>
      <div id="res">${E.visto ? resHTML() : ""}</div></div></section>`;
  }
  function pick(x, i) {
    const p = x.p;
    return `<article class="pick${i === 0 && !x.falla ? " uno" : ""}">${imagen(p)}<div>
      <p class="rol">${x.rol}</p><h3>${esc(p.n)}</h3>${precio(p)}${x.falla ? `<p class="falla">No cumple: ${esc(x.falla.map(t => t[0].toLowerCase() + t.slice(1)).join("; "))}.</p>` : ""}
      <div class="porque"><div><h4>Por qué</h4><ul>${M.razones(p, E.r).map(t => `<li>${esc(t)}</li>`).join("")}</ul></div><div class="cede"><h4>Lo que ceden</h4><ul>${M.peros(p, E.r).map(t => `<li>${esc(t)}</li>`).join("")}</ul></div></div>
      ${dl(FICHA(p).filter(f => CORTA.includes(f[0])))}${tiendas(p)}</div></article>`;
  }
  function resHTML() {
    const s = M.elegir(E.r);
    let h = `<h2 id="h-res" tabindex="-1">${s.total ? "Sus opciones" : "Ningún teléfono cumple con todo"}</h2>`;
    if (s.total) h += `<p class="resumen">${s.total === 1 ? "Un solo modelo de la lista cumple" : `${s.total} de ${D.telefonos.length} modelos cumplen`} con lo que pidieron.</p>`;
    else h += `<div class="panelito">${s.cambios.length ? `<p>Alcanza con soltar una de estas condiciones:</p>${s.cambios.map((c, i) => `<button class="b2" data-a="soltar" data-i="${i}">${esc(c.t)} (${c.n === 1 ? "queda 1 modelo" : `quedan ${c.n} modelos`})</button>`).join("")}` : "<p>Hay que cambiar más de una respuesta. Abajo están los que menos se alejan.</p>"}</div>`;
    if (s.picks.length > 1) h += `<div class="escala"><h3>Frente a frente, a escala</h3><p class="mini">Arrastren para girarlos. Toquen uno para verlo por partes.</p><div data-hueco="fila"></div></div>`;
    h += s.picks.map(pick).join("");
    if (s.ofertas.length) h += `<div class="panelito"><h3>Fuera de su tope, salvo en rebaja</h3>${s.ofertas.map(p => `<p><b>${esc(p.n)}</b>, ${M.usd(p.precio)} de lista. ${esc(p.oferta.t)} Revisen si sigue.</p>${tiendas(p)}`).join("")}</div>`;
    return h + `<div class="actions">${s.picks.length > 1 ? '<button class="btn btn-primary" data-a="compres">Compararlos lado a lado</button>' : ""}<button class="btn b2" data-a="compartir">Copiar enlace de este resultado</button><button class="btn b2" data-a="cero">Empezar de cero</button></div>
      <p class="mini" style="margin-top:20px">Datos revisados el ${D.revisado}. Confirmen modelo, capacidad y precio en la tienda antes de pagar.${D.tiendas.some(t => t.afiliado) ? " Algunos enlaces son de afiliado: OC²Tech puede recibir una comisión sin costo adicional para ustedes." : ""}</p>`;
  }

  /* Todos los teléfonos */
  const rango = p => p.precio <= 300 ? "Hasta $300" : p.precio <= 500 ? "$301 a $500" : p.precio <= 700 ? "$501 a $700" : p.precio <= 1000 ? "$701 a $1,000" : "Más de $1,000";
  const FILTRO = {
    Marca: [["Apple", "Samsung", "Google", "Motorola", "Nothing"], (p, v) => p.marca === v],
    Precio: [["Hasta $300", "$301 a $500", "$501 a $700", "$701 a $1,000", "Más de $1,000"], (p, v) => rango(p) === v],
    Tamaño: [["Compacto", "Grande", "Plegable"], (p, v) => v === "Plegable" ? !!p.pliega : !p.pliega && (v === "Compacto" ? p.pulg <= 6.3 : p.pulg >= 6.7)],
    "Años de parches": [["3 a 4", "5 a 6", "7"], (p, v) => v === "7" ? p.seg === 7 : v === "5 a 6" ? p.seg === 5 || p.seg === 6 : p.seg < 5],
    "Que tenga": [["Teleobjetivo", ...M.EXTRAS.map(x => x.n)], (p, v) => v === "Teleobjetivo" ? p.zoom > 0 : M.EXTRAS.find(x => x.n === v).ok(p), true]
  };
  const ORDEN = { precio: ["Menor precio", (a, b) => a.precio - b.precio], caro: ["Mayor precio", (a, b) => b.precio - a.precio], bat: ["Más batería en la prueba", (a, b) => (b.h || 0) - (a.h || 0)], cam: ["Mejor cámara (valoración propia)", (a, b) => b.cam - a.cam || a.precio - b.precio], peso: ["Más ligero", (a, b) => a.peso - b.peso] };
  function vTodos() {
    const n = Object.values(E.f).flat().length;
    return `<section class="ar-sec"><div class="ar-wrap"><h1>Todos los teléfonos</h1><p class="intro">${D.telefonos.length} modelos que se venden en Estados Unidos. Marquen hasta tres para compararlos.</p><div class="lista">
      <aside class="fpanel" aria-label="Filtros"><details class="fgrupos"${E.fab || matchMedia("(min-width:900px)").matches ? " open" : ""}><summary>Filtros${n ? ` (${n})` : ""}</summary>${Object.entries(FILTRO).map(([t, [vs]], a) => `<fieldset><legend>${t}</legend>${vs.map((v, i) => `<label><input type="checkbox" id="f-${a}-${i}" data-f="${t}" value="${esc(v)}"${(E.f[t] || []).includes(v) ? " checked" : ""}> ${v}</label>`).join("")}</fieldset>`).join("")}${n ? '<button class="lk" data-a="limpiaf" id="limpiaf">Quitar filtros</button>' : ""}</details></aside>
      <div><div class="buscar"><label class="sr" for="busca">Buscar</label><input id="busca" type="search" placeholder="Buscar por nombre" value="${esc(E.busca)}"><label class="sr" for="orden">Ordenar</label><select id="orden">${Object.entries(ORDEN).map(([k, [t]]) => `<option value="${k}"${E.orden === k ? " selected" : ""}>${t}</option>`).join("")}</select></div>
      <div id="tabla">${tablaHTML()}</div></div></div></div></section>`;
  }
  function tablaHTML() {
    const q = E.busca.toLowerCase().split(/\s+/).filter(Boolean);
    const v = D.telefonos.filter(p => q.every(w => p.n.toLowerCase().includes(w)) && Object.entries(E.f).every(([t, l]) => !l.length || (FILTRO[t][2] ? l.every(x => FILTRO[t][1](p, x)) : l.some(x => FILTRO[t][1](p, x))))).sort(ORDEN[E.orden][1]);
    return `<p class="cuenta">${v.length === 1 ? "1 teléfono" : v.length + " teléfonos"}</p>${v.map(p => `<article class="prod">${imagen(p)}<div><h3>${esc(p.n)}</h3>${precio(p)}<p class="uso">${esc(p.bien)}</p>${dl(FICHA(p).filter(f => CORTA.includes(f[0])))}
      <details><summary>Cámaras, puntos débiles y tiendas</summary><div class="porque"><div><h4>Cámaras</h4><ul><li>${esc(p.camaras)}.</li><li>${esc(p.foto)}</li></ul></div><div class="cede"><h4>Puntos débiles</h4><ul>${p.ojo.map(t => `<li>${esc(t)}</li>`).join("")}</ul></div></div>${tiendas(p)}</details>
      <label class="cmp"><input type="checkbox" id="c-${p.id}" data-cmp="${p.id}"${E.comp.includes(p.id) ? " checked" : ""}${E.comp.length >= 3 && !E.comp.includes(p.id) ? " disabled" : ""}> Comparar</label></div></article>`).join("") || '<p class="vacio">Ningún teléfono cumple con esos filtros. Quiten alguno.</p>'}
      ${E.comp.length ? `<div class="compbar"><span>${E.comp.length} de 3</span><button class="b2" data-a="comparar" id="comparar"${E.comp.length < 2 ? " disabled" : ""}>Comparar</button><button class="lk" data-a="nocomp" id="nocomp">Vaciar</button></div>` : ""}`;
  }
  function comparar(ids) {
    const ps = ids.map(M.tel), fs = ps.map(FICHA), d = $("#dialogo");
    d.innerHTML = `<div class="dh"><h2>Comparar</h2><button class="x" data-a="cerrar" aria-label="Cerrar">×</button></div><div data-hueco="comp"></div><div class="tabla" tabindex="0" role="region" aria-label="Tabla comparativa"><table><thead><tr><th></th>${ps.map(p => `<th scope="col">${esc(p.n)}</th>`).join("")}</tr></thead><tbody>
      <tr class="dif"><th scope="row">Precio de lista</th>${ps.map(p => `<td>${M.usd(p.precio)}</td>`).join("")}</tr>
      ${fs[0].map(([k], i) => { const v = fs.map(f => f[i][1]); return `<tr${new Set(v).size > 1 ? ' class="dif"' : ""}><th scope="row">${k}</th>${v.map(x => `<td>${esc(x)}</td>`).join("")}</tr>`; }).join("")}</tbody></table></div><p class="mini">En negrita, lo que cambia entre ellos.</p>`;
    d.setAttribute("aria-label", "Comparar teléfonos"); d.showModal(); ponerFila(d, "comp", ps);
  }

  /* ---------- Dibujar y navegar ---------- */
  const VISTAS = { inicio: vInicio, perfil: vPerfil, todos: vTodos };
  let vista = "inicio", reloj;
  /* Visores 3D vivos. Se conservan entre pantallas para no recargarlos. */
  const tres = {};
  function ponerFila(donde, k, ps) {
    const h = donde.querySelector(`[data-hueco="${k}"]`); if (!h) return;
    tres[k] = tres[k] || new T3.Fila({ alTocar: p => ver3d(p) });
    h.replaceWith(tres[k].el); tres[k].poner(ps);
  }
  function montar() {
    const v = $("#vista"), h = v.querySelector('[data-hueco="expl"]');
    if (h) { tres.expl = tres.expl || new T3.Explorador({ partes: PARTES, alTocar: irPaso }); h.replaceWith(tres.expl.el); explorar(); if (!tres.expl.vista) tres.expl.ver("atras"); }
    ponerFila(v, "fila", M.elegir(E.r).picks.map(x => x.p));
  }
  const subir = () => window.scrollTo({ top: 0, behavior: "instant" });
  function pintar(foco) {
    const id = foco || (document.activeElement && document.activeElement.id);
    $("#vista").innerHTML = `<p class="pais"><span class="ar-wrap"><b>Modelos y precios de Estados Unidos.</b> Son precios de lista en dólares, sin impuestos, revisados el ${D.revisado}.</span></p>` + VISTAS[vista](); montar();
    document.querySelectorAll(".cab-propio a").forEach(x => x.getAttribute("href") === "#" + vista ? x.setAttribute("aria-current", "page") : x.removeAttribute("aria-current"));
    if (id) { const e = document.getElementById(id); if (e && e !== document.activeElement) e.focus({ preventScroll: true }); }
    guardar();
  }
  function resultado() {
    E.visto = true;
    if (vista === "perfil") history.replaceState(null, "", "#perfil"); else { vista = "perfil"; history.pushState(null, "", "#perfil"); }
    pintar("h-res"); $("#h-res").scrollIntoView({ behavior: "instant" });
  }
  /* Enlace compartido: #tel-uso-precio-so-tam-cam-bat-anos-extras */
  const codigo = r => "tel-" + PREG.map(q => q.multi ? r[q.k].join("-") : r[q.k]).filter(Boolean).join("-");
  function ruta() {
    const h = location.hash.slice(1);
    if (h.startsWith("tel-")) {
      const v = h.split("-").slice(1), r = {};
      PREG.forEach((q, i) => { r[q.k] = q.multi ? v.slice(i) : v[i]; });
      if (valido(r)) { E.r = r; vista = "perfil"; return resultado(); }
    }
    vista = VISTAS[h] ? h : "inicio"; pintar(); subir();
  }
  function avisar(t) { $("#aviso").innerHTML = `<p>${esc(t)}</p>`; clearTimeout(reloj); reloj = setTimeout(() => $("#aviso").innerHTML = "", 4000); }
  function copiar(t, ok) {
    const plan = () => { const x = document.createElement("textarea"); x.value = t; document.body.append(x); x.select(); let r = false; try { r = document.execCommand("copy"); } catch (e) {} x.remove(); avisar(r ? ok : "El navegador no permitió copiar."); };
    navigator.clipboard ? navigator.clipboard.writeText(t).then(() => avisar(ok), plan) : plan();
  }

  document.addEventListener("click", ev => {
    const b = ev.target.closest("[data-a]"); if (!b) return;
    const ac = {
      pre() { E.r = { ...BASE, extra: [], ...PRE[b.dataset.i].r }; E.hechas = Object.keys(PRE[b.dataset.i].r); E.mira = null; resultado(); },
      soltar() { E.r = { ...E.r, ...M.elegir(E.r).cambios[b.dataset.i].sin }; resultado(); },
      paso() { irPaso(b.dataset.k); if (b.id !== "sig") $("#p-" + b.dataset.k).focus({ preventScroll: true }); else { const o = $("#panel .ops input:checked") || $("#panel .ops input"); o.focus({ preventScroll: true }); } },
      ver() { resultado(); }, mirar() { E.mira = b.dataset.id; explorar(); $("#" + b.id).focus({ preventScroll: true }); },
      ver3d() { ver3d(M.tel(b.dataset.id)); },
      cero() { E.r = { ...BASE, extra: [] }; E.visto = false; E.hechas = []; E.mira = null; pintar(); subir(); },
      compartir() { copiar(location.href.split("#")[0] + "#" + codigo(E.r), "Enlace copiado."); },
      compres() { comparar(M.elegir(E.r).picks.map(x => x.p.id)); },
      comparar() { comparar(E.comp); }, cerrar() { $("#dialogo").close(); },
      nocomp() { E.comp = []; pintar("busca"); }, limpiaf() { E.f = {}; pintar("busca"); }
    }[b.dataset.a];
    if (ac) ac();
  });
  document.addEventListener("submit", ev => { ev.preventDefault(); if (ev.target.id === "fperfil") resultado(); });
  document.addEventListener("change", ev => {
    const t = ev.target;
    if (t.dataset.x) {
      const k = t.dataset.x; E.r[k] = t.type === "checkbox" ? PREG.find(q => q.k === k).o.map(o => o[0]).filter(v => document.getElementById(`x-${k}-${v}`).checked) : t.value;
      if (!E.hechas.includes(k)) E.hechas.push(k);
      E.mira = null; const id = t.id; explorar(); document.getElementById(id).focus({ preventScroll: true }); guardar();
    } else if (t.closest("#fperfil")) {
      E.r[t.name] = t.type === "checkbox" ? PREG.find(q => q.k === t.name).o.map(o => o[0]).filter(v => document.getElementById(`q-${t.name}-${v}`).checked) : t.value;
      if (E.visto) { $("#res").innerHTML = resHTML(); montar(); }
      guardar();
    } else if (t.id === "orden") { E.orden = t.value; $("#tabla").innerHTML = tablaHTML(); }
    else if (t.dataset.f) { const l = E.f[t.dataset.f] || []; E.f[t.dataset.f] = t.checked ? [...l, t.value] : l.filter(x => x !== t.value); E.fab = true; pintar(); }
    else if (t.dataset.cmp) { E.comp = t.checked ? [...E.comp, t.dataset.cmp] : E.comp.filter(x => x !== t.dataset.cmp); const id = t.id; $("#tabla").innerHTML = tablaHTML(); document.getElementById(id).focus({ preventScroll: true }); }
  });
  document.addEventListener("input", ev => { if (ev.target.id === "busca") { E.busca = ev.target.value; $("#tabla").innerHTML = tablaHTML(); } });
  $("#dialogo").addEventListener("close", () => { if (tres.uno) { tres.uno.destruir(); tres.uno = null; } });
  window.addEventListener("hashchange", ruta);
  ruta();
})();

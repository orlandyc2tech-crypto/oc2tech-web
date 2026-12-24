/* Pantallas del selector de smartphones. Los datos están en catalogo.js y las reglas en motor.js. */
(function () {
  const D = window.TEL, M = window.MOTOR;
  const $ = s => document.querySelector(s);
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const PREG = [
    { k: "uso", t: "¿Para quién o para qué es?", o: [["personal", "Uso personal", "Un poco de todo"], ["trabajo", "Trabajo o negocio", "Batería y soporte largo"], ["fotos", "Fotos y redes", "La cámara manda"], ["juegos", "Juegos", "Procesador primero"], ["mayor", "Una persona mayor", "Batería y precio"], ["hijo", "Un hijo o hija", "Gastar poco, durar años"]] },
    { k: "precio", t: "¿Cuánto quieren gastar?", ay: "Precio de lista del teléfono desbloqueado, sin impuestos.", o: [["300", "Hasta $300", ""], ["500", "Hasta $500", ""], ["700", "Hasta $700", ""], ["1000", "Hasta $1,000", ""], ["libre", "Sin tope", ""]] },
    { k: "so", t: "¿iPhone o Android?", ay: "Si ya tienen apps pagadas, reloj o audífonos de una de las dos, cambiar cuesta más de lo que parece.", o: [["libre", "Me da igual", ""], ["iPhone", "iPhone", ""], ["Android", "Android", ""]] },
    { k: "tam", t: "¿Qué tamaño prefieren?", o: [["libre", "Me da igual", "Sin plegables"], ["chico", "Compacto", "Hasta 6.3 pulgadas"], ["grande", "Grande", "6.7 pulgadas o más"], ["pliega", "Plegable", "Desde $800"]] },
    { k: "cam", t: "¿Qué le piden a la cámara?", ay: "Los megapíxeles dicen poco. Para acercar sin perder detalle hace falta un teleobjetivo, una cámara aparte.", o: [["basica", "Lo básico", "Documentos y recuerdos"], ["fotos", "Buenas fotos", "También de noche"], ["zoom", "Acercar", "Conciertos, deportes, escuela"], ["video", "Video", "Grabar y publicar"]] },
    { k: "bat", t: "¿Cuánta batería necesitan?", o: [["normal", "Un día normal", "Cargan cada noche"], ["larga", "La mayor posible", "Muchas horas fuera de casa"]] },
    { k: "anos", t: "¿Cuántos años quieren usarlo?", ay: "Sin parches de seguridad, un teléfono sigue encendiendo, pero queda expuesto y algunas apps de banco pueden dejar de funcionar.", o: [["0", "2 o 3 años", "Sirve cualquiera"], ["5", "Unos 5 años", "5 o más de parches"], ["7", "7 años", "Promesa por escrito"]] },
    { k: "extra", t: "¿Algo imprescindible?", ay: "Marquen solo lo que de verdad usan. Cada marca descarta teléfonos.", multi: true, o: M.EXTRAS.map(x => [x.id, x.n, x.d]) }
  ];
  const BASE = { uso: "personal", precio: "700", so: "libre", tam: "libre", cam: "basica", bat: "normal", anos: "0", extra: [] };
  const valido = r => PREG.every(q => q.multi ? Array.isArray(r[q.k]) && r[q.k].every(v => q.o.some(o => o[0] === v)) : q.o.some(o => o[0] === r[q.k]));

  /* ---------- Estado, guardado solo en este navegador ---------- */
  const CLAVE = "oc2telefonos";
  const E = { r: { ...BASE }, visto: false, f: {}, orden: "precio", busca: "", comp: [], fab: false };
  try { const g = JSON.parse(localStorage.getItem(CLAVE)); if (g && valido({ ...BASE, ...g.r })) { E.r = { ...BASE, ...g.r }; E.visto = !!g.visto; } } catch (e) { /* sin almacenamiento, funciona igual */ }
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify({ r: E.r, visto: E.visto })); } catch (e) {} };

  /* ---------- Dibujos propios, a escala aproximada según la pantalla ---------- */
  const TR = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';
  const lente = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}"/><circle class="ac" cx="${x}" cy="${y}" r="${r * .4}"/>`;
  function dibujo(p) {
    const k = 17, d = p.pliega === "libro" ? p.fuera * 1.08 : p.pulg, h = p.pliega === "concha" ? 66 : d * k, w = p.pliega === "concha" ? 58 : p.pliega === "libro" ? h * .7 : h * .475;
    const y = 126 - h, x = p.pliega === "libro" ? 75 - w : 75 - w / 2;
    let g = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>`;
    const L = { una: () => lente(x + 13, y + 13, 6), dos: () => `<rect x="${x + 5}" y="${y + 5}" width="17" height="31" rx="8"/>` + lente(x + 13.5, y + 13, 5) + lente(x + 13.5, y + 28, 5),
      meseta: () => `<rect x="${x + 4}" y="${y + 4}" width="${w - 8}" height="32" rx="9"/>` + lente(x + 13, y + 13, 5) + lente(x + 13, y + 27, 5) + lente(x + 26, y + 20, 5),
      columna: () => lente(x + 12, y + 13, 5) + lente(x + 12, y + 27, 5) + lente(x + 12, y + 41, 5),
      ultra: () => lente(x + 12, y + 13, 5.5) + lente(x + 12, y + 28, 5.5) + lente(x + 12, y + 43, 5.5) + lente(x + 26, y + 20, 4) + lente(x + 26, y + 35, 4) + `<path d="M${x + w + 10} ${y + 30}v72l-2 6-2-6v-72z"/>`,
      barra: () => `<rect x="${x + 4}" y="${y + 15}" width="${w - 8}" height="15" rx="7.5"/>` + lente(x + 12, y + 22.5, 4) + lente(x + 24, y + 22.5, 4) + (p.zoom ? lente(x + 36, y + 22.5, 4) : ""),
      cuadro: () => `<rect x="${x + 5}" y="${y + 5}" width="30" height="30" rx="7"/>` + lente(x + 13.5, y + 13.5, 5) + lente(x + 26.5, y + 26.5, 5),
      concha: () => `<path d="M${x} 60v-26a8 8 0 0 1 8-8h42a8 8 0 0 1 8 8v26"/>` + lente(x + 14, y + 14, 5) + lente(x + 28, y + 14, 5) + `<rect x="${x + 6}" y="${y + 24}" width="${w - 12}" height="34" rx="4"/>`,
      libro: () => `<rect x="${x + w}" y="${y}" width="${w}" height="${h}" rx="8"/>` + lente(x + 12, y + 13, 5) + lente(x + 12, y + 27, 5) }[p.dib];
    g += L();
    if (p.lapiz && p.dib !== "ultra") g += `<path d="M${x + w + 10} ${y + 30}v72l-2 6-2-6v-72z"/>`;
    return `<svg class="dib" viewBox="0 0 150 132" ${TR} aria-hidden="true">${g}</svg>`;
  }
  function heroSVG() {
    return `<svg class="heroimg" viewBox="0 0 420 320" aria-hidden="true"><g fill="none" stroke="#5E86C4" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">
      <rect x="50" y="52" width="122" height="246" rx="20" fill="#04224C"/><rect x="60" y="78" width="102" height="32" rx="16" fill="#0A3268"/>
      ${[78, 104, 130].map(x => `<circle cx="${x}" cy="94" r="9" fill="#00142D" stroke="#EAF1FB"/><circle cx="${x}" cy="94" r="3" fill="#FF7A1A" stroke="none"/>`).join("")}
      <rect x="150" y="18" width="136" height="284" rx="22" fill="#0A3268" stroke="#EAF1FB"/><rect x="161" y="30" width="114" height="260" rx="13" fill="#00142D"/><circle cx="218" cy="43" r="4"/>
      ${[["¿Cámara?", 66, 78], ["¿Batería?", 118, 96], ["¿Años?", 170, 60], ["¿Precio?", 222, 44]].map(([t, y, w]) => `<text x="172" y="${y + 6}" fill="#EAF1FB" stroke="none" font-family="Outfit, sans-serif" font-size="15" font-weight="600">${t}</text><path d="M173 ${y + 21}h90" stroke="#1B3B6E" stroke-width="8"/><path d="M173 ${y + 21}h${w * .9}" stroke="#FF7A1A" stroke-width="8"/>`).join("")}
      <path d="M262 160v-66a18 18 0 0 1 18-18h76a18 18 0 0 1 18 18v66" transform="translate(4 42)" fill="#04224C"/><rect x="266" y="204" width="112" height="98" rx="18" fill="#04224C"/>
      <circle cx="290" cy="228" r="9" fill="#00142D" stroke="#EAF1FB"/><circle cx="290" cy="228" r="3" fill="#FF7A1A" stroke="none"/><circle cx="316" cy="228" r="9" fill="#00142D" stroke="#EAF1FB"/><circle cx="316" cy="228" r="3" fill="#FF7A1A" stroke="none"/><rect x="278" y="246" width="88" height="44" rx="8"/></g></svg>`;
  }

  /* ---------- Ficha, precio y tiendas ---------- */
  const si = b => b ? "Sí" : "No";
  const FICHA = p => [
    ["Pantalla", `${p.pulg}"${p.fuera ? ` abierto, ${p.fuera}" cerrado` : ""}, ${p.hz} Hz`], ["Peso", p.peso + " g"], ["Memoria", `${p.ram} GB de RAM, ${p.gb} GB`], ["Procesador", p.chip],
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
  function vInicio() {
    return `<section class="ar-hero"><div class="ar-wrap"><div>
      <h1>El teléfono que les conviene, con las razones a la vista</h1>
      <p>Respondan ocho preguntas. De ${D.telefonos.length} modelos salen hasta tres opciones, con lo que ganan, lo que ceden y dónde buscarlas.</p>
      <div class="actions"><a class="btn btn-primary" href="#perfil">Empezar</a><a class="btn btn-ghost" href="#todos">Ver todos los teléfonos</a></div>
      </div>${heroSVG()}</div></section>
    <section class="ar-sec"><div class="ar-wrap"><h2>Ir directo a una respuesta</h2><p class="intro">Después pueden cambiar cualquier pregunta.</p>
      <div class="pre">${PRE.map((x, i) => `<button data-a="pre" data-i="${i}"><b>${x.t}</b><span>${x.d}</span></button>`).join("")}</div></div></section>
    <section class="ar-sec alt"><div class="ar-wrap faq"><h2>Antes de comprar</h2>
      <details><summary>¿Qué es eSIM y por qué importa?</summary><p>Es una línea que se activa por internet, sin tarjeta. Los iPhone y casi todos los Pixel recientes comprados en Estados Unidos solo aceptan eSIM. Si el teléfono va para otro país, confirmen primero que la operadora de allá la ofrezca. Los Samsung y Motorola de esta lista conservan la ranura.</p></details>
      <details><summary>¿Desbloqueado o de una operadora?</summary><p>Los enlaces buscan la versión desbloqueada (“unlocked”), que funciona con cualquier compañía compatible. Uno rebajado por una operadora suele venir atado a ella durante meses. Lean esa condición antes de pagar.</p></details>
      <details><summary>¿Los precios están al día?</summary><p>Son precios de lista en Estados Unidos, revisados el ${D.revisado}. No cambian solos: la página no puede consultar las tiendas. En 2026 Apple, Samsung, Google y Motorola subieron varios por el costo de la memoria, y en estas fechas hay rebajas. El que vale es el que vean en la tienda.</p></details>
      <details><summary>¿Los enlaces garantizan que esté disponible?</summary><p>No. Abren una búsqueda del modelo. Miren quién vende y quién envía, que diga nuevo y no reacondicionado, y que la capacidad sea la que quieren.</p></details>
      <details><summary>¿De dónde salen los datos?</summary><p>Pantalla, peso, cámaras y años de soporte vienen de Apple, Samsung, Google y Nothing. Los de Motorola, de medios especializados. Las horas de batería son de la <a href="https://www.tomsguide.com/us/smartphones-best-battery-life,review-2857.html" target="_blank" rel="noopener noreferrer">prueba de Tom's Guide</a>, que navega por 5G sin parar: sirve para comparar modelos, no para predecir su día. Donde falta esa prueba, la ficha lo dice y la batería cuenta como una estimación propia.</p></details>
      <details><summary>¿Cómo se decide el orden?</summary><p>El presupuesto, el sistema, el tamaño, los años y lo imprescindible descartan. Lo que queda se ordena por cámara, batería, potencia, soporte, precio y peso, y sus respuestas deciden cuánto cuenta cada cosa. Las notas de cámara, video y potencia son una valoración propia, hecha con las fichas y con pruebas publicadas. Ninguna marca paga por aparecer.</p></details>
      <details><summary>¿Y Xiaomi, OnePlus o Honor?</summary><p>Xiaomi y Honor no venden sus teléfonos oficialmente en Estados Unidos, así que la garantía y las redes no están aseguradas. OnePlus se retiró de ese mercado en 2026 y dejó su página solo para soporte.</p></details>
      <details><summary>¿Conviene esperar al Galaxy S27?</summary><p>Rumor: se presentaría entre enero y febrero de 2027, según un filtrador citado por The Shortcut. Samsung no ha confirmado la fecha. Si buscan un S26 y no hay apuro, la salida del modelo nuevo suele empujar rebajas en el anterior.</p></details>
    </div></section>`;
  }

  function vPerfil() {
    return `<section class="ar-sec"><div class="ar-wrap"><h1>Un teléfono según su uso</h1><p class="intro">Si algo les da igual, dejen la opción marcada.</p>
      <form id="fperfil">${PREG.map(q => `<fieldset><legend>${q.t}</legend>${q.ay ? `<p class="mini">${q.ay}</p>` : ""}<div class="ops${q.multi ? " multi" : ""}">${q.o.map(([v, n, d]) => `<label><input type="${q.multi ? "checkbox" : "radio"}" id="q-${q.k}-${v}" name="${q.k}" value="${v}"${(q.multi ? E.r[q.k].includes(v) : E.r[q.k] === v) ? " checked" : ""}><span><b>${n}</b>${d ? `<small>${d}</small>` : ""}</span></label>`).join("")}</div></fieldset>`).join("")}
      <button class="btn btn-primary" type="submit" id="ver">Ver mis opciones</button></form>
      <div id="res">${E.visto ? resHTML() : ""}</div></div></section>`;
  }
  function pick(x, i) {
    const p = x.p;
    return `<article class="pick${i === 0 && !x.falla ? " uno" : ""}"><div class="arte">${dibujo(p)}</div><div>
      <p class="rol">${x.rol}</p><h3>${esc(p.n)}</h3>${precio(p)}${x.falla ? `<p class="falla">No cumple: ${esc(x.falla.map(t => t[0].toLowerCase() + t.slice(1)).join("; "))}.</p>` : ""}
      <div class="porque"><div><h4>Por qué</h4><ul>${M.razones(p, E.r).map(t => `<li>${esc(t)}</li>`).join("")}</ul></div><div class="cede"><h4>Lo que ceden</h4><ul>${M.peros(p, E.r).map(t => `<li>${esc(t)}</li>`).join("")}</ul></div></div>
      ${dl(FICHA(p).filter(f => CORTA.includes(f[0])))}${tiendas(p)}</div></article>`;
  }
  function resHTML() {
    const s = M.elegir(E.r);
    let h = `<h2 id="h-res" tabindex="-1">${s.total ? "Sus opciones" : "Ningún teléfono cumple con todo"}</h2>`;
    if (s.total) h += `<p class="resumen">${s.total === 1 ? "Un solo modelo de la lista cumple" : `${s.total} de ${D.telefonos.length} modelos cumplen`} con lo que pidieron.</p>`;
    else h += `<div class="panelito">${s.cambios.length ? `<p>Alcanza con soltar una de estas condiciones:</p>${s.cambios.map((c, i) => `<button class="b2" data-a="soltar" data-i="${i}">${esc(c.t)} (${c.n === 1 ? "queda 1 modelo" : `quedan ${c.n} modelos`})</button>`).join("")}` : "<p>Hay que cambiar más de una respuesta. Abajo están los que menos se alejan.</p>"}</div>`;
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
      <aside class="filtros" aria-label="Filtros"><details class="fgrupos"${E.fab || matchMedia("(min-width:900px)").matches ? " open" : ""}><summary>Filtros${n ? ` (${n})` : ""}</summary>${Object.entries(FILTRO).map(([t, [vs]], a) => `<fieldset><legend>${t}</legend>${vs.map((v, i) => `<label><input type="checkbox" id="f-${a}-${i}" data-f="${t}" value="${esc(v)}"${(E.f[t] || []).includes(v) ? " checked" : ""}> ${v}</label>`).join("")}</fieldset>`).join("")}${n ? '<button class="lk" data-a="limpiaf" id="limpiaf">Quitar filtros</button>' : ""}</details></aside>
      <div><div class="buscar"><label class="sr" for="busca">Buscar</label><input id="busca" type="search" placeholder="Buscar por nombre" value="${esc(E.busca)}"><label class="sr" for="orden">Ordenar</label><select id="orden">${Object.entries(ORDEN).map(([k, [t]]) => `<option value="${k}"${E.orden === k ? " selected" : ""}>${t}</option>`).join("")}</select></div>
      <div id="tabla">${tablaHTML()}</div></div></div></div></section>`;
  }
  function tablaHTML() {
    const q = E.busca.toLowerCase().split(/\s+/).filter(Boolean);
    const v = D.telefonos.filter(p => q.every(w => p.n.toLowerCase().includes(w)) && Object.entries(E.f).every(([t, l]) => !l.length || (FILTRO[t][2] ? l.every(x => FILTRO[t][1](p, x)) : l.some(x => FILTRO[t][1](p, x))))).sort(ORDEN[E.orden][1]);
    return `<p class="cuenta">${v.length === 1 ? "1 teléfono" : v.length + " teléfonos"}</p>${v.map(p => `<article class="prod"><div class="arte">${dibujo(p)}</div><div><h3>${esc(p.n)}</h3>${precio(p)}<p class="uso">${esc(p.bien)}</p>${dl(FICHA(p).filter(f => CORTA.includes(f[0])))}
      <details><summary>Cámaras, puntos débiles y tiendas</summary><div class="porque"><div><h4>Cámaras</h4><ul><li>${esc(p.camaras)}.</li><li>${esc(p.foto)}</li></ul></div><div class="cede"><h4>Puntos débiles</h4><ul>${p.ojo.map(t => `<li>${esc(t)}</li>`).join("")}</ul></div></div>${tiendas(p)}</details>
      <label class="cmp"><input type="checkbox" id="c-${p.id}" data-cmp="${p.id}"${E.comp.includes(p.id) ? " checked" : ""}${E.comp.length >= 3 && !E.comp.includes(p.id) ? " disabled" : ""}> Comparar</label></div></article>`).join("") || '<p class="vacio">Ningún teléfono cumple con esos filtros. Quiten alguno.</p>'}
      ${E.comp.length ? `<div class="compbar"><span>${E.comp.length} de 3</span><button class="b2" data-a="comparar" id="comparar"${E.comp.length < 2 ? " disabled" : ""}>Comparar</button><button class="lk" data-a="nocomp" id="nocomp">Vaciar</button></div>` : ""}`;
  }
  function comparar(ids) {
    const ps = ids.map(M.tel), fs = ps.map(FICHA), d = $("#dialogo");
    d.innerHTML = `<div class="dh"><h2>Comparar</h2><button class="x" data-a="cerrar" aria-label="Cerrar">×</button></div><div class="tabla" tabindex="0" role="region" aria-label="Tabla comparativa"><table><thead><tr><th></th>${ps.map(p => `<th scope="col">${esc(p.n)}</th>`).join("")}</tr></thead><tbody>
      <tr class="dif"><th scope="row">Precio de lista</th>${ps.map(p => `<td>${M.usd(p.precio)}</td>`).join("")}</tr>
      ${fs[0].map(([k], i) => { const v = fs.map(f => f[i][1]); return `<tr${new Set(v).size > 1 ? ' class="dif"' : ""}><th scope="row">${k}</th>${v.map(x => `<td>${esc(x)}</td>`).join("")}</tr>`; }).join("")}</tbody></table></div><p class="mini">En negrita, lo que cambia entre ellos.</p>`;
    d.showModal();
  }

  /* ---------- Dibujar y navegar ---------- */
  const VISTAS = { inicio: vInicio, perfil: vPerfil, todos: vTodos };
  let vista = "inicio", reloj;
  const subir = () => window.scrollTo({ top: 0, behavior: "instant" });
  function pintar(foco) {
    const id = foco || (document.activeElement && document.activeElement.id);
    $("#vista").innerHTML = VISTAS[vista]();
    document.querySelectorAll(".ar-top nav a").forEach(x => x.getAttribute("href") === "#" + vista ? x.setAttribute("aria-current", "page") : x.removeAttribute("aria-current"));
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
      pre() { E.r = { ...BASE, extra: [], ...PRE[b.dataset.i].r }; resultado(); },
      soltar() { E.r = { ...E.r, ...M.elegir(E.r).cambios[b.dataset.i].sin }; resultado(); },
      cero() { E.r = { ...BASE, extra: [] }; E.visto = false; pintar(); subir(); },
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
    if (t.closest("#fperfil")) {
      E.r[t.name] = t.type === "checkbox" ? PREG.find(q => q.k === t.name).o.map(o => o[0]).filter(v => document.getElementById(`q-${t.name}-${v}`).checked) : t.value;
      if (E.visto) $("#res").innerHTML = resHTML();
      guardar();
    } else if (t.id === "orden") { E.orden = t.value; $("#tabla").innerHTML = tablaHTML(); }
    else if (t.dataset.f) { const l = E.f[t.dataset.f] || []; E.f[t.dataset.f] = t.checked ? [...l, t.value] : l.filter(x => x !== t.value); E.fab = true; pintar(); }
    else if (t.dataset.cmp) { E.comp = t.checked ? [...E.comp, t.dataset.cmp] : E.comp.filter(x => x !== t.dataset.cmp); const id = t.id; $("#tabla").innerHTML = tablaHTML(); document.getElementById(id).focus({ preventScroll: true }); }
  });
  document.addEventListener("input", ev => { if (ev.target.id === "busca") { E.busca = ev.target.value; $("#tabla").innerHTML = tablaHTML(); } });
  window.addEventListener("hashchange", ruta);
  ruta();
})();

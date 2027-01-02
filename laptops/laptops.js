/* Pantallas de "Qué laptop les conviene". Los datos están en datos.js y las reglas en motor.js. */
(function () {
  const D = window.LAP, M = window.MOTOR, T3 = window.TRES;
  const $ = s => document.querySelector(s);
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const min = t => t[0].toLowerCase() + t.slice(1);
  const fuera = '<span class="sr"> (se abre en otra pestaña)</span>';
  const link = (u, t) => `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(t)}${fuera}</a>`;

  const PREG = [
    { k: "uso", c: "Uso", t: "¿Para qué la van a usar?", ay: "Si son varias cosas, marquen la más pesada. Editar video y jugar piden más que lo demás.", o: [["estudio", "Estudiar", "Tareas, clases e investigación"], ["oficina", "Oficina", "Documentos, correo y llamadas"], ["programar", "Programar", "Código y varias apps abiertas"], ["video", "Editar video", "Procesador y pantalla"], ["juegos", "Jugar", "Tarjeta gráfica dedicada"], ["mayor", "Una persona mayor", "Fácil de ver y sin gastar de más"]] },
    { k: "precio", c: "Presupuesto", t: "¿Cuánto quieren gastar?", ay: "Cuenta el precio visto en tienda en Estados Unidos, sin impuestos.", o: [["400", "Hasta $400", ""], ["600", "Hasta $600", ""], ["900", "Hasta $900", ""], ["1300", "Hasta $1,300", ""], ["libre", "Sin tope", ""]] },
    { k: "donde", c: "Batería", t: "¿Dónde la van a usar?", ay: `En la mochila pedimos ${M.MOCHILA.kg} kg o menos y al menos ${M.MOCHILA.h} horas en una prueba de batería. Para jugar, solo ${M.MOCHILA.kgJuegos} kg o menos.`, o: [["mesa", "Siempre en la mesa", "Con el enchufe cerca"], ["mochila", "En la mochila todos los días", "Peso y batería cuentan"]] },
    { k: "so", c: "Sistema", t: "¿Qué sistema prefieren?", ay: "Revisen antes qué programas les piden en la escuela o el trabajo. ChromeOS usa páginas web y apps de Android, no programas de Windows.", o: [["libre", "El que sea", ""], ["Windows", "Windows", ""], ["macOS", "macOS", ""], ["ChromeOS", "ChromeOS", ""]] },
    { k: "extra", c: "Extras", t: "¿Algo imprescindible?", ay: "Marquen solo lo que de verdad usan. Cada marca descarta laptops.", multi: true, o: M.EXTRAS.map(x => [x.id, x.n, x.d]) }
  ];
  const BASE = { uso: "estudio", precio: "900", donde: "mesa", so: "libre", extra: [] };
  const valido = r => PREG.every(q => q.multi ? Array.isArray(r[q.k]) && r[q.k].every(v => q.o.some(o => o[0] === v)) : q.o.some(o => o[0] === r[q.k]));

  /* ---------- Estado, guardado solo en este navegador ---------- */
  const CLAVE = "oc2laptops";
  const E = { r: { ...BASE, extra: [] }, visto: false, paso: "uso", hechas: [], f: {}, orden: "precio", busca: "", comp: [], fab: false };
  try { const g = JSON.parse(localStorage.getItem(CLAVE)); if (g && valido({ ...BASE, ...g.r })) { E.r = { ...BASE, ...g.r }; E.visto = !!g.visto; if (Array.isArray(g.hechas)) E.hechas = g.hechas.filter(k => k in BASE); } } catch (e) { /* sin almacenamiento, funciona igual */ }
  const guardar = () => { try { E.visto || E.hechas.length ? localStorage.setItem(CLAVE, JSON.stringify({ r: E.r, visto: E.visto, hechas: E.hechas })) : localStorage.removeItem(CLAVE); } catch (e) { /* sin almacenamiento */ } };

  /* El aviso sale al volver a entrar o al cambiar de pantalla, nunca en medio de una respuesta: movería lo que están tocando */
  const guardado = () => E.visto || E.hechas.length || JSON.stringify(E.r) !== JSON.stringify(BASE) ? window.GUARDADO.linea("cero", "compartir") : "";

  /* ---------- Ficha, precio y tiendas ---------- */
  const si = b => b === null || b === undefined ? "Sin dato" : b ? "Sí" : "No";
  const bat = p => p.h === null ? "Sin dato" : p.hT || M.horas(p.h);
  const FICHA = p => [
    ["Sistema", p.so], ["Procesador", p.cpu], ["Gráfica", p.gpuT[0].toUpperCase() + p.gpuT.slice(1)], ["RAM", p.ramT], ["Espacio", M.gb(p.ssd)],
    ["Pantalla", `${p.pulg}", ${p.panel}, ${p.res}, ${p.hz} Hz`], ["Brillo medido", p.nits === null ? "Sin dato" : p.nits + " nits"], ["Táctil", si(p.tactil) + (p.giro ? ", se dobla como tableta" : "")],
    ["Batería medida", bat(p)], ["Peso", `${M.kg(p)} kg (${p.lb} lb)`], ["Puertos", p.puertos], ["Lector de tarjetas", p.lector || "No"], ["Teclado numérico", si(p.num)]
  ];
  const CORTA = ["Procesador", "RAM", "Espacio", "Pantalla", "Brillo medido", "Batería medida", "Peso", "Puertos"];
  const dl = f => `<dl class="ficha">${f.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>`;
  const precio = p => `<p class="precio"><b>${M.usd(p.visto.p)}</b> <small>visto en ${esc(p.visto.t)}, Estados Unidos, el ${p.visto.f} de 2026</small></p><p class="oferta">${p.lista > p.visto.p ? `Precio de lista: ${M.usd(p.lista)}.` : "Es su precio de lista, sin rebaja."}</p>`;
  const fuentes = p => `<p class="fuentes">Fuentes: ${link(p.oficial, "ficha oficial")}, ${link(p.prueba.url, `prueba de ${p.prueba.m}`)} (${p.prueba.f}) y ${link(p.visto.url, "precio visto")}.</p>`;
  const tiendas = p => `<div class="tiendas">${D.tiendas.map(t => `<a href="${esc(t.url.replace("{q}", encodeURIComponent(`${p.q || p.n.replace(/[()]/g, "").replace("2 en 1", "2-in-1")} ${p.ram}GB`)) + t.afiliado)}" target="_blank" rel="noopener noreferrer${t.afiliado ? " sponsored" : ""}">${t.nombre}<span class="sr"> (busca ${esc(p.n)}, se abre en otra pestaña)</span></a>`).join("")}</div>`;
  const imagen = p => `<div class="arte"><img src="img/${p.id}.webp" width="400" height="300" alt="" loading="lazy"><small class="mini">Dibujo orientativo</small></div>`;

  /* ---------- La laptop en 3D responde a lo que marcan ---------- */
  const PARTES = { izq: [["so", "Pantalla"], ["uso", "Teclado"], ["precio", "Precio"]], der: [["extra", "Puertos"], ["donde", "Batería"]] };
  const modelo = r => ({ pulg: r.donde === "mochila" ? 14 : 16, so: r.so, tactil: r.extra.includes("tactil"), num: r.extra.includes("numerico") ? "marcado" : false, lector: r.extra.includes("lector"), ram: r.extra.includes("ram"), gruesa: r.uso === "juegos", oscuro: r.uso === "juegos", color: r.uso === "juegos" ? "#5B6472" : "#A9B4C4", precio: r.precio === "libre" ? ["PRECIO", "Sin tope"] : ["HASTA", M.usd(M.TOPE[r.precio])] });
  const vista3d = () => E.paso === "extra" && E.r.extra.includes("ram") ? "ram" : E.paso === "extra" && E.r.extra.includes("numerico") && !E.r.extra.includes("lector") ? "uso" : E.paso;

  /* ---------- Pantallas ---------- */
  const PRE = [
    { t: "Para la universidad", d: "Hasta $900, en la mochila todos los días.", r: { uso: "estudio", precio: "900", donde: "mochila" } },
    { t: "Gastar menos de $400", d: "Qué se puede esperar y qué no.", r: { uso: "estudio", precio: "400" } },
    { t: "Para jugar", d: "Con tarjeta gráfica, hasta $1,300.", r: { uso: "juegos", precio: "1300" } },
    { t: "Para mis padres o abuelos", d: "Pantalla que se vea bien, hasta $600.", r: { uso: "mayor", precio: "600" } }
  ];
  const DESCARTA = ["uso", "precio", "donde", "so", "extra"];
  function panelHTML() {
    const i = PREG.findIndex(q => q.k === E.paso), q = PREG[i], s = M.elegir(E.r);
    const quedan = v => { const r = q.multi ? { ...E.r, extra: E.r.extra.includes(v) ? E.r.extra : [...E.r.extra, v] } : { ...E.r, [q.k]: v }, n = M.elegir(r).total; return `<small class="q${n ? "" : " cero"}">${n === 1 ? "Queda 1" : n ? `Quedan ${n}` : "No queda ninguna"}</small>`; };
    return `<div class="pasos" role="group" aria-label="Preguntas">${PREG.map(x => `<button type="button" data-a="paso" data-k="${x.k}" id="p-${x.k}" aria-pressed="${x.k === q.k}">${x.c === "Batería" ? "Dónde" : x.c}${E.hechas.includes(x.k) ? '<span aria-hidden="true"> ✓</span><span class="sr"> (respondida)</span>' : ""}</button>`).join("")}</div>
      <fieldset class="preg"><legend>${q.t}</legend><p class="mini">${q.ay}</p>
      <div class="ops${q.multi ? " multi" : ""}">${q.o.map(([v, n, d]) => `<label><input type="${q.multi ? "checkbox" : "radio"}" id="x-${q.k}-${v}" name="x-${q.k}" data-x="${q.k}" value="${v}"${(q.multi ? E.r[q.k].includes(v) : E.r[q.k] === v) ? " checked" : ""}><span><b>${n}</b>${d ? `<small>${d}</small>` : ""}${DESCARTA.includes(q.k) ? quedan(v) : ""}</span></label>`).join("")}</div></fieldset>
      <div class="actions">${i < PREG.length - 1 ? `<button type="button" class="btn b2" data-a="paso" data-k="${PREG[i + 1].k}" id="sig">Siguiente: ${PREG[i + 1].c === "Batería" ? "dónde la usan" : min(PREG[i + 1].c)}</button>` : ""}<button type="button" class="btn btn-primary" data-a="ver" id="verx">Ver mis opciones</button></div>
      <div class="vivo"><p>${s.total ? `<b>${s.total}</b> de ${D.laptops.length} ${s.total === 1 ? "cumple" : "cumplen"}. ${s.total === 1 ? "Es esta:" : "Las que más les convienen:"}` : "Ninguna cumple con todo. Toquen “Ver mis opciones” para saber qué respuesta cambiar."}</p><div>${s.picks.map(x => `<button type="button" data-a="ficha" data-id="${x.p.id}" id="m-${x.p.id}"><img src="img/${x.p.id}.webp" width="60" height="45" alt=""><span><b>${esc(x.p.n)}</b><small>${M.usd(x.p.visto.p)}</small></span></button>`).join("")}</div></div>`;
  }
  let expl;
  function explorar(mover) {
    $("#panel").innerHTML = panelHTML();
    expl.poner(modelo(E.r)); expl.marcar(E.paso);
    expl.textos(Object.fromEntries(PREG.map(q => [q.k, q.multi ? (E.r.extra.length ? E.r.extra.length + (E.r.extra.length === 1 ? " extra" : " extras") : "") : E.hechas.includes(q.k) ? q.o.find(o => o[0] === E.r[q.k])[1].replace("En la mochila todos los días", "En la mochila").replace("Siempre en la mesa", "En la mesa") : ""])));
    if (mover) expl.ver(vista3d());
  }
  function irPaso(k) {
    E.paso = k; explorar(true); const a = $("#panel fieldset"), r = a.getBoundingClientRect();
    if (r.top > innerHeight - 160) a.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }

  const nivel = n => D.laptops.filter(p => p.perf === n).map(p => p.cpu).filter((c, i, l) => l.indexOf(c) === i).join(", ");
  function dudas() {
    return `<section class="ar-sec alt" id="dudas"><div class="ar-wrap faq"><h2>Antes de comprar</h2>
      <details><summary>¿Conviene esperar?</summary><p>Si la suya funciona, esperar unas semanas puede ayudar. El CES 2027 va del 6 al 9 de enero en Las Vegas, y AMD, Intel y ASUS tienen presentaciones el 5 de enero, según ${link("https://www.theshortcut.com/p/ces", "The Shortcut")}. Lo que se anuncia ahí suele tardar semanas o meses en llegar a las tiendas.</p><p>No cuenten con una bajada rápida. Para el primer trimestre de 2027, TrendForce prevé que los contratos de memoria RAM para PC suban solo un poco y que los de NAND, la memoria de los SSD, bajen entre 3 y 8%, ${link("https://www.trendforce.com/presscenter/news/20261229-13376.html", "según su informe del 29 de diciembre de 2026")}. Es una previsión sobre contratos entre empresas, no un precio de tienda. ${link("https://www.windowscentral.com/hardware/laptops/ram-prices-ces-pcs-value-over-ai", "Windows Central")} advierte que ese cambio no llega directo a las tiendas.</p><p>Si la necesitan ya y ven una rebaja de las de esta lista, esperar no garantiza nada mejor. Esta respuesta se actualizará después de la feria.</p></details>
      <details><summary>¿Alcanza con 8 GB de RAM?</summary><p>En un Chromebook, sí para clases, documentos y video. En una Mac alcanza para lo básico. En Windows no recomendamos comprar hoy una laptop de 8 GB: queda justa desde el primer día. Si además va soldada, no se puede ampliar nunca. Por eso aquí aparece siempre como punto débil.</p></details>
      <details><summary>¿Qué es RAM soldada?</summary><p>Que la memoria está pegada a la placa y no se cambia. La mayoría de las laptops delgadas la traen así. En esta lista se puede ampliar en ${D.laptops.filter(M.ampliable).length} de ${D.laptops.length}. Si va soldada, compren desde el inicio la cantidad que van a necesitar en 4 o 5 años.</p></details>
      <details><summary>¿Qué pasa con las laptops Snapdragon?</summary><p>Duran muchas horas con batería y cuestan menos. Usan otro tipo de procesador (ARM). Windows adapta la mayoría de los programas, pero fallan algunos: controladores de impresoras viejas, ciertas VPN, programas de examen y muchos juegos. Pregunten en la escuela o el trabajo antes de comprar.</p></details>
      <details><summary>¿Se pueden comparar las horas de batería?</summary><p>Solo entre pruebas del mismo medio. Tom's Guide y Tom's Hardware navegan por wifi a 150 nits; Notebookcheck, PCWorld y Ultrabookreview usan otros métodos. Cada ficha dice quién la midió. Sirven para ordenar, no para prometer cuánto les va a durar.</p></details>
      <details><summary>¿Los precios están al día?</summary><p>No cambian solos. Cada uno lleva la tienda y el día en que se vio, y la mayoría son rebajas de fin de año que pueden terminar en cualquier momento. Todos son de Estados Unidos, en dólares y sin impuestos. El que vale es el que vean en la tienda.</p></details>
      <details><summary>¿Cómo se decide el orden?</summary><p>Primero se descarta: cada uso tiene un mínimo de RAM, espacio y procesador, y ninguna laptop que no llegue aparece como opción, aunque sea barata. Después se ordena lo que queda según su uso: potencia, batería, peso, brillo, tamaño y precio. Los mínimos y el nivel del procesador, de 1 a 5, son criterios propios de OC²Tech.</p><p>Nivel 2: ${nivel(2)}. Nivel 2.5: ${nivel(2.5)}. Nivel 3: ${nivel(3)}. Nivel 3.5: ${nivel(3.5)}. Nivel 4: ${nivel(4)}. Nivel 4.5: ${nivel(4.5)}. Nivel 5: ${nivel(5)}.</p><p>Ninguna marca paga por aparecer.</p></details>
      <details><summary>¿Por qué falta tal modelo?</summary><p>Para entrar hacen falta 2 cosas: la ficha oficial y una prueba independiente. Sin las 2, se queda fuera. Tampoco están las Googlebook, porque usan un sistema nuevo que esta guía todavía no pregunta.</p></details>
      <details><summary>¿Qué guarda esta página?</summary><p>Lo que marcaron y si prefieren verla sin 3D. Se queda en este navegador y OC²Tech no puede verlo. “Borrar mis respuestas” lo elimina.</p><p><button type="button" class="b2" data-a="cero">Borrar mis respuestas</button></p></details>
      <details><summary>¿De dónde salen los datos?</summary><p>De la ficha oficial, la prueba y el precio enlazados en cada laptop, consultados el ${D.revisado}. Además:</p><ul>${D.fuentes.map(([t, u]) => `<li>${link(u, t)}</li>`).join("")}</ul></details>
    </div></section>`;
  }
  function vInicio() {
    return `<section class="ar-hero"><div class="ar-wrap">
      <div class="tit"><h1>Qué laptop les conviene</h1><p>Toquen la pantalla, el teclado, los puertos o la batería y respondan. De ${D.laptops.length} laptops salen hasta 3, con sus puntos débiles. <a href="#perfil">Prefiero responder en una lista</a></p>${guardado()}</div>
      <div class="expl"><div data-hueco="expl"></div><div id="panel" class="panel"></div></div>
      </div></section>
    <section class="ar-sec"><div class="ar-wrap"><h2>Ir directo a una respuesta</h2><p class="intro">Después pueden cambiar cualquier pregunta.</p>
      <div class="pre">${PRE.map((x, i) => `<button type="button" data-a="pre" data-i="${i}"><b>${x.t}</b><span>${x.d}</span></button>`).join("")}</div></div></section>${dudas()}`;
  }
  function vPerfil() {
    return `<section class="ar-sec"><div class="ar-wrap"><h1>Una laptop según su uso</h1><p class="intro">Son 5 preguntas. Si algo les da igual, dejen la opción marcada.</p>${guardado()}
      <form id="fperfil">${PREG.map(q => `<fieldset><legend>${q.t}</legend><p class="mini">${q.ay}</p><div class="ops${q.multi ? " multi" : ""}">${q.o.map(([v, n, d]) => `<label><input type="${q.multi ? "checkbox" : "radio"}" id="q-${q.k}-${v}" name="${q.k}" value="${v}"${(q.multi ? E.r[q.k].includes(v) : E.r[q.k] === v) ? " checked" : ""}><span><b>${n}</b>${d ? `<small>${d}</small>` : ""}</span></label>`).join("")}</div></fieldset>`).join("")}
      <button class="btn btn-primary" type="submit" id="ver">Ver mis opciones</button></form>
      <div id="res">${E.visto ? resHTML() : ""}</div></div></section>`;
  }
  const lista = (t, l, c = "") => `<div${c}><h4>${t}</h4><ul>${l.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>`;
  function pick(x, i) {
    const p = x.p;
    return `<article class="pick${i === 0 ? " uno" : ""}">${imagen(p)}<div>
      <p class="rol">${x.rol}</p><h3>${esc(p.n)}</h3>${precio(p)}
      <div class="porque">${lista("Por qué", M.razones(p, E.r))}${lista("Puntos débiles", M.peros(p, E.r), ' class="cede"')}</div>
      ${dl(FICHA(p).filter(f => CORTA.includes(f[0])))}${tiendas(p)}${fuentes(p)}</div></article>`;
  }
  function usadaHTML(r) {
    const l = D.usadas.filter(u => r.so === "libre" || u.so === r.so), so = r.so === "libre" ? "Windows" : r.so;
    return `<div class="panelito usada"><h3>Una reacondicionada con garantía</h3><p>Con ese presupuesto suele rendir más que una nueva que se queda corta. Pidan esto:</p><ul><li>Como mínimo, ${esc(M.textoMin(r.uso, so))}</li>${so === "Windows" ? "<li>Que use Windows 11 de fábrica o esté en la lista oficial de compatibles.</li>" : so === "macOS" ? "<li>Con chip M1 o más nuevo, no Intel.</li>" : "<li>Revisen hasta qué año recibe actualizaciones: cada Chromebook tiene una fecha límite.</li>"}<li>Garantía por escrito de 90 días o más y devolución sin costo.</li><li>Batería revisada o cambiada.</li></ul>
      ${l.map(u => `<p>${link(u.url, u.n)}. ${esc(u.d)}</p>`).join("")}</div>`;
  }
  function resHTML() {
    const s = M.elegir(E.r), r = E.r;
    let h = `<h2 id="h-res" tabindex="-1">${s.total ? "Sus opciones" : "Ninguna laptop cumple con todo"}</h2>`;
    if (s.total) h += `<p class="resumen">${s.total === 1 ? "Una sola laptop de la lista cumple" : `${s.total} de ${D.laptops.length} laptops cumplen`} con lo que pidieron.</p>`;
    else h += `<div class="panelito">${s.imposible ? `<p>${esc(s.imposible)}</p>` : ""}<p>${s.cambios[0].dos ? "Hay que cambiar más de una respuesta. Lo más corto:" : s.cambios.length > 1 ? "Alcanza con cambiar una de estas respuestas:" : "Alcanza con cambiar esta respuesta:"}</p>${s.cambios.map((c, i) => `<button type="button" class="b2" data-a="soltar" data-i="${i}">${esc(c.t)} (${c.n === 1 ? "queda 1" : `quedan ${c.n}`}, desde ${M.usd(c.desde.visto.p)})</button>`).join("")}</div>${s.usada ? usadaHTML(r) : ""}`;
    h += `<p class="minimo"><b>Quizás no tengan que comprar nada.</b> Si la que ya tienen llega al mínimo para ${M.MIN[r.uso].n}, pueden seguir con ella: ${esc(M.textoMin(r.uso, r.so))} Antes de pagar, reinicien, liberen espacio e instalen las actualizaciones. Si solo falla la batería, cambiarla cuesta menos que una laptop nueva.</p>`;
    h += s.picks.map(pick).join("");
    return h + `<div class="actions">${s.picks.length > 1 ? '<button type="button" class="btn btn-primary" data-a="compres">Compararlas lado a lado</button>' : ""}<button type="button" class="btn b2" data-a="compartir">Copiar enlace de este resultado</button><button type="button" class="btn b2" data-a="cero">Borrar mis respuestas</button></div>
      <p class="mini" style="margin-top:20px">Datos revisados el ${D.revisado}. Una misma laptop se vende con distinta RAM y espacio: confirmen los números en la tienda antes de pagar.${D.tiendas.some(t => t.afiliado) ? " Algunos enlaces son de afiliado: OC²Tech puede recibir una comisión sin costo adicional para ustedes." : ""}</p>`;
  }

  /* ---------- Todas las laptops ---------- */
  const rango = p => p.visto.p <= 400 ? "Hasta $400" : p.visto.p <= 600 ? "$401 a $600" : p.visto.p <= 900 ? "$601 a $900" : p.visto.p <= 1300 ? "$901 a $1,300" : "Más de $1,300";
  const FILTRO = {
    Sistema: [["Windows", "macOS", "ChromeOS"], (p, v) => p.so === v],
    "Precio visto": [["Hasta $400", "$401 a $600", "$601 a $900", "$901 a $1,300", "Más de $1,300"], (p, v) => rango(p) === v],
    Pantalla: [["13 a 14 pulgadas", "15 a 16 pulgadas"], (p, v) => v[1] === "3" ? p.pulg < 15 : p.pulg >= 15],
    "Que tenga": [["Tarjeta gráfica dedicada", ...M.EXTRAS.map(x => x.n)], (p, v) => v === "Tarjeta gráfica dedicada" ? p.gpu > 0 : !!M.EXTRAS.find(x => x.n === v).ok(p), true]
  };
  const ORDEN = { precio: ["Menor precio visto", (a, b) => a.visto.p - b.visto.p], caro: ["Mayor precio visto", (a, b) => b.visto.p - a.visto.p], bat: ["Más batería medida", (a, b) => (b.h || 0) - (a.h || 0)], peso: ["Más ligera", (a, b) => a.lb - b.lb], luz: ["Pantalla más brillante", (a, b) => (b.nits || 0) - (a.nits || 0)] };
  function vTodos() {
    const n = Object.values(E.f).flat().length;
    return `<section class="ar-sec"><div class="ar-wrap"><h1>Todas las laptops</h1><p class="intro">${D.laptops.length} modelos que se venden en Estados Unidos. Marquen hasta 3 para compararlos.</p><div class="lista">
      <aside class="fpanel" aria-label="Filtros"><details class="fgrupos"${E.fab || matchMedia("(min-width:900px)").matches ? " open" : ""}><summary>Filtros${n ? ` (${n})` : ""}</summary>${Object.entries(FILTRO).map(([t, [vs]], a) => `<fieldset><legend>${t}</legend>${vs.map((v, i) => `<label><input type="checkbox" id="f-${a}-${i}" data-f="${t}" value="${esc(v)}"${(E.f[t] || []).includes(v) ? " checked" : ""}> ${v}</label>`).join("")}</fieldset>`).join("")}${n ? '<button type="button" class="lk" data-a="limpiaf" id="limpiaf">Quitar filtros</button>' : ""}</details></aside>
      <div><div class="buscar"><label class="sr" for="busca">Buscar</label><input id="busca" type="search" placeholder="Buscar por nombre o procesador" value="${esc(E.busca)}"><label class="sr" for="orden">Ordenar</label><select id="orden">${Object.entries(ORDEN).map(([k, [t]]) => `<option value="${k}"${E.orden === k ? " selected" : ""}>${t}</option>`).join("")}</select></div>
      <div id="tabla">${tablaHTML()}</div></div></div></div></section>`;
  }
  function tablaHTML() {
    const q = E.busca.toLowerCase().split(/\s+/).filter(Boolean);
    const v = D.laptops.filter(p => q.every(w => `${p.n} ${p.cpu}`.toLowerCase().includes(w)) && Object.entries(E.f).every(([t, l]) => !l.length || (FILTRO[t][2] ? l.every(x => FILTRO[t][1](p, x)) : l.some(x => FILTRO[t][1](p, x))))).sort(ORDEN[E.orden][1]);
    return `<p class="cuenta" role="status">${v.length === 1 ? "1 laptop" : v.length + " laptops"}</p>${v.map(p => `<article class="prod">${imagen(p)}<div><h2 class="h3">${esc(p.n)}</h2>${precio(p)}<p class="uso">${esc(p.bien)}</p>${dl(FICHA(p).filter(f => CORTA.includes(f[0])))}
      <details><summary>Puntos débiles, tiendas y fuentes</summary><div class="porque">${lista("Puntos débiles", M.peros(p), ' class="cede"')}</div>${tiendas(p)}${fuentes(p)}</details>
      <label class="cmp"><input type="checkbox" id="c-${p.id}" data-cmp="${p.id}"${E.comp.includes(p.id) ? " checked" : ""}${E.comp.length >= 3 && !E.comp.includes(p.id) ? " disabled" : ""}> Comparar<span class="sr"> ${esc(p.n)}</span></label></div></article>`).join("") || '<p class="vacio">Ninguna laptop cumple con esos filtros. Quiten alguno.</p>'}
      ${E.comp.length ? `<div class="compbar"><span>${E.comp.length} de 3</span><button type="button" class="b2" data-a="comparar" id="comparar"${E.comp.length < 2 ? " disabled" : ""}>Comparar</button><button type="button" class="lk" data-a="nocomp" id="nocomp">Vaciar</button></div>` : ""}`;
  }
  const abrir = (t, h) => { const d = $("#dialogo"); d.setAttribute("aria-label", t); d.innerHTML = `<div class="dh"><h2>${esc(t)}</h2><button type="button" class="x" data-a="cerrar" aria-label="Cerrar">×</button></div>${h}`; if (!d.open) d.showModal(); d.scrollTop = 0; };
  function comparar(ids) {
    const ps = ids.map(M.lap), fs = ps.map(FICHA);
    abrir("Comparar laptops", `<div class="tabla" tabindex="0" role="region" aria-label="Tabla comparativa"><table><thead><tr><td></td>${ps.map(p => `<th scope="col"><img src="img/${p.id}.webp" width="400" height="300" alt="">${esc(p.n)}</th>`).join("")}</tr></thead><tbody>
      <tr class="dif"><th scope="row">Precio visto</th>${ps.map(p => `<td>${M.usd(p.visto.p)}, ${esc(p.visto.t)}, ${p.visto.f}</td>`).join("")}</tr><tr><th scope="row">Precio de lista</th>${ps.map(p => `<td>${M.usd(p.lista)}</td>`).join("")}</tr>
      ${fs[0].map(([k], i) => { const v = fs.map(f => f[i][1]); return `<tr${new Set(v).size > 1 ? ' class="dif"' : ""}><th scope="row">${k}</th>${v.map(x => `<td>${esc(x)}</td>`).join("")}</tr>`; }).join("")}
      <tr><th scope="row">Quién midió la batería</th>${ps.map(p => `<td>${p.h === null ? "Sin dato" : link(p.prueba.url, p.prueba.m)}</td>`).join("")}</tr><tr><th scope="row">Puntos débiles</th>${ps.map(p => `<td>${M.peros(p).map(esc).join("<br><br>")}</td>`).join("")}</tr></tbody></table></div><p class="mini">En negrita, lo que cambia entre ellas.</p>`);
  }
  const ficha = p => abrir(p.n, `${precio(p)}<div class="porque">${lista("Por qué", M.razones(p, E.r))}${lista("Puntos débiles", M.peros(p, E.r), ' class="cede"')}</div>${dl(FICHA(p))}${tiendas(p)}${fuentes(p)}`);

  /* ---------- Dibujar y navegar ---------- */
  const VISTAS = { inicio: vInicio, perfil: vPerfil, todos: vTodos };
  let vista = "inicio", reloj;
  function montar() {
    const h = $("#vista").querySelector('[data-hueco="expl"]'); if (!h) return;
    expl = expl || new T3.Explorador({ partes: PARTES, alTocar: irPaso }); h.replaceWith(expl.el); explorar();
  }
  const subir = () => window.scrollTo({ top: 0, behavior: "instant" });
  function pintar(foco) {
    const id = foco || (document.activeElement && document.activeElement.id);
    $("#vista").innerHTML = `<p class="pais"><span class="ar-wrap"><b>Modelos y precios de Estados Unidos.</b> Datos revisados el ${D.revisado}.</span></p>` + VISTAS[vista](); montar();
    document.querySelectorAll(".cab-propio a").forEach(x => x.getAttribute("href") === "#" + vista ? x.setAttribute("aria-current", "page") : x.removeAttribute("aria-current"));
    if (id) { const e = document.getElementById(id); if (e && e !== document.activeElement) e.focus({ preventScroll: true }); }
    guardar();
  }
  function resultado() {
    E.visto = true;
    if (vista === "perfil") history.replaceState(null, "", "#perfil"); else { vista = "perfil"; history.pushState(null, "", "#perfil"); }
    pintar("h-res"); $("#h-res").scrollIntoView({ behavior: "instant" });
  }
  /* Enlace compartido: #lap-uso-precio-donde-so-extras */
  const codigo = r => "lap-" + PREG.map(q => q.multi ? r[q.k].join("-") : r[q.k]).filter(Boolean).join("-");
  function ruta() {
    const h = location.hash.slice(1);
    if (h.startsWith("lap-")) {
      const v = h.split("-").slice(1), r = {};
      PREG.forEach((q, i) => { r[q.k] = q.multi ? [...new Set(v.slice(i))] : v[i]; });
      if (valido(r)) { E.r = r; E.hechas = PREG.map(q => q.k); vista = "perfil"; return resultado(); }
    }
    vista = VISTAS[h] ? h : "inicio"; pintar(); if (h === "dudas") $("#dudas").scrollIntoView({ behavior: "instant" }); else subir();
  }
  function avisar(t) { $("#aviso").innerHTML = `<p>${esc(t)}</p>`; clearTimeout(reloj); reloj = setTimeout(() => $("#aviso").innerHTML = "", 4000); }
  function copiar(t, ok) {
    const plan = () => { const x = document.createElement("textarea"); x.value = t; document.body.append(x); x.select(); let r = false; try { r = document.execCommand("copy"); } catch (e) { /* sin permiso */ } x.remove(); avisar(r ? ok : "El navegador no permitió copiar."); };
    navigator.clipboard ? navigator.clipboard.writeText(t).then(() => avisar(ok), plan) : plan();
  }

  document.addEventListener("click", ev => {
    const b = ev.target.closest("[data-a]"); if (!b) return;
    const ac = {
      pre() { E.r = { ...BASE, extra: [], ...PRE[b.dataset.i].r }; E.hechas = Object.keys(PRE[b.dataset.i].r); resultado(); },
      soltar() { E.r = { ...E.r, ...M.elegir(E.r).cambios[b.dataset.i].sin }; resultado(); },
      paso() { irPaso(b.dataset.k); if (b.id !== "sig") $("#p-" + b.dataset.k).focus({ preventScroll: true }); else { const o = $("#panel .ops input:checked") || $("#panel .ops input"); o.focus({ preventScroll: true }); } },
      ver() { resultado(); }, ficha() { ficha(M.lap(b.dataset.id)); },
      cero() { E.r = { ...BASE, extra: [] }; E.visto = false; E.hechas = []; E.comp = []; E.paso = "uso"; T3.Explorador.olvidar(); if (vista === "perfil") { vista = "inicio"; history.pushState(null, "", "#inicio"); } pintar(); subir(); if (expl) expl.ver("inicio"); avisar("Respuestas borradas."); },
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
      const k = t.dataset.x, id = t.id; E.r[k] = t.type === "checkbox" ? PREG.find(q => q.k === k).o.map(o => o[0]).filter(v => document.getElementById(`x-${k}-${v}`).checked) : t.value;
      if (!E.hechas.includes(k)) E.hechas.push(k);
      explorar(true); document.getElementById(id).focus({ preventScroll: true }); guardar();
    } else if (t.closest("#fperfil")) {
      E.r[t.name] = t.type === "checkbox" ? PREG.find(q => q.k === t.name).o.map(o => o[0]).filter(v => document.getElementById(`q-${t.name}-${v}`).checked) : t.value;
      if (!E.hechas.includes(t.name)) E.hechas.push(t.name);
      if (E.visto) $("#res").innerHTML = resHTML();
      guardar();
    } else if (t.id === "orden") { E.orden = t.value; $("#tabla").innerHTML = tablaHTML(); }
    else if (t.dataset.f) { const l = E.f[t.dataset.f] || []; E.f[t.dataset.f] = t.checked ? [...l, t.value] : l.filter(x => x !== t.value); E.fab = true; pintar(); }
    else if (t.dataset.cmp) { const id = t.id; E.comp = t.checked ? [...E.comp, t.dataset.cmp] : E.comp.filter(x => x !== t.dataset.cmp); $("#tabla").innerHTML = tablaHTML(); document.getElementById(id).focus({ preventScroll: true }); }
  });
  document.addEventListener("input", ev => { if (ev.target.id === "busca") { E.busca = ev.target.value; $("#tabla").innerHTML = tablaHTML(); } });
  window.addEventListener("hashchange", ruta);
  ruta();
})();

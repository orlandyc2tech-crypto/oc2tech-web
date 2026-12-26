/* Pantallas de "¿Por qué carga lento?". Datos en datos.js, reglas en motor.js y 3D en cadena3d.js. */
(function () {
  const D = window.CD, M = window.CDM, $ = s => document.querySelector(s);
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const suave = () => matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";

  /* ---------- Estado, guardado solo en este navegador ---------- */
  const CLAVE = "oc2carga";
  const nuevo = () => ({ tipo: "telefono", equipo: "", wEquipo: null, puerto: "", w: null, sistema: null, cable: "", gbps: "", base: "", situ: [], peligro: [], plano: false });
  let E = nuevo(), paso = "equipo";
  try {
    const g = window.GUARDADO.leer(CLAVE), va = (x, l, no) => l.includes(x) ? x : no, w = x => typeof x === "number" && x > 0 && x <= 300 ? x : null;
    if (g && typeof g === "object") {
      E.tipo = va(g.tipo, D.tipos.map(t => t[0]), "telefono");
      E.equipo = va(g.equipo, D.equipos.filter(e => e.tipo === E.tipo).map(e => e.id).concat("otro"), "");
      E.wEquipo = w(g.wEquipo); E.puerto = va(g.puerto, ["a", "c"], ""); E.w = g.w === "nose" ? "nose" : w(g.w); E.sistema = va(g.sistema, ["si", "no", "nose"], null);
      E.cable = va(g.cable, D.cables.map(c => c.id), ""); E.gbps = va(g.gbps, D.gbps.map(x => x[0]), ""); E.base = va(g.base, D.bases.map(x => x[0]), "");
      E.situ = D.situaciones.map(s => s[0]).filter(s => Array.isArray(g.situ) && g.situ.includes(s)); E.plano = g.plano === true;
      /* Las señales de peligro no se guardan: cada visita empieza de cero */
    }
  } catch (e) { /* sin almacenamiento, funciona igual */ }
  const guardar = () => { try { const { peligro, ...g } = E; localStorage.setItem(CLAVE, JSON.stringify(g)); } catch (e) {} };
  /* El aviso se decide al entrar y al empezar de cero, nunca en medio de una respuesta: movería lo que están tocando */
  const guardado = () => { $("#guardado").innerHTML = JSON.stringify({ ...E, peligro: [], plano: false }) !== JSON.stringify(nuevo()) ? window.GUARDADO.linea("borrar", "enlace") : ""; };

  let reloj;
  function avisar(t) { $("#aviso").innerHTML = `<p>${esc(t)}</p>`; clearTimeout(reloj); reloj = setTimeout(() => $("#aviso").innerHTML = "", 4000); }
  function copiar(t, ok) {
    const plan = () => { const x = document.createElement("textarea"); x.value = t; document.body.append(x); x.select(); let r = false; try { r = document.execCommand("copy"); } catch (e) {} x.remove(); avisar(r ? ok : "El navegador no permitió copiar."); };
    navigator.clipboard ? navigator.clipboard.writeText(t).then(() => avisar(ok), plan) : plan();
  }

  /* ---------- Pasos ---------- */
  const PASOS = [["equipo", "Equipo"], ["cargador", "Cargador"], ["cable", "Cable"], ["situacion", "Situación"]];
  const listo = k => k === "situacion" ? E.situ.length > 0 || E.peligro.length > 0 : !M.faltan(E).includes(k);
  function pintarTabs() {
    $("#tabs").innerHTML = PASOS.map(([k, n], i) => `<button type="button" role="tab" id="t-${k}" aria-controls="panel" aria-selected="${k === paso}" tabindex="${k === paso ? 0 : -1}"><i aria-hidden="true">${listo(k) ? "✓" : i + 1}</i>${n}${listo(k) ? '<span class="oculto">, listo</span>' : ""}</button>`).join("");
    $("#panel").setAttribute("aria-labelledby", "t-" + paso);
  }
  function ir(k, foco) { paso = k; pintarTabs(); pintarPanel(); if (foco) $("#panel").focus({ preventScroll: true }); }

  const chips = (n, ops, sel, nombre) => `<fieldset><legend>${n}</legend><div class="ch">${ops.map(([v, t, d]) => `<label><input type="radio" name="${nombre}" value="${v}"${String(sel) === String(v) ? " checked" : ""}><span>${t}${d ? `<small>${d}</small>` : ""}</span></label>`).join("")}</div></fieldset>`;
  const casillas = (n, ops, sel, nombre, c = "") => `<fieldset class="${c}"><legend>${n}</legend><div class="ch col">${ops.map(([v, t]) => `<label><input type="checkbox" name="${nombre}" value="${v}"${sel.includes(v) ? " checked" : ""}><span>${t}</span></label>`).join("")}</div></fieldset>`;
  const sig = k => `<div class="botones"><button type="button" class="btn btn-primary" data-ir="${k}">${k === "resultado" ? "Ver el resultado" : "Seguir"}</button></div>`;

  /* La etiqueta de un cargador, con la línea que importa marcada */
  const ETIQUETA = `<svg class="etiqueta-c" viewBox="0 0 320 132" role="img" aria-label="Etiqueta de un cargador. La línea que importa es la de salida, u output: ahí el número más alto es 20 voltios por 2.25 amperios, 45 vatios. Más abajo dice PPS, 3.3-21 voltios.">
    <rect x="1.5" y="1.5" width="317" height="129" rx="10"/><text x="16" y="26">Entrada / Input: 100-240 V~ 1.2 A</text><text x="16" y="50" class="m">Salida / Output:</text><text x="16" y="70">5 V⎓3 A · 9 V⎓3 A · 15 V⎓3 A</text>
    <rect x="12" y="78" width="148" height="22" rx="4" class="on"/><text x="18" y="94" class="s">20 V⎓2.25 A = 45 W</text><rect x="12" y="104" width="170" height="20" rx="4" class="az"/><text x="18" y="119" class="t2">PPS: 3.3-21 V⎓3 A</text><text x="172" y="94" class="m">Los vatios</text><text x="194" y="119" class="m">El sistema PPS</text></svg>`;
  const PUERTOS = { a: '<svg viewBox="0 0 60 26" aria-hidden="true"><rect x="8" y="3" width="44" height="20" rx="2"/><rect class="l" x="13" y="7" width="34" height="6"/></svg>', c: '<svg viewBox="0 0 60 26" aria-hidden="true"><rect x="12" y="6" width="36" height="14" rx="7"/><rect class="l" x="20" y="11.5" width="20" height="3" rx="1.5"/></svg>' };

  function pintarPanel() {
    const e = M.equipo(E); let h = "";
    if (paso === "equipo") {
      const l = D.equipos.filter(x => x.tipo === E.tipo), marcas = [...new Set(l.map(x => x.marca))];
      h = chips("¿Qué están cargando?", D.tipos, E.tipo, "tipo") +
        `<label class="campo">Modelo<select name="equipo" id="s-equipo"><option value="">Elijan el modelo</option>${marcas.map(m => `<optgroup label="${m}">${l.filter(x => x.marca === m).map(x => `<option value="${x.id}"${E.equipo === x.id ? " selected" : ""}>${esc(x.n)}</option>`).join("")}</optgroup>`).join("")}<option value="otro"${E.equipo === "otro" ? " selected" : ""}>Otro modelo</option></select></label>` +
        (E.equipo === "otro" && E.tipo !== "audifonos" ? `<label class="campo">Vatios que acepta, según su ficha<input type="number" inputmode="decimal" name="wEquipo" min="1" max="300" step="0.5" value="${E.wEquipo || ""}"></label><p class="nota">Si no lo saben, déjenlo vacío.</p>` : e ? `<p class="nota">${dato(e)}</p>` : "") + sig("cargador");
    }
    if (paso === "cargador") {
      const q = M.preguntaSistema(E), raro = typeof E.w === "number" && !D.vatios.includes(E.w);
      h = `<fieldset><legend>¿Qué puerto tiene el cargador?</legend><div class="ch dos">${[["a", "USB-A", "Rectangular"], ["c", "USB-C", "Ovalado"]].map(([v, t, d]) => `<label><input type="radio" name="puerto" value="${v}"${E.puerto === v ? " checked" : ""}><span class="pt">${PUERTOS[v]}<span>${t}<small>${d}</small></span></span></label>`).join("")}</div></fieldset>` +
        `<label class="campo">Vatios que dice la etiqueta<select name="w"><option value="">Elijan los vatios</option>${(raro ? D.vatios.concat(E.w).sort((a, b) => a - b) : D.vatios).map(v => `<option value="${v}"${E.w === v ? " selected" : ""}>${v} W</option>`).join("")}<option value="nose"${E.w === "nose" ? " selected" : ""}>No lo encuentro</option></select></label>` +
        (q ? chips(q.n, q.ops, E.sistema, "sistema") + `<p class="nota">${q.d}</p>` : "") +
        `<details class="ayuda"${E.w === "nose" ? " open" : ""}><summary>Dónde se lee</summary>${ETIQUETA}<p>Está en letra pequeña, en el cuerpo del cargador. Si solo dice voltios y amperios, usen la línea más alta:</p><div class="vxa"><label>Voltios<input type="number" inputmode="decimal" id="vv" min="1" max="50" step="0.1"></label><label>Amperios<input type="number" inputmode="decimal" id="aa" min="0.1" max="10" step="0.05"></label><button type="button" class="b2" id="usar" disabled>Usar</button></div></details>` + sig("cable");
    }
    if (paso === "cable") {
      const l = M.cables(E), c = D.cables.find(x => x.id === E.cable);
      h = chips("¿Con qué lo conectan?", l.map(x => [x.id, x.n, x.d]), E.cable, "cable") + (E.puerto === "a" ? '<p class="nota">Con un cargador USB-A solo entra este tipo de cable.</p>' : !E.puerto ? '<p class="nota">Marquen antes el puerto del cargador y saldrán solo los cables que entran.</p>' : "") +
        (E.cable === "ina" ? (e && e.poco ? "" : chips("¿Qué base es?", D.bases, E.base, "base") + '<p class="nota">Lo dice debajo de la base o en su caja. El cargador del paso anterior es el que alimenta la base.</p>')
          : c && c.id !== "magsafe3" ? chips("¿El cable dice los Gbps?", c.id === "ac" ? D.gbps.slice(0, 4) : D.gbps, E.gbps, "gbps") + '<p class="nota">Eso es la velocidad para copiar archivos. No cambia la carga.</p>' : "") + sig("situacion");
    }
    if (paso === "situacion") h = casillas("¿Pasa algo de esto?", D.situaciones, E.situ, "situ") + casillas("¿Ven alguna señal de peligro?", D.peligros, E.peligro, "peligro", "pel") + '<p class="nota">Si no pasa nada, déjenlo todo vacío.</p>' + sig("resultado");
    $("#panel").innerHTML = h;
  }
  const dato = e => e.poco && !e.w ? "Sin dato oficial de vatios. Consume muy poco." : e.clase === "max" ? `Admite hasta ${M.vat(e.w)} por cable, según la marca.` : e.clase === "pide" ? `${e.marca} no publica el máximo. Pide un cargador de ${M.vat(e.w)}${e.poco ? "" : " o más para la carga rápida"}.` : e.clase === "trae" ? `Sin dato oficial del máximo. El cargador de la marca es de ${M.vat(e.w)}.` : `Sin dato oficial. Lo máximo medido son unos ${M.vat(e.w)}.`;

  /* Al cambiar una respuesta, las que dejan de tener sentido se limpian */
  function ajustar() {
    if (E.equipo !== "otro") E.wEquipo = null;
    if (E.cable && !M.cables(E).some(c => c.id === E.cable)) { E.cable = ""; E.base = ""; }
    if (!E.cable && E.puerto === "a" && M.cables(E).length === 1) E.cable = "ac";
    if (E.cable !== "ina") E.base = "";
    if (E.cable === "ac" && Number(E.gbps) > 10) E.gbps = "";
    if (!M.preguntaSistema(E)) E.sistema = null;
  }
  const VUELVE = ["tipo", "equipo", "puerto", "w", "cable"];
  $("#panel").addEventListener("change", ev => {
    const t = ev.target, k = t.name; if (!k) return;
    if (k === "situ" || k === "peligro") E[k] = t.checked ? [...E[k], t.value] : E[k].filter(x => x !== t.value);
    else if (k === "w") E.w = t.value === "nose" ? "nose" : Number(t.value) || null;
    else if (k === "wEquipo") { const v = Number(t.value); E.wEquipo = v > 0 && v <= 300 ? v : null; if (t.value && !E.wEquipo) { t.value = ""; avisar("Escriban un número entre 1 y 300."); } }
    else { E[k] = t.value; if (k === "tipo") E.equipo = ""; if (k === "puerto") E.sistema = null; }
    ajustar(); guardar();
    if (VUELVE.includes(k)) { pintarPanel(); const f = t.type === "radio" ? document.querySelector(`#panel [name="${k}"][value="${t.value}"]`) : document.querySelector(`#panel [name="${k}"]`); if (f) f.focus({ preventScroll: true }); }
    pintarTabs(); pintarResultado();
  });
  $("#panel").addEventListener("input", () => { const a = $("#vv"), b = $("#aa"), u = $("#usar"); if (!u) return; const p = M.vxa(a.value, b.value); u.disabled = !p; u.textContent = p ? `Usar ${p} W` : "Usar"; });
  document.addEventListener("click", ev => {
    const b = ev.target.closest("[data-ir]"), a = ev.target.closest("[data-a]"), t = ev.target.closest("[role=tab]");
    if (t) { ir(t.id.slice(2)); $("#t-" + paso).focus({ preventScroll: true }); }
    if (ev.target.id === "usar") { E.w = M.vxa($("#vv").value, $("#aa").value); ajustar(); guardar(); pintarPanel(); pintarTabs(); pintarResultado(); avisar(`Cargador de ${E.w} W.`); $("#panel [name=w]").focus({ preventScroll: true }); }
    if (b) {
      if (b.dataset.ir === "resultado") { $("#resultado").scrollIntoView({ behavior: suave() }); $("#h-res").focus({ preventScroll: true }); }
      else { ir(b.dataset.ir, true); if (b.closest(".escena, #res") || $("#panel").getBoundingClientRect().top < 56) $("#tabs").scrollIntoView({ behavior: suave(), block: "start" }); }
    }
    if (!a) return;
    if (a.dataset.a === "copiar") copiar(M.texto(E), "Resultado copiado.");
    if (a.dataset.a === "enlace") { const { peligro, plano, ...g } = E; copiar(window.GUARDADO.enlace(g), "Enlace copiado. Quien lo tenga verá estas respuestas."); }
    if (a.dataset.a === "borrar") { const p = E.plano; E = nuevo(); E.plano = p; try { localStorage.removeItem(CLAVE); } catch (e) {} guardado(); ir("equipo", true); pintarResultado(); $("#tabs").scrollIntoView({ behavior: suave(), block: "start" }); avisar("Respuestas borradas."); }
  });
  $("#tabs").addEventListener("keydown", ev => {
    const i = PASOS.findIndex(p => p[0] === paso), j = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: PASOS.length - 1 }[ev.key];
    if (j === undefined) return; ev.preventDefault(); ir(PASOS[(j + PASOS.length) % PASOS.length][0]); $("#t-" + paso).focus();
  });

  /* ---------- Resultado ---------- */
  const lnk = f => `<a href="${D.fuentes[f][1]}" target="_blank" rel="noopener noreferrer">${esc(D.fuentes[f][0])}</a>`;
  const NOMBRE = { equipo: "el equipo", cargador: "el cargador", cable: "el cable" };
  function pintarResultado() {
    const x = M.diagnosticar(E), c = $("#res"); pintarEslabones(x);
    if (x.estado === "peligro") {
      c.innerHTML = `<div class="peligro" role="alert"><h2 id="h-res" tabindex="-1">Dejen de usarlo ahora</h2><p>Con esa señal no hay diagnóstico que valga. Puede haber riesgo de incendio.</p><ul><li>No lo carguen ni lo enciendan.</li><li>No pinchen, doblen ni aprieten la batería.</li><li>Si pueden hacerlo sin tocar nada caliente, corten la corriente y aléjenlo de lo que pueda arder.</li><li>Llévenlo a un punto de servicio de la marca o a uno de reciclaje de baterías. No va en la basura.</li><li>Si hay humo o fuego, salgan y llamen al 911 o al número de emergencias de su país.</li></ul><p class="f">Fuente: ${lnk("epa")}.</p></div>`;
      return;
    }
    if (x.estado === "faltan") {
      c.innerHTML = `<h2 id="h-res" tabindex="-1">Su resultado</h2><p class="vacio">Falta marcar ${x.faltan.map(f => NOMBRE[f]).join(", ").replace(/, ([^,]*)$/, " y $1")}.</p><div class="botones"><button type="button" class="btn btn-primary" data-ir="${x.faltan[0]}">Completar</button></div>`;
      return;
    }
    const e = x.equipo, d = x.datos, col = x.nivel === "nada" ? "ok" : ["leve", "duda", "sindato"].includes(x.nivel) ? "cau" : "mal";
    const admite = x.ina ? (e.ina ? M.vat(e.ina) : "Sin dato") : e.w ? M.vat(e.w) + (e.clase === "trae" ? " o más" : "") : "Sin dato";
    const nAdm = e.poco ? "La marca no publica los vatios" : x.ina ? "Admite sin cable" : e.clase === "pide" ? "Cargador que pide la marca" : e.clase === "trae" ? "Cargador de la marca" : e.clase === "medido" ? "Máximo medido" : "Admite su equipo";
    const lista = (l, o) => `<${o} class="pasos">${l.map(p => `<li><b>${esc(p.t)}</b><span>${esc(p.d)}</span></li>`).join("")}</${o}>`;
    c.innerHTML = `<div class="dos-col"><div>
      <h2 id="h-res" tabindex="-1" class="${col}">${esc(x.titulo)}</h2><p class="porque">${esc(x.texto)}</p>
      ${e.poco && !e.w ? "" : `<dl class="cifras2"><div><dt>Se puede esperar</dt><dd>${x.alterna ? `${esc(M.di(x.esperada).replace(" W", ""))} o ${M.vat(x.alterna)}` : esc(M.di(x.esperada))}</dd></div><div><dt>${nAdm}</dt><dd>${admite}</dd></div></dl>`}
      ${x.prueba ? `<p class="dato">${esc(x.prueba)}</p>` : ""}
      ${x.notas.length ? `<ul class="notas">${x.notas.map(n => `<li>${esc(n)}</li>`).join("")}</ul>` : ""}
    </div><div>
      <h3>Qué cambiar</h3>
      ${x.gratis.length ? `<p class="grupo">Gratis</p>${lista(x.gratis, "ol")}` : ""}
      ${x.compras.length ? `<p class="grupo">Si quieren comprar</p>${lista(x.compras, "ol")}` : x.noCompren ? '<p class="nada">No compren nada.</p>' : ""}
      <h3>Para copiar archivos</h3>
      ${d.nada ? `<p>${d.nada}</p>` : `<p><b>${d.vel}</b>${d.supuesto ? ", lo más probable si el cable no dice los Gbps" : ""}. Copiar 100 GB tomaría ${d.tiempo} en el mejor de los casos. Si el puerto del equipo es más lento, manda el puerto.</p>`}
      <p><a href="../articulos/cables-usb-c.html">Por qué cargar rápido y copiar rápido son cosas distintas</a></p>
    </div></div>
    <div class="botones"><button type="button" class="b2" data-a="copiar">Copiar el resultado</button><a class="b2" target="_blank" rel="noopener noreferrer" href="https://wa.me/?text=${encodeURIComponent(M.texto(E))}">Compartir por WhatsApp</a><button type="button" class="b2" data-a="borrar">Borrar mis respuestas</button></div>
    ${x.fuentes.length ? `<p class="f">Fuentes de este resultado: ${x.fuentes.map(lnk).join("; ")}.</p>` : ""}`;
  }

  /* ---------- La cadena: tres botones y el dibujo ---------- */
  function estado3d(x) {
    const e = M.equipo(E), l = x.estado === "listo", c = D.cables.find(q => q.id === E.cable);
    return { tipo: E.tipo, puerto: E.puerto || "c", cable: E.cable === "ina" ? "ina" : c && c.id === "magsafe3" ? "iman" : "cable", grueso: c && c.a5 ? 1 : 0, w: typeof E.w === "number" ? M.vat(E.w) : "?", llega: l && x.esperada && !x.alterna && !(e.poco && !e.w) ? M.di(x.esperada).replace("Menos de ", "< ").replace(" o más", "+") : "", frenan: l ? x.frenan : [], flujo: l && x.esperada ? Math.min(1, .25 + x.esperada.v / 80) : 0, peligro: x.estado === "peligro" };
  }
  function pintarEslabones(x) {
    const e = M.equipo(E), c = D.cables.find(q => q.id === E.cable), l = x.estado === "listo", fr = l ? x.frenan : [];
    const val = { cargador: E.w === "nose" ? "Sin dato" : E.w ? M.vat(E.w) : "Falta", cable: !c ? "Falta" : c.id === "ina" ? (E.base ? (E.base === "qi" ? "Qi" : E.base + " W") : e && e.poco ? "Base" : "Falta") : (c.id === "ac" ? "USB-A a C" : M.vat(c.v)), equipo: !e ? "Falta" : c && c.id === "ina" ? (e.ina ? M.vat(e.ina) : "Sin dato") : e.w ? M.vat(e.w) : "Sin dato" };
    $("#eslabones").innerHTML = ["cargador", "cable", "equipo"].map(k => `<button type="button" data-ir="${k}" class="${fr.includes(k) ? "frena" : ""}"><span>${k === "cable" && E.cable === "ina" ? "Base" : { cargador: "Cargador", cable: "Cable", equipo: "Equipo" }[k]}</span><b>${val[k]}</b>${fr.includes(k) ? "<em>Frena</em>" : ""}</button>`).join("");
    const s = estado3d(x); $("#plano").innerHTML = plano(s); if (visor) visor.poner(s); ultimo = s;
  }
  /* Dibujo plano: se ve mientras carga el 3D, sin WebGL o si eligen "Sin 3D" */
  function plano(s) {
    const c = k => s.peligro || s.frenan.includes(k) ? "rojo" : "", d = { telefono: '<rect x="286" y="26" width="62" height="122" rx="10"/><rect class="p" x="292" y="34" width="50" height="106" rx="5"/>', tableta: '<rect x="258" y="34" width="118" height="92" rx="9"/><rect class="p" x="265" y="41" width="104" height="78" rx="4"/>', laptop: '<rect x="262" y="34" width="112" height="76" rx="6"/><rect class="p" x="269" y="41" width="98" height="62" rx="2"/><path d="M250 112h136l8 14a4 4 0 0 1-4 5H246a4 4 0 0 1-4-5z"/>', consola: '<rect x="246" y="48" width="142" height="72" rx="20"/><rect class="p" x="276" y="55" width="82" height="58" rx="3"/><circle cx="261" cy="72" r="6"/><circle cx="373" cy="94" r="6"/>', audifonos: '<rect x="270" y="50" width="94" height="74" rx="30"/><path d="M270 80h94"/><circle class="p" cx="317" cy="98" r="4"/>' }[s.tipo];
    const cx = { telefono: 317, tableta: 317, laptop: 317, consola: 317, audifonos: 317 }[s.tipo], fin = { telefono: 148, tableta: 126, laptop: 131, consola: 120, audifonos: 124 }[s.tipo];
    return `<svg viewBox="0 0 420 200" role="img" aria-label="Cargador, ${s.cable === "ina" ? "base" : "cable"} y equipo${s.frenan.length ? ". Frena: " + s.frenan.join(" y ") : ""}"><g class="${c("cargador")}"><rect x="30" y="58" width="78" height="78" rx="12"/><path d="M52 58V44M86 58V44"/><text x="69" y="103">${s.w}</text></g><g class="${c("cable")}">${s.cable === "ina" ? `<path class="cb" d="M108 97C160 97 150 176 ${cx - 52} 176"/><rect x="${cx - 52}" y="168" width="104" height="14" rx="7"/>` : `<path class="cb" d="M108 97C190 97 170 184 250 184C${cx - 10} 184 ${cx} 178 ${cx} ${fin + 4}"/>`}</g><g class="${c("equipo")}">${d}${s.llega ? `<text class="b" x="317" y="${s.tipo === "audifonos" ? 72 : 90}">${s.llega}</text>` : ""}</g></svg>`;
  }

  /* ---------- 3D: se descarga al entrar en pantalla ---------- */
  let visor = null, ultimo = null, cargando = false, fallo = false, cerca = false;
  const hayGL = () => { try { return !!document.createElement("canvas").getContext("webgl2"); } catch (e) { return false; } };
  function boton3d() { const b = $("#ver3d"); b.hidden = fallo; b.textContent = E.plano ? "Ver en 3D" : "Sin 3D"; }
  function caer() { fallo = true; if (visor) { visor.destruir(); visor = null; } $("#marco3d").classList.remove("tres"); boton3d(); }
  async function arrancar() {
    if (visor || cargando || E.plano || fallo || !cerca) return; if (!hayGL()) return caer(); cargando = true;
    try {
      const m = await import("./cadena3d.js"); if (document.fonts) await document.fonts.ready; if (E.plano) return;
      visor = new m.Cadena($("#marco3d"), { alTocar: k => { ir(k); $("#t-" + k).focus({ preventScroll: true }); }, alCaer: caer }); visor.poner(ultimo); $("#marco3d").classList.add("tres");
    } catch (e) { caer(); } finally { cargando = false; }
  }
  $("#ver3d").addEventListener("click", () => { E.plano = !E.plano; guardar(); boton3d(); if (E.plano) { if (visor) visor.destruir(); visor = null; $("#marco3d").classList.remove("tres"); } else arrancar(); });

  $("#revisado").textContent = D.revisado;
  $("#fuentes").innerHTML = Object.keys(D.fuentes).map(f => `<li>${lnk(f)}</li>`).join("");
  ajustar(); { const f = M.faltan(E); paso = f[0] || "equipo"; }
  pintarTabs(); pintarPanel(); pintarResultado(); boton3d();
  guardado(); if (window.GUARDADO.aviso) { guardar(); avisar(window.GUARDADO.aviso); }
  new IntersectionObserver((x, o) => { if (!x.some(q => q.isIntersecting)) return; o.disconnect(); cerca = true; arrancar(); }, { rootMargin: "200px" }).observe($("#marco3d"));
})();

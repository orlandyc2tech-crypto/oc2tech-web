/* Pantallas del selector de televisores. Datos en catalogo.js, reglas en motor.js y la sala 3D en sala.js. */
(function () {
  const D = window.TVS, M = window.MOTOR;
  const $ = s => document.querySelector(s);
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const suave = !matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Estado, guardado solo en este navegador ---------- */
  const BASE = { d: 2.7, lado: false, luz: "lampara", uso: ["series"], precio: "1200", tam: "auto", ancho: 0, extra: [] };
  const LUZ = [["oscura", "A oscuras", "Cine de noche"], ["lampara", "Con lámparas", "Noche normal"], ["clara", "Claro", "Ventana a un lado"], ["frente", "Sol de frente", "Ventana que da a la pantalla"]];
  const USO = [["series", "Series y de todo"], ["cine", "Películas"], ["deportes", "Deportes"], ["juegos", "Videojuegos"], ["noticias", "Noticias todo el día"]];
  const PRECIO = [["300", "Hasta $300"], ["500", "Hasta $500"], ["800", "Hasta $800"], ["1200", "Hasta $1,200"], ["2000", "Hasta $2,000"], ["libre", "Sin tope"]];
  const ANCHO = [0, 80, 100, 120, 140, 160, 180, 200];
  const valido = r => typeof r.d === "number" && r.d >= 1.2 && r.d <= 5 && LUZ.some(l => l[0] === r.luz) && Array.isArray(r.uso) && r.uso.length && r.uso.every(u => USO.some(x => x[0] === u)) && PRECIO.some(p => p[0] === r.precio) && (r.tam === "auto" || M.TAMANOS.includes(r.tam)) && ANCHO.includes(r.ancho) && Array.isArray(r.extra) && r.extra.every(x => M.EXTRAS.some(e => e.id === x));
  const CLAVE = "oc2televisores", E = { r: { ...BASE }, zona: "sofa", sim: "oled", modelo: null, contorno: 0, ver: "sala", viva: suave, que: "series", f: {}, orden: "precio", busca: "", comp: [], fab: false };
  try { const g = JSON.parse(localStorage.getItem(CLAVE)); if (g && valido({ ...BASE, ...g })) E.r = { ...BASE, ...g }; } catch (e) { /* sin almacenamiento, funciona igual */ }
  E.que = E.r.uso[E.r.uso.length - 1];
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(E.r)); } catch (e) {} };

  /* El aviso se decide al entrar y al empezar de cero, nunca en medio de una respuesta: movería lo que están tocando */
  const guardado = () => { $("#guardado").innerHTML = JSON.stringify(E.r) !== JSON.stringify(BASE) ? window.GUARDADO.linea("cero", "compartir") : ""; };

  /* Paneles de muestra para la simulación cuando no hay un modelo elegido */
  const MUESTRA = { oled: { negro: 5, brillo: 3.4, refl: 3, lat: 4.6 }, rgb: { negro: 4, brillo: 4.5, refl: 3, lat: 3 }, mini: { negro: 3.8, brillo: 4.2, refl: 2, lat: 2.2 }, led: { negro: 1.8, brillo: 2.3, refl: 2, lat: 2.2 } };
  const panel = () => E.modelo ? { ...M.tele(E.modelo.id), tipo: M.tele(E.modelo.id).panel } : { ...MUESTRA[E.sim], tipo: E.sim };
  const pulg = () => E.modelo ? E.modelo.s : M.tamano(E.r);

  /* ---------- Sala: 3D si se puede, dibujo plano si no ---------- */
  let sala = null, plano = false;
  const ETQ = { tele: "Pantalla", sofa: "Sofá", ventana: "Luz", uso: "Uso" };
  $("#etqs").innerHTML = Object.keys(ETQ).map(k => `<button class="etq" id="etq-${k}" data-a="zona" data-z="${k}" style="visibility:hidden"></button>`).join("");
  const etiquetas = Object.fromEntries(Object.keys(ETQ).map(k => [k, $("#etq-" + k)]));
  function webgl() { try { return !!document.createElement("canvas").getContext("webgl2"); } catch (e) { return false; } }
  async function montar() {
    if (plano || sala) return;
    if (!webgl()) { plano = true; return pintarSala(); }
    try {
      const m = await import("./sala.js");
      if (plano) return;
      sala = m.crearSala($("#marco3d"), { etiquetas, alTocar: z => irZona(z, true), alCaer: () => { aplano(); avisar("El 3D se detuvo. Seguimos con el dibujo plano."); }, alArrastrar: d => { E.modelo = null; E.r.d = d; if (E.zona !== "sofa") { E.zona = "sofa"; pintarPanel(); } else ajustaSofa(); cambio(true); } });
      sala.animar(E.viva); $("#cargando").hidden = true; pintarSala(); pintarBarra();
    } catch (e) { plano = true; pintarSala(); pintarBarra(); }
  }
  function aplano() { if (sala) { sala.fin(); sala = null; } plano = true; Object.values(etiquetas).forEach(b => b.style.visibility = "hidden"); pintarSala(); pintarBarra(); }
  function pintarSala() {
    const s = pulg();
    etiquetas.tele.innerHTML = `<b>${s}"</b>`; etiquetas.sofa.innerHTML = `<b>${M.metros(E.r.d)}</b>`; etiquetas.ventana.textContent = "Luz"; etiquetas.uso.textContent = "Uso";
    Object.entries(ETQ).forEach(([k, n]) => { etiquetas[k].setAttribute("aria-label", etiquetas[k].textContent + ", cambiar " + n.toLowerCase()); etiquetas[k].classList.toggle("on", E.zona === k); });
    if (sala) sala.poner({ d: E.r.d, s, lado: E.r.lado, luz: E.r.luz, que: E.que, panel: panel(), contorno: E.contorno });
    if (plano) { $("#cargando").hidden = true; let p = $("#plano"); if (!p) { p = document.createElement("div"); p.id = "plano"; $("#marco3d").append(p); } p.innerHTML = dibujoPlano(s); } else { const p = $("#plano"); if (p) p.remove(); }
    const g = Math.round(M.angulo(s, E.r.d)); $("#lectura") && ($("#lectura").innerHTML = lectura(s, g));
  }
  const lectura = (s, g) => `<b>${E.modelo ? esc(M.tele(E.modelo.id).n) + ", " : ""}${s}" a ${M.metros(E.r.d)}: ${g}° de su vista.</b> ${M.lectura(s, E.r.d)}`;

  /* Alternativa sin 3D: lo que se ve desde el sofá (a escala) y la planta de la sala */
  function dibujoPlano(s) {
    const esc1 = 60 / 2 / Math.tan(30 * Math.PI / 180), w = 2 * Math.tan(M.angulo(s, E.r.d) * Math.PI / 360) * esc1 * 5.6, h = w * 9 / 16, cy = 128, dia = E.r.luz === "clara" || E.r.luz === "frente", pared = { oscura: "#10151f", lampara: "#5a4a40", clara: "#aeb9c6", frente: "#aeb9c6" }[E.r.luz], p = panel(), neg = p.tipo === "led" ? "#2a323e" : p.tipo === "oled" ? "#000" : "#0a0e15";
    const k = 26, y = 34, sy = y + E.r.d * k, tw = M.anchoCm(s) / 100 * k;
    return `<svg viewBox="0 0 640 260" role="img" aria-label="Pantalla de ${s} pulgadas vista a ${M.metros(E.r.d)} y planta de la sala"><rect width="440" height="260" fill="${pared}"/><rect y="222" width="440" height="38" fill="#6d4a2c"/><rect x="110" y="200" width="220" height="24" rx="3" fill="#3a2517"/>
      <rect x="${220 - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" fill="${neg}" stroke="#05070b" stroke-width="3"/><circle cx="${220 + w * .22}" cy="${cy - h * .24}" r="${h * .09}" fill="#fff3d9"/><path d="M${220 - w / 2 + 2} ${cy + h * .2}l${w * .25}-${h * .22} ${w * .2} ${h * .14} ${w * .2}-${h * .2} ${w * .35} ${h * .26}v${h * .3}h-${w - 4}z" fill="#1c3558"/>
      ${E.r.luz === "frente" && p.refl < 3.9 ? `<g fill="#fff" opacity=".45"><rect x="${220 - w * .2}" y="${cy - h * .35}" width="${w * .18}" height="${h * .4}"/><rect x="${220 + w * .02}" y="${cy - h * .35}" width="${w * .18}" height="${h * .4}"/></g>` : ""}
      ${E.contorno ? (() => { const c = 2 * Math.tan(M.angulo(E.contorno, E.r.d) * Math.PI / 360) * esc1 * 5.6; return `<rect x="${220 - c / 2}" y="${cy - c * 9 / 32}" width="${c}" height="${c * 9 / 16}" fill="none" stroke="#FF7A1A" stroke-width="3"/>`; })() : ""}
      <rect x="440" width="200" height="260" fill="#062a5a"/><path d="M${540 - tw / 2} ${y}L540 ${sy}L${540 + tw / 2} ${y}z" fill="#FF7A1A" opacity=".3"/><rect x="${540 - tw / 2}" y="${y - 5}" width="${tw}" height="5" fill="#fff"/><rect x="510" y="${sy}" width="60" height="26" rx="8" fill="#5E86C4"/>${E.r.lado ? `<rect x="462" y="${y + E.r.d * k * .74 - 6}" width="24" height="22" rx="6" fill="#F0721A"/>` : ""}${dia ? (E.r.luz === "frente" ? '<rect x="505" y="244" width="70" height="7" fill="#cfe6ff"/>' : '<rect x="444" y="80" width="7" height="60" fill="#cfe6ff"/>') : ""}<text x="540" y="22" fill="#EAF1FB" text-anchor="middle" font-family="IBM Plex Sans, sans-serif" font-size="14">${s} pulgadas</text><text x="580" y="${(y + sy) / 2 + 8}" fill="#EAF1FB" font-family="IBM Plex Sans, sans-serif" font-size="14">${M.metros(E.r.d)}</text></svg>`;
  }
  function pintarBarra() {
    const V = [["sala", "Sala"], ["sofa", "Desde el sofá"], ["lado", "De lado"], ["arriba", "Desde arriba"]];
    $("#barra").innerHTML = `${sala ? `<div class="vistas" role="group" aria-label="Punto de vista">${V.map(([k, n]) => `<button id="ver-${k}" data-a="ver" data-v="${k}" aria-pressed="${E.ver === k}">${n}</button>`).join("")}</div><div class="herr"><button class="ic" id="zmenos" data-a="zoom" data-k="1.14" aria-label="Alejar">−</button><button class="ic" id="zmas" data-a="zoom" data-k="0.88" aria-label="Acercar">+</button><button class="tx" id="pausa" data-a="pausa">${E.viva ? "Pausar" : "Mover"}</button><button class="tx" id="sin3d" data-a="sin3d">Sin 3D</button></div>` : plano && webgl() ? '<div class="herr"><button class="tx" id="con3d" data-a="con3d">Ver en 3D</button></div>' : ""}<p id="lectura" class="lectura"></p>`;
    pintarSala();
  }

  /* ---------- Preguntas ---------- */
  const ZONAS = [["sofa", "Sofá"], ["ventana", "Luz"], ["uso", "Uso"], ["precio", "Precio"], ["tele", "Pantalla"]];
  const ops = (nombre, l, activo, multi) => `<div class="ops">${l.map(([v, n, d]) => `<label><input type="${multi ? "checkbox" : "radio"}" id="q-${nombre}-${v}" name="${nombre}" value="${v}"${activo(v) ? " checked" : ""}><span><b>${n}</b>${d ? `<small>${d}</small>` : ""}</span></label>`).join("")}</div>`;
  const rango = () => { const a = Math.round(M.pulgadas(30, E.r.d)), b = Math.round(M.pulgadas(40, E.r.d)); return `A ${M.metros(E.r.d)}, la zona recomendada va de <b>${a} a ${b} pulgadas</b>.${a > 100 ? " Pocos televisores llegan ahí: acercar el sofá ayuda más que gastar más." : ""}`; };
  const PANELES = {
    sofa: () => `<h2>¿A qué distancia se sientan?</h2><p class="mini">Desde los ojos hasta la pantalla. En la sala pueden arrastrar el sofá.</p>
      <div class="desl"><output id="odist" for="dist"><b>${M.metros(E.r.d)}</b> <span>${M.pies(E.r.d)}</span></output><input type="range" id="dist" min="1.2" max="5" step="0.1" value="${E.r.d}" aria-label="Distancia al televisor en metros"></div>
      <p class="nota" id="rango">${rango()}</p>
      <fieldset><legend>¿Alguien lo ve desde un lado?</legend>${ops("lado", [["no", "Todos de frente"], ["si", "También de lado"]], v => (v === "si") === E.r.lado)}</fieldset>`,
    ventana: () => `<h2>¿Cómo es la luz cuando más lo ven?</h2><p class="mini">Es lo que más cambia el tipo de pantalla. Prueben con la vista “Desde el sofá”.</p><fieldset><legend class="sr">Luz</legend>${ops("luz", LUZ, v => E.r.luz === v)}</fieldset>
      <p class="nota">${{ oscura: "A oscuras manda el negro. Ahí el OLED saca ventaja y sobra brillo.", lampara: "Con lámparas sirve casi todo. Una lámpara detrás del sofá se refleja en las pantallas brillantes.", clara: "De día hacen falta brillo y una pantalla que controle reflejos.", frente: "El caso más difícil: la ventana se refleja entera. Busquen pantalla mate." }[E.r.luz]}</p>`,
    uso: () => `<h2>¿Qué van a ver?</h2><p class="mini">Marquen todo lo que aplique.</p><fieldset><legend class="sr">Uso</legend>${ops("uso", USO, v => E.r.uso.includes(v), true)}</fieldset>
      <fieldset><legend>¿Algo imprescindible?</legend><p class="mini">Cada marca descarta modelos.</p>${ops("extra", M.EXTRAS.map(x => [x.id, x.n, x.d]), v => E.r.extra.includes(v), true)}</fieldset>`,
    precio: () => `<h2>¿Cuánto quieren gastar?</h2><p class="mini">Se compara con el último precio visto de cada tamaño, sin impuestos.</p><fieldset><legend class="sr">Presupuesto</legend>${ops("precio", PRECIO, v => E.r.precio === v)}</fieldset>`,
    tele: () => { const s = M.tamano(E.r), sug = M.sugerido(E.r); return `<h2>¿Qué tamaño?</h2><p class="mini">Para su distancia y su uso, el tamaño ideal ronda las ${sug} pulgadas.</p>
      <fieldset><legend class="sr">Tamaño</legend>${ops("tam", [["auto", "El sugerido", `Unas ${sug}"`], ...M.TAMANOS.map(t => [t, t + '"', `${Math.round(M.anchoCm(t))} cm de ancho`])], v => String(E.r.tam) === String(v))}</fieldset>
      <div class="dos"><label>Espacio disponible<select id="ancho">${ANCHO.map(a => `<option value="${a}"${E.r.ancho === a ? " selected" : ""}>${a ? `Hasta ${a} cm de ancho` : "Sin límite"}</option>`).join("")}</select></label><label>Comparar con un contorno<select id="contorno"><option value="0">Ninguno</option>${M.TAMANOS.filter(t => t !== s).map(t => `<option value="${t}"${E.contorno === t ? " selected" : ""}>${t} pulgadas</option>`).join("")}</select></label></div>
      <fieldset><legend>Ver cómo cambia la imagen</legend><p class="mini">Solo cambia la simulación, no sus resultados.</p>${ops("sim", Object.entries(M.paneles).map(([k, p]) => [k, p.n]), v => !E.modelo && E.sim === v)}<p class="nota">${M.paneles[E.modelo ? M.tele(E.modelo.id).panel : E.sim].d}</p></fieldset>`; }
  };
  function resumen(k) { const r = E.r; return { sofa: M.metros(r.d), ventana: { oscura: "A oscuras", lampara: "Lámparas", clara: "Claro", frente: "De frente" }[r.luz], uso: r.uso.length > 1 ? r.uso.length + " usos" : { series: "Series", cine: "Películas", deportes: "Deportes", juegos: "Juegos", noticias: "Noticias" }[r.uso[0]], precio: r.precio === "libre" ? "Sin tope" : M.usd(r.precio), tele: M.tamano(r) + '"' }[k]; }
  function pintarTabs() { $("#tabs").innerHTML = ZONAS.map(([k, n]) => `<button role="tab" id="tab-${k}" data-a="zona" data-z="${k}" aria-selected="${E.zona === k}" aria-controls="panel" tabindex="${E.zona === k ? 0 : -1}"><span>${n}</span><b>${resumen(k)}</b></button>`).join(""); }
  function pintarPanel() {
    const f = document.activeElement && document.activeElement.id, i = ZONAS.findIndex(z => z[0] === E.zona), sig = ZONAS[i + 1];
    pintarTabs(); $("#panel").setAttribute("aria-labelledby", "tab-" + E.zona);
    $("#panel").innerHTML = PANELES[E.zona]() + `<div class="pasos">${i ? `<button class="b2" data-a="zona" data-z="${ZONAS[i - 1][0]}" id="atras">Atrás</button>` : ""}${sig ? `<button class="btn btn-primary" data-a="zona" data-z="${sig[0]}" id="sigue">Sigue: ${sig[1].toLowerCase()}</button>` : '<button class="btn btn-primary" data-a="aver" id="sigue">Ver mis televisores</button>'}</div>`;
    if (f) { const e = document.getElementById(f); if (e && e !== document.activeElement) e.focus({ preventScroll: true }); }
  }
  const chico = matchMedia("(max-width: 959px)");
  function irZona(z, desdeSala) {
    E.zona = z; pintarPanel(); pintarSala();
    if (desdeSala && chico.matches) { const m = $(".mandos"); m.style.scrollMarginTop = $("#marco3d").offsetHeight + "px"; m.scrollIntoView({ behavior: suave ? "smooth" : "instant" }); }
  }
  function ajustaSofa() { const r = $("#dist"); if (!r) return; r.value = E.r.d; $("#odist").innerHTML = `<b>${M.metros(E.r.d)}</b> <span>${M.pies(E.r.d)}</span>`; $("#rango").innerHTML = rango(); pintarTabs(); }
  let espera;
  function cambio(rapido) { guardar(); pintarSala(); clearTimeout(espera); if (rapido) espera = setTimeout(pintarRes, 140); else pintarRes(); }

  /* ---------- Ficha, precio y tiendas ---------- */
  const pesosDe = (p, s) => { const [l, v, f] = p.tam[s]; return `<p class="precio">${v != null ? `<b>${M.usd(v)}</b> <small>visto el ${f}</small>${l != null && l > v ? `<small class="lst">${M.usd(l)} de lista</small>` : ""}` : `<b>${M.usd(l)}</b> <small>de lista</small>`}</p>`; };
  const nits = p => p.nits ? `${p.aprox ? "Unos " : ""}${p.nits.toLocaleString("en-US")} nits (${p.fuente})` : "Sin medición confirmada";
  const FICHA = (p, s) => [["Tipo de pantalla", M.paneles[p.panel].n], ["Brillo HDR medido", nits(p)], ["Entradas a 4K y 120 Hz", p.h21 == null ? "Por confirmar" : p.h21 || "Ninguna"], ["Máximo en 4K", p.hz ? p.hz + " Hz" : "Por confirmar"], ["Dolby Vision", p.dv ? "Sí" : "No"], ["Sistema", p.sis], ["Año", p.ano], ...(s ? [["Ancho aproximado", `${Math.round(M.anchoCm(s))} cm`]] : [["Tamaños en la lista", Object.keys(p.tam).join(", ") + '"']])];
  const dl = f => `<dl class="ficha">${f.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>`;
  const NOTAS = [["negro", "Negro"], ["brillo", "Brillo"], ["refl", "Control de reflejos"], ["lat", "Visto de lado"], ["juego", "Juegos"], ["mov", "Movimiento"]];
  const barras = p => `<div class="notas" role="img" aria-label="Notas de 1 a 5: ${NOTAS.map(([k, n]) => n + " " + p[k]).join(", ")}">${NOTAS.map(([k, n]) => `<div><span>${n}</span><i><b style="width:${p[k] * 20}%"></b></i></div>`).join("")}</div>`;
  function tiendas(p, s) {
    const q = p.id === "q8f32" ? p.q : `${p.q || p.n} ${s ? s + " inch" : ""}`.trim();
    return `<div class="tiendas">${D.tiendas.filter(t => !p.tiendas || p.tiendas.includes(t.id)).map(t => `<a href="${esc(t.url.replace("{q}", encodeURIComponent(q)) + t.afiliado)}" target="_blank" rel="noopener noreferrer${t.afiliado ? " sponsored" : ""}">${t.nombre}<span class="sr"> (busca ${esc(q)}, se abre en otra pestaña)</span></a>`).join("")}<a href="${D.oficial[p.marca]}" target="_blank" rel="noopener noreferrer">Sitio de ${p.marca}<span class="sr"> (se abre en otra pestaña)</span></a></div>`;
  }
  /* Dibujo a escala: la pantalla junto a una persona de 1.70 m */
  function escala(s, tipo) { const k = 52, w = s * .87157 * .0254 * k, h = w * 9 / 16, id = "g" + tipo; return `<svg class="dib" viewBox="0 0 170 112" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">${{ oled: ["#0a1f44", "#FF7A1A"], rgb: ["#0b54d6", "#f0413a"], mini: ["#123a78", "#7fb2ff"], led: ["#46597a", "#9db2ce"] }[tipo].map((c, i) => `<stop offset="${i}" stop-color="${c}"/>`).join("")}</linearGradient></defs><rect x="${58 - w / 2}" y="${84 - h}" width="${w}" height="${h}" rx="2" fill="url(#${id})" stroke="currentColor" stroke-width="2"/><path d="M2 88h114v6H2zM10 94v10M108 94v10" fill="none" stroke="currentColor" stroke-width="2"/><g fill="currentColor" opacity=".55"><circle cx="146" cy="22" r="6.5"/><path d="M137 32h18a4 4 0 0 1 4 4v28h-5v40h-7V72h-2v32h-7V64h-5V36a4 4 0 0 1 4-4z"/></g></svg>`; }

  /* ---------- Resultados ---------- */
  function pick(x, i) {
    const { p, s } = x, act = E.modelo && E.modelo.id === p.id && E.modelo.s === s;
    return `<article class="pick${i === 0 && !x.falla ? " uno" : ""}"><div class="arte">${escala(s, p.panel)}<button class="b2" id="en-${p.id}" data-a="enSala" data-id="${p.id}" data-s="${s}"${act ? ' aria-pressed="true"' : ""}>${act ? "Está en su sala" : "Ponerlo en la sala"}</button></div><div>
      <p class="rol">${x.rol}</p><h3>${esc(p.n)}${p.id === "q8f32" ? "" : ` de ${s} pulgadas`}</h3>${pesosDe(p, s)}${x.falla ? `<p class="falla">No cumple: ${esc(x.falla.map(t => t[0].toLowerCase() + t.slice(1)).join("; "))}.</p>` : ""}
      <div class="porque"><div><h4>Por qué</h4><ul>${M.razones(p, s, E.r).map(t => `<li>${esc(t)}</li>`).join("")}</ul></div><div class="cede"><h4>Lo que ceden</h4><ul>${M.peros(p, s, E.r).map(t => `<li>${esc(t)}</li>`).join("")}</ul></div></div>
      ${barras(p)}${dl(FICHA(p, s))}${tiendas(p, s)}</div></article>`;
  }
  let ult = null;
  function pintarRes() {
    const f = document.activeElement && document.activeElement.id, s = ult = M.elegir(E.r);
    let h = `<h2 id="h-res" tabindex="-1">${s.total ? "Sus televisores" : "Ningún modelo cumple con todo"}</h2>`;
    if (s.total) h += `<p class="resumen">${s.total === 1 ? "Un solo modelo de la lista cumple" : `${s.total} de ${D.televisores.length} modelos cumplen`} con lo que pidieron. Cambian solos cuando mueven algo en la sala.</p>${!E.modelo && E.r.tam === "auto" && s.picks[0].s < M.tamano(E.r) - 4 ? `<p class="nota">En la sala ven ${M.tamano(E.r)} pulgadas, el tamaño ideal para su distancia. ${M.hayEnZona(E.r) ? `Con su presupuesto y su uso, ${s.picks[0].s} con mejor pantalla resulta más equilibrado` : `Con sus condiciones, lo más cercano que vale la pena es de ${s.picks[0].s}`}. Si prefieren tamaño, fíjenlo en <button class="lk" data-a="zona" data-z="tele" id="fijar">Pantalla</button>.</p>` : ""}`;
    else h += `<div class="panelito">${s.cambios.length ? `<p>Alcanza con soltar una de estas condiciones:</p>${s.cambios.map((c, i) => `<button class="b2" data-a="soltar" data-i="${i}" id="soltar-${i}">${esc(c.t)} (${c.n === 1 ? "queda 1 modelo" : `quedan ${c.n} modelos`})</button>`).join("")}` : "<p>Hay que cambiar más de una respuesta. Abajo están los que menos se alejan.</p>"}</div>`;
    h += s.picks.map(pick).join("") + `<div class="actions">${s.picks.length > 1 ? '<button class="btn btn-primary" data-a="compres" id="compres">Compararlos lado a lado</button>' : ""}<button class="btn b2" data-a="compartir" id="compartir">Copiar enlace de mi sala</button><button class="btn b2" data-a="cero" id="cero">Empezar de cero</button></div>
      <p class="mini pie">Datos revisados el ${D.revisado}. Los precios no se actualizan solos y en estas fechas cambian a diario: confirmen modelo, tamaño y precio en la tienda. Las notas de las barras son una valoración propia.${D.tiendas.some(t => t.afiliado) ? " Algunos enlaces son de afiliado: OC²Tech puede recibir una comisión sin costo adicional para ustedes." : ""}</p>`;
    $("#res").innerHTML = h; if (f) { const e = document.getElementById(f); if (e && e !== document.activeElement) e.focus({ preventScroll: true }); }
  }

  /* ---------- Todos los modelos ---------- */
  const desde = p => Math.min(...Object.keys(p.tam).map(s => M.cuesta(p, s)));
  const FILTRO = {
    Pantalla: [Object.values(M.paneles).map(p => p.n), (p, v) => M.paneles[p.panel].n === v], Marca: [["LG", "Samsung", "Sony", "TCL", "Hisense", "Roku", "Vizio"], (p, v) => p.marca === v],
    Tamaño: [M.TAMANOS.map(t => t + '"'), (p, v) => Object.keys(p.tam).some(s => M.clase(+s) + '"' === v)], "Que tenga": [["Dolby Vision", "Pantalla que controla reflejos", "Cuatro entradas rápidas", "Modelo de 2026"], (p, v) => ({ D: p.dv, P: p.refl >= 3.9, C: p.h21 === 4, M: p.ano === 2026 })[v[0]], true]
  };
  const ORDEN = { precio: ["Menor precio de entrada", (a, b) => desde(a) - desde(b)], nits: ["Más brillo medido", (a, b) => (b.nits || 0) - (a.nits || 0)], negro: ["Mejor negro (nota propia)", (a, b) => b.negro - a.negro || desde(a) - desde(b)], refl: ["Menos reflejos (nota propia)", (a, b) => b.refl - a.refl], juego: ["Mejor para juegos (nota propia)", (a, b) => b.juego - a.juego || desde(a) - desde(b)] };
  function vTodos() {
    const n = Object.values(E.f).flat().length;
    return `<div class="ar-sec"><div class="ar-wrap"><h1>Todos los modelos</h1><p class="intro">${D.televisores.length} televisores que se venden en Estados Unidos. Marquen hasta tres para compararlos.</p><div class="lista">
      <aside class="filtros" aria-label="Filtros"><details class="fgrupos"${E.fab || matchMedia("(min-width:900px)").matches ? " open" : ""}><summary>Filtros${n ? ` (${n})` : ""}</summary>${Object.entries(FILTRO).map(([t, [vs]], a) => `<fieldset><legend>${t}</legend>${vs.map((v, i) => `<label><input type="checkbox" id="f-${a}-${i}" data-f="${t}" value="${esc(v)}"${(E.f[t] || []).includes(v) ? " checked" : ""}> ${esc(v)}</label>`).join("")}</fieldset>`).join("")}${n ? '<button class="lk" data-a="limpiaf" id="limpiaf">Quitar filtros</button>' : ""}</details></aside>
      <div><div class="buscar"><label class="sr" for="busca">Buscar</label><input id="busca" type="search" placeholder="Buscar por nombre" value="${esc(E.busca)}"><label class="sr" for="orden">Ordenar</label><select id="orden">${Object.entries(ORDEN).map(([k, [t]]) => `<option value="${k}"${E.orden === k ? " selected" : ""}>${t}</option>`).join("")}</select></div><div id="tabla">${tablaHTML()}</div></div></div></div></div>`;
  }
  function tablaHTML() {
    const q = E.busca.toLowerCase().split(/\s+/).filter(Boolean), v = D.televisores.filter(p => q.every(w => p.n.toLowerCase().includes(w)) && Object.entries(E.f).every(([t, l]) => !l.length || (FILTRO[t][2] ? l.every(x => FILTRO[t][1](p, x)) : l.some(x => FILTRO[t][1](p, x))))).sort(ORDEN[E.orden][1]);
    return `<p class="cuenta">${v.length === 1 ? "1 modelo" : v.length + " modelos"}</p>${v.map(p => `<article class="prod"><div><h3>${esc(p.n)}</h3><p class="uso">${esc(p.bien)}</p>${barras(p)}${dl(FICHA(p))}
      <details><summary>Precios por tamaño, puntos débiles y tiendas</summary><div class="tabla"><table><thead><tr><th scope="col">Tamaño</th><th scope="col">Visto</th><th scope="col">De lista</th></tr></thead><tbody>${Object.entries(p.tam).map(([s, [l, w, f]]) => `<tr><th scope="row">${s}"</th><td>${w != null ? `${M.usd(w)} (${f})` : "Sin dato"}</td><td>${l != null ? M.usd(l) : "Sin dato"}</td></tr>`).join("")}</tbody></table></div><div class="porque"><div class="cede"><h4>Puntos débiles</h4><ul>${p.ojo.map(t => `<li>${esc(t)}</li>`).join("")}</ul></div></div>${tiendas(p)}</details>
      <label class="cmp"><input type="checkbox" id="c-${p.id}" data-cmp="${p.id}"${E.comp.includes(p.id) ? " checked" : ""}${E.comp.length >= 3 && !E.comp.includes(p.id) ? " disabled" : ""}> Comparar</label></div></article>`).join("") || '<p class="vacio">Ningún modelo cumple con esos filtros. Quiten alguno.</p>'}
      ${E.comp.length ? `<div class="compbar"><span>${E.comp.length} de 3</span><button class="b2" data-a="comparar" id="comparar"${E.comp.length < 2 ? " disabled" : ""}>Comparar</button><button class="lk" data-a="nocomp" id="nocomp">Vaciar</button></div>` : ""}`;
  }
  function comparar(l) {
    const d = $("#dialogo"), nota = l.map(x => NOTAS.map(([k]) => x.p[k])), fs = l.map(x => FICHA(x.p, x.s));
    d.innerHTML = `<div class="dh"><h2>Comparar</h2><button class="x" data-a="cerrar" aria-label="Cerrar">×</button></div><div class="tabla" tabindex="0" role="region" aria-label="Tabla comparativa"><table><thead><tr><td></td>${l.map(x => `<th scope="col">${esc(x.p.n)}${x.s && x.p.id !== "q8f32" ? ` ${x.s}"` : ""}</th>`).join("")}</tr></thead><tbody><tr class="dif"><th scope="row">Precio</th>${l.map(x => `<td>${x.s ? M.usd(M.cuesta(x.p, x.s)) : "Desde " + M.usd(desde(x.p))}</td>`).join("")}</tr>
      ${NOTAS.map(([, n], i) => { const m = Math.max(...nota.map(z => z[i])); return `<tr><th scope="row">${n}</th>${nota.map(z => `<td${z[i] === m && nota.some(q => q[i] !== m) ? ' class="mejor"' : ""}>${z[i].toFixed(1)} de 5</td>`).join("")}</tr>`; }).join("")}
      ${fs[0].map(([k], i) => { const v = fs.map(f => f[i][1]); return `<tr${new Set(v).size > 1 ? ' class="dif"' : ""}><th scope="row">${k}</th>${v.map(x => `<td>${esc(x)}</td>`).join("")}</tr>`; }).join("")}</tbody></table></div><p class="mini">En verde, la nota más alta. Las notas son una valoración propia a partir de fichas y pruebas publicadas.</p>`;
    d.showModal();
  }

  /* ---------- Dudas ---------- */
  const lnk = (u, t) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${t}</a>`;
  const vDudas = () => `<div class="ar-sec"><div class="ar-wrap faq"><h1>Antes de comprar</h1>
    <details open><summary>¿De dónde sale el tamaño recomendado?</summary><p>De cuánto de su vista ocupa la pantalla. La referencia más citada es de 30 grados para uso general, que equivale a sentarse a 1.6 veces la diagonal, y de 40 grados para sentirse en el cine, a 1.2 veces. ${lnk("https://engadget.com/2256385/whats-the-30-degree-rule-for-tvs", "Engadget")} explica las dos cuentas. Los 40 grados son también la recomendación de THX, según ${lnk("https://en.wikipedia.org/wiki/Optimum_HDTV_viewing_distance", "Wikipedia")}. Es una guía de comodidad: si les gusta más chico, está bien.</p></details>
    <details><summary>¿OLED, RGB, Mini LED o LED?</summary><ul>${Object.values(M.paneles).map(p => `<li><b>${p.n}.</b> ${p.d}</li>`).join("")}</ul><p>De noche y a oscuras, el OLED. En un cuarto con mucho sol, un Mini LED o RGB con pantalla mate. El LED sencillo se justifica por precio o para un cuarto secundario.</p></details>
    <details><summary>¿El OLED se quema?</summary><p>Puede quedar una marca si la misma imagen fija, como el logo de un canal, pasa muchas horas cada día. Con uso variado el riesgo es bajo, y todos traen funciones para reducirlo. Si el televisor va a estar en un canal de noticias de la mañana a la noche, un Mini LED evita la preocupación.</p></details>
    <details><summary>¿Qué es HDMI 2.1 y a quién le importa?</summary><p>Es la conexión que deja pasar 4K a 120 imágenes por segundo. La usan PS5, Xbox Series X y los PC para juegos. Si no juegan, no hace falta. Ojo: en varios modelos solo dos entradas son rápidas y una es la de la barra de sonido.</p></details>
    <details><summary>¿Qué tan real es la simulación?</summary><p>El tamaño y la distancia están a escala, y el reflejo de la ventana y la lámpara se calcula según dónde están. El negro, los halos y el brillo son una ilustración para entender la diferencia: su propia pantalla no puede mostrar lo que hace otra.</p></details>
    <details><summary>¿Los precios están al día?</summary><p>No cambian solos: la página no puede consultar las tiendas. “Visto” es el último precio que encontramos en la marca, en una tienda o en un medio, con su fecha. “De lista” es el oficial sin rebaja. Los revisamos el ${D.revisado}, en plena temporada de ofertas, así que varios pueden subir en enero.</p></details>
    <details><summary>¿Conviene esperar a los modelos de 2027?</summary><p>Las marcas suelen mostrar los nuevos en enero, en la feria CES, y venderlos desde la primavera. El CES 2027 va del 6 al 9 de enero. LG, Hisense y TCL ya adelantaron modelos, entre ellos uno de LG de 116 pulgadas y uno de TCL de 115, sin decir precio ni fecha de venta, según ${lnk("https://mezha.net/eng/news/mezha-e3714837bbf86db9393d679e_the_tvs_from", "Mezha, 30 de diciembre de 2026")} y ${lnk("https://www.skimwire.com/ces-2027-tvs-buy-now-or-wait/", "Skimwire, 31 de diciembre")}.</p><p>Al principio salen a precio de lista completo. Si el actual todavía sirve, esperar suele bajar más los de 2026; si les hace falta ya, las rebajas de estas fechas son buenas.</p></details>
    <details><summary>¿De dónde salen los datos?</summary><p>Tamaños, entradas y precios vienen de las marcas, tiendas y medios especializados. El brillo es el medido en una ventana del 10 % por ${lnk("https://www.tomsguide.com/us/best-tvs,review-2224.html", "Tom's Guide")}, TechRadar, Forbes, SamMobile o Netzwelt; cada ficha dice quién y, cuando se sabe, en qué tamaño. Otros tamaños del mismo modelo pueden dar menos. Las seis notas son una valoración propia con esos datos. Ninguna marca paga por aparecer.</p></details>
    <details><summary>¿Los enlaces garantizan que esté disponible?</summary><p>No. Abren una búsqueda del modelo y el tamaño. Miren quién vende, quién envía y que diga nuevo. Hay modelos con nombres casi iguales, como LG B6 y B6E, que no son el mismo televisor.</p></details></div></div>`;

  /* ---------- Navegar ---------- */
  let vista = "sala";
  function ruta() {
    const h = location.hash.slice(1);
    if (h.startsWith("sala-")) { const v = h.split("-"), r = { d: +v[1] / 10, lado: v[2] === "1", luz: v[3], uso: (v[4] || "").split("_"), precio: v[5], tam: v[6] === "auto" ? "auto" : +v[6], ancho: +v[7], extra: v[8] ? v[8].split("_") : [] }; if (valido(r)) { E.r = r; E.que = r.uso[r.uso.length - 1]; E.modelo = null; guardar(); } }
    vista = h === "todos" || h === "dudas" ? h : "sala"; $("#v-sala").hidden = vista !== "sala"; $("#v-otra").hidden = vista === "sala";
    if (vista === "sala") { guardado(); pintarPanel(); pintarBarra(); pintarRes(); montar(); } else $("#v-otra").innerHTML = vista === "todos" ? vTodos() : vDudas();
    document.querySelectorAll(".cab-propio a").forEach(x => x.getAttribute("href") === "#" + vista ? x.setAttribute("aria-current", "page") : x.removeAttribute("aria-current")); window.scrollTo({ top: 0, behavior: "instant" });
  }
  const codigo = r => `sala-${Math.round(r.d * 10)}-${+r.lado}-${r.luz}-${r.uso.join("_")}-${r.precio}-${r.tam}-${r.ancho}${r.extra.length ? "-" + r.extra.join("_") : ""}`;
  let reloj;
  function avisar(t) { $("#aviso").innerHTML = `<p>${esc(t)}</p>`; clearTimeout(reloj); reloj = setTimeout(() => $("#aviso").innerHTML = "", 4000); }
  function copiar(t, ok) { const plan = () => { const x = document.createElement("textarea"); x.value = t; document.body.append(x); x.select(); let r = false; try { r = document.execCommand("copy"); } catch (e) {} x.remove(); avisar(r ? ok : "El navegador no permitió copiar."); }; navigator.clipboard ? navigator.clipboard.writeText(t).then(() => avisar(ok), plan) : plan(); }
  const aRes = () => { $("#h-res").focus({ preventScroll: true }); $("#h-res").scrollIntoView({ behavior: suave ? "smooth" : "instant" }); };
  const mirar = v => { E.ver = v; if (sala) sala.vista(v); pintarBarra(); };

  document.addEventListener("click", ev => {
    const b = ev.target.closest("[data-a]"); if (!b) return; const s = b.dataset;
    const ac = {
      zona() { irZona(s.z, true); }, aver: aRes, ver() { mirar(s.v); }, zoom() { sala && sala.acercar(+s.k); },
      pausa() { E.viva = !E.viva; sala && sala.animar(E.viva); pintarBarra(); }, sin3d: aplano, con3d() { plano = false; $("#cargando").hidden = false; E.ver = "sala"; pintarBarra(); montar(); },
      enSala() { E.modelo = { id: s.id, s: +s.s }; if (E.zona === "tele") pintarPanel(); mirar(sala ? "sofa" : E.ver); pintarRes(); $(".taller").scrollIntoView({ behavior: suave ? "smooth" : "instant" }); },
      soltar() { E.modelo = null; E.r = { ...E.r, ...ult.cambios[+s.i].sin }; pintarPanel(); cambio(); }, cero() { E.r = { ...BASE, uso: ["series"], extra: [] }; E.modelo = null; E.contorno = 0; E.zona = "sofa"; E.que = "series"; guardado(); pintarPanel(); mirar("sala"); cambio(); window.scrollTo({ top: 0, behavior: "instant" }); },
      compartir() { copiar(location.href.split("#")[0] + "#" + codigo(E.r), "Enlace copiado."); }, compres() { comparar(ult.picks); }, comparar() { comparar(E.comp.map(id => ({ p: M.tele(id) }))); }, cerrar() { $("#dialogo").close(); },
      nocomp() { E.comp = []; $("#tabla").innerHTML = tablaHTML(); $("#busca").focus(); }, limpiaf() { E.f = {}; $("#v-otra").innerHTML = vTodos(); $("#busca").focus(); }
    }[s.a]; if (ac) ac();
  });
  $("#tabs").addEventListener("keydown", ev => { const d = { ArrowRight: 1, ArrowLeft: -1 }[ev.key]; if (!d) return; ev.preventDefault(); const i = ZONAS.findIndex(z => z[0] === E.zona), k = ZONAS[(i + d + ZONAS.length) % ZONAS.length][0]; irZona(k); $("#tab-" + k).focus(); });
  document.addEventListener("input", ev => { const t = ev.target; if (t.id === "dist") { E.modelo = null; E.r.d = Math.round(t.value * 10) / 10; ajustaSofa(); cambio(true); } else if (t.id === "busca") { E.busca = t.value; $("#tabla").innerHTML = tablaHTML(); } });
  document.addEventListener("change", ev => {
    const t = ev.target, r = E.r;
    if (t.closest("#panel") && t.id !== "dist") {
      if (t.id === "contorno") { E.contorno = +t.value; pintarSala(); return; }
      E.modelo = null;
      if (t.name === "sim") { E.sim = t.value; if (E.ver !== "sofa" && E.ver !== "lado") mirar("sofa"); }
      else if (t.id === "ancho") r.ancho = +t.value; else if (t.name === "lado") r.lado = t.value === "si"; else if (t.name === "tam") { r.tam = t.value === "auto" ? "auto" : +t.value; if (E.contorno === M.tamano(r)) E.contorno = 0; }
      else if (t.name === "uso" || t.name === "extra") { const l = t.checked ? [...r[t.name], t.value] : r[t.name].filter(x => x !== t.value); if (t.name === "uso" && !l.length) { t.checked = true; return avisar("Dejen al menos un uso marcado."); } r[t.name] = l; if (t.name === "uso") E.que = t.checked ? t.value : l[l.length - 1]; }
      else r[t.name] = t.value;
      pintarPanel(); cambio();
    } else if (t.id === "orden") { E.orden = t.value; $("#tabla").innerHTML = tablaHTML(); }
    else if (t.dataset.f) { const l = E.f[t.dataset.f] || []; E.f[t.dataset.f] = t.checked ? [...l, t.value] : l.filter(x => x !== t.value); E.fab = true; const id = t.id; $("#v-otra").innerHTML = vTodos(); document.getElementById(id).focus({ preventScroll: true }); }
    else if (t.dataset.cmp) { E.comp = t.checked ? [...E.comp, t.dataset.cmp] : E.comp.filter(x => x !== t.dataset.cmp); const id = t.id; $("#tabla").innerHTML = tablaHTML(); document.getElementById(id).focus({ preventScroll: true }); }
  });
  window.addEventListener("hashchange", ruta); ruta();
})();

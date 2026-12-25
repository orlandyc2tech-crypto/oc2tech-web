/* Pantallas de "Primer día". Datos en datos.js y reglas en motor.js. */
(function () {
  const D = window.PD, M = window.PDM, $ = s => document.querySelector(s);
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const suave = () => matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
  const lnk = f => `<a href="${f[1]}" target="_blank" rel="noopener noreferrer">${esc(f[0])}</a>`;

  /* ---------- Estado, guardado solo en este navegador ---------- */
  const CLAVE = "oc2primerdia";
  const nuevo = () => ({ equipos: [], tv: null, consola: null, telefono: null, hechas: [], compra: { tienda: "", tipo: "", socio: false, dia: "", limite: "" } });
  let E = nuevo();
  try {
    const g = window.GUARDADO.leer(CLAVE), c = (g && g.compra) || {}, t = D.tiendas[c.tienda];
    if (g && Array.isArray(g.equipos) && Array.isArray(g.hechas)) {
      E.equipos = D.equipos.map(e => e.id).filter(i => g.equipos.includes(i));
      E.hechas = D.revisiones.map(v => v.id).filter(i => g.hechas.includes(i));
      Object.keys(D.preguntas).forEach(k => { if (D.preguntas[k].ops.some(o => o[0] === g[k])) E[k] = g[k]; });
      E.compra = { tienda: t || c.tienda === "otra" ? c.tienda : "", tipo: t && t.tipos.some(x => x.id === c.tipo) ? c.tipo : "", socio: c.socio === true, dia: isNaN(M.aNum(c.dia)) ? "" : c.dia, limite: isNaN(M.aNum(c.limite)) ? "" : c.limite };
    }
  } catch (e) { /* sin almacenamiento, funciona igual */ }
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(E)); } catch (e) {} };
  /* El aviso se decide al entrar y al empezar de cero, nunca en medio de una respuesta: movería lo que están tocando */
  const guardado = () => { $("#guardado").innerHTML = JSON.stringify(E) !== JSON.stringify(nuevo()) ? window.GUARDADO.linea("borrar", "enlace") : ""; };

  let reloj;
  function avisar(t) { $("#aviso").innerHTML = `<p>${esc(t)}</p>`; clearTimeout(reloj); reloj = setTimeout(() => $("#aviso").innerHTML = "", 4000); }
  function copiar(t, ok) {
    const plan = () => { const x = document.createElement("textarea"); x.value = t; document.body.append(x); x.select(); let r = false; try { r = document.execCommand("copy"); } catch (e) {} x.remove(); avisar(r ? ok : "El navegador no permitió copiar."); };
    navigator.clipboard ? navigator.clipboard.writeText(t).then(() => avisar(ok), plan) : plan();
  }

  /* ---------- Qué estrenaron ---------- */
  const DIB = {
    monitor: '<rect x="8" y="8" width="84" height="48" rx="4"/><rect class="luz" x="13" y="13" width="74" height="38" rx="1"/><path d="M50 56v12M34 70h32"/>',
    pc: '<rect x="28" y="5" width="44" height="66" rx="4"/><circle class="luz" cx="50" cy="24" r="11"/><circle class="luz" cx="50" cy="50" r="11"/><path d="M50 24l5-7M50 24l3 8M50 24l-9-1M50 50l5-7M50 50l3 8M50 50l-9-1"/>',
    laptop: '<path d="M22 14h56a3 3 0 0 1 3 3v37H19V17a3 3 0 0 1 3-3z"/><rect class="luz" x="24" y="19" width="52" height="30" rx="1"/><path d="M19 54L8 65a2 2 0 0 0 2 3h80a2 2 0 0 0 2-3L81 54zM42 62h16"/>',
    tv: '<rect class="luz" x="3" y="10" width="94" height="52" rx="2"/><path d="M22 62l-4 8M78 62l4 8"/>',
    consola: '<path d="M30 24h40c13 0 20 14 22 29 1 9-3 14-8 14-6 0-10-10-16-10H32c-6 0-10 10-16 10-5 0-9-5-8-14 2-15 9-29 22-29z"/><path d="M27 34v12M21 40h12"/><circle class="luz" cx="72" cy="35" r="3.6"/><circle class="luz" cx="72" cy="46" r="3.6"/><rect class="luz" x="43" y="30" width="14" height="8" rx="2"/>',
    telefono: '<rect x="33" y="3" width="34" height="70" rx="6"/><rect class="luz" x="37" y="7" width="26" height="62" rx="3"/><path d="M46 12h8"/>'
  };
  function pintarEquipos() {
    $("#equipos").innerHTML = `<fieldset><legend class="oculto">Equipos que estrenaron</legend><div class="eq">${D.equipos.map(e => `<label><input type="checkbox" name="equipo" value="${e.id}" id="e-${e.id}"${E.equipos.includes(e.id) ? " checked" : ""}><span><svg viewBox="0 0 100 76" aria-hidden="true">${DIB[e.id]}</svg><b>${e.n}</b></span></label>`).join("")}</div></fieldset>` +
      Object.entries(D.preguntas).map(([k, p]) => `<fieldset id="q-${k}"${E.equipos.includes(k) ? "" : " hidden"}><legend>${p.n}</legend><div class="ch">${p.ops.map(([v, n]) => `<label><input type="radio" name="${k}" value="${v}" id="r-${k}-${v}"${E[k] === v ? " checked" : ""}><span>${n}</span></label>`).join("")}</div></fieldset>`).join("");
  }
  $("#equipos").addEventListener("change", ev => {
    const t = ev.target;
    if (t.name === "equipo") {
      E.equipos = D.equipos.map(e => e.id).filter(i => i === t.value ? t.checked : E.equipos.includes(i));
      if (D.preguntas[t.value]) $("#q-" + t.value).hidden = !t.checked;
    } else E[t.name] = t.value;
    guardar(); pintarLista();
  });
  $("#equipos").addEventListener("submit", ev => ev.preventDefault());

  /* ---------- La lista ---------- */
  const PUERTOS = `<svg class="puertos" viewBox="0 0 330 190" role="img" aria-label="Parte trasera de una PC. Arriba, en vertical, los puertos de la placa madre: ahí no. Abajo, en horizontal, los de la tarjeta gráfica: ahí sí.">
    <rect x="4" y="4" width="130" height="182" rx="6" fill="none" stroke="var(--muted)" stroke-width="2"/>
    <rect x="16" y="16" width="34" height="84" rx="3" fill="none" stroke="var(--muted)" stroke-width="2"/><rect x="25" y="24" width="16" height="8" fill="var(--muted)"/><rect x="25" y="38" width="16" height="8" fill="var(--muted)"/><rect x="25" y="54" width="16" height="14" fill="var(--muted)"/><rect x="25" y="76" width="16" height="14" fill="var(--muted)"/>
    <rect x="14" y="118" width="110" height="26" rx="3" fill="none" stroke="var(--accent)" stroke-width="3"/><rect x="22" y="126" width="20" height="10" fill="var(--accent)"/><rect x="48" y="126" width="20" height="10" fill="var(--accent)"/><rect x="74" y="126" width="20" height="10" fill="var(--accent)"/><rect x="100" y="126" width="16" height="10" fill="var(--accent)"/>
    <path d="M56 58h88M130 131h14" stroke="var(--muted)" stroke-width="1.5"/><text x="150" y="55">Placa madre: aquí no,</text><text x="150" y="72">si tienen gráfica aparte</text><text x="150" y="128">Tarjeta gráfica:</text><text x="150" y="145">el cable va aquí</text></svg>`;
  const PRUEBA = { hz: "Medir los Hz", teclado: "Probar el teclado", pixeles: "Buscar puntos muertos", sonido: "Probar los altavoces" };
  function item(v) {
    const si = E.hechas.includes(v.id);
    const ruta = v.enlace ? `<p class="ruta"><a href="${v.enlace}" target="_blank" rel="noopener noreferrer">${esc(v.camino[0])}</a></p>` : v.camino ? `<p class="ruta">${v.camino.map(c => `<span>${esc(c)}</span>`).join("")}</p>` : "";
    return `<li class="rev${si ? " si" : ""}" id="i-${v.id}"><label class="caja" for="c-${v.id}"><input type="checkbox" id="c-${v.id}" value="${v.id}"${si ? " checked" : ""}></label><div>
      <label class="t" for="c-${v.id}">${esc(v.t)}</label>${v.clave ? '<p class="prio">Si van a hacer una sola, que sea esta.</p>' : ""}${ruta}${v.aparte ? `<p class="nota">${esc(v.aparte)}</p>` : ""}${v.ojo ? `<p class="nota ojo">${esc(v.ojo)}</p>` : ""}
      ${v.prueba ? `<button type="button" class="b2 ir" data-ir="p-${v.prueba}">${PRUEBA[v.prueba]}</button>` : v.ir ? `<button type="button" class="b2 ir" data-ir="${v.ir}">Calcular la fecha</button>` : ""}
      <details id="d-${v.id}"><summary>Por qué y cómo<span class="oculto">: ${esc(v.t)}</span></summary>${v.dibujo ? PUERTOS : ""}<p>${esc(v.d)}</p>${v.f.length ? `<p class="f">${v.f.length > 1 ? "Fuentes" : "Fuente"}: ${v.f.map(f => lnk(D.fuentes[f])).join("; ")}.</p>` : ""}</details></div></li>`;
  }
  function pintarLista() {
    const g = M.lista(E), abiertos = [...document.querySelectorAll("#items details[open]")].map(d => d.id), falta = M.faltan(E);
    $("#items").innerHTML = g.length ? (falta.length ? `<p class="vacio" style="margin-bottom:20px">Falta un dato arriba: ${falta.map(k => ({ tv: "la marca del televisor", consola: "qué consola es", telefono: "qué teléfono es" })[k]).join(", ")}. Con eso sale la ruta exacta.</p>` : "") + g.map(x => `<div class="grupo"><h3>${x.n}</h3><ul>${x.l.map(item).join("")}</ul></div>`).join("") : '<p class="vacio">Marquen arriba al menos un equipo. Las pruebas y la fecha para devolver funcionan sin la lista.</p>';
    abiertos.forEach(i => { const d = document.getElementById(i); if (d) d.open = true; });
    $("#acciones").innerHTML = g.length ? `<button type="button" class="btn btn-primary" data-a="copiar">Copiar la lista</button><a class="b2" id="wa" target="_blank" rel="noopener noreferrer">Compartir por WhatsApp</a><button type="button" class="b2" data-a="imprimir">Imprimir</button><button type="button" class="b2" data-a="borrar">Borrar mis respuestas</button>` : "";
    pintarAvance();
  }
  function pintarAvance() {
    const a = M.avance(E, E.hechas);
    $("#avance").textContent = a.total ? (a.hechas === a.total ? `${a.hechas} de ${a.total}. Todo revisado.` : `${a.hechas} de ${a.total}`) : "";
    $("#barra-av").hidden = !a.total; $("#barra-av i").style.width = a.total ? a.hechas / a.total * 100 + "%" : 0;
    if ($("#wa")) $("#wa").href = "https://wa.me/?text=" + encodeURIComponent(texto());
  }
  const texto = () => M.texto(E, E.hechas, M.plazo(E.compra));
  $("#items").addEventListener("change", ev => {
    const t = ev.target; E.hechas = t.checked ? [...E.hechas, t.value] : E.hechas.filter(x => x !== t.value);
    $("#i-" + t.value).classList.toggle("si", t.checked); guardar(); pintarAvance();
  });
  document.addEventListener("click", ev => {
    const ir = ev.target.closest("[data-ir]"), a = ev.target.closest("[data-a]");
    if (ir) { const d = document.getElementById(ir.dataset.ir); d.scrollIntoView({ behavior: suave() }); const f = d.querySelector("h3[tabindex], select"); if (f) f.focus({ preventScroll: true }); }
    if (!a) return;
    if (a.dataset.a === "copiar") copiar(texto(), "Lista copiada.");
    if (a.dataset.a === "imprimir") { const d = [...document.querySelectorAll("#items details")], ab = d.map(x => x.open); d.forEach(x => x.open = true); window.print(); d.forEach((x, i) => x.open = ab[i]); }
    if (a.dataset.a === "enlace") copiar(window.GUARDADO.enlace(E), "Enlace copiado. Quien lo tenga verá estas respuestas.");
    if (a.dataset.a === "borrar") { E = nuevo(); try { localStorage.removeItem(CLAVE); } catch (e) {} guardado(); pintarEquipos(); pintarLista(); pintarFecha(); avisar("Respuestas borradas."); $("#e-monitor").focus(); }
    if (a.dataset.a === "ics") {
      const r = M.plazo(E.compra), t = D.tiendas[E.compra.tienda], u = URL.createObjectURL(new Blob([M.ics(r, t ? t.n.replace(/ \(.*/, "") : "")], { type: "text/calendar;charset=utf-8" }));
      const l = document.createElement("a"); l.href = u; l.download = "devolver-" + r.limite + ".ics"; document.body.append(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 6e4);
    }
  });

  /* ---------- Prueba: Hz ---------- */
  let midiendo = false, demo = 0;
  $("#hz-medir").addEventListener("click", () => {
    if (midiendo) return; midiendo = true; parar();
    const t = [], b = $("#hz-medir"), ini = performance.now(); $("#hz-ver").hidden = true; $("#hz-res").innerHTML = "<p>Midiendo. No cambien de pestaña.</p>";
    let oculta = false; const ver = () => { if (document.hidden) oculta = true; }; document.addEventListener("visibilitychange", ver);
    const fin = () => { midiendo = false; document.removeEventListener("visibilitychange", ver); clearTimeout(tope); b.textContent = "Medir otra vez"; };
    const tope = setTimeout(() => { if (midiendo) { fin(); $("#hz-res").innerHTML = "<p>El navegador detuvo la medición. Dejen esta pestaña a la vista y repitan.</p>"; } }, 6000);
    const paso = x => { if (!midiendo) return; t.push(x); if (performance.now() - ini < 2000) return requestAnimationFrame(paso); fin(); if (oculta) { $("#hz-res").innerHTML = "<p>La pestaña dejó de verse y la medida no sirve. Repitan.</p>"; return; } resHz(M.medirHz(t)); };
    requestAnimationFrame(paso);
  });
  function resHz(m) {
    if (!m.ok) { $("#hz-res").innerHTML = "<p>La lectura salió irregular. Cierren otras pestañas o el juego que esté abierto y repitan.</p>"; return; }
    const tel = matchMedia("(pointer: coarse)").matches && !matchMedia("(any-pointer: fine)").matches;
    const ruta = '<p class="ruta"><span>Configuración</span><span>Sistema</span><span>Pantalla</span><span>Pantalla avanzada</span></p>';
    let d;
    if (m.hz <= 60) d = tel ? "<p>En un teléfono, el navegador o el ahorro de batería pueden limitar la medida a 60 aunque la pantalla llegue a más. Quiten el ahorro y repitan.</p>"
      : `<p>Si la caja de su pantalla promete más, en Windows se cambia aquí:</p>${ruta}<p>Si el número no aparece, prueben otro cable o puerto. En una laptop, conecten el cargador y repitan.</p>`;
    else d = `<p>Su pantalla trabaja por encima de 60 Hz. ${tel ? "Compárenlo con la ficha del teléfono." : "Compárenlo con el número de la caja. Si es menor, se cambia en Pantalla avanzada."}</p>`;
    $("#hz-res").innerHTML = `<p><span class="num">≈ ${m.hz} Hz</span></p>${d}`;
    if (m.hz >= 75) { $("#hz-ver").hidden = false; $("#d-n").textContent = m.hz + " Hz"; }
  }
  function parar() { cancelAnimationFrame(demo); demo = 0; $("#hz-demo").hidden = true; $("#hz-ver").textContent = "Ver la diferencia con 60"; }
  $("#hz-ver").addEventListener("click", () => {
    if (demo) return parar();
    $("#hz-demo").hidden = false; $("#hz-ver").textContent = "Detener";
    const an = $("#dn").parentNode.clientWidth - 32, ini = performance.now(); let ult = -1;
    const pos = ms => { const x = (ms / 1100) % 2; return (x < 1 ? x : 2 - x) * an; };
    const paso = t => { const ms = t - ini; if (ms > 12000) return parar(); const k = Math.floor(ms * .06); $("#dn").style.transform = `translateX(${pos(Math.max(0, ms))}px)`; if (k !== ult) { ult = k; $("#d60").style.transform = `translateX(${pos(Math.max(0, k / .06))}px)`; } demo = requestAnimationFrame(paso); };
    demo = requestAnimationFrame(paso);
  });

  /* ---------- Prueba: puntos muertos ---------- */
  const COL = [["#000000", "negro"], ["#ffffff", "blanco"], ["#ff0000", "rojo"], ["#00ff00", "verde"], ["#0000ff", "azul"]];
  const P = $("#pantalla"); let color = 0, ultimo = 0, limpia;
  function mostrarColor() { P.style.background = COL[color][0]; $("#px-ayuda").textContent = `${color + 1} de 5, ${COL[color][1]}. ${color < 4 ? "Toquen para cambiar." : "Toquen para terminar."}`; ayuda(); }
  function ayuda() { P.classList.remove("limpia"); clearTimeout(limpia); limpia = setTimeout(() => P.classList.add("limpia"), 2200); }
  function abrirPx() {
    color = 0; ultimo = performance.now(); P.hidden = false; document.body.style.overflow = "hidden"; mostrarColor(); P.focus();
    if (P.requestFullscreen) P.requestFullscreen().catch(() => {}); /* en iPhone queda sobre la página */
  }
  function cerrarPx(fin) {
    if (P.hidden) return; P.hidden = true; clearTimeout(limpia); document.body.style.overflow = "";
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    $("#px-abrir").textContent = "Repetir"; $("#px-abrir").focus();
    $("#px-res").innerHTML = fin ? "<p>¿Vieron un punto que no cambiaba? Anoten dónde está, tómenle una foto y llévenlo a la tienda antes de que venza el plazo. Si todo se vio parejo, la pantalla pasó.</p>" : "";
  }
  /* Entre un color y otro pasa al menos medio segundo, para que tocar rápido no produzca destellos */
  function otroColor() { const a = performance.now(); if (a - ultimo < 500) return; ultimo = a; if (color === 4) return cerrarPx(true); color++; mostrarColor(); }
  $("#px-abrir").addEventListener("click", abrirPx);
  P.addEventListener("click", ev => ev.target.id === "px-salir" ? cerrarPx() : otroColor());
  P.addEventListener("pointermove", ev => { if (ev.pointerType === "mouse" && Math.abs(ev.movementX) + Math.abs(ev.movementY) > 6) ayuda(); });
  P.addEventListener("keydown", ev => {
    if (ev.key === "Escape") cerrarPx();
    else if (ev.key === "Tab") { ev.preventDefault(); (document.activeElement === P ? $("#px-salir") : P).focus(); }
    else if ([" ", "Enter", "ArrowRight"].includes(ev.key) && ev.target === P && !ev.repeat) { ev.preventDefault(); otroColor(); }
  });
  document.addEventListener("fullscreenchange", () => { if (!document.fullscreenElement) cerrarPx(); });

  /* ---------- Prueba: teclado ---------- */
  /* [código, rótulo, ancho]. Con "!" delante: la tecla la captura el sistema o no existe en todas las laptops. */
  const FILAS = [
    [["Escape", "Esc"], ...Array.from({ length: 12 }, (_, i) => ["F" + (i + 1), "F" + (i + 1)]), ["Delete", "Supr"]],
    [["Backquote", "`"], ..."1234567890".split("").map(n => ["Digit" + n, n]), ["Minus", "-"], ["Equal", "="], ["Backspace", "Borrar", 2]],
    [["Tab", "Tab", 1.5], ..."QWERTYUIOP".split("").map(l => ["Key" + l, l]), ["BracketLeft", "["], ["BracketRight", "]"], ["Backslash", "\\", 1.5]],
    [["CapsLock", "Bloq Mayús", 1.8], ..."ASDFGHJKL".split("").map(l => ["Key" + l, l]), ["Semicolon", ";"], ["Quote", "'"], ["Enter", "Enter", 2.2]],
    [["ShiftLeft", "Mayús", 1.4], ["!IntlBackslash", "<"], ..."ZXCVBNM".split("").map(l => ["Key" + l, l]), ["Comma", ","], ["Period", "."], ["Slash", "/"], ["ShiftRight", "Mayús", 2.4]],
    [["ControlLeft", "Ctrl", 1.2], ["!Fn", "Fn"], ["!MetaLeft", "Win"], ["AltLeft", "Alt", 1.2], ["Space", "Espacio", 5], ["AltRight", "Alt Gr", 1.2], ["!ControlRight", "Ctrl", 1.2], ["ArrowLeft", "←"], ["ArrowUp", "↑"], ["ArrowDown", "↓"], ["ArrowRight", "→"]]
  ];
  const TOTAL = FILAS.flat().filter(k => k[0][0] !== "!"), dadas = new Set(); let probando = false, esc1 = 0;
  $("#teclas").innerHTML = FILAS.map(f => `<div class="fila">${f.map(([c, n, a]) => { const no = c[0] === "!"; return `<b data-k="${no ? c.slice(1) : c}"${no ? ' class="no"' : ""}${a ? ` style="flex-grow:${a}"` : ""}>${esc(n)}</b>`; }).join("")}</div>`).join("");
  const tecla = c => document.querySelector(`#teclas [data-k="${c}"]`);
  if (navigator.keyboard && navigator.keyboard.getLayoutMap) navigator.keyboard.getLayoutMap().then(m => m.forEach((v, c) => { const b = tecla(c); if (b && !c.startsWith("Digit") && v.trim()) b.textContent = v.toUpperCase(); })).catch(() => {});
  function pintarTc(fin) {
    const n = TOTAL.filter(k => dadas.has(k[0])).length, faltan = TOTAL.filter(k => !dadas.has(k[0])).map(k => tecla(k[0]).textContent);
    $("#tc-res").innerHTML = probando ? `<p><b>${n} de ${TOTAL.length}</b> teclas respondieron. Para salir, toquen Terminar o Esc 2 veces seguidas.</p>`
      : fin && n ? `<p><b>${n} de ${TOTAL.length}</b> teclas respondieron.${faltan.length ? ` Faltan: ${esc(faltan.join(" "))}. Repitan esas antes de culpar al teclado: Alt Gr o Supr pueden no existir en su laptop, y las F a veces piden mantener Fn.` : " Todas funcionan."}</p>` : "";
    $("#teclas").setAttribute("aria-label", `Dibujo del teclado. ${n} de ${TOTAL.length} teclas respondieron.`);
  }
  function teclado(si) { probando = si; $("#teclas").classList.toggle("act", si); $("#tc-abrir").textContent = si ? "Terminar" : dadas.size ? "Continuar" : "Empezar"; $("#tc-cero").hidden = si || !dadas.size; if (si) $("#tc-abrir").blur(); else document.querySelectorAll(".aqui").forEach(b => b.classList.remove("aqui")); pintarTc(true); }
  $("#tc-abrir").addEventListener("click", () => teclado(!probando));
  $("#tc-cero").addEventListener("click", () => { dadas.clear(); document.querySelectorAll("#teclas .on").forEach(b => b.classList.remove("on")); teclado(true); });
  addEventListener("keydown", ev => {
    if (!probando) return;
    ev.preventDefault(); if (ev.repeat) return;
    if (ev.code === "Escape") { if (performance.now() - esc1 < 900) { teclado(false); $("#tc-abrir").focus(); return; } esc1 = performance.now(); } else esc1 = 0;
    const b = tecla(ev.code); if (!b) return;
    dadas.add(ev.code); b.classList.add("on", "aqui"); if (/^(Key|Bracket|Semi|Quote|Back[qs]l?|Minus|Equal|Comma|Period|Slash|Intl)/.test(ev.code) && ev.key.length === 1 && ev.key.trim() && !ev.altKey && !ev.ctrlKey && !ev.shiftKey) b.textContent = ev.key.toUpperCase();
    pintarTc();
  });
  addEventListener("keyup", ev => { if (!probando) return; ev.preventDefault(); const b = tecla(ev.code); if (b) { b.classList.remove("aqui"); if (ev.code === "PrintScreen") b.classList.add("on"); } });
  addEventListener("blur", () => document.querySelectorAll(".aqui").forEach(b => b.classList.remove("aqui")));

  /* ---------- Prueba: altavoces ---------- */
  let audio, sonando;
  document.querySelectorAll("[data-lado]").forEach(b => b.addEventListener("click", async () => {
    const A = window.AudioContext || window.webkitAudioContext, lado = +b.dataset.lado;
    try {
      audio = audio || new A(); if (audio.state !== "running") await audio.resume();
      if (sonando) { sonando.o.onended = null; sonando.o.stop(); sonando.b.classList.remove("suena"); }
      const o = audio.createOscillator(), g = audio.createGain(), u = audio.createChannelMerger(2), t = audio.currentTime;
      o.type = "sine"; o.frequency.value = 440; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.12, t + .08); g.gain.setValueAtTime(.12, t + .9); g.gain.linearRampToValueAtTime(0, t + 1);
      o.connect(g); g.connect(u, 0, lado < 0 ? 0 : 1); u.connect(audio.destination); o.start(t); o.stop(t + 1.02);
      sonando = { o, b }; b.classList.add("suena"); o.onended = () => { b.classList.remove("suena"); sonando = null; };
      $("#so-res").innerHTML = `<p>Debe sonar solo a la ${lado < 0 ? "izquierda" : "derecha"}. ¿Sale por los dos lados? Miren si el equipo tiene activado el audio mono. En un teléfono, giren la pantalla para distinguirlos.</p>`;
    } catch (e) { $("#so-res").innerHTML = "<p>El navegador no permitió el sonido. Revisen que la pestaña no esté silenciada.</p>"; }
  }));

  /* ---------- Fecha para devolver ---------- */
  const F = $("#f-fecha");
  function pintarFecha() {
    const c = E.compra, t = D.tiendas[c.tienda], tipo = t && t.tipos.find(x => x.id === c.tipo), op = (v, n, a) => `<option value="${v}"${a === v ? " selected" : ""}>${n}</option>`;
    const foco = document.activeElement && F.contains(document.activeElement) ? document.activeElement.id : null;
    const mano = c.tienda === "otra" || fueraDeRegla();
    F.innerHTML = `<label for="cTienda">Tienda<select id="cTienda" name="tienda">${op("", "Elijan una", c.tienda)}${Object.entries(D.tiendas).map(([k, x]) => op(k, x.n, c.tienda)).join("")}${op("otra", "Otra tienda u otro país", c.tienda)}</select></label>
      ${t ? `<label for="cTipo">¿Qué compraron?<select id="cTipo" name="tipo">${op("", "Elijan uno", c.tipo)}${t.tipos.map(x => op(x.id, x.n, c.tipo)).join("")}</select></label>
      <label for="cDia">Día de compra<input type="date" id="cDia" name="dia" value="${c.dia}" max="${M.hoy()}"></label>` : ""}
      ${tipo && tipo.socio ? `<label class="marca"><input type="checkbox" id="cSocio" name="socio"${c.socio ? " checked" : ""}> Se compró con My Best Buy Plus o Total</label>` : ""}
      <label for="cLimite" id="mano"${mano ? "" : " hidden"}>Fecha límite que dice su recibo<input type="date" id="cLimite" name="limite" value="${c.limite}"></label>`;
    if (foco && document.getElementById(foco)) document.getElementById(foco).focus();
    pintarLimite();
  }
  const fueraDeRegla = () => { const c = E.compra, t = D.tiendas[c.tienda], d = M.aNum(c.dia); return !!t && !!c.tipo && !isNaN(d) && d <= M.aNum(M.hoy()) && (d < M.aNum(t.desde) || d > M.aNum(t.hasta)); };
  function pintarLimite() {
    const c = E.compra, t = D.tiendas[c.tienda], tipo = t && t.tipos.find(x => x.id === c.tipo), r = M.plazo(c), caja = $("#limite"), fte = t ? `<small>${[tipo && tipo.nota, t.nota].filter(Boolean).map(esc).join(" ")} Regla consultada el ${D.revisado}: ${lnk(D.fuentes[t.f])}.</small>` : "";
    caja.classList.toggle("hay", r.estado === "listo");
    if (r.estado === "listo") {
      const q = r.quedan, cuando = q > 1 ? `<p class="quedan${q <= 3 ? " cau" : ""}">Quedan ${q} días.</p>` : q === 1 ? '<p class="quedan cau">Queda 1 día.</p>' : q === 0 ? '<p class="quedan cau">Vence hoy.</p>' : `<p class="quedan mal">Venció hace ${-q} ${q === -1 ? "día" : "días"}. Pregunten en la tienda y revisen la garantía del fabricante.</p>`;
      caja.innerHTML = `<p>${q < 0 ? "La fecha límite era el" : "Pueden devolverlo hasta el"} <span class="num">${M.larga(r.limite)}</span></p>${cuando}${r.manual ? "" : "<p>Confírmenlo en el recibo: es el que manda.</p>"}${r.aviso ? `<div class="botones"><button type="button" class="btn btn-primary" data-a="ics">Descargar recordatorio</button></div><small>Archivo .ics para el calendario. ${r.antes ? `Avisa ${r.antes} días antes, el ${M.larga(r.aviso)}.` : "Avisa el mismo día en que vence, porque quedan 3 días o menos."}</small>` : ""}${r.manual ? "" : fte}`;
    } else caja.innerHTML = { falta: "<p>Elijan la tienda, el producto y el día de compra. Aquí sale la fecha límite.</p>", futuro: "<p>Ese día todavía no llega. Revisen la fecha de compra.</p>", manual: "<p>Cada tienda y cada país tiene su plazo. Escriban la fecha límite de su recibo y les decimos cuánto queda.</p>", fuera: t ? `<p>La regla que tenemos cubre ${t.cubre}. Para ese día, escriban la fecha límite de su recibo.</p>${fte}` : "" }[r.estado];
  }
  F.addEventListener("submit", ev => ev.preventDefault());
  F.addEventListener("change", ev => {
    const t = ev.target, c = E.compra;
    c[t.name] = t.type === "checkbox" ? t.checked : t.value;
    if (t.name === "tienda") { c.tipo = ""; c.socio = false; c.limite = ""; }
    if (t.name === "tipo") c.socio = false;
    guardar();
    if (t.name === "tienda" || t.name === "tipo") pintarFecha(); else { $("#mano").hidden = !(c.tienda === "otra" || fueraDeRegla()); pintarLimite(); }
    pintarAvance();
  });

  $("#revisado").textContent = D.revisado;
  $("#fuentes").innerHTML = Object.values(D.fuentes).map(f => `<li>${lnk(f)}</li>`).join("");
  pintarEquipos(); pintarLista(); pintarFecha();
  guardado(); if (window.GUARDADO.aviso) { guardar(); avisar(window.GUARDADO.aviso); }
})();

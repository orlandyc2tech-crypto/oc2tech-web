/* Pantallas de "¿Por qué va lento mi internet?". Datos en datos.js, reglas en motor.js y la casa 3D en casa.js. */
(function () {
  const D = window.IND, M = window.INM, $ = s => document.querySelector(s), n1 = M.n1;
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const quieto = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lnk = f => `<a href="${f[1]}" target="_blank" rel="noopener noreferrer">${esc(f[0])}</a>`;
  const NIVEL = ["Sin señal útil", "Justo", "Bien"], TINTE = ["#FF5C76", "#F2AE2B", "#2FD396"];

  /* ---------- Estado, guardado solo en este navegador ---------- */
  const CLAVE = "oc2internet", CAMPOS = ["plan", "cable", "cerca", "lejos", "ping", "pingUso"];
  const nuevo = () => ({ sintomas: [], equipos: "", cuando: "", nose: false, plan: "", cable: "", cerca: "", lejos: "", ping: "", pingUso: "", usos: {},
    casa: { pisos: 1, cuartos: 4, tam: "media", pared: "bloque", banda: "5", hoy: { x: .07, y: .12, p: 0 }, prueba: null, falla: { x: .86, y: .82, p: 0 }, tocada: false }, sin3d: false });
  let E = nuevo(), modo = "hoy";
  const OPC = { pisos: [1, 2], cuartos: [2, 3, 4, 6], tam: Object.keys(D.tamanos), pared: Object.keys(D.paredes), banda: ["2.4", "5", "6"] };
  try {
    const g = window.GUARDADO.leer(CLAVE);
    if (g && typeof g === "object") {
      E.sintomas = D.sintomas.map(s => s[0]).filter(s => (g.sintomas || []).includes(s));
      ["equipos", "cuando"].forEach(k => { if (D[k].some(o => o[0] === g[k])) E[k] = g[k]; });
      CAMPOS.forEach(k => { if (typeof g[k] === "string") E[k] = g[k].slice(0, 9); });
      E.nose = g.nose === true; E.sin3d = g.sin3d === true;
      D.usos.forEach(u => { const n = g.usos && g.usos[u.id]; if (Number.isInteger(n) && n > 0 && n < 10) E.usos[u.id] = n; });
      const c = g.casa || {}, pt = q => q && [q.x, q.y].every(v => v >= 0 && v <= 1) && [0, 1].includes(q.p) ? { x: q.x, y: q.y, p: Math.min(q.p, (E.casa.pisos || 1) - 1) } : null;
      for (const k in OPC) if (OPC[k].includes(c[k])) E.casa[k] = c[k];
      E.casa.hoy = pt(c.hoy) || E.casa.hoy; E.casa.falla = pt(c.falla) || E.casa.falla; E.casa.prueba = pt(c.prueba); E.casa.tocada = c.tocada === true;
      if (E.casa.prueba) modo = "prueba";
    }
  } catch (e) { /* sin almacenamiento, funciona igual */ }
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(E)); } catch (e) {} };
  /* El aviso se decide al entrar y al empezar de cero, nunca en medio de una respuesta: movería lo que están tocando */
  const guardado = () => { $("#guardado").innerHTML = JSON.stringify({ ...E, sin3d: false }) !== JSON.stringify(nuevo()) ? window.GUARDADO.linea("borrar", "enlace") : ""; };
  let reloj; function avisar(t) { $("#aviso").innerHTML = `<p>${esc(t)}</p>`; clearTimeout(reloj); reloj = setTimeout(() => $("#aviso").innerHTML = "", 4000); }
  function copiar(t, ok) {
    const plan = () => { const x = document.createElement("textarea"); x.value = t; document.body.append(x); x.select(); let r = false; try { r = document.execCommand("copy"); } catch (e) {} x.remove(); avisar(r ? ok : "El navegador no permitió copiar."); };
    navigator.clipboard ? navigator.clipboard.writeText(t).then(() => avisar(ok), plan) : plan();
  }
  const respuestas = () => ({ sintomas: E.sintomas, equipos: E.equipos, cuando: E.cuando, plan: E.nose ? null : M.numero(E.plan), cable: M.numero(E.cable), cerca: M.numero(E.cerca), lejos: M.numero(E.lejos), ping: M.numero(E.ping), pingUso: M.numero(E.pingUso), necesita: M.suma(E.usos).b });

  /* ---------- Preguntas ---------- */
  const ops = (n, l, tipo, marcado) => `<div class="ch">${l.map(([v, t]) => `<label><input type="${tipo}" name="${n}" value="${v}" id="${n}-${String(v).replace(".", "")}"${marcado(v) ? " checked" : ""}><span>${t}</span></label>`).join("")}</div>`;
  function pintarPreg() {
    $("#f-preg").innerHTML = `<fieldset><legend>¿Qué les pasa?</legend>${ops("sintomas", D.sintomas, "checkbox", v => E.sintomas.includes(v))}</fieldset><fieldset><legend>¿En qué equipos?</legend>${ops("equipos", D.equipos, "radio", v => E.equipos === v)}</fieldset><fieldset><legend>¿Cuándo?</legend>${ops("cuando", D.cuando, "radio", v => E.cuando === v)}</fieldset>`;
  }
  $("#f-preg").addEventListener("change", ev => {
    const t = ev.target; if (t.name === "sintomas") E.sintomas = D.sintomas.map(s => s[0]).filter(s => s === t.value ? t.checked : E.sintomas.includes(s)); else E[t.name] = t.value;
    if (t.value === "juegos" && t.checked) $("#ping").open = true; guardar(); pintarRes();
  });

  /* ---------- Mediciones ---------- */
  const DIB = {
    cable: '<rect x="8" y="42" width="40" height="13" rx="3"/><path d="M15 42V24M41 42V24M16 49h.1M22 49h.1"/><path class="v" d="M48 49h14c8 0 6-19 14-19h8"/><rect x="84" y="16" width="40" height="27" rx="2"/><path d="M78 52h52l-4-9H82z"/>',
    cerca: '<rect x="8" y="42" width="40" height="13" rx="3"/><path d="M15 42V24M41 42V24M16 49h.1M22 49h.1"/><path class="v" d="M56 40c5 5 5 13 0 18M64 34c8 8 8 22 0 30"/><rect x="82" y="22" width="24" height="42" rx="4"/><path d="M91 27h6"/>',
    lejos: '<rect x="4" y="42" width="34" height="13" rx="3"/><path d="M10 42V26M32 42V26"/><path class="v" d="M44 42c4 4 4 10 0 14M51 37c6 7 6 17 0 24"/><path d="M66 10v56M74 10v56M66 24h8M66 38h8M66 52h8"/><path class="v" stroke-dasharray="1 7" d="M82 42c4 4 4 10 0 14M89 37c6 7 6 17 0 24"/><rect x="104" y="22" width="24" height="42" rx="4"/><path d="M113 27h6"/>'
  };
  const campo = (k, u, extra = "") => `<span class="campo"><input id="m-${k}" name="${k}" inputmode="decimal" autocomplete="off" maxlength="9" value="${esc(E[k])}"${extra}><b>${u}</b></span>`;
  function pintarMedir() {
    $("#f-medir").innerHTML = `<div class="plan"><label for="m-plan">¿Cuánto pagan?${campo("plan", "Mbps", E.nose ? " disabled" : "")}</label><label class="marca"><input type="checkbox" id="m-nose"${E.nose ? " checked" : ""}>No lo sé</label><p class="nota" id="n-plan"${E.nose ? "" : " hidden"}>Está en la factura o en la cuenta de la compañía, junto a “Mbps” o “velocidad de bajada”. 1 Gbps son 1,000 Mbps. Pueden seguir sin ese dato.</p></div>
      <div class="sitios">${D.medidas.map(([k, n, d]) => `<div class="sitio"><svg viewBox="0 0 136 74" aria-hidden="true">${DIB[k]}</svg><label for="m-${k}">${n}</label><p id="d-${k}">${d}</p>${campo(k, "Mbps", ` aria-describedby="d-${k}"`)}</div>`).join("")}</div>
      <details class="ping" id="ping"${E.sintomas.includes("juegos") || E.ping || E.pingUso ? " open" : ""}><summary>Para juegos y videollamadas: el ping</summary><div><p class="nota">Las dos pruebas lo muestran como latencia sin carga y con carga. En fast.com está en “Mostrar más información”.</p><label for="m-ping">Con la red libre${campo("ping", "ms")}</label><label for="m-pingUso">Con una descarga${campo("pingUso", "ms")}</label></div></details>`;
  }
  $("#f-medir").addEventListener("input", ev => {
    const t = ev.target;
    if (t.id === "m-nose") { E.nose = t.checked; $("#m-plan").disabled = t.checked; $("#n-plan").hidden = !t.checked; }
    else { E[t.name] = t.value; t.setAttribute("aria-invalid", t.value.trim() !== "" && M.numero(t.value) == null); }
    guardar(); pintarRes(); pintarTotal();
  });
  ["#f-preg", "#f-medir", "#f-casa", "#f-conv"].forEach(s => $(s).addEventListener("submit", ev => ev.preventDefault()));

  /* ---------- Colores del piso ---------- */
  const lienzo = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
  const RAYA = lienzo(16, 16), PUNTO = lienzo(14, 14);
  { let g = RAYA.getContext("2d"); g.strokeStyle = "#1a0008"; g.lineWidth = 4; for (const i of [-16, 0, 16]) { g.beginPath(); g.moveTo(i - 2, 18); g.lineTo(i + 18, -2); g.stroke(); } g = PUNTO.getContext("2d"); g.fillStyle = "#3a1d00"; g.beginPath(); g.arc(7, 7, 2.2, 0, 7); g.fill(); }
  const mez = (a, b, t) => a + (b - a) * t, lim = (v, a, b) => Math.max(a, Math.min(b, v));
  const COL = { lejos: [38, 185, 130], cerca: [128, 240, 196], justo: [242, 174, 43], sin: [194, 59, 84] };
  function pintarPiso(c, k, r, p) {
    const nx = 176, ny = Math.round(nx * k.d / k.w), v = M.mapa(k, r, p, nx, ny), base = lienzo(nx, ny), trama = [lienzo(nx, ny), lienzo(nx, ny)], ct = [base, ...trama].map(x => x.getContext("2d")), im = ct.map(g => g.createImageData(nx, ny));
    for (let i = 0; i < v.length; i++) {
      const s = v[i], a = lim((s - D.bien) / 1.6 + .5, 0, 1), b = lim((s - D.justo) / 1.6 + .5, 0, 1), q = lim((s - D.bien) / 34, 0, 1);
      for (let j = 0; j < 3; j++) im[0].data[i * 4 + j] = mez(COL.sin[j], mez(COL.justo[j], mez(COL.lejos[j], COL.cerca[j], q), a), b);
      im[0].data[i * 4 + 3] = 255; im[1].data[i * 4 + 3] = (1 - b) * 255; im[2].data[i * 4 + 3] = b * (1 - a) * 255;
    }
    ct.forEach((g, i) => g.putImageData(im[i], 0, 0));
    const g = c.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(base, 0, 0, c.width, c.height);
    [RAYA, PUNTO].forEach((t, i) => { const m = lienzo(c.width, c.height), h = m.getContext("2d"); h.drawImage(trama[i], 0, 0, m.width, m.height); h.globalCompositeOperation = "source-in"; h.fillStyle = h.createPattern(t, "repeat"); h.fillRect(0, 0, m.width, m.height); g.globalAlpha = .38; g.drawImage(m, 0, 0); g.globalAlpha = 1; });
  }

  /* ---------- Plano en 2D: versión sin 3D e imagen para compartir ---------- */
  const PARED2 = { tablaroca: "#F4F6F9", ladrillo: "#D9825F", bloque: "#C6CED7", concreto: "#98A3B0" };
  function dibujar(g, x, y, w, k, r, p, o = {}) {
    const e = w / k.w, h = k.d * e, m = lienzo(Math.max(2, Math.round(w)), Math.max(2, Math.round(h))); pintarPiso(m, k, r, p); g.drawImage(m, x, y, w, h);
    g.strokeStyle = PARED2[E.casa.pared]; g.lineCap = "square"; g.lineWidth = Math.max(4, .2 * e); g.strokeRect(x, y, w, h); k.muros.forEach(q => { g.beginPath(); g.moveTo(x + q[0] * e, y + q[1] * e); g.lineTo(x + q[2] * e, y + q[3] * e); g.stroke(); });
    const punto = (q, col, borde) => { if (!q || q.p !== p) return; g.beginPath(); g.arc(x + q.x * e, y + q.y * e, o.radio || 11, 0, 7); g.fillStyle = col; g.fill(); g.lineWidth = 3; g.strokeStyle = borde; g.stroke(); };
    punto(o.hoy, "rgba(27,59,110,.75)", "#EAF1FB"); punto(o.falla, "#0A1F44", "#fff"); punto(r, "#FF7A1A", "#fff"); return h;
  }
  const plano = {
    cajas: [], giro: () => 0,
    poner(e) {
      const c = $("#plano"), W = c.clientWidth, H = c.clientHeight, z = Math.min(devicePixelRatio || 1, 2), k = e.k; if (!W) return; c.width = W * z; c.height = H * z; const g = c.getContext("2d"); g.scale(z, z); this.k = k;
      const fila = k.pisos === 2 && W > 620, col = fila ? 2 : 1, fil = k.pisos / col, esc2 = Math.min((W - 30 * (col + 1)) / col / k.w, (H - 46 * (fil + 1)) / fil / k.d), w = k.w * esc2, h = k.d * esc2, sx = (W - w * col) / (col + 1), sy = (H - h * fil) / (fil + 1);
      this.cajas = []; for (let p = 0; p < k.pisos; p++) { const x = fila ? sx + p * (w + sx) : sx, y = fila ? sy : sy + (k.pisos - 1 - p) * (h + sy); this.cajas[p] = { x, y, e: esc2 }; dibujar(g, x, y, w, k, e.r, p, e); if (k.pisos === 2) { g.fillStyle = "#EAF1FB"; g.font = "600 15px 'IBM Plex Sans', sans-serif"; g.fillText("Piso " + (p + 1), x, y - 10); } }
      colocar();
    },
    aPantalla(q) { const c = this.cajas[q.p]; return [c.x + q.x * c.e, c.y + q.y * c.e]; },
    aCasa(x, y, alto, p0) { const f = p => { const c = this.cajas[p]; return { x: (x - c.x) / c.e, y: (y - c.y) / c.e, p }; }; for (let p = 0; p < this.k.pisos; p++) { const q = f(p); if (q.x >= 0 && q.y >= 0 && q.x <= this.k.w && q.y <= this.k.d) return q; } return f(p0); }
  };

  /* ---------- La casa ---------- */
  let vista = null, tres = null, cargada = false;
  const enM = (q, k) => q && { x: q.x * k.w, y: q.y * k.d, p: Math.min(q.p, k.pisos - 1) };
  function escena() {
    const c = E.casa, k = M.casa(c), hoy = enM(c.hoy, k), pr = enM(c.prueba, k), r = modo === "prueba" && pr ? pr : hoy, falla = enM(c.falla, k), s = M.senal(k, r, falla);
    return { k, conf: c, r, falla, f: falla, hoy: modo === "prueba" ? hoy : null, real: hoy, s, n: M.nivel(s), tinte: TINTE[M.nivel(s)] };
  }
  let dichoT;
  function pintarCasa(entero = true) {
    const e = escena(), a = M.cubre(e.k, e.r), antes = e.hoy && { c: M.cubre(e.k, e.hoy), s: M.senal(e.k, e.hoy, e.falla) }, na = antes && M.nivel(antes.s), dif = antes ? Math.round(e.s - antes.s) : 0;
    $("#marco").classList.toggle("dos", e.k.pisos === 2);
    $("#marcador").innerHTML = `<div><p>Casa con buena señal<span class="g">${antes ? `<s>${antes.c.bien}% → </s>` : ""}${a.bien}%</span></p></div><div><p>Donde falla<span class="g n${e.n}">${antes && na !== e.n ? `<s>${NIVEL[na]} → </s>` : ""}${NIVEL[e.n]}</span></p>${antes && dif ? `<p class="db">${dif > 0 ? "+" : "−"}${Math.abs(dif)} dB. Cada 3 dB ${dif > 0 ? "duplican" : "parten a la mitad"} la potencia.</p>` : ""}</div>`;
    clearTimeout(dichoT); dichoT = setTimeout(() => { $("#dicho").textContent = `Casa con buena señal: ${a.bien}%. Donde falla: ${NIVEL[e.n]}.`; }, 700);
    $("#pin-router span").textContent = modo === "hoy" ? "Router hoy" : "Router"; $("#pin-falla span").textContent = "Donde falla";
    $("#pin-router").setAttribute("aria-label", `Router, piso ${e.r.p + 1}`); $("#pin-falla").setAttribute("aria-label", `Donde falla, piso ${e.falla.p + 1}: ${NIVEL[e.n]}`);
    if (entero) {
      $("#modo").innerHTML = [["hoy", "Así está hoy"], ["prueba", "Probar otro lugar"]].map(([v, t]) => `<button type="button" data-modo="${v}" aria-pressed="${modo === v}">${t}</button>`).join("");
      $("#acc-casa").innerHTML = `<button type="button" class="btn btn-primary" data-a="mejor">Buscar el mejor lugar</button>${modo === "prueba" ? '<button type="button" class="b2" data-a="imagen">Guardar el antes y después</button>' : ""}`;
      $("#herr").innerHTML = `${tres ? '<button type="button" class="b2" data-a="izq" aria-label="Girar la casa a la izquierda">↺</button><button type="button" class="b2" data-a="der" aria-label="Girar la casa a la derecha">↻</button>' : ""}${webgl ? `<button type="button" class="b2" data-a="sin3d">${tres ? "Sin 3D" : "Ver en 3D"}</button>` : ""}`;
      const w = D.paredes[E.casa.pared], b = D.bandas[E.casa.banda]; $("#det-pared").textContent = `${w.d}: resta unos ${Math.round(e.k.db)} dB por pared en ${b.n}.${e.k.pisos === 2 ? ` El piso intermedio, de ${D.entrepisos[w.piso].n}, resta unos ${Math.round(e.k.dbPiso)}.` : ""}`; $("#n-banda").textContent = b.d;
    }
    if (vista) vista.poner(e);
  }
  function colocar() {
    if (!vista) return; const e = escena(), poner = (el, q, h) => { const [x, y] = vista.aPantalla(q, h); el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; };
    poner($("#pin-router"), e.r, .6); poner($("#pin-falla"), e.falla, .6); const h = $("#pin-hoy"); h.hidden = !e.hoy || Math.hypot(e.hoy.x - e.r.x, e.hoy.y - e.r.y) < 1.6 && e.hoy.p === e.r.p;
    if (!h.hidden) { const [x, y] = vista.aPantalla(e.hoy, .6); h.style.transform = `translate(${x}px,${y}px) translate(-50%,-190%)`; }
  }
  function pintarForm() {
    const c = E.casa, q = (n, t, l) => `<fieldset><legend>${t}</legend>${ops(n, l, "radio", v => String(c[n]) === String(v))}</fieldset>`;
    $("#f-casa").innerHTML = q("pisos", "Pisos", [[1, "1"], [2, "2"]]) + q("cuartos", "Cuartos por piso", OPC.cuartos.map(v => [v, v])) + q("tam", "Tamaño de cada piso", OPC.tam.map(v => [v, D.tamanos[v].n])) + q("pared", "Paredes", OPC.pared.map(v => [v, D.paredes[v].n])) + q("banda", "Red Wi-Fi", OPC.banda.map(v => [v, D.bandas[v].n])) + '<p class="nota" id="n-banda"></p>';
  }
  $("#f-casa").addEventListener("change", ev => {
    const t = ev.target, c = E.casa, num = t.name === "pisos" || t.name === "cuartos"; c[t.name] = num ? +t.value : t.value; c.tocada = true;
    if (t.name === "pisos") { if (c.pisos === 1) [c.hoy, c.prueba, c.falla].forEach(q => { if (q) q.p = 0; }); else if (c.hoy.p === 0 && c.falla.p === 0) c.falla.p = 1; }
    guardar(); pintarCasa(); pintarRes();
  });
  function aModo(m) { modo = m; if (m === "prueba" && !E.casa.prueba) E.casa.prueba = { ...E.casa.hoy }; if (m === "hoy") E.casa.prueba = null; }
  const objetivo = id => id === "pin-falla" ? "falla" : modo;
  function mover(cual, q) { const k = M.casa(E.casa), m = .35; E.casa[cual] = { x: lim(q.x, m, k.w - m) / k.w, y: lim(q.y, m, k.d - m) / k.d, p: q.p }; E.casa.tocada = true; }
  let toma = null, pend = 0;
  const alMover = () => { if (!pend) pend = requestAnimationFrame(() => { pend = 0; pintarCasa(false); }); };
  ["#pin-router", "#pin-falla"].forEach(s => {
    const b = $(s), rel = e => { const r = $("#marco").getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    b.addEventListener("pointerdown", e => { if (!vista) return; const c = objetivo(b.id), k = M.casa(E.casa), q = enM(E.casa[c], k), p = vista.aPantalla(q, .6), m = rel(e); toma = { c, dx: p[0] - m[0], dy: p[1] - m[1] }; b.setPointerCapture(e.pointerId); });
    b.addEventListener("pointermove", e => { if (!toma) return; const m = rel(e), q = vista.aCasa(m[0] + toma.dx, m[1] + toma.dy, .6, E.casa[toma.c].p); if (q) { mover(toma.c, q); alMover(); } });
    const fin = () => { if (toma) { toma = null; guardar(); pintarRes(); } }; b.addEventListener("pointerup", fin); b.addEventListener("pointercancel", fin);
    b.addEventListener("keydown", e => {
      const F = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1], PageUp: [0, 0, 1], PageDown: [0, 0, 0] }[e.key]; if (!F) return; e.preventDefault();
      const c = objetivo(b.id), k = M.casa(E.casa), q = enM(E.casa[c], k), g = Math.round((vista ? vista.giro() : 0) / (Math.PI / 2)) * Math.PI / 2;
      if (F.length === 3) q.p = Math.min(F[2], k.pisos - 1); else { q.x += (F[0] * Math.cos(g) + F[1] * Math.sin(g)) * .4; q.y += (F[1] * Math.cos(g) - F[0] * Math.sin(g)) * .4; }
      mover(c, q); guardar(); pintarCasa(false); pintarRes();
    });
  });
  const webgl = (() => { try { return !!document.createElement("canvas").getContext("webgl2"); } catch (e) { return false; } })();
  function sin3D() { if (tres) { tres.fin(); tres = null; } vista = plano; $("#cargando").hidden = true; $("#plano").hidden = false; pintarCasa(); }
  async function con3D() {
    $("#cargando").hidden = false; $("#plano").hidden = true;
    try {
      const m = await import("./casa.js"); tres = m.crear($("#marco"), { pintar: pintarPiso, grosor: p => D.paredes[p].grosor, quieto, alMover: colocar, alCaer: sin3D });
      vista = tres; $("#cargando").hidden = true; pintarCasa();
    } catch (e) { sin3D(); }
  }
  new IntersectionObserver((l, o) => { if (!l[0].isIntersecting || cargada) return; cargada = true; o.disconnect(); webgl && !E.sin3d ? con3D() : sin3D(); }, { rootMargin: "300px" }).observe($("#marco"));
  addEventListener("resize", () => { if (vista === plano) pintarCasa(false); });

  function buscar() {
    const k = M.casa(E.casa), hoy = enM(E.casa.hoy, k), falla = enM(E.casa.falla, k), m = M.mejor(k, falla), a = M.cubre(k, hoy), b = M.cubre(k, m), sa = M.senal(k, hoy, falla), sb = M.senal(k, m, falla);
    if (M.nivel(sb) <= M.nivel(sa) && b.bien - a.bien < 3) { avisar("Ya está en un buen lugar. Moverlo casi no cambia nada."); return; }
    aModo("prueba"); E.casa.tocada = true; const de = enM(E.casa.prueba, k), t0 = performance.now(), saltar = quieto() || de.p !== m.p;
    const paso = t => { const q = saltar ? 1 : lim((t - t0) / 900, 0, 1), s = q < .5 ? 2 * q * q : 1 - (2 - 2 * q) ** 2 / 2; mover("prueba", { x: mez(de.x, m.x, s), y: mez(de.y, m.y, s), p: m.p }); pintarCasa(q === 1); if (q < 1) requestAnimationFrame(paso); else { guardar(); pintarRes(); if (M.nivel(sb) < 2) avisar("Es el mejor lugar, pero ahí la señal sigue sin llegar bien."); } };
    requestAnimationFrame(paso);
  }
  async function imagen() {
    await document.fonts.ready; const e = escena(), k = e.k, a = M.cubre(k, e.hoy).bien, b = M.cubre(k, e.r).bien, na = M.nivel(M.senal(k, e.hoy, e.falla)), W = 1080, H = 1350, c = lienzo(W, H), g = c.getContext("2d");
    const f = g.createLinearGradient(0, 0, 0, H); f.addColorStop(0, "#00142D"); f.addColorStop(1, "#052A5C"); g.fillStyle = f; g.fillRect(0, 0, W, H); const t = (s, x, y, z, col = "#EAF1FB", p = 700, fam = "Outfit") => { g.font = `${p} ${z}px ${fam}, sans-serif`; g.fillStyle = col; g.fillText(s, x, y); };
    t("La señal de mi casa al mover el router", 60, 96, 46);
    [[e.hoy, "Hoy", a, na], [e.r, "Después", b, e.n]].forEach(([r, n, v, l], i) => {
      const y = 150 + i * 560, w = k.pisos === 2 ? 465 : 640; t(n, 60, y + 40, 40, i ? "#FF9440" : "#C3D2E8"); if (k.pisos === 1) { dibujar(g, 60, y + 66, w, k, r, 0, { falla: e.falla, radio: 17 }); t(v + "%", 740, y + 170, 100); t("con buena señal", 740, y + 215, 32, "#C3D2E8", 500, "IBM Plex Sans"); t("Donde falla:", 740, y + 310, 32, "#C3D2E8", 500, "IBM Plex Sans"); t(NIVEL[l], 740, y + 355, 40, ["#FF9DA9", "#FFC65C", "#5CE0AC"][l]); }
      else { [0, 1].forEach(p => { dibujar(g, 60 + p * (w + 30), y + 110, w, k, r, p, { falla: e.falla, radio: 15 }); t("Piso " + (p + 1), 60 + p * (w + 30), y + 92, 28, "#C3D2E8", 500, "IBM Plex Sans"); }); t(`${v}% con buena señal`, 60, y + 500, 46); t("Donde falla: " + NIVEL[l], 560, y + 500, 38, ["#FF9DA9", "#FFC65C", "#5CE0AC"][l]); }
    });
    t("Estimación. Naranja: router. Azul: donde falla.", 60, 1286, 28, "#C3D2E8", 500, "IBM Plex Sans"); t("oc2techhub.com/internet", 60, 1326, 30, "#FF9440", 600, "IBM Plex Sans");
    c.toBlob(async bl => {
      const ar = new File([bl], "router-antes-y-despues.png", { type: "image/png" });
      if (matchMedia("(pointer: coarse)").matches && navigator.canShare && navigator.canShare({ files: [ar] })) { try { await navigator.share({ files: [ar] }); return; } catch (x) { if (x.name === "AbortError") return; } }
      const u = URL.createObjectURL(bl), l = document.createElement("a"); l.href = u; l.download = ar.name; document.body.append(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 6e4); avisar("Imagen guardada.");
    }, "image/png");
  }

  /* ---------- Resultado ---------- */
  const TR = {
    compania: ["La línea", '<path d="M4 29h26M7 29V9l10-5v25M17 12h10v17M11 12v0M11 18v0M11 24v0M22 17v0M22 23v0"/>'], router: ["El router", '<rect x="4" y="18" width="26" height="10" rx="2.5"/><path d="M9 18V7M25 18V7M10 23h.1M15 23h.1"/>'],
    distancia: ["La distancia", '<path d="M17 28h.1M12 22.5a7 7 0 0 1 10 0M7.5 17.5a13.5 13.5 0 0 1 19 0M3 12.5a20 20 0 0 1 28 0"/>'], equipo: ["El equipo", '<rect x="10" y="3" width="14" height="28" rx="3"/><path d="M15 7h4"/>']
  };
  const VE = { mal: "Aquí está el freno", duda: "Revisar después", bien: "Bien", "": "Sin medir" };
  const bloque = (c, h) => `<p class="porque">${esc(c.porque)}</p>${c.id === "cobertura" ? deCasa() : ""}<div class="pasos">${[["gratis", "Gratis, primero", "uno"], ["barato", "Barato", ""], ["comprar", "Comprar", ""]].map(([k, n, cl]) => { const l = c.pasos[k], t = k === "gratis" && l.length > 1 ? "ol" : "ul"; return `<div class="paso ${l.length ? cl : "nada"}"><h${h} >${n}</h${h}>${l.length ? `<${t}>${l.map(x => `<li>${esc(x)}</li>`).join("")}</${t}>` : `<p>${k === "barato" ? "Nada en este paso." : "No hace falta comprar nada."}</p>`}</div>`; }).join("")}</div><p class="fte">${c.f.length > 1 ? "Fuentes" : "Fuente"}: ${c.f.map(f => lnk(D.fuentes[f])).join("; ")}.</p>`;
  function deCasa() {
    if (!E.casa.tocada) return ""; const k = M.casa(E.casa), h = enM(E.casa.hoy, k), f = enM(E.casa.falla, k), m = M.mejor(k, f), a = M.nivel(M.senal(k, h, f)), b = M.nivel(M.senal(k, m, f));
    const t = b > a ? `En la casa que armaron, moverlo al mejor lugar lleva ese punto de “${NIVEL[a]}” a “${NIVEL[b]}”.` : a === 2 ? "En la casa que armaron, ese punto debería tener buena señal. Revisen las paredes, los pisos y la banda que eligieron." : "En la casa que armaron, moverlo no basta para ese punto. Pasen al cable o al punto de acceso.";
    return `<p class="porque">${t} <a href="#casa">Ver la casa</a></p>`;
  }
  function pintarRes() {
    const r = respuestas(), d = M.diagnosticar(r), hayAlgo = E.sintomas.length || E.equipos || E.cuando || CAMPOS.some(k => E[k]) || E.nose || E.casa.tocada || Object.keys(E.usos).length, abiertos = [...document.querySelectorAll("#res details[open]")].map(x => x.id); let h = "", barra = "";
    if (!d.listo) { const f = [!E.sintomas.length && "qué les pasa", !E.equipos && "en qué equipos", !E.cuando && "cuándo"].filter(Boolean); h = `<p class="vacio">Falta marcar arriba: ${f.join(", ")}. <a href="#preguntas">Ir a las preguntas</a></p>`; }
    else {
      h = `<ol class="camino" aria-label="El recorrido de la señal">${d.camino.map(t => `<li class="${t.v}"><span class="o"><svg viewBox="0 0 34 34" aria-hidden="true">${TR[t.id][1]}</svg></span><b>${TR[t.id][0]}</b><small>${t.v || t.mbps == null && t.id !== "equipo" ? VE[t.v] : "Sin confirmar"}</small>${t.mbps != null ? `<small>${n1(t.mbps)} Mbps</small>` : ""}</li>`).join("")}</ol>`;
      const falta = [E.nose || r.plan ? "" : "lo que pagan", ...d.faltan.map(k => ({ cable: "con cable", cerca: "al lado del router", lejos: "donde falla" })[k])].filter(Boolean), nota = falta.length ? `<p class="fte">Para afinar, falta medir o escribir: ${falta.join(", ")}. <a href="#medir">Completar</a></p>` : "";
      if (d.causas.length) {
        const [a, ...o] = d.causas; barra = a.t;
        h += `<p class="seguro">${a.firme ? "Lo más probable" : "Es posible, falta comprobarlo"}</p><h3 class="veredicto">${esc(a.t)}</h3>${bloque(a, 4)}${nota}`;
        if (o.length) h += `<div class="otra"><h3 class="y">${o.length > 1 ? "También puede influir" : "También puede ser esto"}</h3><p class="cual">${M.primero(d)}</p>${o.map(c => `<details id="o-${c.id}"><summary>${esc(c.t)}</summary>${bloque(c, 4)}</details>`).join("")}</div>`;
      } else if (d.estado === "bien" || d.estado === "parcial") {
        const t = d.estado === "bien"; barra = t ? "No compren nada" : "Lo medido está bien";
        h += `<h3 class="veredicto">${barra}</h3><p class="porque">${t ? "Todo da lo esperado: la línea, el router y el lugar donde sentían el problema." : `Lo que midieron da lo esperado. Antes de darlo por bueno, midan también ${d.faltan.map(k => ({ cable: "con cable", cerca: "al lado del router", lejos: "donde falla" })[k]).join(" y ")}.`}</p><div class="pasos"><div class="paso uno"><h4>Si aun así lo notan lento</h4><ul><li>Prueben otra página o aplicación. Si solo falla una, el problema está en ese servicio.</li><li>Repitan las mediciones en el momento en que falla.</li><li>Sumen abajo lo que usan a la vez y compárenlo con su plan.</li></ul></div></div>${t ? "" : nota}`;
      } else { barra = "Falta una medición"; h += `<h3 class="veredicto">Falta una medición</h3><p class="porque">Con lo que hay no se puede separar la línea del Wi-Fi. Falta: ${falta.join(", ")}.</p><p class="fte"><a href="#medir">Completar</a></p>`; }
    }
    $("#res").innerHTML = h; abiertos.forEach(i => { const x = document.getElementById(i); if (x) x.open = true; });
    $("#acc-res").innerHTML = (d.listo ? '<button type="button" class="btn btn-primary" data-a="copiar">Copiar el resumen</button>' : "") + (hayAlgo ? '<button type="button" class="b2" data-a="borrar">Borrar mis respuestas</button>' : "");
    $("#barra").innerHTML = barra ? `<b>${esc(barra)}</b><i>Ver</i>` : ""; verBarra();
  }
  let resVisto = false, arriba = true, enCasa = false; const verBarra = () => { $("#barra").hidden = !$("#barra").innerHTML || resVisto || enCasa || !arriba; };
  new IntersectionObserver(l => { enCasa = l[l.length - 1].isIntersecting; verBarra(); }, { rootMargin: "-45% 0px -45% 0px" }).observe($("#casa"));
  new IntersectionObserver(l => { const e = l[l.length - 1]; resVisto = e.isIntersecting; arriba = e.boundingClientRect.top > 0; verBarra(); }, { rootMargin: "0px 0px -20% 0px" }).observe($("#resultado"));

  /* ---------- Velocidad ---------- */
  function pintarUsos() {
    $("#usos").innerHTML = D.usos.map(u => { const n = E.usos[u.id] || 0; return `<li><span><b>${u.n}</b><small>${u.q ? u.q + ". " : ""}${[u.b && n1(u.b) + " Mbps de bajada", u.s && n1(u.s) + " de subida"].filter(Boolean).join(" y ").replace(/^(\S+) de subida$/, "$1 Mbps de subida")}</small></span><span class="cant"><button type="button" data-u="${u.id}" data-d="-1" id="u-${u.id}-m" aria-label="Quitar: ${u.n}"${n ? "" : " disabled"}>−</button><b>${n}</b><button type="button" data-u="${u.id}" data-d="1" id="u-${u.id}-p" aria-label="Agregar: ${u.n}"${n > 8 ? " disabled" : ""}>+</button></span></li>`; }).join("");
  }
  function pintarTotal() {
    const s = M.suma(E.usos), P = E.nose ? null : M.numero(E.plan);
    $("#total").innerHTML = s.b || s.s ? `<p><span class="num">${n1(s.b)} Mbps</span>de bajada a la vez${s.s ? `, y ${n1(s.s)} de subida` : ""}</p>${P && s.b ? P >= s.b ? `<p class="si">Su plan de ${n1(P)} alcanza.</p>` : `<p class="no">Su plan de ${n1(P)} no alcanza para todo a la vez.</p>` : ""}<p class="nota">Es lo mínimo para esos usos. Las descargas y las actualizaciones toman lo que sobre.</p>` : '<p class="nota">Agreguen lo que usan a la misma hora y aquí sale la suma.</p>';
  }
  $("#usos").addEventListener("click", ev => { const b = ev.target.closest("[data-u]"); if (!b) return; const u = b.dataset.u, n = lim((E.usos[u] || 0) + +b.dataset.d, 0, 9); if (n) E.usos[u] = n; else delete E.usos[u]; const id = b.id; guardar(); pintarUsos(); pintarTotal(); pintarRes(); const x = document.getElementById(id); (x.disabled ? document.getElementById(id.replace(/m$/, "p").replace(/p$/, n ? "m" : "p")) : x).focus(); });
  function pintarConv() { const m = M.numero($("#cv-m").value), g = M.numero($("#cv-g").value); $("#conv").innerHTML = m ? `<p><span class="num">${n1(M.MBs(m))} MB/s</span></p>${g ? `<p>Descargar ${n1(g)} GB tarda unos ${M.descarga(g, m)}, si llega toda la velocidad.</p>` : ""}` : '<p class="nota">Escriban una velocidad.</p>'; }
  $("#f-conv").addEventListener("input", pintarConv);

  /* ---------- Botones ---------- */
  document.addEventListener("click", ev => {
    const m = ev.target.closest("[data-modo]"), b = ev.target.closest("[data-a]");
    if (m && m.dataset.modo !== modo) { aModo(m.dataset.modo); guardar(); pintarCasa(); $(`[data-modo="${modo}"]`).focus(); }
    if (!b) return; const a = b.dataset.a;
    if (a === "mejor") buscar(); if (a === "imagen") imagen();
    if (a === "izq") tres.girar(-1); if (a === "der") tres.girar(1);
    if (a === "sin3d") { E.sin3d = !!tres; guardar(); const p = tres ? Promise.resolve(sin3D()) : con3D(); p.then(() => $('[data-a="sin3d"]').focus({ preventScroll: true })); }
    if (a === "copiar") { const r = respuestas(); copiar(M.resumen(r, M.diagnosticar(r)), "Resumen copiado."); }
    if (a === "enlace") { const { sin3d, ...g } = E; copiar(window.GUARDADO.enlace(g), "Enlace copiado. Quien lo tenga verá estas respuestas."); }
    if (a === "borrar") { const s = E.sin3d; E = nuevo(); E.sin3d = s; modo = "hoy"; try { localStorage.removeItem(CLAVE); } catch (e) {} guardado(); todo(); avisar("Respuestas borradas."); $("#sintomas-lento").focus(); }
  });

  function todo() { pintarPreg(); pintarMedir(); pintarForm(); pintarCasa(); pintarRes(); pintarUsos(); pintarTotal(); pintarConv(); }
  $("#revisado").textContent = D.revisado; $("#fuentes").innerHTML = Object.values(D.fuentes).map(f => `<li>${lnk(f)}</li>`).join("");
  $("#t-paredes").innerHTML = `<table><thead><tr><th>Pared</th>${OPC.banda.map(b => `<th>${D.bandas[b].n}</th>`).join("")}</tr></thead><tbody>${OPC.pared.map(p => `<tr><td>${D.paredes[p].n}<small>${D.paredes[p].d}</small></td>${OPC.banda.map(b => `<td>${n1(M.pared(p, b))} dB</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  todo();
  guardado(); if (window.GUARDADO.aviso) { guardar(); avisar(window.GUARDADO.aviso); }
})();

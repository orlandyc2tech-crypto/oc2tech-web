/* Pantallas de "¿Qué actualizo primero?". Las cuentas están en motor.js y los datos en datos.js. */
(function () {
  const A = window.ACT, M = window.ACTMOTOR, TIENDAS = window.OC2.tiendas, $ = id => document.getElementById(id);
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const usd = n => "$" + Math.round(n).toLocaleString("en-US");
  const rango = p => p.alto - p.bajo < 3 ? `unos ${usd(p.bajo)}` : `entre ${usd(p.bajo)} y ${usd(p.alto)}`;

  /* ---------- Respuestas ---------- */
  const EJEMPLO = { tipo: "torre", cpu: "r53600", gpu: "gtx1660", ram: "16", mod: "2", tram: "", disco: "sata", lleno: "no", fuente: "550", edad: "media", chip: "?",
    uso: "juegos", res: "1080p", juego: "pesados", hz: "60", molesta: [], presup: 500, lap: "lap20", lapgpu: "no", precios: {}, toco: [], paso: "uso" };
  const CLAVE = "oc2-actualizar", PASOS = ["uso", "cpu", "gpu", "ram", "ssd", "fuente", "placa", "caja", "dinero"];
  let R = { ...EJEMPLO };
  /* Solo pasa lo que las preguntas ofrecen: las respuestas también pueden llegar en un enlace */
  const VALE = { tipo: ["torre", "marca", "slim", "laptop"], ram: ["4", "8", "12", "16", "24", "32", "64"], mod: ["1", "2"], disco: ["hdd", "sata", "nvme"], lleno: ["no", "si"], edad: ["nueva", "media", "vieja"],
    fuente: ["300", "400", "450", "500", "550", "650", "750", "850", "1000", "?"], res: M.RES, juego: ["pesados", "competitivos", "ambos"], hz: ["60", "144", "240"], lapgpu: ["no", "si"],
    tram: ["", ...Object.values(A.socket).flatMap(x => x.ram), ...A.laptops.flatMap(l => l.ram)], chip: ["?", ...Object.values(A.socket).flatMap(x => x.chips || [])] };
  function limpio(g) {
    const r = { ...EJEMPLO, cpu: g.cpu, gpu: g.gpu, uso: g.uso, lap: g.lap, molesta: [], toco: [], precios: {} };
    for (const k in VALE) if (VALE[k].includes(g[k])) r[k] = g[k];
    if (Array.isArray(g.molesta)) r.molesta = Object.keys(M.MOLESTA).filter(k => g.molesta.includes(k));
    if (Array.isArray(g.toco)) r.toco = PASOS.filter(k => g.toco.includes(k));
    if (PASOS.includes(g.paso)) r.paso = g.paso;
    if (g.presup >= 0 && g.presup <= 20000) r.presup = Math.round(+g.presup);
    for (const [id, v] of Object.entries(g.precios || {})) if (typeof v === "number" && v > 0 && M.pieza(id)) r.precios[id] = v;
    return r;
  }
  try {
    const g = window.GUARDADO.leer(CLAVE);
    if (g && A.cpus.some(c => c.id === g.cpu) && (g.gpu === "igpu" || A.gpus.some(c => c.id === g.gpu)) && Object.hasOwn(M.USOS, g.uso) && A.laptops.some(l => l.id === g.lap)) R = limpio(g);
  } catch (e) { /* sin almacenamiento: se usa el ejemplo */ }
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(R)); } catch (e) { /* nada que hacer */ } };
  /* El aviso se decide al entrar y al empezar de cero, nunca en medio de una respuesta: movería lo que están tocando */
  const guardado = () => { $("guardado").innerHTML = JSON.stringify({ ...R, paso: "uso" }) !== JSON.stringify(EJEMPLO) ? window.GUARDADO.linea("cero", "enlace") : ""; };

  const PARTES = [
    { id: "uso", n: "Uso" }, { id: "cpu", n: "Procesador" }, { id: "gpu", n: "Gráfica" }, { id: "ram", n: "RAM" }, { id: "ssd", n: "Disco" },
    { id: "fuente", n: "Fuente", torre: 1 }, { id: "placa", n: "Placa", torre: 1 }, { id: "dinero", n: "Dinero" }
  ];
  const NOMBRE = { cpu: "Procesador", gpu: "Tarjeta gráfica", ram: "Memoria RAM", ssd: "Disco", placa: "Placa madre", fuente: "Fuente de poder", disipador: "Disipador", caja: "Gabinete" };
  const ARTICULO = { cpu: "el procesador", gpu: "la tarjeta gráfica", ram: "la memoria RAM", ssd: "el disco", placa: "la placa madre", fuente: "la fuente" };
  const NIVEL = { mal: "Frena el equipo", regular: "Se puede mejorar", bien: "Está bien", duda: "Falta un dato" };
  const lap = () => R.tipo === "laptop";
  const partes = () => PARTES.filter(p => !(p.torre && lap()));
  let D = null, buscas = { cpu: "", gpu: "" }, escena = null;

  /* ---------- Controles ---------- */
  const op = (campo, v, t, d, tipo = "radio") => {
    const si = Array.isArray(R[campo]) ? R[campo].includes(v) : String(R[campo]) === String(v);
    return `<label class="op"><input type="${tipo}" name="${campo}" value="${esc(v)}" id="${campo}-${esc(v).replace(/\W/g, "x")}"${si ? " checked" : ""}><span>${esc(t)}${d ? `<small>${esc(d)}</small>` : ""}</span></label>`;
  };
  const grupo = (t, ops, g2) => `<fieldset><legend>${t}</legend><div class="ops${g2 ? " g2" : ""}">${ops.join("")}</div></fieldset>`;
  const ayuda = (t, d) => `<details class="ayuda"><summary>${t}</summary><p>${d}</p></details>`;
  const dx = c => { const e = D.estados[c]; return e ? `<p class="dx n-${e.nivel}">${esc(e.t)}</p>` : ""; };

  function listaModelos(campo) {
    const q = buscas[campo].toLowerCase().replace(/[^a-z0-9ñ]+/g, " ").trim().split(" ").filter(Boolean);
    const casa = m => { const t = (m.n + " " + (m.mk || m.s || "")).toLowerCase().replace(/[^a-z0-9ñ ]/g, ""); return q.every(x => t.includes(x)); };
    let html = "", ant = "", n = 0;
    if (campo === "gpu" && (!q.length || "integrados integrada ninguna no tengo".includes(q[0]))) { html += op("gpu", "igpu", "No tengo", "Uso los gráficos del procesador"); n++; }
    for (const m of campo === "cpu" ? A.cpus : A.gpus) {
      if (!casa(m)) continue;
      const g = campo === "cpu" ? (/^(AM|AMD)/.test(m.s) ? "AMD, zócalo " : "Intel, zócalo ") + m.s : m.mk;
      if (g !== ant) { html += `<p>${g}</p>`; ant = g; }
      html += op(campo, m.id, m.n, campo === "cpu" ? "desde " + m.a : m.v + " GB"); n++;
    }
    return n ? html : `<p>No aparece en la lista. Elijan el modelo más parecido de la misma generación.</p>`;
  }

  const ED = {
    uso() {
      const juega = !!M.USOS[R.uso].pesos.fps;
      return `<h2>Para qué lo usan</h2>${grupo("Uso principal", Object.entries(M.USOS).map(([k, u]) => op("uso", k, u.n)), 1)}
        ${juega ? grupo("Tipo de juegos", [op("juego", "pesados", "Exigentes", "Historia, mundo abierto"), op("juego", "competitivos", "Competitivos", "Fortnite, CS2, Valorant"), op("juego", "ambos", "De los dos")]) + grupo("Resolución del monitor", M.RES.map(x => op("res", x, x))) + grupo("Frecuencia del monitor", [op("hz", "60", "60 o 75 Hz"), op("hz", "144", "120 a 180 Hz"), op("hz", "240", "240 Hz o más")]) : ""}
        ${grupo("Qué les molesta hoy", Object.entries(M.MOLESTA).filter(([, m]) => !m.uso || m.uso.includes(R.uso)).map(([k, m]) => op("molesta", k, m.n, "", "checkbox")), 1)}`;
    },
    cpu() {
      if (lap()) return `<h2>Su laptop</h2>${dx("cpu")}${grupo("Cuándo la compraron", A.laptops.map(l => op("lap", l.id, l.n)), 1)}`;
      return `<h2>Su procesador</h2>${dx("cpu")}<div><label for="b-cpu">Busquen el modelo</label><input class="buscar" id="b-cpu" type="search" autocomplete="off" placeholder="Por ejemplo: 5600 o i5-10400" value="${esc(buscas.cpu)}"><div class="lista" id="l-cpu">${listaModelos("cpu")}</div></div>
        ${ayuda("No sé cuál tengo", "En Windows, presionen Ctrl + Shift + Esc, abran Rendimiento y toquen CPU. El modelo sale arriba a la derecha.")}`;
    },
    gpu() {
      if (lap()) return `<h2>Los gráficos de su laptop</h2>${dx("gpu")}${grupo("¿Tiene tarjeta GeForce o Radeon dedicada?", [op("lapgpu", "no", "No, integrados"), op("lapgpu", "si", "Sí, dedicada")])}`;
      return `<h2>Su tarjeta gráfica</h2>${dx("gpu")}<div><label for="b-gpu">Busquen el modelo</label><input class="buscar" id="b-gpu" type="search" autocomplete="off" placeholder="Por ejemplo: 1660 o RX 580" value="${esc(buscas.gpu)}"><div class="lista" id="l-gpu">${listaModelos("gpu")}</div></div>
        ${ayuda("No sé cuál tengo", "En Windows, presionen Ctrl + Shift + Esc, abran Rendimiento y toquen GPU. Si salen dos, elijan la que no diga Intel UHD ni Radeon Graphics.")}`;
    },
    ram() {
      const c = lap() ? A.laptops.find(l => l.id === R.lap) : A.cpus.find(x => x.id === R.cpu), t = lap() ? c.ram : A.socket[c.s].ram;
      return `<h2>Su memoria RAM</h2>${dx("ram")}${grupo("Cantidad total", ["4", "8", "12", "16", "24", "32", "64"].map(x => op("ram", x, x + " GB")))}
        ${lap() ? "" : grupo("Módulos instalados", [op("mod", "1", "Uno solo"), op("mod", "2", "Dos o más")])}
        ${t.length > 1 ? `<fieldset><legend>Tipo de memoria</legend><div class="ops">${t.map(x => `<label class="op"><input type="radio" name="tram" value="${x}" id="tram-${x}"${D.E.tram === x ? " checked" : ""}><span>${x}</span></label>`).join("")}</div></fieldset>` : ""}
        ${ayuda("Dónde lo veo", "Administrador de tareas (Ctrl + Shift + Esc), Rendimiento, Memoria. Arriba sale el total y abajo dice cuántas ranuras están en uso.")}`;
    },
    ssd() {
      return `<h2>El disco donde está Windows</h2>${dx("ssd")}${grupo("Tipo", [op("disco", "hdd", "Disco duro", "El que gira y suena"), op("disco", "sata", "SSD SATA", "De 2.5 pulgadas"), op("disco", "nvme", "SSD NVMe", "La tarjetita M.2")], 1)}
        ${grupo("¿Está casi lleno?", [op("lleno", "no", "No"), op("lleno", "si", "Sí, me falta espacio")])}
        ${ayuda("No sé cuál tengo", "Administrador de tareas (Ctrl + Shift + Esc), Rendimiento, Disco 0. Debajo del nombre dice HDD, SSD o SSD (NVMe).")}`;
    },
    fuente() {
      return `<h2>Su fuente de poder</h2>${dx("fuente")}${grupo("Potencia", ["300", "400", "450", "500", "550", "650", "750", "850", "1000"].map(x => op("fuente", x, x + " W")).concat(op("fuente", "?", "No sé")))}
        ${grupo("Antigüedad", [op("edad", "nueva", "Menos de 5 años"), op("edad", "media", "De 5 a 10 años"), op("edad", "vieja", "Más de 10 años")])}
        ${ayuda("Dónde lo veo", "Solo se ve por dentro. Con el PC apagado y desconectado, quiten la tapa lateral y lean la etiqueta de la fuente. Nunca abran la fuente: guarda carga eléctrica aunque esté desconectada.")}`;
    },
    placa() {
      const s = A.cpus.find(x => x.id === R.cpu).s, c = A.socket[s].chips;
      return `<h2>Su placa madre</h2>${dx("placa")}${c ? grupo("Chipset", c.map(x => op("chip", x, x)).concat(op("chip", "?", "No sé"))) : `<p>Con ese procesador no hace falta saber el modelo de la placa.</p>`}
        ${c ? ayuda("Dónde lo veo", "Presionen la tecla Windows, escriban msinfo32 y abran Información del sistema. En «Producto de placa base» sale el modelo, y el chipset va dentro del nombre, por ejemplo B450.") : ""}`;
    },
    caja() { return `<h2>Gabinete</h2>${dx("caja")}<p>El tipo de equipo se elige arriba: torre por piezas, equipo de marca o equipo delgado.</p>`; },
    dinero() {
      return `<h2>Cuánto pueden gastar</h2><p>En dólares, sin impuestos. Si la mejora no vale la pena con ese dinero, se lo decimos.</p>
        <div class="dinero"><input type="range" id="presup-r" min="50" max="3000" step="10" value="${Math.min(3000, R.presup)}" aria-label="Presupuesto"><label>$<input type="number" id="presup" min="0" max="20000" step="10" inputmode="numeric" value="${R.presup}" aria-label="Presupuesto en dólares"></label></div>
        <div class="ops">${[100, 250, 500, 800, 1200, 2000].map(x => `<button type="button" class="b2" data-presup="${x}">${usd(x)}</button>`).join("")}</div>`;
    }
  };

  /* ---------- Pintar ---------- */
  function pintarTipo() {
    $("tipo").innerHTML = op("tipo", "torre", "Torre por piezas") + op("tipo", "marca", "Torre de marca", "Dell, HP, Lenovo") + op("tipo", "slim", "Equipo delgado", "De oficina") + op("tipo", "laptop", "Laptop");
  }
  function pintarPasos() {
    $("pasos").innerHTML = partes().map(p => `<button type="button" role="tab" id="t-${p.id}" aria-controls="editor" aria-selected="${R.paso === p.id}" data-paso="${p.id}">${D.estados[p.id] ? `<i class="punto n-${D.estados[p.id].nivel}"></i>` : ""}${p.n}</button>`).join("");
  }
  function pintarEditor() {
    const l = partes(), i = l.findIndex(p => p.id === R.paso), sig = l[i + 1], ant = l[i - 1];
    $("editor").innerHTML = ED[R.paso]() + `<div class="sig">${ant ? `<button type="button" class="b2" data-paso="${ant.id}">Atrás</button>` : "<span></span>"}${i < 0 ? `<button type="button" class="btn btn-primary" data-paso="uso">Volver al inicio</button>` : sig ? `<button type="button" class="btn btn-primary" data-paso="${sig.id}">Siguiente: ${sig.n}</button>` : `<button type="button" class="btn btn-primary" data-ver>Ver el diagnóstico</button>`}</div>`;
    $("editor").setAttribute("aria-labelledby", "t-" + R.paso);
    const m = $("editor").querySelector(".lista :checked");
    if (m) { const c = m.closest(".lista"); c.scrollTop = m.parentElement.offsetTop - c.offsetTop - 90; }
  }

  function pintarEscena() {
    if (!escena) escena = crearDibujo();
    escena.actualizar(D, R);
  }
  /* Escena dibujada. La versión 3D ofrece los mismos métodos. */
  function crearDibujo(sitio) {
    let tipo = "";
    return { actualizar(D, R) {
      const t = lap() ? "laptop" : "torre", c = sitio || $("escena");
      if (t !== tipo) { c.innerHTML = window.DIBUJO[t](); tipo = t; }
      const s = c.firstElementChild; s.dataset.mod = R.mod; s.dataset.gpu = D.E.tieneGpu ? "si" : "no";
      c.querySelectorAll(".pz").forEach(g => {
        const e = D.estados[g.dataset.c];
        g.setAttribute("class", "pz n-" + (e ? e.nivel : "bien"));
        g.setAttribute("aria-label", `${NOMBRE[g.dataset.c]}: ${NIVEL[e ? e.nivel : "bien"]}`);
        if (g.dataset.c === R.paso || (g.dataset.c === "disipador" && R.paso === "cpu")) g.setAttribute("aria-current", "true"); else g.removeAttribute("aria-current");
      });
    } };
  }

  /* ---------- Resultado ---------- */
  const enlaces = p => `<div class="tiendas">${TIENDAS.map(t => `<a href="${esc(t.url.replace("{q}", encodeURIComponent(p.q || p.n)) + t.afiliado)}" target="_blank" rel="noopener noreferrer nofollow">${esc(t.nombre)}</a>`).join("")}</div>`;
  const titulo = o => {
    if (o.base) return o.doble ? "La base completa y la gráfica" : "La base: procesador, placa" + (o.cats.includes("ram") ? " y memoria" : "");
    if (o.doble) return "El procesador y la gráfica, juntos";
    return { ssd: o.antes && o.antes.disco !== "hdd" ? "Más espacio en disco" : "Un SSD para el sistema", ram: "La memoria RAM", gpu: "La tarjeta gráfica", cpu: "El procesador" }[o.cats[0]];
  };
  const corto = o => { const p = o.ids.map(M.pieza).filter(x => x.cat !== "disipador" && x.cat !== "fuente" && !(o.base && (x.cat === "placa" || x.cat === "ram"))); return p.map(x => x.n).join(" + "); };

  function compra(o) {
    return `<ul class="compra">${o.ids.map(id => {
      const p = M.pieza(id), $p = M.precioDe(id, R.precios), rol = p.cat === "disipador" ? "Disipador, solo si el suyo no alcanza" : p.cat === "fuente" ? "Fuente de poder" : NOMBRE[p.cat];
      return `<li><h3><span class="rol">${rol}</span>${esc(p.n)}</h3><div class="precio">${$p.propio ? usd($p.bajo) : rango($p)}<small>${$p.propio ? "precio que anotaron" : $p.est ? "estimado nuestro" : "visto: " + $p.fecha}</small></div>${enlaces(p)}
        <label class="mio">¿Lo encontraron a otro precio? <span>$ <input type="number" min="1" step="1" inputmode="numeric" data-precio="${id}" id="precio-${id}" value="${R.precios[id] || ""}"></span></label></li>`;
    }).join("")}</ul><p class="total"><span>Total aproximado, sin impuestos</span>${o.costo.alto - o.costo.bajo < 3 ? usd(o.costo.medio) : usd(o.costo.bajo) + " a " + usd(o.costo.alto)}</p>`;
  }

  function panelFreno(o) {
    if (!D.frenos.length) {
      return `<aside class="freno"><h3>Qué tan bien cubre su uso</h3><p class="aguja">${D.nota}${o && D.veredicto === "mejora" ? ` <small>pasa a</small> <em>${Math.round(D.nota + o.gana * 100)}</em>` : ""}<small>de 100</small></p><p>Es un puntaje propio. Compara el equipo con lo que pide «${esc(M.USOS[R.uso].n.toLowerCase())}»: velocidad del disco, memoria, procesador${M.USOS[R.uso].pesos.acel ? ", gráfica" : ""} y soporte de Windows.</p></aside>`;
    }
    const F = D.frenos, G = o ? M.frenos(o.tras, R) : F, dos = F.length > 1, n = v => Math.round(v);
    let gana = false;
    const bloque = (a, b) => {
      const { comp, meta } = a, cambia = o && Math.abs(b.fps - a.fps) > 1.5, max = Math.max(a.cpu, a.gpu, cambia ? b.cpu : 0, cambia ? b.gpu : 0, meta) * 1.04, pct = v => (v / max * 100).toFixed(1) + "%";
      if (cambia) gana = true;
      const carril = (k, t) => `<div class="carril${a.frena === k || a.frena === "ambos" ? " frena" : ""}"><div><span>${t}</span>${comp ? "" : `<b>${n(a[k])}${cambia && n(b[k]) !== n(a[k]) ? " a " + n(b[k]) : ""} fps</b>`}</div><div class="via">${cambia ? `<i class="tras" style="width:${pct(b[k])}"></i>` : ""}<i class="hoy" style="width:${pct(a[k])}"></i><u style="left:${pct(meta)}"></u></div></div>`;
      return `${dos ? `<h4>${comp ? "Juegos competitivos" : "Juegos exigentes"}</h4>` : ""}${carril("cpu", "Lo que permite el procesador")}${carril("gpu", "Lo que permite la gráfica")}
      <p class="meta">Objetivo: ${meta} fps${comp ? "" : ` en ${R.res}`}${a.justo ? ". Llega justo" : ""}</p>
      ${comp ? "<p>En juegos competitivos los números cambian mucho de un título a otro. Las barras solo sirven para comparar.</p>" : `${cambia ? `<p class="aguja">${n(a.fps)} <small>a</small> <em>${n(b.fps)}</em> <small>fps</small></p>` : ""}<p>Promedio aproximado en juegos exigentes con calidad ultra, sin reescalado. No es una promesa para un juego concreto: bajando a calidad alta suben los cuadros de la gráfica.</p>`}`;
    };
    const cuerpo = F.map((a, i) => bloque(a, G[i])).join("");
    return `<aside class="freno"><h3>${M.resumen(F).replace(/^./, c => c.toUpperCase())}</h3>${cuerpo}${gana ? "<p>El tramo azul oscuro es lo que se gana.</p>" : ""}</aside>`;
  }

  function pintarResultado() {
    const o = D.pasos[0], L = D.luego, faltan = partes().filter(p => p.id !== "uso" && p.id !== "dinero" && !R.toco.includes(p.id)).map(p => p.n.toLowerCase());
    const aviso = !R.toco.length ? `<p class="ejemplo"><b>Esto es un ejemplo.</b> Un ${esc(D.E.cpu.n)} con ${esc(D.E.gpu.n)} y ${usd(R.presup)} de presupuesto. Pongan sus piezas arriba.</p>`
      : faltan.length ? `<p class="ejemplo"><b>Falta confirmar:</b> ${faltan.join(", ")}. Hasta entonces usamos valores de ejemplo en esas piezas.</p>` : "";
    let cab = "", cuerpo = "";
    if (D.veredicto === "mejora") {
      cab = `<div><h2 id="h-res">Primero: ${titulo(o).replace(/^./, c => c.toLowerCase())}</h2>${M.porque(o, R).map(t => `<p class="por">${esc(t)}</p>`).join("")}${compra(o)}</div>${panelFreno(o)}`;
      cuerpo = `<div class="bloque"><h2>Antes de pagar, revisen esto</h2><ul class="checa">${M.revisar(o, D.E).map(t => `<li>${esc(t)}</li>`).join("")}</ul></div>`;
    } else if (D.veredicto === "ahorrar") {
      cab = `<div><h2 id="h-res">Con ${usd(R.presup)}, mejor esperen</h2><p class="por">Ninguna pieza de ese precio les daría un cambio que se note. Lo que más les conviene es ${titulo(L).replace(/^./, c => c.toLowerCase())}, y cuesta ${rango(L.costo)}.</p><p class="por">${esc(M.porque(L, R).join(" "))}</p>${compra(L)}</div>${panelFreno(L)}`;
      cuerpo = `<div class="bloque"><h2>Cuando tengan el dinero, revisen esto</h2><ul class="checa">${M.revisar(L, D.E).map(t => `<li>${esc(t)}</li>`).join("")}</ul></div>`;
    } else {
      const N = M.porqueNada(D, R);
      cab = `<div><h2 id="h-res">No compren nada</h2>${N.t.map(t => `<p class="por">${esc(t)}</p>`).join("")}${N.guarda ? `<p class="por">Guarden los ${usd(R.presup)}. Vuelvan cuando cambien de monitor, de uso o cuando un programa nuevo empiece a ir lento.</p>` : ""}</div>${panelFreno(null)}`;
    }
    const pasos = [...D.pasos.slice(1).map(p => ({ p })), ...(L && D.veredicto === "mejora" ? [{ p: L, luego: 1 }] : [])];
    if (o && pasos.length) cuerpo += `<div class="bloque"><h2>El orden completo</h2><p>Un cambio a la vez. Prueben el equipo entre uno y otro: quizás no necesiten el siguiente.</p><ol class="ruta"><li><h3>${titulo(o)}</h3><p>${esc(corto(o))}, ${rango(o.costo)}.</p></li>${pasos.map(({ p, luego }) => `<li class="${luego ? "luego" : ""}"><h3>${titulo(p)}${luego ? ", más adelante" : ""}</h3><p>${esc(corto(p))}, ${rango(p.costo)}. ${esc(M.porque(p, R)[0])}${luego ? " No entra en el presupuesto de hoy." : ""}</p><details class="ayuda"><summary>Ver piezas y tiendas</summary>${compra(p)}<ul class="checa">${M.revisar(p, p.antes).map(t => `<li>${esc(t)}</li>`).join("")}</ul></details></li>`).join("")}</ol></div>`;
    if (D.alternativas.length) cuerpo += `<div class="bloque"><h2>Otras opciones para esa pieza</h2><div class="duo">${D.alternativas.map(x => {
      const f = D.frenos.length && R.juego !== "competitivos" && x.cats[0] !== "ssd" && x.cats[0] !== "ram" ? ` Llegaría a unos ${Math.round(M.limites(x.tras, R).fps)} fps, y la principal a ${Math.round(M.limites((o || L).tras, R).fps)}.` : "";
      return `<div class="opc"><span class="rol">${x.rol}</span><h3>${esc(corto(x))}</h3><p>${rango(x.costo).replace(/^./, c => c.toUpperCase())}${x.ids.some(i => M.pieza(i).cat === "fuente") ? ", con fuente" : ""}.${f}</p>${enlaces(M.pieza(x.ids[0]))}</div>`;
    }).join("")}</div></div>`;
    if (D.avisos.length) cuerpo += `<div class="bloque"><h2>Sobre este equipo</h2>${D.avisos.map(t => `<p class="por">${esc(t)}</p>`).join("")}</div>`;
    cuerpo += `<div class="bloque"><h2>Gratis, antes de gastar</h2><ul class="gratis">${D.gratis.map(g => `<li><h3>${esc(g.t)}</h3><p>${esc(g.d)}</p></li>`).join("")}</ul></div>`;
    cuerpo += `<div class="bloque"><h2>Pieza por pieza</h2><ul class="piezas">${Object.entries(D.estados).map(([c, e]) => `<li class="n-${e.nivel}"><h3><i class="punto"></i>${NOMBRE[c]}<span>${NIVEL[e.nivel]}</span></h3><p>${esc(e.t)}</p></li>`).join("")}</ul></div>
      <div class="acc"><button type="button" class="b2" id="copiar">Copiar el diagnóstico</button><button type="button" class="b2" id="cero">Empezar de cero</button><a class="btn btn-primary" href="../armador/">Armar un PC nuevo</a></div>`;
    $("resultado").innerHTML = `<div class="ac-wrap">${aviso}<div class="vd">${cab}</div>${cuerpo}</div>`;
    const t = D.veredicto === "mejora" ? [titulo(o), `${corto(o)}, ${rango(o.costo)}`] : D.veredicto === "ahorrar" ? ["Mejor esperen", `Lo que conviene cuesta ${rango(L.costo)}`] : ["No compren nada", M.porqueNada(D, R).corto];
    $("barra").innerHTML = `<span>${esc(t[0])}<small>${esc(t[1])}</small></span><em>Ver</em>`;
  }

  function texto() {
    const o = D.pasos[0] || D.luego, E = D.E;
    return [`¿Qué actualizo primero? | OC²Tech`, `Equipo: ${E.cpu.n}, ${E.gpu.n}, ${E.gb} GB de RAM, ${{ hdd: "disco duro", sata: "SSD SATA", nvme: "SSD NVMe" }[E.disco]}`, `Uso: ${M.USOS[R.uso].n}. Presupuesto: ${usd(R.presup)}`,
      D.veredicto === "nada" ? "Resultado: no compren nada." : `Resultado: ${D.veredicto === "mejora" ? "primero, " : "ahorrar para "}${titulo(o).toLowerCase()}.`,
      ...(o ? o.ids.map(i => `- ${M.pieza(i).n}: ${rango(M.precioDe(i, R.precios))}`) : []), `Precios de referencia al ${A.revisado}.`].join("\n");
  }
  function avisar(t) { $("aviso").innerHTML = `<p>${esc(t)}</p>`; clearTimeout(avisar.t); avisar.t = setTimeout(() => { $("aviso").innerHTML = ""; }, 3500); }

  /* quieto: no redibuja el editor, para no perder el foco al escribir */
  function pintar(quieto) {
    D = M.analizar(R);
    pintarPasos(); pintarEscena(); pintarResultado();
    if (!quieto) pintarEditor();
    guardar();
  }
  function irA(paso, foco) {
    /* El disipador tapa al procesador: tocarlo abre el procesador */
    if (paso === "disipador") paso = "cpu";
    if (!ED[paso]) return;
    if (lap() && ["placa", "fuente", "disipador", "caja"].includes(paso)) paso = "uso";
    R.paso = paso; pintarPasos(); pintarEditor(); pintarEscena(); guardar();
    if (foco) $("editor").focus({ preventScroll: true });
    const y = $("editor").getBoundingClientRect();
    if (foco && (y.top > innerHeight * .8 || y.top < 56)) document.querySelector(".ficha").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "nearest" });
  }
  const marcar = p => { if (!R.toco.includes(p)) R.toco.push(p); };

  /* ---------- Eventos ---------- */
  document.addEventListener("change", e => {
    const t = e.target;
    if (t.dataset.precio) { const v = parseFloat(t.value); if (v > 0) R.precios[t.dataset.precio] = v; else delete R.precios[t.dataset.precio]; const id = t.id; pintar(true); const x = $(id); if (x) x.focus({ preventScroll: true }); return; }
    if (t.type !== "radio" && t.type !== "checkbox") return;
    const c = t.name;
    if (c === "molesta") R.molesta = t.checked ? [...R.molesta, t.value] : R.molesta.filter(x => x !== t.value); else R[c] = t.value;
    if (c === "cpu") { const s = A.socket[A.cpus.find(x => x.id === R.cpu).s]; if (!(s.chips || []).includes(R.chip)) R.chip = "?"; }
    if (c === "uso") R.molesta = R.molesta.filter(k => !M.MOLESTA[k].uso || M.MOLESTA[k].uso.includes(R.uso));
    if (c === "tipo") { R.toco = R.toco.filter(x => x !== "cpu" && x !== "gpu"); if (lap() && ["placa", "fuente", "disipador", "caja"].includes(R.paso)) R.paso = "cpu"; pintarTipo(); }
    else marcar(R.paso);
    const id = t.id, sc = t.closest(".lista"), y = sc ? sc.scrollTop : 0;
    pintar();
    const x = $(id); if (x) { x.focus({ preventScroll: true }); const l = x.closest(".lista"); if (l) l.scrollTop = y; }
  });
  document.addEventListener("input", e => {
    const t = e.target;
    if (t.id === "b-cpu" || t.id === "b-gpu") { const c = t.id.slice(2); buscas[c] = t.value; $("l-" + c).innerHTML = listaModelos(c); }
    if (t.id === "presup" || t.id === "presup-r") {
      R.presup = Math.max(0, Math.min(20000, Math.round(+t.value) || 0)); marcar("dinero");
      const otro = $(t.id === "presup" ? "presup-r" : "presup"); otro.value = R.presup; pintar(true);
    }
  });
  document.addEventListener("click", e => {
    const p = e.target.closest("[data-paso]"), z = e.target.closest(".pz"), d = e.target.closest("[data-presup]");
    if (p) { marcarVista(); irA(p.dataset.paso, true); }
    else if (z) irA(z.dataset.c, true);
    else if (d) { R.presup = +d.dataset.presup; marcar("dinero"); pintar(); }
    else if (e.target.closest("[data-ver]")) { marcar("dinero"); marcarVista(); verResultado(); }
    else if (e.target.closest("#barra")) { e.preventDefault(); verResultado(); }
    else if (e.target.id === "copiar") {
      const ok = () => avisar("Diagnóstico copiado."), no = () => avisar("El navegador no permitió copiar.");
      try { navigator.clipboard.writeText(texto()).then(ok, no); } catch (x) { no(); }
    } else if (e.target.closest('[data-a="enlace"]')) {
      const ok = () => avisar("Enlace copiado. Quien lo tenga verá estas respuestas."), no = () => avisar("El navegador no permitió copiar.");
      try { navigator.clipboard.writeText(window.GUARDADO.enlace(R)).then(ok, no); } catch (x) { no(); }
    } else if (e.target.closest('#cero, [data-a="cero"]')) { R = { ...EJEMPLO, molesta: [], precios: {}, toco: [] }; buscas = { cpu: "", gpu: "" }; guardado(); pintarTipo(); pintar(); document.querySelector(".taller").scrollIntoView(); }
  });
  /* Pasar con "Siguiente" cuenta como confirmar la pieza que estaba abierta */
  function marcarVista() { if (R.toco.length || R.paso !== "uso") marcar(R.paso); }
  function verResultado() { pintar(true); $("resultado").focus({ preventScroll: true }); $("resultado").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }
  document.addEventListener("keydown", e => {
    const z = e.target.closest && e.target.closest(".pz");
    if (z && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); irA(z.dataset.c, true); }
    const t = e.target.closest && e.target.closest("[role=tab]");
    if (t && (e.key === "ArrowRight" || e.key === "ArrowLeft")) { const l = partes(), i = l.findIndex(p => p.id === R.paso), s = l[(i + (e.key === "ArrowRight" ? 1 : l.length - 1)) % l.length]; irA(s.id); $("t-" + s.id).focus(); }
  });
  new IntersectionObserver(l => { $("barra").hidden = l[0].isIntersecting; }, { rootMargin: "0px 0px -25% 0px" }).observe($("resultado"));

  /* ---------- Método y fuentes ---------- */
  const F = k => `<a href="${A.fuentes[k][1]}" target="_blank" rel="noopener noreferrer">${esc(A.fuentes[k][0])}</a>`;
  $("metodo").innerHTML = `<p>Cada pieza se compara con lo que pide su uso. Después se prueban todas las compras posibles, una por una y por parejas, y se ordenan por lo que mejoran frente a lo que cuestan. Si ninguna supera un mínimo, el resultado es no comprar.</p>
    <details><summary>Qué está medido y qué es estimación nuestra</summary><div><p>Medido: los cuadros por segundo de las gráficas actuales y el índice de los procesadores recientes salen de las clasificaciones de 2026 de Tom's Hardware. La pérdida por usar un solo módulo de RAM y la mejora del Ryzen 7 5800X3D son de TechSpot.</p><p>Estimado: las gráficas anteriores a la serie RTX 30, varias Radeon y los procesadores más viejos se calcularon a partir de tablas anteriores y ajustadas a la escala nueva. También es nuestro el paso de índice de procesador a cuadros por segundo, el puntaje sobre 100 y los precios marcados como estimados. Sirven para ordenar prioridades, no para predecir un juego.</p></div></details>
    <details><summary>De dónde salen los precios</summary><p>Son precios de Estados Unidos vistos entre el 30 de octubre y el 24 de diciembre de 2026, sin impuestos. La página no consulta las tiendas en vivo. Memoria y gráficas están muy por encima de su precio de lanzamiento, así que comprueben antes de pagar. Si anotan el precio que encontraron, el diagnóstico se recalcula.</p></details>
    <details><summary>Fuentes</summary><ul>${Object.keys(A.fuentes).map(k => `<li>${F(k)}</li>`).join("")}</ul></details><p>Datos revisados el ${A.revisado}.</p>`;

  /* La escena 3D llega después y reemplaza al dibujo */
  window.ACTUI = { irA, usar(e) { escena = e; $("escena").replaceChildren(e.nodo); e.actualizar(D, R); }, tipo: () => R.tipo, crearDibujo };
  pintarTipo(); pintar(); guardado(); if (window.GUARDADO.aviso) avisar(window.GUARDADO.aviso);
})();

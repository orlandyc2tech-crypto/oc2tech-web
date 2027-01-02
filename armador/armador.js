/* Pantallas del armador de PC. Los datos están en piezas.js y las reglas en motor.js. */
(function () {
  const D = window.OC2, M = window.MOTOR, P = window.PROPIAS;
  const $ = s => document.querySelector(s);
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const cat = id => D.categorias.find(c => c.id === id);
  const BASE = D.categorias.filter(c => c.base), EXTRA = D.categorias.filter(c => !c.base);
  const enMarco = window.self !== window.top;
  const NIVEL = { error: "No es compatible", aviso: "Revisen esto", nota: "Dato útil" };

  /* ---------- Estado, guardado solo en este navegador ---------- */
  const CLAVE = "oc2armador";
  const E = { mias: {}, mod: null, forma: null, lista: {}, precios: {}, guardadas: [], cat: null, hecho: null, solo: true, filtros: {}, orden: "rec", busca: "", comp: [], sinGpu: false,
    giro: true, abierto: false, vidrio: false, color: "#4D8DFF",
    perfil: { uso: "juegos", res: "1440p", costo: "1", tam: "libre", wifi: "si", marca: "libre" }, sug: null };
  try {
    const g = JSON.parse(localStorage.getItem(CLAVE)) || {};
    for (const k of ["lista", "precios", "guardadas", "perfil", "sinGpu"]) if (g[k] !== undefined) E[k] = g[k];
    const enUso = new Set([E.lista, ...E.guardadas.map(x => x.lista)].flatMap(Object.values));
    for (const c in g.mias || {}) for (const x of g.mias[c]) { const p = sumar(c, x); if (p && x.oculta) { p.oculta = 1; if (!enUso.has(p.id)) sacar(c, p.id); } }
    limpiar(E.lista);
  } catch (e) { /* sin almacenamiento, funciona igual */ }
  /* Piezas propias: D.mias tiene las piezas armadas; en el navegador se guardan los datos escritos */
  function sumar(c, x) {
    const p = cat(c) && P.armar(c, x); if (!p) return null;
    const l = D.mias[c] = D.mias[c] || [], ya = l.find(o => o.id === p.id); if (ya) return ya;
    if (l.length >= P.MAX) return null;
    l.push(p); return p;
  }
  function sacar(c, id) { D.mias[c] = (D.mias[c] || []).filter(p => p.id !== id); }
  const mias = c => (D.mias[c] || []).filter(p => !p.oculta);
  function limpiar(l) { for (const k in l) if (!cat(k) || !M.pieza(k, l[k])) delete l[k]; return l; }
  function guardar() {
    try { localStorage.setItem(CLAVE, JSON.stringify({ mias: Object.fromEntries(Object.entries(D.mias).map(([c, l]) => [c, l.map(p => p.oculta ? { ...p.crudo, oculta: 1 } : p.crudo)])), lista: E.lista, precios: E.precios, guardadas: E.guardadas, perfil: E.perfil, sinGpu: E.sinGpu })); } catch (e) {}
  }

  /* ---------- Dibujos ---------- */
  const TR = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';
  const fan = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}"/><circle class="ac" cx="${x}" cy="${y}" r="${r * .28}"/>` +
    [0, 72, 144, 216, 288].map(a => `<path d="M${x} ${y - r * .3}q${r * .5} ${-r * .15} ${r * .22} ${-r * .55}" transform="rotate(${a} ${x} ${y})"/>`).join("");
  const ICONO = {
    cpu: '<rect x="12" y="12" width="24" height="24" rx="3"/><rect class="ac" x="18" y="18" width="12" height="12" rx="1"/><path d="M18 12V6M24 12V6M30 12V6M18 42v-6M24 42v-6M30 42v-6M12 18H6M12 24H6M12 30H6M42 18h-6M42 24h-6M42 30h-6"/>',
    placa: '<rect x="7" y="5" width="34" height="38" rx="2"/><rect class="ac" x="13" y="11" width="11" height="11"/><path d="M29 10v14M33 10v14M12 28h18M12 33h18M12 38h10M35 30v8"/>',
    ram: '<path d="M4 15h40v16H4z"/><path class="ac" d="M9 19h6v7H9zM18 19h6v7h-6zM27 19h6v7h-6z"/><path d="M8 31v4M13 31v4M18 31v4M27 31v4M32 31v4M37 31v4M38 19v7"/>',
    gpu: '<path d="M4 8v32M4 13h40v20H4z"/><circle cx="16" cy="23" r="6"/><circle cx="33" cy="23" r="6"/><circle class="ac" cx="16" cy="23" r="1.5"/><circle class="ac" cx="33" cy="23" r="1.5"/><path d="M10 33v4h16v-4"/>',
    ssd: '<path d="M4 17h40v14H4z"/><path class="ac" d="M10 21h8v6h-8zM22 21h8v6h-8z"/><path d="M36 21v6M40 22v4"/>',
    ssd2: '<rect x="9" y="5" width="30" height="38" rx="3"/><circle cx="24" cy="20" r="10"/><circle class="ac" cx="24" cy="20" r="3"/><path d="M31 34l-6-11M14 37h6"/>',
    caja: '<rect x="11" y="4" width="26" height="38" rx="2"/><path d="M14 42v3M34 42v3M11 32h26"/><circle cx="24" cy="18" r="8"/><circle class="ac" cx="24" cy="18" r="2.5"/><path d="M16 37h6"/>',
    disipador: '<path d="M10 6h28v26H10z"/><path d="M10 11h28M10 16h28M10 21h28M10 26h28M18 32v6M24 32v6M30 32v6"/><path class="ac" d="M15 38h18v4H15z"/>',
    fuente: '<rect x="5" y="10" width="38" height="28" rx="2"/><circle cx="19" cy="24" r="9"/><circle class="ac" cx="19" cy="24" r="2.5"/><path d="M34 17v5M38 17v5M34 29h4"/>',
    vent: '<rect x="6" y="6" width="36" height="36" rx="4"/><circle cx="24" cy="24" r="14"/><circle class="ac" cx="24" cy="24" r="4"/><path d="M24 20q8-2 5-9M28 24q2 8 9 5M24 28q-8 2-5 9M20 24q-2-8-9-5"/>',
    so: '<rect x="5" y="8" width="38" height="28" rx="2"/><path d="M5 15h38"/><path class="ac" d="M11 20h10v10H11z"/><path d="M26 21h11M26 26h11M26 31h6"/>',
    monitor: '<rect x="4" y="7" width="40" height="26" rx="2"/><path d="M24 33v7M15 41h18"/><path class="ac" d="M10 27l8-9 6 6 5-5 8 8z"/>'
  };
  const icono = c => `<svg class="ico" viewBox="0 0 48 48" ${TR} aria-hidden="true">${ICONO[c]}</svg>`;

  /* Dibujo propio a escala aproximada, según las medidas de cada pieza. */
  function dibujo(c, p) {
    let g = ""; p = P.para3d(c, p);
    if (c === "gpu") {
      const w = p.mm * .36, x = 70 - w / 2, r = p.fans === 3 ? Math.min(w / 7, 17) : Math.min(w / 5, 17);
      g = `<path d="M${x} 20v52"/><rect x="${x}" y="25" width="${w}" height="42" rx="4"/>`;
      for (let i = 0; i < p.fans; i++) g += fan(x + w * (i + .5) / p.fans, 46, r);
      g += `<path d="M${x + 12} 67v5h${w * .4}v-5"/>`;
    } else if (c === "caja") {
      const [w, h] = { ATX: [54, 80], mATX: [54, 62], ITX: [40, 42] }[p.tam], x = 70 - w / 2, y = 90 - h;
      g = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/><path d="M${x + 5} 90v3M${x + w - 5} 90v3M${x} ${90 - h * .24}h${w}"/>`;
      const k = Math.min(3, p.fans || 0), hh = h * .72;
      for (let i = 0; i < k; i++) g += fan(x + w - 12, y + hh * (i + .5) / k, Math.min(9, hh / k / 2 - 1));
      g += `<rect class="ac" x="${x + 6}" y="${y + 6}" width="${w * .4}" height="${hh * .55}" rx="1"/>`;
    } else if (c === "placa") {
      const [w, h] = { ATX: [66, 82], mATX: [66, 66], ITX: [46, 46] }[p.ff], x = 70 - w / 2, y = 48 - h / 2;
      g = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2"/><rect class="ac" x="${x + 10}" y="${y + 9}" width="17" height="17" rx="1"/>`;
      for (let i = 0; i < p.slots; i++) g += `<path d="M${x + 33 + i * 4} ${y + 7}v22"/>`;
      const n = p.ff === "ATX" ? 4 : p.ff === "mATX" ? 3 : 1;
      for (let i = 0; i < n; i++) g += `<path d="M${x + 7} ${y + 37 + i * 10}h${w * .62}"/>`;
    } else if (c === "disipador" && p.rad) {
      const n = p.rad / 120, w = n * 32;
      g = `<rect x="${70 - w / 2}" y="14" width="${w}" height="34" rx="3"/>`;
      for (let i = 0; i < n; i++) g += fan(70 - w / 2 + 16 + i * 32, 31, 13);
      g += `<path d="M58 48q0 14 4 18M80 48q0 14-3 18"/><rect class="ac" x="56" y="66" width="28" height="20" rx="4"/>`;
    } else if (c === "disipador") {
      const h = p.alt * .44, y = 84 - h, k = p.fans === 2 && p.alt > 100 ? 2 : 1, w = k === 2 ? 58 : 42;
      g = `<rect x="${70 - w / 2}" y="${y}" width="${w}" height="${Math.max(h - 8, 8)}" rx="2"/>`;
      for (let i = y + 5; i < 74; i += 6) g += `<path d="M${70 - w / 2} ${i}h${w}"/>`;
      if (k === 2) g += `<path d="M70 ${y}v${h - 8}"/>`;
      g += `<rect class="ac" x="54" y="78" width="32" height="8" rx="1"/>`;
    } else if (c === "fuente") {
      const w = p.mm * .55, h = p.ff === "SFX" ? 40 : 54, x = 70 - w / 2, y = 48 - h / 2;
      g = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/>` + fan(x + w / 2, 48, h / 2 - 7);
    } else return `<svg class="dib" viewBox="0 0 140 96" aria-hidden="true"><g transform="translate(29 6) scale(1.72)" ${TR.replace('"2"', '"1.2"')}>${ICONO[c]}</g></svg>`;
    return `<svg class="dib" viewBox="0 0 140 96" ${TR} aria-hidden="true">${g}</svg>`;
  }

  /* ---------- Fichas, filtros y enlaces ---------- */
  const m2txt = m => m[0] === "?" ? `${m.length}` : m.map(g => "Gen" + g).join(", "), con = (v, u) => v === undefined ? v : v + u;
  const FICHA = {
    cpu: p => [["Zócalo", p.socket], ["Núcleos / hilos", p.nuc && `${p.nuc} / ${p.hil}`], ["Frecuencia máxima", p.ghz && p.ghz.toFixed(1) + " GHz"], ["Consumo máximo", con(p.w, " W")], ["Gráficos integrados", p.igpu === "básicos" ? "Sí, básicos" : p.igpu || "No"], ["Disipador incluido", p.stock === 1 ? "Sí" : p.stock ? "Por confirmar" : "No"], ["RAM", p.ram.join(" o ")]],
    placa: p => [["Zócalo", p.socket], ["Tamaño", M.FF[p.ff]], ["RAM", `${p.ram}, ${p.slots} ranuras${p.max ? `, ${p.max} GB` : ""}`], ["Ranuras M.2", m2txt(p.m2)], ["Puertos SATA", p.sata], ["Wi-Fi", p.wifi || "No"], ["Chipset", p.chip]],
    ram: p => [["Tipo", p.tipo], ["Capacidad", p.gb + " GB"], ["Módulos", `${p.mod} de ${p.gb / p.mod} GB`], ["Velocidad", con(p.mhz, " MT/s")], ["Latencia", p.cl && "CL" + p.cl]],
    gpu: p => [["Chip", p.chip], ["VRAM", con(p.vram, " GB")], ["Largo", con(p.mm, " mm")], ["Consumo", con(p.w, " W")], ["Fuente que pide", con(p.psu, " W")], ["Conector", p.h ? "12V-2x6" : p.p8 === undefined ? p.p8 : p.p8 ? `${p.p8} de 8 pines` : "No lleva"], ...(p.h && !p.propia ? [["Cables de 8 pines del adaptador", p.adapt || "sin dato"]] : []), ["Orientada a", p.res]],
    ssd: p => [["Capacidad", p.tb + " TB"], ["Tipo", p.tipo], ...(p.gen ? [["Interfaz", "PCIe Gen" + p.gen]] : [])],
    caja: p => [["Placas", p.ff.map(f => M.FF[f]).join(", ")], ["Tarjeta gráfica", p.gpu && `hasta ${p.gpu} mm`], ["Disipador", p.alt && `hasta ${p.alt} mm`], ["Radiador mayor", p.rad && (Object.values(p.rad).flat().length ? Math.max(...Object.values(p.rad).flat()) + " mm" : "Ninguno")], ["Ventiladores", p.fans === undefined ? p.fans : p.fans || "No incluye"], ["Fuente", p.psu && p.psu.join(" o ")], ["Bahías de 3.5\"", p.bah]],
    disipador: p => [["Tipo", p.tipo], [p.rad ? "Radiador" : "Altura", p.incluido ? "Según procesador" : con(p.rad || p.alt, " mm")], ["Rinde bien hasta", p.cap && `${p.cap} W (estimado)`], ...(p.incluido || p.propia ? [] : [["Zócalos", "AM4, AM5, LGA1700, LGA1851"]])],
    fuente: p => [["Potencia", p.w + " W"], ["Formato", p.ff], ["Largo", con(p.mm, " mm")], ["Conector 12V-2x6", p.h === undefined ? p.h : p.h ? p.propia ? "Sí" : p.h : "No"], ["Conectores de 8 pines", p.p8a ? `${p.p8} más ${p.p8a} con adaptador` : p.p8], ["Certificación", p.ef && "80 Plus " + p.ef]],
    vent: p => [["Cantidad", p.cant], ["Tamaño", p.mm + " mm"]],
    so: p => [["Licencia", p.lic]],
    monitor: p => [["Resolución", p.res], ["Frecuencia", (p.hz === 60 ? "" : "desde ") + p.hz + " Hz"]]
  };
  FICHA.ssd2 = FICHA.ssd;
  /* Lo que no se sabe de una pieza propia no se muestra */
  const ficha = (c, p) => FICHA[c](p).filter(x => x[1] !== undefined && x[1] !== null);
  const marca = p => (p.n.match(/^(Cooler Master|Fractal Design|Lian Li|be quiet!|\S+)/) || [""])[0];
  const COSTO = ["", "Muy bajo", "Bajo", "Medio", "Alto", "Muy alto"];
  const FILTRO = {
    cpu: { Marca: p => p.n.split(" ")[0], Zócalo: p => p.socket, "Gráficos integrados": p => p.igpu ? "Sí" : "No" },
    placa: { Marca: marca, Zócalo: p => p.socket, Tamaño: p => M.FF[p.ff], RAM: p => p.ram, "Wi-Fi": p => p.wifi ? "Sí" : "No" },
    ram: { Marca: marca, Tipo: p => p.tipo, Capacidad: p => p.gb + " GB" },
    gpu: { Marca: marca, "Marca del chip": p => p.marca, VRAM: p => p.vram + " GB", "Orientada a": p => p.res },
    ssd: { Marca: marca, Capacidad: p => p.tb + " TB", Interfaz: p => "Gen" + p.gen },
    ssd2: { Tipo: p => p.tipo, Capacidad: p => p.tb + " TB" },
    caja: { Marca: marca, Tamaño: p => M.FF[p.tam], Ventiladores: p => p.fans ? "Incluidos" : "No incluye" },
    disipador: { Marca: p => p.incluido ? "Incluido" : marca(p), Tipo: p => p.tipo },
    fuente: { Marca: marca, Potencia: p => p.w + " W", Formato: p => p.ff },
    vent: { Tamaño: p => p.mm + " mm" }, so: {}, monitor: { Resolución: p => p.res }
  };
  const costo = p => p.costo ? `<span class="costo" title="Costo relativo dentro de su categoría" aria-label="Costo relativo: ${COSTO[p.costo]}">${"$".repeat(p.costo)}<i>${"$".repeat(5 - p.costo)}</i></span>` : `<span class="costo">${p.propia ? p.tengo ? "Ya la tienen" : "Agregada por ustedes" : p.incluido ? "Incluido" : "Gratis"}</span>`;
  const enlace = (t, p) => t.url.replace("{q}", encodeURIComponent(p.q || p.n)) + t.afiliado;
  const tiendas = p => p.tengo ? '<p class="mini">Marcada como pieza que ya tienen.</p>' : p.incluido ? '<p class="mini">No se compra aparte.</p>' : p.oficial ? `<div class="tiendas"><a href="${p.oficial}" target="_blank" rel="noopener noreferrer">${p.oficialN}</a></div>`
    : `<div class="tiendas">${D.tiendas.map(t => `<a href="${esc(enlace(t, p))}" target="_blank" rel="noopener noreferrer${t.afiliado ? " sponsored" : ""}">${t.nombre}<span class="sr"> (busca ${esc(p.n)}, se abre en otra pestaña)</span></a>`).join("")}</div>`;
  const dinero = n => "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const leerPrecio = v => { const n = parseFloat(String(v || "").replace(/[^0-9.]/g, "")); return isFinite(n) && n > 0 ? n : 0; };

  /* ---------- Resumen del equipo ---------- */
  const elegidas = () => D.categorias.filter(c => E.lista[c.id]);
  const omitible = c => c.id === "gpu" && E.sinGpu && !E.lista.gpu;
  const listas = () => BASE.filter(c => E.lista[c.id] || omitible(c)).length;
  function avisosHTML(r) {
    if (!r.length) return elegidas().length > 1 ? '<p class="ok">Sin problemas de compatibilidad entre las piezas elegidas.</p>' : "";
    const o = { error: 0, aviso: 1, nota: 2 };
    r = [...r].sort((a, b) => o[a.nivel] - o[b.nivel]);
    const li = x => `<li class="n-${x.nivel}"><b>${NIVEL[x.nivel]}</b> ${esc(x.texto)}</li>`;
    const fuertes = r.filter(x => x.nivel !== "nota"), notas = r.filter(x => x.nivel === "nota");
    return (r[0].nivel !== "error" ? '<p class="ok">Las piezas elegidas son compatibles.</p>' : "") +
      (fuertes.length ? `<ul class="avisos">${fuertes.map(li).join("")}</ul>` : "") +
      (notas.length ? `<details class="notas"><summary>${notas.length === 1 ? "1 dato útil" : notas.length + " datos útiles"}</summary><ul class="avisos">${notas.map(li).join("")}</ul></details>` : "");
  }
  function medidas() {
    const b = M.abrir(E.lista), f = [];
    const barra = (t, v, max, u) => f.push(`<div class="med${v > max ? " mal" : ""}"><span>${t}</span><b>${v} de ${max} ${u}</b><i><u style="width:${Math.min(100, v / max * 100)}%"></u></i></div>`);
    const c = M.consumo(b);
    if (b.fuente && c.total) barra("Consumo máximo estimado", c.total, b.fuente.w, "W");
    if (b.gpu && b.caja && b.gpu.mm && b.caja.gpu) barra("Largo de la tarjeta gráfica", b.gpu.mm, b.caja.gpu, "mm");
    if (b.disipador && b.caja && b.disipador.alt && b.caja.alt && !b.disipador.incluido) barra("Altura del disipador", b.disipador.alt, b.caja.alt, "mm");
    return f.length ? `<div class="medidas">${f.join("")}</div>` : "";
  }
  /* Precio de referencia [bajo, alto, estimado]. Un NVMe cuesta lo mismo como disco principal o como segundo */
  const TABLA = { ...((window.ACT || {}).precios || {}), ...D.precios };
  const FECHA = "24 de diciembre de 2026";
  const ref = p => { if (p.incluido || p.oficial || p.tengo) return [0, 0]; const v = TABLA[p.id] || TABLA[p.id.replace(/^x2/, "")]; return v ? [v[0], v[1], v.length > 3 ? v[4] : v[2]] : null; };
  const usd = n => "$" + Math.round(n).toLocaleString("en-US");
  const rango = (a, b) => b - a < 1 ? usd(a) : `${usd(a)} a ${usd(b)}`;
  /* Suma: manda el precio anotado; si no hay, el de referencia. Lo que no tiene precio se nombra, no se suma como cero */
  function total(lista = E.lista, propios = true) {
    const t = { bajo: 0, alto: 0, mios: 0, est: 0, sin: [], mia: [], tengo: 0, n: 0 };
    for (const c of D.categorias) {
      const p = lista[c.id] && M.pieza(c.id, lista[c.id]); if (!p) continue;
      const v = propios ? leerPrecio((E.precios[p.id] || {}).v) : 0, q = ref(p); t.n++; if (p.tengo) { t.tengo++; continue; }
      if (v) { t.bajo += v; t.alto += v; t.mios++; } else if (q) { t.bajo += q[0]; t.alto += q[1]; if (q[2]) t.est++; } else (p.propia ? t.mia : t.sin).push(M.corto(p.n));
    }
    return t;
  }
  function totalHTML(lista, propios) {
    const t = total(lista, propios); if (!t.n) return "";
    const z = [];
    const ex = [lista.monitor && "monitor", lista.so && lista.so !== "linux" && "Windows"].filter(Boolean); if (ex.length) z.push(`Incluye ${ex.join(" y ")}.`);
    if (t.mios) z.push(t.mios === 1 ? "Usa 1 precio anotado por ustedes." : `Usa ${t.mios} precios anotados por ustedes.`);
    if (t.est) z.push(t.est === 1 ? "Una pieza va con precio estimado." : `${t.est} piezas van con precio estimado.`);
    if (t.tengo) z.push(t.tengo === 1 ? "Una pieza ya la tienen y no suma." : `${t.tengo} piezas ya las tienen y no suman.`);
    if (t.mia.length) z.push(`No incluye ${esc(t.mia.join(", "))}: anoten su precio en la lista.`);
    if (t.sin.length) z.push(`No incluye ${esc(t.sin.join(", "))}: no encontramos un precio fiable.`);
    return `<span>Total aproximado<small>Precios de Estados Unidos al ${FECHA}, sin impuestos ni envío.${z.length ? " " + z.join(" ") : ""}</small></span><b>${rango(t.bajo, t.alto)}</b>`;
  }

  /* ---------- Pantallas ---------- */
  const PRE = [
    { t: "Juegos en 1080p", d: "Gastar lo menos posible sin quedarse corto.", p: { uso: "juegos", res: "1080p", costo: "0" }, i: "gpu" },
    { t: "Juegos en 1440p", d: "El punto medio entre imagen y gasto.", p: { uso: "juegos", res: "1440p", costo: "1" }, i: "monitor" },
    { t: "Negocio y oficina", d: "Sin tarjeta gráfica y con disco para copias.", p: { uso: "negocio", res: "1080p", costo: "0" }, i: "so" },
    { t: "Edición y contenido", d: "Muchos núcleos, 64 GB de RAM y gráfica NVIDIA.", p: { uso: "creacion", res: "1080p", costo: "1" }, i: "cpu" }
  ];
  function vInicio() {
    const hay = elegidas().length;
    return `<section class="ar-hero"><div class="ar-wrap ancho"><div class="ht">
      <h1>Toquen una pieza y armen su PC</h1>
      <p>Cada pieza se monta en el modelo 3D con sus medidas. El armador revisa si encaja y la busca en ${D.tiendas.length} tiendas.</p>
      <div class="actions"><a class="btn btn-primary" href="#perfil">Sugerir un PC según mi uso</a><a class="btn btn-ghost" href="#armar">${hay ? "Seguir con mi PC" : "Empezar de cero"}</a></div>
      </div><div class="hueco" data-m="inicio"></div></div></section>
    <section class="ar-sec"><div class="ar-wrap"><h2>Partir de una lista hecha</h2><p class="intro">Se cargan completas y pueden cambiar cualquier pieza.</p>
      <div class="pre">${PRE.map((x, i) => `<article><img src="img/pre${i}.webp" width="560" height="420" alt="" loading="lazy"><h3>${x.t}</h3><p>${x.d}</p><div><button class="b2" data-a="pre" data-i="${i}" data-m="AMD">Con AMD</button><button class="b2" data-a="pre" data-i="${i}" data-m="Intel">Con Intel</button></div></article>`).join("")}</div></div></section>
    <section class="ar-sec"><div class="ar-wrap faq"><h2>Antes de comprar</h2>
      <details><summary>¿Qué tan exacto es el total?</summary><p>Es una referencia, no una cotización. Usa precios vistos en tiendas de Estados Unidos hasta el ${FECHA}; unos pocos son de octubre y noviembre. La página no consulta las tiendas en tiempo real, y la RAM, los SSD y las tarjetas gráficas cambian cada semana. Donde no apareció el modelo exacto a buen precio, el valor se estimó con piezas equivalentes y se indica. En la lista pueden anotar el precio que encuentren y el total lo usa. Los signos $ solo comparan piezas de la misma categoría.</p></details>
      <details><summary>¿Los enlaces garantizan que la pieza esté disponible?</summary><p>No. Cada enlace busca el modelo exacto en la tienda. Puede haber versiones parecidas, vendedores externos o que esté agotado. Comparen el nombre completo y miren quién vende y quién envía.</p></details>
      <details><summary>¿Por qué no aparece la versión que buscan?</summary><p>El catálogo se llena a mano, con piezas cuya ficha del fabricante revisamos. Primero se escoge el modelo y después la marca y la versión. Para ver las demás, cada modelo tiene “Ver todas en la tienda”. Si la suya no está, “La mía no está en la lista” permite agregarla con sus medidas y conectores. También sirve para una pieza que ya tienen: no suma al total.</p></details>
      <details><summary>¿Qué revisa el armador?</summary><p>Zócalo, tipo y cantidad de RAM, tamaño de la placa, largo de la tarjeta gráfica, altura del disipador, radiadores, formato y potencia de la fuente, conectores de energía, ranuras M.2 y versiones de BIOS que pueden dar problemas.</p></details>
      <details><summary>¿De dónde salen los datos?</summary><p>Las medidas y los límites principales salen de las fichas de los fabricantes. Algunos datos de disipadores y memorias se tomaron de tiendas y catálogos. La capacidad de los disipadores en vatios es una estimación propia. Antes de pagar, confirmen el modelo exacto en la página del fabricante.</p></details>
      <details><summary>¿Conviene esperar a la próxima generación?</summary><p>Ninguna de las dos está a la venta el 1 de enero de 2027. Intel ya confirmó que dará más detalles de Nova Lake en el CES, en enero, pero no ha dado fecha de venta. Rumor: se presentaría el 5 de enero y llegaría a las tiendas en marzo, con un zócalo distinto, LGA1954, según <a href="https://www.club386.com/intel-nova-lake-guide/" target="_blank" rel="noopener noreferrer">Club386, 31 de diciembre de 2026</a>.</p><p>AMD no ha puesto fecha a Zen 6 para escritorio. Rumor: saldría en la primera mitad de 2027, según <a href="https://www.club386.com/6-exciting-pc-hardware-launches-mark-your-calendars/" target="_blank" rel="noopener noreferrer">el mismo medio</a>. Si el PC hace falta ahora, esa espera no tiene fecha firme.</p></details>
    </div></section>`;
  }
  const PREG = () => [
    { k: "uso", t: "¿Para qué lo van a usar?", o: M.USOS.map(u => [u.id, u.n, u.d]) },
    { k: "res", t: "¿En qué resolución van a jugar?", ay: "A más resolución, más tarjeta gráfica. Si ya tienen monitor, elijan la suya.", si: () => M.USOS.find(u => u.id === E.perfil.uso).res, o: [["1080p", "1080p", "Full HD"], ["1440p", "1440p", "QHD"], ["4K", "4K", "Ultra HD"]] },
    { k: "costo", t: "¿Cuánto quieren gastar?", ay: "El resultado muestra un total aproximado.", o: [["0", "Lo menos posible", "Cumple y no más"], ["1", "Equilibrado", "Margen para unos años"], ["2", "Alto", "Rendimiento por encima del costo"]] },
    { k: "tam", t: "¿Qué tamaño prefieren?", ay: "Mientras más pequeño, más cuesta cada pieza y menos opciones hay para ampliar.", o: [["libre", "Me da igual", "Torre normal"], ["mATX", "Compacto", "micro-ATX"], ["ITX", "Muy pequeño", "mini-ITX"]] },
    { k: "wifi", t: "¿Necesitan Wi-Fi integrado?", o: [["si", "Sí", "También trae Bluetooth"], ["no", "No", "Va conectado por cable"]] },
    { k: "marca", t: "¿Marca del procesador?", ay: "AM5 de AMD permite cambiar solo el procesador más adelante. En Intel, el zócalo LGA1851 no tiene ese futuro asegurado.", o: [["libre", "Sin preferencia", ""], ["AMD", "AMD", ""], ["Intel", "Intel", ""]] }
  ];
  function vPerfil() {
    return `<section class="ar-sec"><div class="ar-wrap"><h1>Un PC según su uso</h1><p class="intro">El resultado es un punto de partida compatible, con la razón de cada pieza.</p>
      <form id="fperfil">${PREG().map(q => q.si && !q.si() ? "" : `<fieldset><legend>${q.t}</legend>${q.ay ? `<p class="mini">${q.ay}</p>` : ""}<div class="ops">${q.o.map(([v, n, d]) => `<label><input type="radio" id="q-${q.k}-${v}" name="${q.k}" value="${v}"${E.perfil[q.k] === v ? " checked" : ""}><span><b>${n}</b>${d ? `<small>${d}</small>` : ""}</span></label>`).join("")}</div></fieldset>`).join("")}
      <button class="btn btn-primary" type="submit">Ver el PC sugerido</button></form>
      <div id="sug">${E.sug ? sugHTML() : ""}</div></div></section>`;
  }
  function sugHTML() {
    const { lista, razones } = E.sug, rz = Object.fromEntries(razones.map(x => [x.cat, x.t]));
    return `<h2 id="h-sug" tabindex="-1">Su PC sugerido</h2>
      <div class="hueco" data-m="perfil"></div>
      <div class="sug">${D.categorias.filter(c => lista[c.id] || rz[c.id]).map(c => { const p = lista[c.id] && M.pieza(c.id, lista[c.id]);
        return `<div>${icono(c.id)}<div><small>${c.nombre}</small><b>${p ? esc(p.n) : "No hace falta"}</b>${rz[c.id] ? `<p>${esc(rz[c.id])}</p>` : ""}</div>${p ? costo(p) : ""}</div>`; }).join("")}</div>
      <div class="suma">${totalHTML(lista, false)}</div>
      <div class="panelito">${avisosHTML(M.revisar(lista))}</div>
      <div class="actions"><button class="btn btn-primary" data-a="usar" data-v="lista">Usar esta lista y ver tiendas</button><button class="btn b2" data-a="usar" data-v="armar">Cambiar piezas</button></div>`;
  }

  /* Taller: el PC en 3D a un lado y las opciones al otro */
  const foto = (c, p) => p.propia ? `<span class="foto">${dibujo(c, p)}</span>` : `<img class="foto" src="img/${p.id}.webp" width="300" height="225" alt="" loading="lazy" data-c="${c}" data-id="${p.id}">`;
  function vArmar() {
    return `<h1 class="sr">Armar el PC</h1><div class="taller"><div class="hueco" data-m="armar"></div>
      <nav class="pasos" aria-label="Piezas"></nav><section id="lateral" aria-live="off"></section></div>`;
  }
  const pasosHTML = () => D.categorias.map(x => `<button data-a="cat" data-c="${x.id}" id="p-${x.id}"${x.id === E.cat ? ' aria-current="true"' : ""} class="${E.lista[x.id] ? "si" : ""}">${icono(x.id)}<span>${x.nombre}</span>${E.lista[x.id] ? '<span class="sr">, elegido</span>' : ""}</button>`).join("");
  const siguiente = () => { const i = BASE.findIndex(c => c.id === E.cat); return [...BASE.slice(i + 1), ...BASE].find(c => !E.lista[c.id] && !omitible(c) && c.id !== E.cat); };
  /* Textos de cada categoría para "Ver todas en la tienda" y "La mía no está en la lista".
     q es la búsqueda general; si ya hay piezas elegidas, se afina con ellas. */
  const OTRAS = {
    cpu: { todas: "todos los procesadores", mia: "El mío no está en la lista", su: "su procesador", q: l => (l.placa ? l.placa.socket + " " : "") + "desktop processor" },
    placa: { todas: "todas las placas madre", mia: "La mía no está en la lista", su: "su placa madre", q: l => (l.cpu ? l.cpu.socket + " " : "") + "motherboard" },
    ram: { todas: "todas las memorias", mia: "La mía no está en la lista", su: "su memoria RAM", q: l => (l.placa ? l.placa.ram + " " : "") + "desktop memory kit" },
    gpu: { todas: "todas las tarjetas gráficas", mia: "La mía no está en la lista", su: "su tarjeta gráfica", q: () => "graphics card" },
    ssd: { todas: "todos los SSD", mia: "El mío no está en la lista", su: "su SSD", q: () => "NVMe M.2 SSD" },
    ssd2: { todas: "todos los discos", mia: "El mío no está en la lista", su: "su segundo disco", q: () => "internal hard drive" },
    caja: { todas: "todos los gabinetes", mia: "El mío no está en la lista", su: "su gabinete", q: l => (l.placa ? { ATX: "ATX", mATX: "micro ATX", ITX: "mini ITX" }[l.placa.ff] : "ATX") + " PC case" },
    disipador: { todas: "todos los disipadores", mia: "El mío no está en la lista", su: "su disipador", q: l => "CPU cooler" + (l.cpu ? " " + l.cpu.socket : "") },
    fuente: { todas: "todas las fuentes", mia: "La mía no está en la lista", su: "su fuente", q: l => (l.caja && l.caja.psu && !l.caja.psu.includes("ATX") ? "SFX" : "ATX") + " power supply 80 Plus Gold" },
    vent: { todas: "todos los ventiladores", mia: "Los míos no están en la lista", su: "sus ventiladores", q: () => "120mm PC case fan" }
  };
  const PASO2 = {
    gpu: "El chip es el mismo. Cambian el largo, los conectores, el ruido y el precio.",
    placa: "El chipset es el mismo. Cambian el tamaño, las ranuras M.2, el Wi-Fi y los puertos.",
    ram: "La capacidad y la velocidad son las mismas. Cambian la latencia, la altura y el precio.",
    ssd: "La capacidad y la interfaz son las mismas. Cambian la velocidad, la garantía y el precio.",
    ssd2: "La capacidad es la misma. Cambian la velocidad, la garantía y el precio.",
    fuente: "La potencia es la misma. Cambian los conectores, el largo, la eficiencia y el precio."
  };
  const modelo = p => p.propia || !D.modelo[E.cat] ? null : D.modelo[E.cat](p);
  const enModelo = () => E.mod && D.modelo[E.cat] ? D.piezas[E.cat].filter(p => modelo(p).k === E.mod) : [];
  /* Lo que hay que mirar en una versión que no está aquí, según lo ya elegido */
  function limiteHTML() {
    const b = M.abrir(E.lista), t = [];
    if (E.cat === "gpu" && b.caja && b.caja.gpu) t.push(`En su gabinete caben tarjetas de hasta ${b.caja.gpu} mm de largo.`);
    if (E.cat === "gpu" && b.fuente) t.push(`Su fuente es de ${b.fuente.w} W.`);
    if (E.cat === "placa" && b.caja && b.caja.ff) t.push(`Su gabinete acepta placas ${b.caja.ff.map(f => M.FF[f]).join(", ").replace(/, ([^,]*)$/, " o $1")}.`);
    if (E.cat === "ram" && b.placa) t.push(`Su placa madre usa ${b.placa.ram}.`);
    if (E.cat === "fuente" && b.caja && b.caja.psu) t.push(`Su gabinete acepta fuentes ${b.caja.psu.join(" o ")}${b.caja.psuMm ? ` de hasta ${b.caja.psuMm} mm de largo` : ""}.`);
    if (E.cat === "disipador" && b.caja && b.caja.alt) t.push(`En su gabinete caben disipadores de hasta ${b.caja.alt} mm de alto.`);
    if (E.cat === "caja" && b.gpu && b.gpu.mm) t.push(`Su tarjeta gráfica mide ${b.gpu.mm} mm de largo.`);
    return t.join(" ");
  }
  function otrasHTML(m) {
    const o = OTRAS[E.cat]; if (!o) return "";
    const lim = limiteHTML(), q = m ? { n: m.n, q: m.q } : { n: o.todas, q: o.q(M.abrir(E.lista)) };
    return `<div class="otras"><h3>Ver todas en la tienda</h3><p class="mini">${m ? `Aquí van las versiones que revisamos. Cada tienda muestra las demás de ${esc(m.n)}, con precio y disponibilidad del día.` : `Aquí van piezas revisadas a mano. Cada tienda muestra ${o.todas}.`}${lim ? ` ${lim}` : ""}</p>${tiendas(q)}
      <h3>${o.mia}</h3><p class="mini">Agreguen ${o.su} con los datos de su ficha y revisamos si encaja con el resto.</p><button class="b2" data-a="propia" id="propia">${o.mia}</button></div>`;
  }
  function formaHTML() {
    const f = E.forma, o = OTRAS[E.cat], v = f.v || {};
    return `<div class="cab"><button class="lk" data-a="nopropia" id="nopropia">Volver</button><h2 id="h-cat" tabindex="-1">${f.id ? "Cambiar" : "Agregar"} ${o.su}</h2></div>
      <p class="mini">${f.m ? `Los datos vienen llenos con lo habitual en ${esc(f.m)}. Compárenlos con la ficha de la suya y corrijan lo que cambie.` : "Los datos están en la ficha del fabricante o en la página de la tienda."} Lo que dejen vacío queda sin revisar.</p>
      <form id="fpropia"><label>Marca y modelo<input name="n" id="fp-n" maxlength="80" required autocomplete="off" value="${esc(v.n || "")}"></label>
      ${P.CAMPOS[E.cat].map(q => `<label>${q.t}${q.u ? ` (${q.u})` : ""}${q.req ? "" : " <small>opcional</small>"}${q.op ? `<select name="${q.k}" id="fp-${q.k}"${q.req ? " required" : ""}>${q.req && !v[q.k] ? '<option value="">Elijan</option>' : ""}${q.op.map(([a, t]) => `<option value="${a}"${String(v[q.k] === undefined ? (q.req ? "?" : "") : v[q.k]) === a ? " selected" : ""}>${t}</option>`).join("")}</select>`
        : `<input name="${q.k}" id="fp-${q.k}" type="number" inputmode="decimal" min="${q.min}" max="${q.max}" step="${q.k === "tb" ? "any" : 1}"${q.req ? " required" : ""} value="${esc(v[q.k] === undefined ? "" : v[q.k])}">`}</label>`).join("")}
      <label>Precio que encontraron ($) <small>opcional</small><input name="precio" id="fp-precio" inputmode="decimal" autocomplete="off" value="${esc(f.precio || "")}"></label>
      <label class="sw"><input type="checkbox" name="tengo" id="fp-tengo"${v.tengo ? " checked" : ""}><span>Ya la tenemos: no se compra ni suma al total</span></label>
      <div class="actions"><button class="btn btn-primary">${f.id ? "Guardar cambios" : "Agregar a mi PC"}</button></div><p class="mini">Queda solo en este navegador.</p></form>`;
  }
  function lateralHTML() {
    if (!E.cat) return panelHTML();
    if (E.forma) return formaHTML();
    const c = cat(E.cat), sig = siguiente(), p = E.lista[E.cat] && M.pieza(E.cat, E.lista[E.cat]), vs = enModelo(), m = vs.length ? modelo(vs[0]) : null;
    const hecho = p ? `<div class="hecho"><span><b>Montado:</b> ${esc(p.n)}</span>${sig ? `<button class="sel" data-a="cat" data-c="${sig.id}" id="sig">Sigue: ${sig.nombre}</button>` : `<a class="sel" href="#lista">Ver tiendas</a>`}</div>` : "";
    if (m) return `<div class="cab"><button class="lk" data-a="modelos" id="modelos">Ver todos los modelos</button><h2 id="h-cat" tabindex="-1">${esc(m.n)}</h2></div>${hecho}
      <p class="mini">Paso 2 de 2: escojan marca y versión. ${PASO2[E.cat]}</p><div id="res">${resHTML()}</div>${otrasHTML(m)}`;
    return `<div class="cab"><button class="lk" data-a="todo" id="todo">Ver todo el PC</button><h2 id="h-cat" tabindex="-1">${c.nombre}</h2></div>
      ${hecho}
      <details class="guia"${E.guia === false ? "" : " open"}><summary>Qué es y qué mirar</summary><p>${c.que}</p><p>${c.mirar}</p></details>
      ${c.opcional ? `<p class="mini">${c.opcional} <button class="lk" data-a="singpu" id="singpu">${E.sinGpu ? "Sí quiero tarjeta gráfica" : "Seguir sin tarjeta gráfica"}</button></p>` : ""}
      <div class="buscar"><label class="sr" for="busca">Buscar</label><input id="busca" type="search" placeholder="Buscar" value="${esc(E.busca)}">
        <label class="sr" for="orden">Ordenar</label><select id="orden">${[["rec", "Orden del catálogo"], ["baja", "Menor costo"], ["alta", "Mayor costo"], ["az", "Nombre"]].map(o => `<option value="${o[0]}"${E.orden === o[0] ? " selected" : ""}>${o[1]}</option>`).join("")}</select></div>
      ${filtrosHTML()}<div id="res">${resHTML()}</div>${otrasHTML()}`;
  }
  function filtrosHTML() {
    const ps = D.piezas[E.cat], f = E.filtros[E.cat] || {}, grupos = { ...FILTRO[E.cat], Costo: p => COSTO[p.costo] || "Sin costo" };
    return `<details class="fgrupos"${E.fab ? " open" : ""}><summary>Filtros${Object.values(f).flat().length ? ` (${Object.values(f).flat().length})` : ""}</summary>
      <label class="sw"><input type="checkbox" id="solo"${E.solo ? " checked" : ""}><span><b>Solo piezas compatibles con mi lista</b></span></label><div class="fg">${Object.entries(grupos).map(([t, fn]) => {
        let v = [...new Set(ps.map(fn))]; if (t === "Costo") v = [...COSTO, "Sin costo"].filter(x => v.includes(x));
        return v.length < 2 ? "" : `<fieldset><legend>${t}</legend>${v.map((x, i) => `<label><input type="checkbox" id="f-${esc(t.replace(/\W/g, ""))}-${i}" data-f="${esc(t)}" value="${esc(x)}"${(f[t] || []).includes(x) ? " checked" : ""}> ${esc(x)}</label>`).join("")}</fieldset>`; }).join("")}</div>
      ${Object.values(f).flat().length ? '<button class="lk" data-a="limpiaf" id="limpiaf">Quitar filtros</button>' : ""}</details>`;
  }
  const ORDEN = { baja: (a, b) => a.p.costo - b.p.costo, alta: (a, b) => b.p.costo - a.p.costo, az: (a, b) => a.p.n.localeCompare(b.p.n) };
  const mirada = p => ({ p, x: M.choques(E.lista, E.cat, p.id) });
  const compbar = () => E.comp.length ? `<div class="compbar"><span>${E.comp.length} de 3 para comparar</span><button class="b2" data-a="comparar" id="comparar"${E.comp.length < 2 ? " disabled" : ""}>Comparar</button><button class="lk" data-a="nocomp" id="nocomp">Vaciar</button></div>` : "";
  const cuenta = (bien, fuera, que) => `<p class="cuenta">${bien === 1 ? `1 ${que[0]} compatible` : `${bien} ${que[1]} compatibles`}${fuera ? `. ${fuera === 1 ? "1 no encaja" : fuera + " no encajan"} con su lista. <button class="lk" data-a="solo" id="versolo">${E.solo ? "Ver también y el motivo" : "Ocultar"}</button>` : ""}</p>`;
  function resHTML() {
    const f = E.filtros[E.cat] || {}, grupos = { ...FILTRO[E.cat], Costo: p => COSTO[p.costo] || "Sin costo" };
    const q = E.busca.toLowerCase().split(/\s+/).filter(Boolean), propias = mias(E.cat).map(mirada);
    const pasa = p => Object.entries(f).every(([t, v]) => !v.length || v.includes(grupos[t](p))) && q.every(w => (p.n + (modelo(p) ? " " + modelo(p).n : "")).toLowerCase().includes(w));
    const base = E.mod ? enModelo() : D.piezas[E.cat], todo = base.filter(pasa).map(mirada), quedan = base.length - todo.length;
    const suyas = propias.length && !E.mod ? `<h3 class="sep">${propias.length === 1 ? "Agregada por ustedes" : "Agregadas por ustedes"}</h3><div class="grid">${propias.map(({ p, x }) => tarjeta(p, x)).join("")}</div>` : "";
    const vacio = '<p class="vacio">Ninguna pieza cumple con todo. Quiten algún filtro o cambien otra pieza de la lista.</p>';
    if (D.modelo[E.cat] && !E.mod) {
      const g = new Map(); for (const o of todo) { const m = modelo(o.p); g.has(m.k) || g.set(m.k, { m, l: [] }); g.get(m.k).l.push(o); }
      const l = [...g.values()].map(o => ({ ...o, bien: o.l.filter(v => !v.x.length), si: o.l.some(v => v.p.id === E.lista[E.cat]) })), bien = l.filter(o => o.bien.length);
      let v = E.solo ? l.filter(o => o.bien.length || o.si) : [...bien, ...l.filter(o => !o.bien.length)];
      if (ORDEN[E.orden]) v.sort((a, b) => ORDEN[E.orden]({ p: { n: a.m.n, costo: a.l[0].p.costo } }, { p: { n: b.m.n, costo: b.l[0].p.costo } }));
      v.sort((a, b) => b.si - a.si);
      return `${suyas}${cuenta(bien.length, l.length - bien.length, ["modelo", "modelos"])}${v.length ? `<div class="grid">${v.map(tarjetaModelo).join("")}</div>` : vacio}${compbar()}`;
    }
    const buenas = todo.filter(o => !o.x.length);
    const v = E.solo ? todo.filter(o => !o.x.length || E.lista[E.cat] === o.p.id) : [...buenas, ...todo.filter(o => o.x.length)];
    if (ORDEN[E.orden]) v.sort(ORDEN[E.orden]);
    v.sort((x, y) => (y.p.id === E.lista[E.cat]) - (x.p.id === E.lista[E.cat]));
    return `${suyas}${cuenta(buenas.length, todo.length - buenas.length, E.mod ? ["versión", "versiones"] : ["pieza", "piezas"])}
      ${E.mod && quedan ? `<p class="mini">Los filtros o la búsqueda ocultan ${quedan === 1 ? "1 versión" : quedan + " versiones"}. <button class="lk" data-a="sinfiltro" id="sinfiltro">Mostrar</button></p>` : ""}
      ${v.length ? `<div class="grid">${v.map(({ p, x }) => tarjeta(p, x)).join("")}</div>` : vacio}${compbar()}`;
  }
  /* Tarjeta de un modelo: resume sus versiones y abre la lista de marcas */
  const RESUMEN = { gpu: ["VRAM", "Consumo", "Orientada a"], placa: ["RAM", "Tamaño"], ram: ["Módulos", "Latencia"], ssd: ["Capacidad", "Interfaz"], ssd2: ["Tipo"], fuente: ["Formato", "Certificación"] };
  const unir = l => l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " y " + l[l.length - 1];
  function tarjetaModelo({ m, l, bien, si }) {
    const us = bien.length ? bien : l, p = (us.find(o => o.p.id === E.lista[E.cat]) || us[0]).p, pr = us.map(o => ref(o.p)).filter(Boolean);
    const datos = RESUMEN[E.cat].map(k => [k, [...new Set(us.map(o => (ficha(E.cat, o.p).find(x => x[0] === k) || [])[1]).filter(Boolean).map(x => k === "RAM" ? String(x).split(",")[0] : String(x)))]]).filter(x => x[1].length);
    return `<article class="prod mod${si ? " si" : ""}${bien.length ? "" : " no"}">${foto(E.cat, p)}
      <div class="cuerpo"><h3>${esc(m.n)}</h3><p class="uso">${l.length === 1 ? "1 versión" : l.length + " versiones"}: ${esc(unir([...new Set(l.map(o => marca(o.p)))]))}</p>
      <dl>${datos.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v.length > 2 ? `${v.length} opciones` : v.join(" o "))}</dd></div>`).join("")}</dl></div>
      <div class="acc"><span class="pc">${pr.length ? `<b>${rango(Math.min(...pr.map(x => x[0])), Math.max(...pr.map(x => x[1])))}</b>` : ""}${costo(p)}</span><button class="sel" id="g-${p.id}" data-a="modelo" data-k="${esc(m.k)}" aria-label="Ver marcas y versiones de ${esc(m.n)}">Ver versiones</button></div>
      ${si ? `<p class="mini montada">Montada: ${esc(M.pieza(E.cat, E.lista[E.cat]).n)}</p>` : ""}
      ${bien.length ? "" : `<ul class="avisos">${l[0].x.map(a => `<li class="n-error"><b>${NIVEL.error}</b> ${esc(a.texto)}</li>`).join("")}</ul>`}</article>`;
  }
  const CORTO = { cpu: [0, 1, 3], placa: [0, 1, 2], ram: [1, 3, 4], gpu: [1, 2, 3], ssd: [0, 2], ssd2: [0, 1], caja: [1, 2, 4], disipador: [0, 1, 2], fuente: [0, 1, 5], vent: [0, 1], so: [0], monitor: [0, 1] };
  function tarjeta(p, x) {
    const si = E.lista[E.cat] === p.id, f = FICHA[E.cat](p), hay = x => x && x[1] !== undefined && x[1] !== null;
    return `<article class="prod${si ? " si" : ""}${x.length ? " no" : ""}">${foto(E.cat, p)}
      <div class="cuerpo"><h3>${esc(p.n)}</h3>${p.uso ? `<p class="uso">${esc(p.uso)}</p>` : ""}
      <dl>${CORTO[E.cat].filter(i => hay(f[i])).map(i => `<div><dt>${f[i][0]}</dt><dd>${esc(f[i][1])}</dd></div>`).join("")}</dl></div>
      <div class="acc"><span class="pc">${ref(p) && ref(p)[1] ? `<b>${rango(...ref(p))}</b>` : ""}${costo(p)}</span><button class="sel" id="s-${p.id}" data-a="${si ? "quitar" : "elegir"}" data-c="${E.cat}" data-id="${p.id}" aria-label="${si ? "Quitar" : "Elegir"} ${esc(p.n)}">${si ? "Quitar" : "+ Elegir"}</button></div>
      ${x.length ? `<ul class="avisos">${x.map(a => `<li class="n-error"><b>${NIVEL.error}</b> ${esc(a.texto)}</li>`).join("")}</ul>` : ""}
      <details class="dt"><summary>Ficha completa y tiendas</summary><dl>${f.filter(hay).map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>${tiendas(p)}${p.propia ? `<p class="edita"><button class="lk" data-a="editar" data-id="${p.id}" id="e-${p.id}">Cambiar datos</button> <button class="lk" data-a="borrar" data-id="${p.id}" id="b-${p.id}">Borrar de mis piezas</button></p>` : ""}
      <label class="cmp"><input type="checkbox" id="c-${p.id}" data-cmp="${p.id}"${E.comp.includes(p.id) ? " checked" : ""}${E.comp.length >= 3 && !E.comp.includes(p.id) ? " disabled" : ""}> Comparar con otra</label></details></article>`;
  }
  function filaPanel(c) {
    const p = E.lista[c.id] && M.pieza(c.id, E.lista[c.id]);
    return `<li class="${p ? "si" : ""}">${p ? foto(c.id, p) : icono(c.id)}<div><small>${c.nombre}${p && ref(p) && ref(p)[1] ? `, ${rango(...ref(p))}` : ""}</small>${p ? `<b>${esc(p.n)}</b>` : omitible(c) ? "<b>Sin tarjeta gráfica</b>" : ""}</div>
      ${p ? `<button class="lk" data-a="cat" data-c="${c.id}" id="v-${c.id}" aria-label="Cambiar ${c.nombre}">Cambiar</button><button class="x" data-a="quitar" data-c="${c.id}" id="x-${c.id}" aria-label="Quitar ${esc(p.n)}">×</button>` : `<button class="mas" data-a="cat" data-c="${c.id}" id="v-${c.id}">+ Elegir<span class="sr"> ${c.nombre}</span></button>`}</li>`;
  }
  function panelHTML() {
    const r = M.revisar(E.lista), c = M.consumo(M.abrir(E.lista));
    return `<div class="ph"><h2 id="h-cat" tabindex="-1">Mi PC</h2><span>${listas()} de ${BASE.length} piezas</span></div>
      ${elegidas().length ? "" : '<p class="toca">Toquen una parte del PC o escojan aquí por dónde empezar.</p>'}${elegidas().length ? `<div class="suma">${totalHTML(E.lista)}</div>` : ""}<ul class="pl">${BASE.map(filaPanel).join("")}</ul>
      <details class="ext"${EXTRA.some(x => E.lista[x.id]) ? " open" : ""}><summary>Opcionales</summary><ul class="pl">${EXTRA.map(filaPanel).join("")}</ul></details>
      <div class="pf">${avisosHTML(r)}${medidas()}${c.total ? `<p class="mini">Consumo máximo estimado: ${c.total} W. Fuente sugerida: desde ${c.sugerida} W.</p>` : ""}
      <a class="btn btn-primary" href="#lista">Ver lista y tiendas</a>${elegidas().length ? '<button class="lk" data-a="vaciar" id="vaciar">Empezar de cero</button>' : ""}</div>`;
  }

  /* Lista final */
  const refHTML = p => { const q = ref(p); return p.incluido || p.oficial || p.tengo ? "" : `<p class="ref">${q ? `${q[2] ? "Estimado" : "Referencia"}: ${rango(q[0], q[1])}` : p.propia ? "Agregada por ustedes, sin precio de referencia" : "Sin precio de referencia"}</p>`; };
  function vLista() {
    const el = elegidas(), faltan = BASE.filter(c => !E.lista[c.id] && !omitible(c));
    const guard = E.guardadas.length ? `<div class="guardadas"><h2>Listas guardadas</h2><ul>${E.guardadas.map((g, i) => `<li><b>${esc(g.nombre)}</b><span>${Object.keys(g.lista).length} piezas</span><button class="b2" data-a="abrirg" data-i="${i}">Abrir</button><button class="lk" data-a="borrarg" data-i="${i}" aria-label="Borrar ${esc(g.nombre)}">Borrar</button></li>`).join("")}</ul></div>` : "";
    if (!el.length) return `<section class="ar-sec"><div class="ar-wrap"><h1>Mi lista</h1><p class="intro">Todavía no hay piezas.</p><div class="actions"><a class="btn btn-primary" href="#perfil">Sugerir un PC según mi uso</a><a class="btn b2" href="#armar">Escoger pieza por pieza</a></div>${guard}</div></section>`;
    return `<section class="ar-sec"><div class="ar-wrap"><h1>Mi lista</h1>
      <div class="privada"><p>Esta lista está guardada solo en este navegador. Nadie más la ve.</p><div><button class="b2" data-a="vaciar" id="vaciar3">Empezar de cero</button>${enMarco ? "" : '<span><button class="b2" data-a="compartir" id="compartir2" aria-describedby="otro-equipo">Copiar enlace para compartir</button><small id="otro-equipo">para abrirla en otro equipo</small></span>'}</div></div>
      <p class="intro">Cada botón abre la búsqueda de ese modelo en la tienda. Si encuentran otro precio, anótenlo y el total lo usa.</p>
      ${faltan.length ? `<p class="falta">Faltan: ${faltan.map(c => `<button class="lk" data-a="cat" data-c="${c.id}" data-ir="1">${c.nombre}</button>`).join(", ")}.</p>` : ""}
      <div class="dosc"><div class="hueco" data-m="lista"></div><div class="panelito">${avisosHTML(M.revisar(E.lista))}${medidas()}</div></div>
      <div class="compra">${el.map(c => { const p = M.pieza(c.id, E.lista[c.id]), pr = E.precios[p.id] || {};
        return `<article>${foto(c.id, p)}<div class="nm"><small>${c.nombre}</small><h3>${esc(p.n)}</h3><button class="lk" data-a="cat" data-c="${c.id}" data-ir="1" aria-label="Cambiar ${c.nombre}">Cambiar</button> <button class="lk" data-a="quitar" data-c="${c.id}" id="q-${c.id}" aria-label="Quitar ${esc(p.n)}">Quitar</button>${refHTML(p)}</div>
          <div class="td">${tiendas(p)}</div>
          ${p.incluido || p.oficial || p.tengo ? '<div class="pr"></div>' : `<div class="pr"><label for="pr-${p.id}">Precio que encontré</label><span>$<input id="pr-${p.id}" data-p="${p.id}" inputmode="decimal" autocomplete="off" placeholder="0.00" value="${esc(pr.v || "")}"></span><label class="sr" for="ti-${p.id}">Tienda</label><select id="ti-${p.id}" data-t="${p.id}"><option value="">Tienda</option>${[...D.tiendas.map(t => t.nombre), "Otra"].map(t => `<option${pr.t === t ? " selected" : ""}>${t}</option>`).join("")}</select></div>`}</article>`; }).join("")}</div>
      <div class="suma" id="suma">${sumaHTML()}</div>
      <div class="actions"><button class="btn btn-primary" data-a="copiar">Copiar la lista</button>${enMarco ? "" : '<button class="btn b2" data-a="compartir">Copiar enlace para compartir</button><button class="btn b2" data-a="imprimir">Imprimir o guardar en PDF</button>'}<button class="btn b2" data-a="vaciar" id="vaciar2">Empezar de cero</button></div>
      <form id="fguardar"><label for="nombre">Guardar esta lista con un nombre</label><div><input id="nombre" maxlength="40" required placeholder="PC para la tienda"><button class="b2">Guardar</button></div><p class="mini">Queda solo en este navegador.</p></form>
      ${guard}
      <p class="mini pie">Datos revisados el ${D.revisado}. Los fabricantes cambian versiones sin aviso: confirmen modelo, medidas y versión del BIOS antes de pagar.${D.tiendas.some(t => t.afiliado) ? " Algunos enlaces son de afiliado: OC²Tech puede recibir una comisión sin costo adicional para ustedes." : ""}</p></div></section>`;
  }
  const sumaHTML = () => totalHTML(E.lista);
  function comparar() {
    const ps = E.comp.map(id => M.pieza(E.cat, id)), ks = [...new Set(ps.flatMap(p => ficha(E.cat, p).map(x => x[0])))];
    const d = $("#dialogo");
    d.innerHTML = `<div class="dh"><h2>Comparar: ${cat(E.cat).nombre}</h2><button class="x" data-a="cerrar" aria-label="Cerrar">×</button></div><div class="tabla"><table><thead><tr><th></th>${ps.map(p => `<th scope="col">${esc(p.n)}</th>`).join("")}</tr></thead><tbody>
      ${ks.map(k => { const v = ps.map(p => (ficha(E.cat, p).find(x => x[0] === k) || [0, "-"])[1]); return `<tr${new Set(v.map(String)).size > 1 ? ' class="dif"' : ""}><th scope="row">${k}</th>${v.map(x => `<td>${esc(x)}</td>`).join("")}</tr>`; }).join("")}
      <tr><th scope="row">Costo relativo</th>${ps.map(p => `<td>${costo(p)}</td>`).join("")}</tr>
      <tr><th scope="row"><span class="sr">Elegir</span></th>${ps.map(p => `<td>${M.choques(E.lista, E.cat, p.id).length ? "No encaja con su lista" : `<button class="sel" data-a="elegir" data-c="${E.cat}" data-id="${p.id}">+ Elegir</button>`}</td>`).join("")}</tr></tbody></table></div>`;
    d.showModal();
  }

  const arriba = () => { const l = $("#lateral"); if (l) l.scrollTop = 0; if (window.scrollY > 90) subir(0); };
  const subir = y => window.scrollTo({ top: y, behavior: "instant" });

  /* ---------- Escena 3D. Un solo lienzo que cambia de sitio según la pantalla ---------- */
  const DEMO = { cpu: "r79800x3d", placa: "b850tomahawk", ram: "veng32d5", gpu: "rtx5080", ssd: "sn71002t", caja: "montechxr", disipador: "lf360", fuente: "rm850e" };
  /* Posición de cada pieza en img/pc.webp, en porcentaje. Sirve si no hay 3D. */
  const PUNTOS = { cpu: [47, 31], placa: [56, 59], ram: [58, 34], gpu: [35, 51], ssd: [48, 44], caja: [64, 15], disipador: [36, 27], fuente: [33, 71] };
  const COLORES = [["#4D8DFF", "Azul"], ["#FF7A1A", "Naranja"], ["#A855F7", "Morado"], ["#22D3A6", "Verde"], ["#FFFFFF", "Blanco"], ["", "Apagadas"]];
  const escena = document.createElement("div"); escena.id = "escena";
  escena.innerHTML = `<div class="poster"><img src="img/pc.webp" width="1200" height="900" alt=""></div><div class="lz"></div><div class="est3" id="est3"></div>
    <div class="her"><button data-a="giro" id="h-giro">Girar</button><button data-a="abrir3" id="h-abrir">Separar</button><button data-a="vidrio" id="h-vidrio">Vidrio</button><span class="luces" role="group" aria-label="Color de las luces">${COLORES.map(([c, n]) => `<button data-a="luz" data-v="${c}" aria-label="Luces: ${n}" title="${n}" style="--c:${c || "#26364f"}"></button>`).join("")}</span></div>`;
  let pc = null, sin3d = false, modo = "";
  function pines() { /* alternativa sin WebGL: la imagen con botones encima */
    let d = escena.querySelector(".planos"); if (!d) { d = document.createElement("div"); d.className = "planos"; escena.querySelector(".poster").append(d); }
    d.innerHTML = Object.entries(PUNTOS).map(([c, [x, y]]) => `<button class="pin${E.lista[c] ? " si" : ""}" style="left:${x}%;top:${y}%" data-a="cat" data-c="${c}" aria-label="${cat(c).nombre}"><i>${icono(c)}</i></button>`).join("");
  }
  import("./pc3d.js").then(m => {
    pc = m.crear(escena.querySelector(".lz"), { rotulos: true, girar: true, rueda: "ctrl", iconos: Object.fromEntries(D.categorias.map(c => [c.id, icono(c.id)])), alTocar: tocar3, alFallar: caer });
    if (/[?&]prueba3d/.test(location.search)) window.pc3d = pc;
    modo = ""; situar(); escena.classList.add("lista");
  }).catch(caer);
  function caer() { sin3d = true; pc = null; escena.classList.remove("lista"); escena.classList.add("sin3d"); pines(); }
  function tocar3(c) { abrirCat(c); if (vista !== "armar") ir("armar"); else pintar("h-cat"); }
  function situar() {
    const h = $(".hueco"); if (!h) { escena.remove(); return; }
    const m = h.dataset.m, nuevo = m !== modo; if (escena.parentNode !== h) h.append(escena);
    escena.dataset.m = m; if (sin3d) pines();
    const l = m === "perfil" ? E.sug.lista : m === "inicio" && !elegidas().length ? DEMO : E.lista, r = M.revisar(l), malas = new Set(r.filter(x => x.nivel === "error").flatMap(x => x.cats).filter(c => l[c])), w = M.consumo(M.abrir(l)).total;
    $("#est3").innerHTML = m === "inicio" ? "" : `<span class="${malas.size ? "mal" : Object.keys(l).length > 1 ? "bien" : "falta"}">${malas.size ? "Hay piezas que no encajan" : Object.keys(l).length > 1 ? "Todo encaja" : "Faltan piezas"}</span>${w ? `<span>${w} W</span>` : ""}`;
    if (pc) {
      pc.fantasmas(m !== "perfil"); pc.montar(Object.fromEntries(Object.entries(l).map(([c, id]) => { const p = M.pieza(c, id); return [c, p && p.propia ? P.para3d(c, p) : id]; }))); pc.resaltar(null); for (const c of malas) pc.resaltar(c, "#FF5A4F");
      if (nuevo) { pc.rueda(m === "armar"); pc.rotulos(m === "armar" || m === "inicio"); E.giro = m !== "armar"; E.abierto = false; pc.separar(false); }
      pc.enfocar(m === "armar" ? E.cat : null); pc.girar(E.giro && !(m === "armar" && E.cat)); pc.vidrio(m !== "armar" || E.vidrio); pc.luces(E.color || null);
    }
    modo = m; botones();
  }
  function botones() {
    const p = (id, v) => $("#" + id) && $("#" + id).setAttribute("aria-pressed", String(!!v)); if (!escena.isConnected) return;
    p("h-giro", E.giro); p("h-abrir", E.abierto); p("h-vidrio", modo !== "armar" || E.vidrio); escena.querySelectorAll(".luces button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.v === E.color)));
  }

  /* ---------- Dibujar y navegar ---------- */
  const VISTAS = { inicio: vInicio, perfil: vPerfil, armar: vArmar, lista: vLista };
  let vista = "inicio", puesta = "";
  function pintar(foco) {
    const a = document.activeElement, id = foco || (a && a.id);
    if (vista !== "armar" || puesta !== "armar") { escena.remove(); $("#vista").innerHTML = VISTAS[vista](); }
    document.body.dataset.v = vista;
    if (vista === "armar") {
      const q = $(".pasos"), l = $("#lateral"), y = l.scrollTop, misma = l.dataset.c === String(E.cat); q.innerHTML = pasosHTML(); l.innerHTML = lateralHTML(); l.scrollTop = misma ? y : 0; l.dataset.c = E.cat;
      const act = q.querySelector("[aria-current]"); if (act && !misma) q.scrollTo({ left: act.offsetLeft - q.clientWidth / 2 + act.offsetWidth / 2, behavior: puesta === "armar" ? "smooth" : "instant" });
    }
    puesta = vista;
    const n = elegidas().length;
    $("#cuenta").textContent = n;
    document.querySelectorAll(".cab-propio a").forEach(x => x.getAttribute("href") === "#" + vista ? x.setAttribute("aria-current", "page") : x.removeAttribute("aria-current"));
    situar();
    if (id) { const e = document.getElementById(id); if (e && e !== document.activeElement) e.focus({ preventScroll: true }); }
    guardar();
  }
  function ruta() {
    const h = location.hash.slice(1);
    if (h.startsWith("pc-")) {
      const l = {}, [ids, extra] = h.split(".");
      if (extra) for (const [c, x] of Object.entries(P.abrir(extra))) { const ya = x && P.armar(c, x), era = ya && M.pieza(c, ya.id), p = sumar(c, x); if (p) { l[c] = p.id; if (!era) p.oculta = 1; } }
      for (const x of ids.split("-").slice(1)) for (const c of D.categorias) if (M.pieza(c.id, x)) l[c.id] = x;
      if (Object.keys(l).length) { const prev = respaldo(); E.lista = l; avisar("Lista compartida cargada.", prev); }
      history.replaceState(null, "", "#lista"); vista = "lista";
    } else { const v = VISTAS[h] ? h : "inicio"; if (v !== vista) E.giro = v !== "armar"; vista = v; }
    pintar(); subir(0);
  }
  function ir(v) { if (vista === v && location.hash === "#" + v) { pintar(); subir(0); } else location.hash = v; }
  let reloj;
  const respaldo = () => Object.keys(E.lista).length ? { lista: { ...E.lista }, sinGpu: E.sinGpu } : null;
  let atras = null;
  function avisar(t, prev) {
    atras = prev || null;
    $("#aviso").innerHTML = `<p>${esc(t)}${atras ? '<button class="lk" data-a="deshacer">Deshacer</button>' : ""}</p>`;
    clearTimeout(reloj); reloj = setTimeout(() => $("#aviso").innerHTML = "", atras ? 9000 : 4000);
  }
  function copiar(t, ok) {
    const plan = () => { const x = document.createElement("textarea"); x.value = t; document.body.append(x); x.select(); let r = false; try { r = document.execCommand("copy"); } catch (e) {} x.remove(); avisar(r ? ok : "El navegador no permitió copiar."); };
    navigator.clipboard ? navigator.clipboard.writeText(t).then(() => avisar(ok), plan) : plan();
  }
  /* Los datos de una pieza propia viajan dentro del enlace, después del punto */
  function enlaceLista() {
    const l = elegidas().map(c => [c.id, M.pieza(c.id, E.lista[c.id])]), x = Object.fromEntries(l.filter(([, p]) => p.propia).map(([c, p]) => { const { tengo, ...o } = p.crudo; return [c, o]; }));
    return "#pc-" + l.filter(([, p]) => !p.propia).map(([, p]) => p.id).join("-") + (Object.keys(x).length ? "." + P.empacar(x) : "");
  }
  function textoLista() {
    return "Lista de PC, armador de OC²Tech\n" + elegidas().map(c => { const p = M.pieza(c.id, E.lista[c.id]), r = E.precios[p.id] || {}, v = leerPrecio(r.v); return `${c.nombre}: ${p.n}${p.tengo ? " (ya la tenemos)" : v ? ` (${dinero(v)}${r.t ? " en " + r.t : ""})` : ""}`; }).join("\n") + `\nTotal aproximado: ${rango(total().bajo, total().alto)} (Estados Unidos, ${FECHA}, sin impuestos ni envío)${total().sin.length + total().mia.length ? ". No incluye: " + [...total().sin, ...total().mia].join(", ") : ""}`;
  }
  function cargar(l, v) { const prev = respaldo(); E.lista = { ...l }; E.sinGpu = !l.gpu; E.comp = []; avisar("Lista cargada.", prev); ir(v); }
  function abrirCat(id) { if (E.cat !== id) { E.cat = id; E.busca = ""; E.comp = []; E.fab = false; } E.mod = null; E.forma = null; }
  document.addEventListener("error", ev => { const i = ev.target; if (i.matches && i.matches("img.foto")) { const t = document.createElement("span"); t.className = "foto"; t.innerHTML = dibujo(i.dataset.c, M.pieza(i.dataset.c, i.dataset.id)); i.replaceWith(t); } }, true);
  document.addEventListener("toggle", ev => { if (ev.target.matches && ev.target.isConnected) { if (ev.target.matches(".guia")) E.guia = ev.target.open; if (ev.target.matches(".fgrupos")) E.fab = ev.target.open; } }, true);

  document.addEventListener("click", ev => {
    const b = ev.target.closest("[data-a]"); if (!b) return;
    const d = b.dataset;
    const ac = {
      cat() { abrirCat(d.c); if (vista !== "armar") ir("armar"); else { pintar("h-cat"); arriba(); } },
      todo() { E.cat = null; E.mod = null; E.forma = null; pintar("h-cat"); arriba(); },
      giro() { E.giro = !E.giro; if (pc) { pc.girar(E.giro); } botones(); },
      abrir3() { E.abierto = !E.abierto; if (pc) { if (E.abierto && E.cat) { E.cat = null; pintar(); } pc.separar(E.abierto); } botones(); },
      vidrio() { E.vidrio = !E.vidrio; if (pc) pc.vidrio(E.vidrio); botones(); },
      luz() { E.color = d.v; if (pc) pc.luces(d.v || null); botones(); },
      elegir() {
        if ($("#dialogo").open) $("#dialogo").close();
        E.lista[d.c] = d.id; if (d.c === "gpu") E.sinGpu = false; E.guia = false; if (E.abierto) { E.abierto = false; if (pc) pc.separar(false); }
        $("#aviso").innerHTML = ""; pintar("sig"); arriba();
      },
      modelo() { E.mod = d.k; pintar("h-cat"); arriba(); },
      modelos() { E.mod = null; pintar("h-cat"); arriba(); },
      sinfiltro() { E.filtros[E.cat] = {}; E.busca = ""; pintar("h-cat"); },
      propia() { const v = enModelo(); E.forma = { v: v[0] ? P.desde(E.cat, v[0]) : {}, m: v[0] ? modelo(v[0]).n : "" }; pintar("h-cat"); arriba(); },
      nopropia() { E.forma = null; pintar("propia"); arriba(); },
      editar() { const p = M.pieza(E.cat, d.id); E.forma = { v: p.crudo, id: p.id, precio: (E.precios[p.id] || {}).v }; pintar("h-cat"); arriba(); },
      borrar() { const p = M.pieza(E.cat, d.id), prev = respaldo(); p.oculta = 1; if (E.lista[E.cat] === p.id) delete E.lista[E.cat]; avisar("Pieza borrada.", prev && { ...prev, volver: p }); pintar("h-cat"); },
      quitar() { const prev = respaldo(); delete E.lista[d.c]; avisar("Pieza quitada.", prev); pintar(); },
      singpu() { E.sinGpu = !E.sinGpu; const prev = respaldo(); if (E.sinGpu && E.lista.gpu) { delete E.lista.gpu; avisar("Tarjeta gráfica quitada.", prev); } pintar(); },
      solo() { E.solo = !E.solo; pintar(); },
      limpiaf() { E.filtros[E.cat] = {}; pintar("solo"); },
      nocomp() { E.comp = []; pintar("busca"); },
      comparar, cerrar() { $("#dialogo").close(); },
      pre() { cargar(M.sugerir({ ...PRE[d.i].p, tam: "libre", wifi: "si", marca: d.m }).lista, "lista"); },
      usar() { E.cat = null; E.mod = null; E.forma = null; cargar(E.sug.lista, d.v); },
      vaciar() { const prev = respaldo(); E.lista = {}; E.sinGpu = false; E.cat = null; E.mod = null; E.forma = null; avisar("Lista vacía.", prev); pintar(); },
      deshacer() { if (atras) { E.lista = atras.lista; E.sinGpu = atras.sinGpu; if (atras.volver) delete atras.volver.oculta; atras = null; $("#aviso").innerHTML = ""; pintar(); } },
      copiar() { copiar(textoLista(), "Lista copiada."); },
      compartir() { copiar(location.href.split("#")[0] + enlaceLista(), "Enlace copiado."); },
      imprimir() { window.print(); },
      abrirg() { const g = E.guardadas[d.i]; Object.assign(E.precios, g.precios); cargar(limpiar({ ...g.lista }), "lista"); },
      borrarg() { const g = E.guardadas.splice(d.i, 1)[0]; avisar(`"${g.nombre}" se borró.`); pintar(); }
    }[d.a];
    if (ac) ac();
  });
  document.addEventListener("submit", ev => {
    ev.preventDefault();
    if (ev.target.id === "fperfil") { E.sug = M.sugerir(E.perfil); pintar("h-sug"); $("#h-sug").scrollIntoView(); }
    if (ev.target.id === "fpropia") {
      const x = Object.fromEntries(new FormData(ev.target)), vieja = E.forma.id, c = E.cat, p = sumar(c, x);
      if (!p) return avisar((D.mias[c] || []).length >= P.MAX ? "Ya hay demasiadas piezas agregadas. Borren alguna." : "Falta algún dato obligatorio.");
      delete p.oculta; const v = leerPrecio(x.precio); if (v) E.precios[p.id] = { ...E.precios[vieja], v: String(v) }; else delete E.precios[p.id];
      if (vieja && vieja !== p.id) { const o = M.pieza(c, vieja); if (o) o.oculta = 1; }
      E.lista[c] = p.id; if (c === "gpu") E.sinGpu = false; E.forma = null; E.mod = null; E.guia = false; if (E.abierto) { E.abierto = false; if (pc) pc.separar(false); }
      avisar(vieja ? "Datos cambiados." : "Pieza agregada."); pintar("sig"); arriba();
    }
    if (ev.target.id === "fguardar") {
      const n = $("#nombre").value.trim(); if (!n) return;
      const pr = {}; for (const id of Object.values(E.lista)) if (E.precios[id]) pr[id] = { ...E.precios[id] };
      const g = { nombre: n, lista: { ...E.lista }, precios: pr }, i = E.guardadas.findIndex(x => x.nombre === n);
      i < 0 ? E.guardadas.push(g) : E.guardadas[i] = g;
      avisar(i < 0 ? "Lista guardada." : "Lista actualizada."); pintar();
    }
  });
  document.addEventListener("change", ev => {
    const t = ev.target;
    if (t.closest("#fperfil")) { E.perfil[t.name] = t.value; E.sug = null; pintar(t.id); }
    else if (t.id === "solo") { E.solo = t.checked; pintar(); }
    else if (t.id === "orden") { E.orden = t.value; pintar(); }
    else if (t.dataset.f) { const f = E.filtros[E.cat] = E.filtros[E.cat] || {}, v = f[t.dataset.f] || []; f[t.dataset.f] = t.checked ? [...v, t.value] : v.filter(x => x !== t.value); E.fab = true; pintar(); }
    else if (t.dataset.cmp) { E.comp = t.checked ? [...E.comp, t.dataset.cmp] : E.comp.filter(x => x !== t.dataset.cmp); pintar(); }
    else if (t.dataset.t) { (E.precios[t.dataset.t] = E.precios[t.dataset.t] || {}).t = t.value; guardar(); }
  });
  document.addEventListener("input", ev => {
    const t = ev.target;
    if (t.id === "busca") { E.busca = t.value; $("#res").innerHTML = resHTML(); }
    if (t.dataset.p) { (E.precios[t.dataset.p] = E.precios[t.dataset.p] || {}).v = t.value; $("#suma").innerHTML = sumaHTML(); guardar(); }
  });
  window.addEventListener("hashchange", ruta);
  if (document.fonts && document.fonts.load) document.fonts.load("600 20px Outfit").catch(() => {});
  ruta();
})();

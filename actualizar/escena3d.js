/* PC en 3D de "¿Qué actualizo primero?". Usa la escena del armador (../armador/pc3d.js)
   y traduce las respuestas a piezas parecidas. Si el navegador no puede con el 3D,
   o el equipo es una laptop, queda el dibujo de dibujo.js. */
import { crear } from "../armador/pc3d.js";

const UI = window.ACTUI, M = window.ACTMOTOR, CATALOGO = window.OC2.piezas;
const COLOR = { mal: "#FF6B5E", regular: "#FFC24D", bien: "#46C98B", duda: "#9DB2CE" }, NUEVA = "#FF7A1A";
const NIVEL = { mal: "frena el equipo", regular: "se puede mejorar", bien: "está bien", duda: "falta un dato" };
const NOMBRE = { cpu: "Procesador", placa: "Placa madre", ram: "Memoria RAM", gpu: "Tarjeta gráfica", ssd: "Disco", disipador: "Disipador", fuente: "Fuente de poder", caja: "Gabinete" };
const enCatalogo = (c, id) => CATALOGO[c].find(p => p.id === id);

/* ---------- Del equipo a las piezas de la escena ---------- */
function grafica(g, slim) {
  const ya = !slim && enCatalogo("gpu", g.id); if (ya) return ya;
  const w = g.w || 75, larga = w > 260;
  return { id: "g-" + g.id, n: g.n, marca: g.mk, chip: g.n.replace(/^(GeForce|Radeon|Intel)\s+/, "").replace(/,.*| o .*/, ""), w,
    mm: slim ? 169 : w <= 75 ? 172 : w <= 130 ? 206 : w <= 220 ? 245 : larga ? 305 : 280,
    fans: slim || w <= 75 ? 1 : larga ? 3 : 2, p8: w <= 75 ? 0 : w <= 190 ? 1 : 2, h: /RTX 40[789]0/.test(g.n) ? 1 : 0 };
}
function procesador(c) {
  const amd = /^(AM|FM)/.test(c.s);
  return enCatalogo("cpu", c.id) || { id: "c-" + c.id, n: (amd ? "AMD " : "Intel ") + c.n.replace(/ o .*|,.*/, "").replace(/^Intel |^AMD /, ""), socket: c.s };
}
function lista(E) {
  const slim = E.tipo === "slim", marca = E.tipo !== "torre", ddr3 = E.tram === "DDR3";
  const l = {
    caja: marca ? "q300lv2" : "h5flow",
    placa: { id: "p-" + E.cpu.s + marca, n: E.cpu.s, socket: E.cpu.s, chip: E.chip && E.chip !== "?" ? E.chip : " ", ff: marca ? "mATX" : "ATX", slots: 4, generico: 1 },
    cpu: procesador(E.cpu),
    ram: { id: `r-${E.mod}-${E.tram}-${E.gb}`, n: `${E.gb} GB ${E.tram}`, tipo: E.tram, gb: E.gb, mod: E.mod === "1" ? 1 : 2, mhz: ddr3 ? 1600 : E.tram === "DDR4" ? 3200 : 5600, generico: 1 },
    disipador: marca || /G$|F$/.test(E.cpu.n) || E.cpu.m < 12 ? "stock" : { ...enCatalogo("disipador", "assassinx"), id: "d-torre", n: "Disipador de torre", generico: 1 },
    fuente: { id: "f-" + E.w, n: "FUENTE", w: E.w || "?", ff: "ATX", mm: 140, h: 0, p8: 2, ef: "", generico: 1 },
    vent: { id: "sin", n: "", cant: 0, mm: 120 }
  };
  if (E.tieneGpu) l.gpu = grafica(E.gpu, slim);
  if (E.disco === "nvme") l.ssd = { ...enCatalogo("ssd", "nv31t"), id: "s-nvme", n: "SSD NVMe", generico: 1 };
  if (E.disco === "hdd") l.ssd2 = { id: "s-hdd", n: "Disco duro", tb: 1, generico: 1 };
  if (E.disco === "sata") l.ssd2 = { id: "s-sata", n: "SSD SATA", tb: .5, sata: 1, generico: 1 };
  return l;
}
const lugar = (c, E) => c === "ssd" && E.disco !== "nvme" ? "ssd2" : c;

/* Los mismos iconos del armador */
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
};
const iconos = Object.fromEntries(Object.entries(ICONO).map(([c, d]) => [c, `<svg class="ico" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${d}</svg>`]));

/* ---------- Escena ---------- */
function montar3d() {
  const nodo = document.createElement("div"), host = document.createElement("div"), plano = document.createElement("div"), her = document.createElement("div"), letrero = document.createElement("p");
  nodo.className = "e3"; host.className = "e3-pc"; plano.className = "e3-plano"; her.className = "e3-her"; letrero.className = "e3-que"; letrero.setAttribute("aria-hidden", "true");
  her.innerHTML = `<div class="e3-modo" role="group" aria-label="Qué equipo ver"><button type="button" data-e3="hoy">Hoy</button><button type="button" data-e3="nuevo">Con la mejora</button></div><button type="button" data-e3="separar">Separar</button><button type="button" data-e3="todo">Ver todo</button>`;
  nodo.append(host, plano, letrero, her);
  let D = null, R = null, modo = "hoy", abierto = false, puesta = "", pasoAnt = "", sobre = null, sellos = "", caido = false, dibujo = null;
  const aId = c => c === "ssd2" ? "ssd" : c;
  const pc = crear(host, {
    rotulos: true, iconos, girar: false, rueda: "ctrl", sube: -8,
    alTocar(c) { c = aId(c); if (NOMBRE[c]) UI.irA(c, true); },
    alPasar(c) { sobre = c && NOMBRE[aId(c)] ? aId(c) : null; decir(); },
    alFallar() { caido = true; actualizar(D, R); }
  });

  /* Encuadra una pieza, o el PC entero un poco más cerca que en el armador */
  function mirar(c) { pc.enfocar(c); if (!c) { pc.encuadrar(); if (!abierto) pc.acercar(.86); } }

  function decir() {
    if (!D) return;
    const c = sobre || (NOMBRE[R.paso] ? R.paso : null), e = c && D.estados[c], nuevas = modo === "nuevo" ? compradas() : {};
    letrero.className = "e3-que" + (e ? " n-" + (nuevas[c] ? "nueva" : e.nivel) : "");
    letrero.textContent = !c ? (modo === "nuevo" ? "Así quedaría con la mejora" : "Toquen una pieza o arrastren para girar") : nuevas[c] ? `${NOMBRE[c]}: ${nuevas[c].n}` : NOMBRE[c] + (e && modo === "hoy" ? ": " + NIVEL[e.nivel] : "");
  }
  function compradas() { const z = {}; for (const o of D.pasos) for (const id of o.ids) { const p = M.pieza(id); z[p.cat] = p; } return z; }

  function actualizar(d, r) {
    if (!d) return; D = d; R = r;
    const lap = R.tipo === "laptop" || caido; nodo.classList.toggle("plano", lap);
    if (lap) { if (!dibujo) dibujo = UI.crearDibujo(plano); dibujo.actualizar(D, R); return; }
    if (!D.pasos.length) modo = "hoy";
    const E = modo === "nuevo" ? D.final : D.E, l = lista(E), nuevas = modo === "nuevo" ? compradas() : {};
    for (const c in nuevas) { const k = lugar(c, E); if (enCatalogo(c, nuevas[c].id)) l[k] = nuevas[c].id; }
    const firma = JSON.stringify(l); if (firma !== puesta) { pc.montar(l); puesta = firma; if (!NOMBRE[R.paso] || R.paso === "caja") mirar(null); }

    /* Rojo y ámbar llevan contorno; lo que está bien solo cambia el botón */
    const m = {};
    if (modo === "nuevo") for (const c in nuevas) m[lugar(c, E)] = NUEVA;
    else for (const c in D.estados) if (D.estados[c].nivel !== "bien" || c === R.paso) m[lugar(c, E)] = COLOR[D.estados[c].nivel];
    const s = JSON.stringify(m); if (s !== sellos) { pc.resaltar(null); for (const c in m) pc.resaltar(c, m[c]); sellos = s; }

    if (R.paso !== pasoAnt) { mirar(NOMBRE[R.paso] && !abierto && R.paso !== "caja" ? lugar(R.paso, E) : null); pasoAnt = R.paso; }
    for (const c of ["ssd", "ssd2"]) host.querySelector("#pin-" + c).hidden = c !== lugar("ssd", E);
    for (const c in NOMBRE) { const b = host.querySelector("#pin-" + lugar(c, E)), e = D.estados[c]; b.setAttribute("aria-label", NOMBRE[c] + (e ? ": " + NIVEL[e.nivel] : "")); }
    for (const b of her.querySelectorAll("[data-e3]")) { const v = b.dataset.e3; if (v !== "todo") b.setAttribute("aria-pressed", String(v === "separar" ? abierto : v === modo)); }
    her.querySelector(".e3-modo").hidden = !D.pasos.length;
    decir();
  }
  her.addEventListener("click", e => {
    const b = e.target.closest("[data-e3]"); if (!b) return; const v = b.dataset.e3;
    if (v === "separar") { abierto = !abierto; pc.separar(abierto); mirar(null); }
    else { if (v !== "todo") modo = v; else if (abierto) { abierto = false; pc.separar(false); } mirar(null); }
    actualizar(D, R);
  });
  return { nodo, actualizar, pc };
}

try { const e = montar3d(); UI.usar(e); if (/[?&]prueba3d/.test(location.search)) window.e3 = e; } catch (x) { /* sin WebGL: sigue el dibujo */ }

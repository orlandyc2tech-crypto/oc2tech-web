/* Crea asistente/indice.json con todo lo publicado: artículos, preguntas frecuentes, catálogos y datos.

   Desde la raíz del sitio:
     node asistente/crear-indice.js             lo crea otra vez
     node asistente/crear-indice.js --revisar   no escribe; termina con error si quedó viejo

   Abre cada página en Chromium (hace falta Playwright) y copia el texto que se ve en pantalla.
   Las páginas nuevas entran solas: todo .html de la raíz, de articulos/ y de hub/, y toda carpeta
   con index.html. Para dejar una fuera, agregarla a FUERA. */
import { createServer } from "node:http";
import { readFile, writeFile, readdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..");
const SALIDA = join(RAIZ, "asistente/indice.json");
/* El mismo índice como programa, para la búsqueda en estafa/, que prohíbe las conexiones */
const COPIA = join(RAIZ, "asistente/indice.js");
const FUERA = ["404.html", "asistente/", "herramientas/"];
const TOPE = 300 * 1024, LARGO = 520;

/* ---------- Páginas ---------- */
async function paginas() {
  const l = [];
  for (const f of await readdir(RAIZ, { withFileTypes: true })) {
    if (f.name.startsWith(".") || f.name === "node_modules") continue;
    if (f.isFile() && f.name.endsWith(".html")) l.push(f.name === "index.html" ? "" : f.name);
    if (f.isDirectory() && existsSync(join(RAIZ, f.name, "index.html"))) l.push(f.name + "/");
  }
  for (const f of await readdir(join(RAIZ, "articulos"))) if (f.endsWith(".html") && f !== "index.html") l.push("articulos/" + f);
  for (const f of await readdir(join(RAIZ, "hub"), { withFileTypes: true })) if (f.isDirectory() && existsSync(join(RAIZ, "hub", f.name, "index.html"))) l.push(`hub/${f.name}/`);
  return l.filter(u => !FUERA.includes(u)).sort();
}
const tipoDe = u => u === "articulos/" || u === "ces-2027/" || u === "como-funciona/" ? "sitio" : u.startsWith("articulos/") ? "articulo" : u.startsWith("hub/") ? "empresa" : u.endsWith("/") ? "herramienta" : "sitio";

/* ---------- Lo que corre dentro de cada página ---------- */
/* Texto por secciones: [título de la sección, ancla, párrafo] */
function leerSecciones(soloDe) {
  const limpio = e => { const c = e.cloneNode(true); c.querySelectorAll("svg,script,style,noscript,.sr,.oculto").forEach(x => x.remove()); return c.textContent.replace(/\s+/g, " ").trim(); };
  const base = soloDe ? document.querySelector(soloDe) : document.querySelector("main");
  const SALTAR = "nav,form,button,aside,details:not(.marca),template,noscript,svg,[aria-hidden=true],[hidden],.seguir,.back,.meta,.cards,.btn,.pedir,.ad,.modelo,.hechos,.calcs,.filtros,.puertas,.carta,dialog";
  const out = []; let titulo = "", ancla = "", h2 = "";
  const poner = (t, clase) => { if (t && t.length > 24) out.push([titulo, ancla, t, clase || ""]); };
  const andar = e => {
    for (const n of e.children) {
      if (n.matches(SALTAR)) continue;
      const g = n.tagName;
      if (/^H[1-4]$/.test(g)) { titulo = limpio(n); if (g === "H2") h2 = titulo; else if (g !== "H1" && h2 && titulo) titulo = `${h2}: ${titulo}`; ancla = n.id || (n.closest("section[id],article[id]") || {}).id || ""; continue; }
      if (g === "P") { if (!(n.children.length === 1 && n.firstElementChild.matches(".btn") && n.textContent.trim() === n.firstElementChild.textContent.trim())) poner(limpio(n)); continue; }
      if (g === "BLOCKQUOTE" || g === "OL" || g === "UL") {
        const li = [...n.children].filter(x => !x.matches(SALTAR));
        for (const x of li) { const h = x.querySelector("h3,h4"); poner(h ? [...x.children].map(limpio).join(". ").replace(/([.?!:])\. /g, "$1 ") : limpio(x)); }
        continue;
      }
      if (g === "DL") { for (const f of n.querySelectorAll("dt")) { const d = f.nextElementSibling; if (d) poner(`${limpio(f)}: ${limpio(d)}`, "fila"); } continue; }
      if (g === "TABLE") {
        const cab = [...n.querySelectorAll("thead th")].map(limpio);
        for (const f of n.querySelectorAll("tbody tr")) { const c = [...f.children].map(limpio); out.push([titulo, ancla, c.map((x, i) => i && cab[i] && c.length > 2 ? `${cab[i]}: ${x}` : x).join(c.length > 2 ? "; " : ": "), "fila"]); }
        continue;
      }
      if (g === "FIGURE") {
        if (n.querySelector(".bloque")) continue; /* calculadoras: se usan en la página */
        const cap = n.querySelector("figcaption"), nota = n.querySelector(".note"); let lugar = "";
        const f = [...n.querySelectorAll(".place,.hbar,.bar")].map(x => { if (x.matches(".place")) { lugar = limpio(x); return ""; } const b = x.querySelector("b"), s = x.querySelector("span"); return b && s ? `${lugar ? lugar + ", " + limpio(s).toLowerCase() : limpio(s)}: ${limpio(b)}` : ""; }).filter(Boolean);
        if (cap && f.length) out.push([titulo, n.id || ancla, `${limpio(cap)}. ${f.join("; ")}.${nota ? " " + limpio(nota) : ""}`, "figura"]);
        continue;
      }
      andar(n);
    }
  };
  if (base) { if (soloDe) ancla = base.id; andar(base); }
  return out;
}
function leerDudas() {
  const limpio = e => e.textContent.replace(/\s+/g, " ").trim();
  return [...document.querySelectorAll(".faq details")].map(d => {
    const r = [...d.children].filter(x => x.tagName !== "SUMMARY").flatMap(x => x.matches("ul,ol") ? [...x.children].map(limpio).slice(0, 8) : x.matches("p") && !x.querySelector("button") ? [limpio(x)] : []);
    return [limpio(d.querySelector("summary")), (d.closest("section[id]") || {}).id || "", r.join(" ")];
  }).filter(x => x[2]);
}
/* Los selectores comparten la lista "todos": una ficha por modelo, tal como se lee */
function leerFichas() {
  const t = e => e.textContent.replace(/\s+/g, " ").trim(), punto = s => /[.!?]$/.test(s) ? s : s + ".";
  return [...document.querySelectorAll("article.prod")].map(a => {
    const l = [], mas = e => { if (e) l.push(punto(t(e))); };
    a.querySelectorAll(".precio,.oferta").forEach(mas);
    const filas = [...a.querySelectorAll("tbody tr")].map(f => [...f.children].map(t)).filter(c => /\d/.test(c[1]));
    if (filas.length) l.push(`Precio visto: ${filas.map(c => `${c[0]} ${c[1]}`).join("; ")}.`);
    mas(a.querySelector(".uso"));
    a.querySelectorAll("dl dt").forEach(d => l.push(`${t(d)}: ${punto(t(d.nextElementSibling))}`));
    a.querySelectorAll(".porque > div").forEach(d => { const h = d.querySelector("h4"), li = [...d.querySelectorAll("li")].map(x => punto(t(x))); if (h && li.length) l.push(`${t(h)}: ${li.join(" ")}`); });
    return [t(a.querySelector("h2,h3")), l.join("\n")];
  });
}
/* Datos que las herramientas usan en su cálculo y no muestran en una lista */
function leerDatos() {
  const out = [], usd = n => "$" + n.toLocaleString("en-US"), rango = v => v[0] === v[1] ? usd(v[0]) : `${usd(v[0])} a ${usd(v[1])}`;
  if (window.OC2 && window.OC2.piezas && location.pathname.startsWith("/armador")) {
    const A = window.ACT || {}, P = { ...(A.precios || {}), ...(OC2.precios || {}) };
    OC2.categorias.forEach(c => out.push([c.nombre, "", `${c.que} Qué mirar: ${c.mirar}`]));
    for (const c of OC2.categorias) for (const p of OC2.piezas[c.id] || []) {
      if (p.incluido) continue;
      const l = [], v = P[p.id], est = v && (v.length > 3 ? v[4] : v[2]), g = (A.gpus || []).find(x => x.id === p.id);
      if (v && v[1]) l.push(`Precio de referencia: ${rango(v)}${est ? ", estimado" : ""}, en Estados Unidos.`);
      if (p.uso) l.push(p.uso);
      if (p.socket) l.push(`Zócalo: ${p.socket}.`);
      if (p.nuc) l.push(`Núcleos: ${p.nuc}, con ${p.hil} hilos.`);
      if (p.vram) l.push(`Memoria: ${p.vram} GB. Fuente recomendada: ${p.psu} W o más.`);
      if (g) l.push(`Promedio ${g.e ? "estimado " : ""}en juegos con calidad ultra: ${g.f[0]} cuadros por segundo a 1080p, ${g.f[1]} a 1440p y ${g.f[2]} en 4K.`);
      if (p.tb) l.push(`Capacidad: ${p.tb} TB. ${p.tipo}, PCIe ${p.gen}.0.`);
      if (p.w && c.id === "fuente") l.push(`Potencia: ${p.w} W.`);
      if (p.lic) l.push(`Licencia: ${p.lic.toLowerCase()}.`);
      if (l.length) out.push([p.n, "", [c.nombre + ".", ...l].join("\n"), 1]);
    }
  }
  if (window.ACT && location.pathname.startsWith("/actualizar")) {
    for (const [c, l] of Object.entries(ACT.extra)) for (const p of l) {
      const v = ACT.precios[p.id]; if (!v) continue;
      out.push([p.n, "", [`Precio de referencia: ${rango(v)}${v[4] || !v[2] ? ", estimado" : ""}, en Estados Unidos${v[2] ? `, visto el ${v[2]}` : ""}.`, p.lap ? "Para laptop." : "", p.socket ? `Zócalo: ${p.socket}.` : "", p.vram ? `Memoria: ${p.vram} GB. Fuente recomendada: ${p.psu} W o más.` : ""].filter(Boolean).join("\n"), 1]);
    }
  }
  if (window.CD) {
    const w = n => `${n} W`;
    for (const e of CD.equipos) {
      const l = [e.w == null ? "La marca no publica los vatios. Cualquier cargador en buen estado sirve." : { max: `Carga con cable a ${w(e.w)} como máximo, según la marca.`, pide: `La marca pide un cargador de ${w(e.w)}.`, trae: `El cargador de la marca es de ${w(e.w)}.`, medido: `Sin dato oficial. Una prueba midió unos ${w(e.w)}.` }[e.clase]];
      if (e.compra) l.push(`Cargador que hay que buscar: ${w(e.compra)}.`);
      if (e.sis === "pps") l.push("Necesita un cargador con PPS para su carga más rápida.");
      if (e.sis === "turbo") l.push("La marca solo promete el máximo con su cargador TurboPower.");
      if (e.prueba) l.push(`Tiempo que publica la marca: ${e.prueba}.`);
      if (e.ina) l.push(`Sin cable: hasta ${w(e.ina)}.`);
      if (e.ina === 0 && e.tipo === "telefono") l.push("No tiene carga sin cable.");
      if (e.nota) l.push(e.nota);
      out.push([`Cargador para ${e.n}`, "", l.join("\n"), 1]);
    }
  }
  if (window.IND) {
    const v = u => [u.b && `${u.b} Mbps de bajada`, u.s && `${u.s} Mbps de subida`].filter(Boolean).join(" y ");
    out.push(["Cuánta velocidad necesita cada cosa", "", IND.usos.map(u => `${u.n}${u.q ? ` (${u.q})` : ""}: ${v(u)}.`).join("\n")]);
    Object.values(IND.bandas).forEach(b => out.push([`Wi-Fi de ${b.n}`, "", b.d]));
  }
  if (window.PD) {
    const marca = { samsung: "Samsung", lg: "LG", sony: "Sony", tcl: "TCL", hisense: "Hisense" };
    for (const r of PD.revisiones) {
      const l = [r.d];
      if (Array.isArray(r.ruta)) l.unshift(`Ruta: ${r.ruta.join(" > ")}.`);
      else if (r.ruta) for (const [k, x] of Object.entries(r.ruta)) l.push(`En ${marca[k] || "otras marcas"}: ${x.join(" > ")}.`);
      if (r.ojo) l.push(r.ojo);
      out.push([r.t, "", l.join("\n")]);
    }
    const f = d => new Date(d + "T12:00").toLocaleDateString("es", { day: "numeric", month: "long", year: "numeric" });
    for (const t of Object.values(PD.tiendas)) out.push([`Hasta cuándo se puede devolver en ${t.n}`, "", [`Para ${t.cubre}.`, ...t.tipos.map(x => `${x.n}: ${x.regla.fija ? `hasta el ${f(x.regla.fija)}` : `${x.regla.dias} días`}.${x.nota ? " " + x.nota : ""}`), t.nota].filter(Boolean).join("\n")]);
  }
  if (window.ED) {
    ED.tipos.forEach(t => out.push([`Mensaje sospechoso: ${t.n.toLowerCase()}`, "", t.pasos.join("\n")]));
    Object.values(ED.senales).filter(s => s.q).forEach(s => out.push([s.q, "", `${s.t}. ${s.p}`]));
    ED.paises.filter(p => p.l.length).forEach(p => out.push([`Dónde denunciar una estafa en ${p.n}`, "ya", p.l.map(x => `${x.n}. ${x.d}`).join("\n")]));
  }
  return out;
}

/* ---------- Juntar ---------- */
const TIPOS = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webp": "image/webp", ".woff2": "font/woff2" };
const servidor = createServer(async (q, s) => {
  try {
    let r = normalize(decodeURIComponent(new URL(q.url, "http://x").pathname)); if (r.endsWith("/")) r += "index.html";
    const b = await readFile(join(RAIZ, r)); s.writeHead(200, { "content-type": TIPOS[extname(r)] || "application/octet-stream" }); s.end(b);
  } catch { s.writeHead(404); s.end(); }
});
const FECHA = "(\\d{1,2} de [a-z]+ de \\d{4})", MES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const enLetras = iso => { const [a, m, d] = iso.split("-").map(Number); return `${d} de ${MES[m - 1]} de ${a}`; };

/* Une párrafos seguidos de la misma sección sin pasar de LARGO */
function unir(sec) {
  const out = [];
  for (const [t, a, x, c] of sec) {
    const u = out[out.length - 1], sep = c === "fila" ? "\n" : " ";
    if (u && u.t === t && u.a === a && c !== "figura" && u.c !== "figura" && u.x.length + x.length < LARGO) { u.x += sep + x; u.c = c; } else out.push({ t, a, x, c });
  }
  return out.map(u => [u.t, u.a, u.x]);
}

async function crear() {
  const { chromium } = createRequire(import.meta.url)("playwright");
  await new Promise(r => servidor.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${servidor.address().port}/`, nav = await chromium.launch(), out = { paginas: [], trozos: [] };
  try {
    const cx = await nav.newContext({ serviceWorkers: "block", locale: "es-US", timezoneId: "America/New_York" });
    await cx.route(u => u.hostname !== "127.0.0.1" || /three-oc2|\.(webp|png)$/.test(u.pathname), r => r.abort());
    const sitemap = await readFile(join(RAIZ, "sitemap.xml"), "utf8"), portada = {};
    for (const x of JSON.parse(await readFile(join(RAIZ, "hub/ficha.json"), "utf8")).paginas) portada[x.url] = { t: x.titulo, c: "" };
    /* Las herramientas se llaman igual en Herramientas, en el menú y en la búsqueda */
    const hr = await cx.newPage();
    await hr.goto(base + "herramientas/", { waitUntil: "load" });
    const nombres = await hr.evaluate(() => Object.fromEntries([...document.querySelectorAll(".grupo a.card[href^='../']")].map(a => [a.getAttribute("href").slice(3), a.querySelector("h3").textContent.trim()])));
    await hr.close();
    for (const u of await paginas()) {
      const pg = await cx.newPage(), tipo = tipoDe(u), n = out.paginas.length, vistos = new Set();
      await pg.goto(base + u, { waitUntil: "load" });
      if (u === "") Object.assign(portada, await pg.evaluate(() => Object.fromEntries([...document.querySelectorAll("a.card[href$='/']")].map(a => [a.getAttribute("href"), { t: a.querySelector("h3").textContent.trim(), c: (a.querySelector(".corto") || {}).textContent || "", l: (a.querySelector(".largo") || {}).textContent || "" }]))));
      const ficha = existsSync(join(RAIZ, u, "ficha.json")) && u.endsWith("/") ? JSON.parse(await readFile(join(RAIZ, u, "ficha.json"), "utf8")) : null;
      const inf = await pg.evaluate(() => ({ h1: (document.querySelector("main h1") || {}).textContent, d: (document.querySelector("meta[name=description]") || {}).content || "", x: document.body.innerText, rev: [window.TVS, window.TEL, window.LAP, window.OC2, window.ACT, window.CD, window.IND, window.PD, window.ED].filter(Boolean).map(z => z.revisado)[0] }));
      const sm = sitemap.match(new RegExp(`oc2techhub\\.com/${u.replace(/[.]/g, "\\.")}</loc><lastmod>([\\d-]+)`));
      const f = (inf.x.match(new RegExp("Actualizado el " + FECHA)) || [])[1] || inf.rev || (tipo === "articulo" && (inf.x.match(new RegExp(FECHA)) || [])[1]) || (ficha && ficha.actualizado && enLetras(ficha.actualizado)) || (sm && enLetras(sm[1])) || enLetras(execFileSync("git", ["log", "-1", "--format=%cs", "--", u || "index.html"], { cwd: RAIZ, encoding: "utf8" }).trim() || new Date().toISOString().slice(0, 10));
      const nombre = u === "" ? "OC²Tech" : nombres[u] || (ficha && ficha.titulo) || (portada[u] && portada[u].t) || (inf.h1 || "").trim();
      out.paginas.push({ u, t: nombre, k: tipo, f, c: (ficha && ficha.corto) || (portada[u] && portada[u].c) || inf.d });
      const poner = l => { for (const [t, a, x, ficha] of l) { const id = t + "|" + x; if (!x || vistos.has(id)) continue; vistos.add(id); out.trozos.push([n, t.replace(/^\d+\.\s+/, ""), a, x, ...(ficha === 1 ? [1] : [])]); } };
      if (tipo === "articulo" || (tipo === "sitio" && u !== "")) poner(unir((await pg.evaluate(leerSecciones, "")).filter(s => s[0] !== "El tema en video")));
      else if (u === "") poner(unir(await pg.evaluate(leerSecciones, "#etiquetas")));
      else if (tipo === "empresa") poner([[nombre, "", inf.d]]), poner(unir(await pg.evaluate(leerSecciones, "")));
      else {
        poner([[nombre, "", (ficha && ficha.largo) || (portada[u] && portada[u].l) || inf.d]]);
        poner(await pg.evaluate(leerDudas));
        const enlaces = await pg.evaluate(() => [...document.querySelectorAll(".cab-propio a[href^='#']")].map(a => a.getAttribute("href")));
        for (const h of ["#dudas", "#todos"]) if (enlaces.includes(h)) {
          await pg.evaluate(x => { location.hash = x; }, h); await pg.waitForTimeout(150);
          poner((await pg.evaluate(leerDudas)).map(x => [x[0], h.slice(1), x[2]]));
          if (h === "#todos") poner((await pg.evaluate(leerFichas)).map(x => [x[0], "todos", x[1], 1]));
        }
        poner(await pg.evaluate(leerDatos));
        if (u === "estafa/" || u === "primer-dia/" || u === "internet/") poner(unir((await pg.evaluate(leerSecciones, "")).filter(s => s[0] && s[0] !== inf.h1 && !s[0].endsWith("Dónde denunciar"))));
      }
      await pg.close();
    }
  } finally { await nav.close(); servidor.close(); }
  return out;
}

const indice = await crear(), texto = JSON.stringify(indice).replace(/\],\[/g, "],\n[").replace(/\},\{/g, "},\n{") + "\n", kb = Buffer.byteLength(texto) / 1024;
const enPrograma = "/* Lo escribe crear-indice.js: es indice.json. No cambiar aquí */\nexport default " + texto.trimEnd() + ";\n";
const vacias = indice.paginas.filter((p, i) => p.u && !indice.trozos.some(t => t[0] === i));
console.log(`${indice.paginas.length} páginas, ${indice.trozos.length} trozos, ${kb.toFixed(0)} KB`);
if (vacias.length) { console.error("Sin texto: " + vacias.map(p => p.u).join(", ")); process.exitCode = 1; }
else if (kb * 1024 > TOPE) { console.error("Pasa de 300 KB: no se guardó."); process.exitCode = 1; }
else if (process.argv.includes("--revisar")) { if (!existsSync(SALIDA) || await readFile(SALIDA, "utf8") !== texto || !existsSync(COPIA) || await readFile(COPIA, "utf8") !== enPrograma) { console.error("El índice está viejo. Vuelvan a crearlo: node asistente/crear-indice.js"); process.exitCode = 1; } else console.log("El índice está al día."); }
else { await writeFile(SALIDA, texto); await writeFile(COPIA, enPrograma); }

/* La lista de la aplicación lleva la huella de cada archivo, también la de este índice: va siempre detrás */
const { crearLista } = await import("../app/crear-lista.js");
if (!crearLista(process.argv.includes("--revisar"))) process.exitCode = 1;

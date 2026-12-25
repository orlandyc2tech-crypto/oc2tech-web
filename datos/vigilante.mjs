/* El vigilante de la página. Lo corre GitHub Actions (.github/workflows/vigilante.yml) sin usar Claude.
     node datos/vigilante.mjs codigo    revisa los archivos: páginas, enlaces internos, etiquetas, sitemap, fechas y motores
     node datos/vigilante.mjs vivo      revisa https://oc2techhub.com: que abra, que esté al día y el certificado
     node datos/vigilante.mjs semanal   enlaces externos rotos y velocidad de la portada en celular
   Opciones de «codigo»: --solo=texto (solo las páginas cuya ruta lo contiene) y --antes=foto.json (de probar-motores.mjs).
   Necesita playwright, axe-core y lighthouse (solo «semanal») en una carpeta aparte: HERRAMIENTAS=/ruta/node_modules
   Solo lee. Cada grupo de fallos sale como un aviso de GitHub y el programa termina con error. */
import { readFileSync, existsSync, statSync, appendFileSync } from "node:fs";
import { execFile, execFileSync, spawnSync } from "node:child_process";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import path from "node:path";
import tls from "node:tls";
import os from "node:os";

const RAIZ = fileURLToPath(new URL("../", import.meta.url));
const SITIO = "https://oc2techhub.com/";
const [orden, ...resto] = process.argv.slice(2);
const opcion = n => (resto.find(x => x.startsWith(`--${n}=`)) || "").slice(n.length + 3);
const HERRAMIENTAS = process.env.HERRAMIENTAS || path.join(RAIZ, "node_modules");
const pedir = n => createRequire(path.join(HERRAMIENTAS, "x.js"))(n);
const leer = f => readFileSync(path.join(RAIZ, f), "utf8");
const espera = s => new Promise(r => setTimeout(r, s * 1000));

/* ---------- Avisos ---------- */
const fallos = new Map();
const fallo = (grupo, texto) => { if (!fallos.has(grupo)) fallos.set(grupo, new Set()); fallos.get(grupo).add(texto); };
function terminar() {
  const lineas = [];
  for (const [g, s] of fallos) {
    const l = [...s];
    console.log(`\nFALLA · ${g} (${l.length})\n  ${l.join("\n  ")}`);
    lineas.push(`### ${g}`, ...l.map(x => `- ${x}`));
    if (process.env.GITHUB_ACTIONS) {
      const limpio = t => t.replace(/%/g, "%25").replace(/\r/g, "%0D").replace(/\n/g, "%0A");
      console.log(`::error title=${limpio(g).replace(/[:,]/g, " ")}::${limpio(l.slice(0, 40).join("\n"))}`);
    }
  }
  if (!fallos.size) { lineas.push(`Vigilante (${orden}): todo bien.`); console.log("\nTodo bien."); }
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, lineas.join("\n") + "\n");
  process.exit(fallos.size ? 1 : 0);
}

/* ---------- Lo que se publica ---------- */
const archivos = execFileSync("git", ["ls-files", "-co", "--exclude-standard"], { cwd: RAIZ }).toString().trim().split("\n").filter(f => existsSync(path.join(RAIZ, f)));
const paginas = archivos.filter(f => f.endsWith(".html"));
const direccion = f => SITIO + f.replace(/(^|\/)index\.html$/, "$1");
const desdeSitemap = () => [...leer("sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
/* Archivo que responde a una dirección interna; null si no existe */
function archivoDe(url) {
  let r = decodeURIComponent(new URL(url).pathname).slice(1);
  if (r === "" || r.endsWith("/")) r += "index.html";
  const p = path.join(RAIZ, r);
  if (!existsSync(p)) return null;
  return statSync(p).isDirectory() ? (existsSync(path.join(p, "index.html")) ? r + "/index.html" : null) : r;
}
const miami = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" }).format(new Date());
const [ANO, MES, DIA] = miami.split("-").map(Number);
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

/* ---------- Pruebas sin navegador ---------- */
const sinEntidades = t => t.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
function etiquetas(f) {
  const h = leer(f), g = "Etiquetas";
  const meta = (n, v) => { const m = h.match(new RegExp(`<meta[^>]*(?:name|property)="${n}"[^>]*>`)); const c = m && m[0].match(/content="([^"]*)"/); return c ? sinEntidades(c[1]) : ""; };
  const titulo = sinEntidades((h.match(/<title>([^<]*)<\/title>/) || [])[1] || "");
  if (!titulo) fallo(g, `${f}: sin título`);
  if (!/<html[^>]*lang="es/.test(h)) fallo(g, `${f}: sin idioma`);
  if (/noindex/.test(meta("robots"))) return;
  const des = meta("description"), canon = (h.match(/<link rel="canonical" href="([^"]+)"/) || [])[1];
  if (titulo.length > 60) fallo(g, `${f}: título de ${titulo.length} caracteres (máximo 60)`);
  if (des.length < 120 || des.length > 155) fallo(g, `${f}: descripción de ${des.length} caracteres (de 120 a 155)`);
  if (canon !== direccion(f)) fallo(g, `${f}: canonical dice ${canon || "nada"}`);
  for (const n of ["og:title", "og:description", "og:url", "og:image", "twitter:card"]) if (!meta(n)) fallo(g, `${f}: falta ${n}`);
  if (meta("og:image").startsWith(SITIO) && !archivoDe(meta("og:image"))) fallo(g, `${f}: la imagen para compartir no existe`);
  const datos = [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  if (!datos.length && !["privacidad.html", "correcciones.html"].includes(f)) fallo(g, `${f}: sin datos estructurados`);
  for (const d of datos) try { JSON.parse(d[1]); } catch { fallo(g, `${f}: datos estructurados mal escritos`); }
}
function lugares() {
  const g = "Portada, Herramientas y sitemap", mapa = desdeSitemap();
  const visibles = paginas.filter(f => !/<meta[^>]*name="robots"[^>]*noindex/.test(leer(f)));
  for (const f of visibles) if (!mapa.includes(direccion(f))) fallo(g, `${f} no está en sitemap.xml`);
  for (const u of mapa) if (!archivoDe(u)) fallo(g, `sitemap.xml nombra ${u}, que no existe`);
  const enlazados = new Set();
  for (const f of ["index.html", "herramientas/index.html", "hub/index.html"])
    for (const m of leer(f).matchAll(/href="([^"#?]+)/g)) try { const u = new URL(m[1], direccion(f)); if (u.href.startsWith(SITIO)) enlazados.add(archivoDe(u.href)); } catch { /* enlace raro: lo ve el navegador */ }
  enlazados.add("asistente/index.html"); /* se abre con el botón Pregunten, que está en todas */
  for (const f of visibles) if (!enlazados.has(f)) fallo(g, `${f} no se enlaza desde la portada, Herramientas ni el Hub`);
}
/* Lo que caduca con el calendario. La puesta al día del mes corre el día 1 por la noche: hay margen hasta el día 3. */
function calendario() {
  const g = "Fechas vencidas", margen = DIA <= 3;
  if (!(MES === 1 && margen)) for (const f of paginas) {
    const h = leer(f), c = h.match(/©\s*(\d{4})/), t = (h.match(/<title>[^<]*?\ben (20\d\d)\b/) || [])[1];
    if (c && +c[1] !== ANO) fallo(g, `${f}: el pie dice © ${c[1]}`);
    if (t && +t < ANO) fallo(g, `${f}: el título dice «en ${t}»`);
  }
  const m = (leer("index.html").match(/id="h-cifras">[^<]*?\bde ([a-z]+)\s*</) || [])[1];
  if (m && !margen && m !== MESES[MES - 1]) fallo(g, `Portada: las cuatro cifras son de ${m}`);
  const { articulos: vig, otros = [] } = JSON.parse(leer("datos/vigilancia.json")), hace3 = new Date(Date.parse(miami) - 3 * 864e5).toISOString().slice(0, 10);
  for (const a of [...vig, ...otros]) if (a.proximo < hace3) fallo(g, `${a.id} tocaba revisarlo el ${a.proximo}`);
  for (const f of paginas.filter(x => x.startsWith("articulos/"))) if (!vig.some(a => f === `articulos/${a.id}.html`)) fallo(g, `${f} no está en datos/vigilancia.json`);
}
function palabras() {
  const no = /hecho confirmado|inferencia técnica|es importante destacar|en conclusión|adentrémonos|desentrañar/i;
  for (const f of archivos.filter(x => /\.(html|js)$/.test(x) && !x.startsWith("lib/"))) { const m = leer(f).match(no); if (m) fallo("Palabras vetadas", `${f}: «${m[0]}»`); }
}
async function programas() {
  const correr = async (nombre, ...a) => {
    const r = await new Promise(ok => execFile("node", a, { cwd: RAIZ, env: { ...process.env, NODE_PATH: HERRAMIENTAS } }, (e, stdout, stderr) => ok({ status: e ? 1 : 0, stdout, stderr })));
    console.log(r.stdout.trim());
    if (r.status) fallo(nombre, ((r.stdout + r.stderr).match(/^.*(FALLA|falla|Error|viej|mal ).*$/gmi) || [r.stdout.trim().slice(-400)]).slice(0, 8).join("\n"));
  };
  const antes = opcion("antes");
  const motores = antes && existsSync(antes) ? ["comparar", antes] : ["guardar", path.join(os.tmpdir(), "foto-motores.json")];
  await Promise.all([correr("Selectores", "datos/probar-motores.mjs", ...motores), correr("Índice del asistente", "asistente/crear-indice.js", "--revisar"), correr("Respuestas del asistente", "asistente/probar.js")]);
}

/* ---------- Pruebas con navegador ---------- */
const TIPOS = { html: "text/html; charset=utf-8", js: "text/javascript; charset=utf-8", mjs: "text/javascript", css: "text/css; charset=utf-8", json: "application/json", webp: "image/webp", png: "image/png", svg: "image/svg+xml", woff2: "font/woff2", xml: "text/xml", txt: "text/plain" };
function servidor() {
  const s = createServer((q, r) => {
    const f = archivoDe("http://x" + q.url.split("?")[0]);
    r.writeHead(f ? 200 : 404, { "content-type": f ? TIPOS[f.split(".").pop()] || "application/octet-stream" : "text/plain" });
    r.end(f ? readFileSync(path.join(RAIZ, f)) : "no existe");
  });
  return new Promise(ok => s.listen(0, "127.0.0.1", () => ok(s)));
}
async function mirar(nav, base, axe, f, ancho) {
  const mal = [], enlaces = [];
  const c = await nav.newContext({ viewport: { width: ancho, height: ancho > 500 ? 768 : 800 }, colorScheme: ancho === 390 ? "light" : "dark" });
  try {
    const p = await c.newPage(), local = u => !u || u.startsWith(base) || !/^https?:/.test(u);
    p.on("pageerror", e => mal.push(["Errores en la consola", e.message.slice(0, 200)]));
    p.on("console", m => m.type() === "error" && local(m.location().url) && mal.push(["Errores en la consola", m.text().slice(0, 200)]));
    p.on("response", r => r.status() >= 400 && local(r.url()) && mal.push(["Archivos que faltan", `${r.status()} ${r.url().replace(base, "")}`]));
    await p.addInitScript(() => { window.__salto = 0; new PerformanceObserver(l => l.getEntries().forEach(e => { if (!e.hadRecentInput) window.__salto += e.value; })).observe({ type: "layout-shift", buffered: true }); });
    /* Programas y letras llegan tarde, como en un celular con mala señal: así se ven los saltos */
    await p.route(u => /\.js$/.test(u.pathname) || /^fonts\./.test(u.hostname), async r => { await espera(/^http:\/\/127/.test(r.request().url()) ? .15 : .5); await r.continue().catch(() => {}); });
    await p.goto(base + f.replace(/(^|\/)index\.html$/, "$1"), { waitUntil: "load", timeout: 45000 });
    await p.waitForTimeout(1500);
    const r = await p.evaluate(() => {
      const nombre = e => (e.textContent.trim().replace(/\s+/g, " ") || e.getAttribute("aria-label") || e.className || e.tagName).slice(0, 50);
      const seVe = e => e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) && e.getClientRects().length;
      const pulsables = [...document.querySelectorAll("button, header a, nav a, summary, .btn, [role=button]")].filter(seVe);
      const a = document.querySelector("#oc2-asistente"), b = a && a.shadowRoot && a.shadowRoot.querySelector(".pregunten");
      return {
        desborde: document.documentElement.scrollWidth - innerWidth, salto: window.__salto,
        cortados: pulsables.filter(e => { const s = getComputedStyle(e); return (s.overflowX !== "visible" && e.scrollWidth > e.clientWidth + 2 && s.overflowX !== "auto" && s.overflowX !== "scroll") || (s.overflowY === "hidden" && e.scrollHeight > e.clientHeight + 4); }).map(nombre),
        chicos: [...document.querySelectorAll("header a, header button")].filter(e => seVe(e) && (e.getBoundingClientRect().height < 43.5 || e.getBoundingClientRect().right > innerWidth + 1)).map(nombre),
        hub: !!document.querySelector(".tab-hub"), boton: !!(b && b.getBoundingClientRect().height >= 44),
        enlaces: [...document.querySelectorAll("a[href]")].map(x => x.href),
        ids: [...document.querySelectorAll("[id]")].map(x => x.id)
      };
    });
    if (r.desborde > 0) mal.push(["Desborde", `${r.desborde} píxeles de más`]);
    if (r.salto > .1) mal.push(["El contenido salta al cargar", `salto de ${r.salto.toFixed(2)} (máximo 0.10)`]);
    r.cortados.forEach(t => mal.push(["Texto cortado", `«${t}»`]));
    r.chicos.forEach(t => mal.push(["Menú", `«${t}» mide menos de 44 píxeles o se sale`]));
    if (!r.hub && !f.startsWith("hub/")) mal.push(["Menú", "falta la pestaña OC2 Tech Hub"]);
    if (!r.boton && !f.startsWith("asistente/")) mal.push(["Menú", "falta el botón Pregunten"]);
    p.removeAllListeners("console"); /* axe pide las hojas de estilo y la página de estafas, con razón, no lo deja */
    await p.evaluate(axe);
    for (const v of await p.evaluate(async () => (await window.axe.run()).violations.map(v => `${v.id} (${v.nodes.length}): ${v.nodes[0].target.join(" ")}`))) mal.push(["Accesibilidad", v]);
    if (ancho === 1366) enlaces.push(...r.enlaces);
    return { mal, enlaces, ids: r.ids };
  } catch (e) { return { mal: [["Páginas que no abren", e.message.split("\n")[0]]], enlaces, ids: [] }; }
  finally { await c.close(); }
}
async function navegador() {
  const { chromium } = pedir("playwright"), axe = readFileSync(path.join(HERRAMIENTAS, "axe-core/axe.min.js"), "utf8");
  const s = await servidor(), base = `http://127.0.0.1:${s.address().port}/`, nav = await chromium.launch();
  const lista = paginas.filter(f => f.includes(opcion("solo"))), cola = lista.flatMap(f => [360, 390, 1366].map(w => [f, w]));
  const ids = new Map(), enlaces = [];
  let n = 0;
  const obrero = async () => {
    while (cola.length) {
      const [f, w] = cola.shift();
      let r = await mirar(nav, base, axe, f, w);
      if (r.mal.length) r = await mirar(nav, base, axe, f, w); /* un tropiezo suelto no cuenta */
      r.mal.forEach(([g, t]) => fallo(g, `${f} a ${w}: ${t}`));
      if (w === 1366) { ids.set(f, new Set(r.ids)); r.enlaces.forEach(u => enlaces.push([f, u])); }
      n++;
    }
  };
  await Promise.all(Array.from({ length: Math.max(3, os.cpus().length) }, obrero));
  await nav.close(); s.close();
  for (const [f, u] of enlaces) {
    const i = u.startsWith(base) ? u.replace(base, SITIO) : u;
    if (!i.startsWith(SITIO)) continue;
    const d = archivoDe(i), h = decodeURIComponent(new URL(i).hash.slice(1));
    if (!d) fallo("Enlaces internos rotos", `${f} lleva a ${i}`);
    /* Una sección puede aparecer solo después de contestar: vale si su nombre está en el código de esa carpeta */
    else if (h && !h.includes("=") && ids.has(d) && !ids.get(d).has(h) && !archivos.some(x => x.endsWith(".js") && path.dirname(x) === path.dirname(d) && leer(x).includes(h))) fallo("Enlaces internos rotos", `${f} lleva a ${i}, y esa sección no existe`);
  }
  console.log(`${lista.length} páginas, ${n} pruebas en el navegador`);
}

/* ---------- La página en vivo ---------- */
const AGENTE = { "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0 Safari/537.36", "accept-language": "es-US,es;q=0.9,en;q=0.8", accept: "text/html,*/*" };
async function pide(u, o = {}) {
  try { const r = await fetch(u, { headers: AGENTE, signal: AbortSignal.timeout(25000), ...o }); return { estado: r.status, texto: o.method === "HEAD" ? "" : await r.text(), url: r.url }; }
  catch (e) { return { estado: 0, texto: "", porque: (e.cause && (e.cause.code || e.cause.message)) || e.message }; }
}
async function vivo() {
  const revisar = async u => {
    let r;
    for (let i = 0; i < 3; i++) { if (i) await espera(20); r = await pide(u); if (r.estado === 200 && /<title>[^<]+<\/title>/.test(r.texto) && r.texto.includes("</html>")) return; }
    fallo("La página en vivo", `${u} no abre bien (${r.estado || r.porque})`);
  };
  const lista = desdeSitemap();
  await Promise.all(lista.map(revisar));
  for (const u of ["http://oc2techhub.com/", "https://www.oc2techhub.com/"]) { const r = await pide(u); if (r.estado !== 200 || r.url !== SITIO) fallo("La página en vivo", `${u} no lleva a la portada (${r.estado || r.porque})`); }
  /* ¿Lo publicado es lo último de main? Si el cambio es reciente, se le da tiempo */
  let igual = false;
  for (let i = 0; i < 4 && !igual; i++) { if (i) await espera(90); igual = (await pide(SITIO + "?v=" + Date.now())).texto === leer("index.html") && (await pide(SITIO + "asistente/indice.json?v=" + Date.now())).texto === leer("asistente/indice.json"); }
  if (!igual) fallo("La página en vivo", "Lo que se ve no es lo último que se subió: GitHub Pages no lo publicó");
  const dias = await new Promise(ok => {
    const s = tls.connect({ host: "oc2techhub.com", port: 443, servername: "oc2techhub.com", timeout: 20000 }, () => { ok((Date.parse(s.getPeerCertificate().valid_to) - Date.now()) / 864e5); s.end(); });
    s.on("error", e => ok(e.message)); s.on("timeout", () => { ok("sin respuesta"); s.destroy(); });
  });
  if (typeof dias !== "number") fallo("Certificado", `No se pudo comprobar: ${dias}`);
  else if (dias < 14) fallo("Certificado", `Vence en ${Math.floor(dias)} días`);
  console.log(`${lista.length} direcciones; certificado: ${typeof dias === "number" ? Math.floor(dias) + " días" : dias}`);
}

/* ---------- Los lunes ---------- */
function externos() {
  const m = new Map();
  for (const f of archivos.filter(x => /\.(html|js|json)$/.test(x) && !/^(lib|\.github)\//.test(x) && x !== "asistente/indice.json" && !x.startsWith("datos/")))
    for (const [u] of leer(f).matchAll(/https?:\/\/[^\s"'`<>\\)]+/g)) {
      const d = sinEntidades(u).replace(/[.,;]+$/, "").replace(/#.*$/, "");
      if (d.includes("{") || /[?&/=]$/.test(d) && /[?=]/.test(d)) continue;           /* direcciones a medio armar en el código */
      let h; try { h = new URL(d).hostname; } catch { continue; }
      if (!h.includes(".") || h.endsWith(".example") || /(^|\.)(oc2techhub\.com|schema\.org|w3\.org|sitemaps\.org|example\.(com|org)|gstatic\.com|googleapis\.com)$/.test(h)) continue;
      if (!m.has(d)) m.set(d, f);
    }
  return m;
}
async function enlacesExternos() {
  const m = externos(), dudosos = [], turnos = new Map();
  /* Muerto es solo lo que contesta «no existe». Un 403 o un 429 es una tienda que no deja pasar a las máquinas. */
  const prueba = async u => {
    const v = u.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/);
    const r = await pide(v ? `https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=${v[1]}` : u);
    return { muerto: [404, 410].includes(r.estado) || (v && r.estado === 400) || r.porque === "ENOTFOUND", ...r };
  };
  const pasar = async (lista, alMalo) => { const cola = [...lista]; await Promise.all(Array.from({ length: 8 }, async () => { while (cola.length) { const u = cola.shift(), r = await prueba(u); turnos.set(u, r.estado || r.porque); if (r.muerto) alMalo(u, r); } })); };
  await pasar(m.keys(), u => dudosos.push(u));
  let otra = dudosos;
  for (let i = 0; i < 2 && otra.length; i++) { await espera(60); const l = []; await pasar(otra, u => l.push(u)); otra = l; }
  otra.forEach(u => fallo("Enlaces externos rotos", `${m.get(u)}: ${u} (${turnos.get(u)})`));
  const cuenta = {}; turnos.forEach(e => cuenta[e] = (cuenta[e] || 0) + 1);
  console.log(`${m.size} enlaces externos. Respuestas: ${JSON.stringify(cuenta)}`);
}
async function velocidad() {
  const { chromium } = pedir("playwright"), notas = [];
  for (let i = 0; i < 3; i++) {
    const r = spawnSync("node", [path.join(HERRAMIENTAS, "lighthouse/cli/index.js"), SITIO, "--quiet", "--output=json", "--only-categories=performance", "--chrome-flags=--headless=new --no-sandbox"], { encoding: "utf8", maxBuffer: 1e8, env: { ...process.env, CHROME_PATH: chromium.executablePath() } });
    try { const j = JSON.parse(r.stdout), n = Math.round(j.categories.performance.score * 100); if (j.runtimeError) throw 0; notas.push(n); console.log(`Velocidad en celular: ${n} (LCP ${j.audits["largest-contentful-paint"].displayValue}, saltos ${j.audits["cumulative-layout-shift"].displayValue})`); }
    catch { console.log("Medición fallida:", (r.stderr || r.stdout).slice(-300)); }
  }
  if (!notas.length) return fallo("Velocidad de la portada", "No se pudo medir en 3 intentos");
  const n = notas.sort((a, b) => a - b)[notas.length >> 1];
  if (n < 90) fallo("Velocidad de la portada", `${n} de 100 en celular (${notas.join(", ")}); el mínimo es 90`);
}

if (orden === "codigo") { paginas.forEach(etiquetas); lugares(); calendario(); palabras(); await Promise.all([programas(), navegador()]); }
else if (orden === "vivo") await vivo();
else if (orden === "semanal") { await enlacesExternos(); await velocidad(); }
else { console.error("Uso: node datos/vigilante.mjs codigo|vivo|semanal"); process.exit(2); }
terminar();

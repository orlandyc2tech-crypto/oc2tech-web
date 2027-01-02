/* El vigilante de la página. Lo corre GitHub Actions (.github/workflows/vigilante.yml) sin usar Claude.
     node datos/vigilante.mjs codigo    revisa los archivos: páginas, enlaces internos, etiquetas, sitemap, fechas y motores
     node datos/vigilante.mjs aplicacion solo la aplicación: que se instale, sin conexión, datos al día, compartir e interruptor
     node datos/vigilante.mjs vivo      revisa https://oc2techhub.com: que abra, que esté al día y el certificado
     node datos/vigilante.mjs semanal   enlaces externos rotos y velocidad de la portada en celular
   Opciones de «codigo»: --solo=texto (solo las páginas cuya ruta lo contiene) y --antes=foto.json (de probar-motores.mjs).
   Necesita playwright, axe-core y lighthouse (solo «semanal») en una carpeta aparte: HERRAMIENTAS=/ruta/node_modules
   Solo lee. Cada grupo de fallos sale como un aviso de GitHub y el programa termina con error. */
import { readFileSync, existsSync, statSync, appendFileSync } from "node:fs";
import { execFile, execFileSync, spawnSync } from "node:child_process";
import { createServer } from "node:http";
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import path from "node:path";
import tls from "node:tls";
import os from "node:os";
import { ponerCabecera } from "../cabecera/poner.js";
import { articulos, ponerPortada } from "./portada.mjs";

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
const DE_LA_APP = ["herramientas/", "televisores/", "telefonos/", "laptops/", "armador/", "internet/", "carga/", "actualizar/", "estafa/", "primer-dia/", "asistente/"];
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
const esArticulo = f => f.startsWith("articulos/") && f !== "articulos/index.html";
function lugares() {
  const g = "Portada, Herramientas y sitemap", mapa = desdeSitemap();
  const visibles = paginas.filter(f => !/<meta[^>]*name="robots"[^>]*noindex/.test(leer(f)));
  for (const f of visibles) if (!mapa.includes(direccion(f))) fallo(g, `${f} no está en sitemap.xml`);
  for (const u of mapa) if (!archivoDe(u)) fallo(g, `sitemap.xml nombra ${u}, que no existe`);
  const enlazados = new Set();
  for (const f of ["index.html", "articulos/index.html", "herramientas/index.html", "hub/index.html"])
    for (const m of leer(f).matchAll(/href="([^"#?]+)/g)) try { const u = new URL(m[1], direccion(f)); if (u.href.startsWith(SITIO)) enlazados.add(archivoDe(u.href)); } catch { /* enlace raro: lo ve el navegador */ }
  enlazados.add("asistente/index.html"); /* se abre con Guarapo, que está en todas */
  for (const f of visibles) if (!enlazados.has(f)) fallo(g, `${f} no se enlaza desde la portada, Artículos, Herramientas ni el Hub`);
  /* Cada artículo está en la página de artículos, una sola vez, y la portada enseña los 6 primeros */
  const lista = articulos().map(a => `articulos/${a.id}.html`);
  for (const f of visibles.filter(esArticulo)) { const n = lista.filter(x => x === f).length; if (n !== 1) fallo(g, `${f} sale ${n} veces en articulos/index.html`); }
  ponerPortada(true).mal.forEach(t => fallo(g, t));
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
  for (const f of paginas.filter(esArticulo)) if (!vig.some(a => f === `articulos/${a.id}.html`)) fallo(g, `${f} no está en datos/vigilancia.json`);
}
/* Especial del CES: cada marca con sus 3 partes, cada dato con su enlace, y los horarios llevan a una marca que existe */
function especial() {
  const g = "Especial CES", h = leer("ces-2027/index.html"), ids = [];
  for (const [, id, d] of h.matchAll(/<details class="marca" id="([\w-]+)">([\s\S]*?)<\/details>/g)) {
    ids.push(id);
    for (const c of ["ofi", "fil", "fal"]) if (d.split(`<h3 class="${c}">`).length !== 2) fallo(g, `${id}: le falta una de las 3 partes`);
    for (const [, li] of d.matchAll(/<li>([\s\S]*?)<\/li>/g)) if (!/href="https:/.test(li)) fallo(g, `${id}: dato sin fuente: «${li.slice(0, 60)}»`);
  }
  if (!ids.length) fallo(g, "no hay marcas");
  for (const [, a] of h.matchAll(/href="#([\w-]+)"/g)) if (!ids.includes(a)) fallo(g, `un enlace lleva a #${a}, que no existe`);
  for (const [, t] of h.matchAll(/<time datetime="([^"]+)"/g)) if (isNaN(new Date(t))) fallo(g, `hora mal escrita: ${t}`);
}
/* Serie «Cómo funciona»: cada artículo de la página existe, sale una vez y enlaza de vuelta */
function serie() {
  const g = "Cómo funciona", l = [...leer("como-funciona/index.html").matchAll(/<a class="card" href="\.\.\/(articulos\/[\w-]+\.html)"/g)].map(m => m[1]);
  if (l.length < 11) fallo(g, `solo tiene ${l.length} artículos`);
  if (new Set(l).size !== l.length) fallo(g, "hay un artículo repetido");
  for (const f of visibles.filter(esArticulo)) if (l.includes(f) !== /href="\.\.\/como-funciona\/"/.test(leer(f).replace(/<header[\s\S]*?<\/header>/, ""))) fallo(g, `${f}: la página de la serie y el artículo no coinciden`);
  const t = lee => (lee.match(/<h3>([\s\S]*?)<\/h3>/) || [])[1], n = Object.fromEntries([...leer("articulos/index.html").matchAll(/href="([\w-]+\.html)">([\s\S]*?)<\/a>/g)].map(m => ["articulos/" + m[1], t(m[2])]));
  for (const [, f, h] of leer("como-funciona/index.html").matchAll(/href="\.\.\/(articulos\/[\w-]+\.html)">([\s\S]*?)<\/a>/g)) if (n[f] !== t(h)) fallo(g, `${f}: su título no es el mismo que en articulos/`);
}
function palabras() {
  const no = /hecho confirmado|inferencia técnica|es importante destacar|en conclusión|adentrémonos|desentrañar/i;
  for (const f of archivos.filter(x => /\.(html|js)$/.test(x) && !x.startsWith("lib/"))) { const m = leer(f).match(no); if (m) fallo("Palabras vetadas", `${f}: «${m[0]}»`); }
  for (const f of archivos.filter(x => /\.(html|css|js)$/.test(x))) if (/https:\/\/fonts\.(googleapis|gstatic)\.com/.test(leer(f))) fallo("Letras", `${f} las pide a Google: tienen que salir de letras/`);
}
async function programas() {
  const correr = async (nombre, ...a) => {
    const r = await new Promise(ok => execFile("node", a, { cwd: RAIZ, env: { ...process.env, NODE_PATH: HERRAMIENTAS } }, (e, stdout, stderr) => ok({ status: e ? 1 : 0, stdout, stderr })));
    console.log(r.stdout.trim());
    if (r.status) fallo(nombre, ((r.stdout + r.stderr).match(/^.*(FALLA|falla|Error|viej|mal ).*$/gmi) || [r.stdout.trim().slice(-400)]).slice(0, 8).join("\n"));
  };
  const antes = opcion("antes");
  const motores = antes && existsSync(antes) ? ["comparar", antes] : ["guardar", path.join(os.tmpdir(), "foto-motores.json")];
  await Promise.all([correr("Selectores", "datos/probar-motores.mjs", ...motores), correr("Índice del asistente", "asistente/crear-indice.js", "--revisar"), correr("Respuestas del asistente", "asistente/probar.js"), correr("Historial de precios", "datos/historial.mjs", "revisar")]);
}

/* ---------- Pruebas con navegador ---------- */
const TIPOS = { html: "text/html; charset=utf-8", js: "text/javascript; charset=utf-8", mjs: "text/javascript", css: "text/css; charset=utf-8", json: "application/json", webp: "image/webp", png: "image/png", svg: "image/svg+xml", woff2: "font/woff2", webmanifest: "application/manifest+json", xml: "text/xml", txt: "text/plain" };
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
  const c = await nav.newContext({ serviceWorkers: "block", viewport: { width: ancho, height: ancho > 500 ? 768 : 800 }, colorScheme: ancho === 390 ? "light" : "dark" });
  try {
    const p = await c.newPage(), local = u => !u || u.startsWith(base) || !/^https?:/.test(u);
    p.on("pageerror", e => mal.push(["Errores en la consola", e.message.slice(0, 200)]));
    p.on("console", m => m.type() === "error" && local(m.location().url) && mal.push(["Errores en la consola", m.text().slice(0, 200)]));
    p.on("response", r => r.status() >= 400 && local(r.url()) && mal.push(["Archivos que faltan", `${r.status()} ${r.url().replace(base, "")}`]));
    await p.addInitScript(() => { window.__salto = 0; window.__movio = []; new PerformanceObserver(l => l.getEntries().forEach(e => { if (e.hadRecentInput) return; window.__salto += e.value; e.sources.forEach(x => window.__movio.push(`${x.node?.className || x.node?.nodeName || "?"} de ${Math.round(x.previousRect.y)} a ${Math.round(x.currentRect.y)}`)); })).observe({ type: "layout-shift", buffered: true }); });
    /* Programas y letras llegan tarde, como en un celular con mala señal: así se ven los saltos */
    await p.route(u => /\.(js|woff2)$/.test(u.pathname), async r => { await espera(/\.js$/.test(new URL(r.request().url()).pathname) ? .15 : .5); await r.continue().catch(() => {}); });
    await p.goto(base + f.replace(/(^|\/)index\.html$/, "$1"), { waitUntil: "load", timeout: 45000, referer: base }); /* como quien ya estaba en el sitio: Guarapo entra sin saludar */
    await p.waitForTimeout(1500);
    const r = await p.evaluate(() => {
      const nombre = e => (e.textContent.trim().replace(/\s+/g, " ") || e.getAttribute("aria-label") || e.className || e.tagName).slice(0, 50);
      const seVe = e => e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) && e.getClientRects().length;
      const pulsables = [...document.querySelectorAll("button, header a, nav a, summary, .btn, [role=button]")].filter(seVe);
      const a = document.querySelector("#oc2-asistente"), b = a && a.shadowRoot && a.shadowRoot.querySelector(".guarapo img");
      return {
        desborde: document.documentElement.scrollWidth - innerWidth, salto: window.__salto, movio: window.__movio.slice(0, 6).join("; "),
        cortados: pulsables.filter(e => { const s = getComputedStyle(e); return (s.overflowX !== "visible" && e.scrollWidth > e.clientWidth + 2 && s.overflowX !== "auto" && s.overflowX !== "scroll") || (s.overflowY === "hidden" && e.scrollHeight > e.clientHeight + 4); }).map(nombre),
        chicos: [...document.querySelectorAll("header a, header button")].filter(e => seVe(e) && (e.getBoundingClientRect().height < 43.5 || e.getBoundingClientRect().right > innerWidth + 1)).map(nombre),
        cabecera: document.querySelectorAll(".cabecera").length, boton: !!(b && b.getBoundingClientRect().height >= 44 && b.checkVisibility()),
        enlaces: [...document.querySelectorAll("a[href]")].map(x => x.href),
        ids: [...document.querySelectorAll("[id]")].map(x => x.id)
      };
    });
    if (r.desborde > 0) mal.push(["Desborde", `${r.desborde} píxeles de más`]);
    if (r.salto > .1) mal.push(["El contenido salta al cargar", `salto de ${r.salto.toFixed(2)} (máximo 0.10). Se movió: ${r.movio}`]);
    r.cortados.forEach(t => mal.push(["Texto cortado", `«${t}»`]));
    r.chicos.forEach(t => mal.push(["Menú", `«${t}» mide menos de 44 píxeles o se sale`]));
    if (r.cabecera !== 1) mal.push(["Cabecera", `hay ${r.cabecera} cabeceras`]);
    /* Al bajar, la cabecera sigue arriba, nada la tapa y ninguna otra pieza fija se queda debajo de ella */
    (await p.evaluate(async () => {
      const cab = document.querySelector(".cabecera"), mal = [], alto = cab.getBoundingClientRect().height;
      document.documentElement.style.scrollBehavior = "auto";
      scrollTo(0, 900); await new Promise(r => setTimeout(r, 120));
      if (Math.abs(cab.getBoundingClientRect().top) > 1) mal.push("no sigue arriba al bajar");
      if (![.1, .5, .9].every(x => cab.contains(document.elementFromPoint(innerWidth * x, alto / 2)))) mal.push("algo la tapa al bajar");
      const enCaja = e => { for (let q = e.parentElement; q && q !== document.body; q = q.parentElement) if (/auto|scroll/.test(getComputedStyle(q).overflowY)) return true; return false; };
      for (const e of document.querySelectorAll("main *")) { const s = getComputedStyle(e); if (s.position === "sticky" && s.top !== "auto" && parseFloat(s.top) < alto - 1 && e.getClientRects().length && !enCaja(e)) mal.push(`tapa una pieza fija: ${e.className || e.id || e.tagName}`); }
      scrollTo(0, 0);
      return mal;
    })).forEach(t => mal.push(["Cabecera", t]));
    if (!r.boton && !f.startsWith("asistente/")) mal.push(["Menú", "falta Guarapo, que abre el asistente"]);
    p.removeAllListeners("console"); /* axe pide las hojas de estilo y la página de estafas, con razón, no lo deja */
    await p.evaluate(axe);
    for (const v of await p.evaluate(async () => (await window.axe.run()).violations.map(v => `${v.id} (${v.nodes.length}): ${v.nodes[0].target.join(" ")}`))) mal.push(["Accesibilidad", v]);
    if (ancho === 1366) enlaces.push(...r.enlaces);
    return { mal, enlaces, ids: r.ids };
  } catch (e) { return { mal: [["Páginas que no abren", e.message.split("\n")[0]]], enlaces, ids: [] }; }
  finally { await c.close(); }
}
/* ---------- Guarapo: que ayude y no estorbe ---------- */
async function personaje(nav, base) {
  const g = "Guarapo", mal = t => fallo(g, t);
  const abrir = async (f, o = {}, ir = {}) => {
    const c = await nav.newContext({ serviceWorkers: "block", viewport: { width: 360, height: 740 }, ...o }), p = await c.newPage();
    p.on("pageerror", e => mal(`${f}: ${e.message.slice(0, 160)}`));
    p.on("console", m => m.type() === "error" && /Content Security/.test(m.text()) && mal(`${f}: ${m.text().slice(0, 160)}`));
    p.pedidas = [];
    p.on("request", r => { const m = r.url().match(/asistente\/guarapo\/(\w+)\.webp/); if (m) p.pedidas.push(m[1]); });
    /* La espera se mide dentro de la página: el equipo de GitHub va a tirones */
    await p.addInitScript(() => { new MutationObserver((l, o) => { if (document.getElementById("oc2-asistente")) { window.__entro = performance.now(); o.disconnect(); } }).observe(document, { childList: true, subtree: true }); });
    await p.goto(base + f, { waitUntil: "load", ...ir });
    return p;
  };
  /* El globo sale en el primer sitio donde no tapa nada: se baja como quien va leyendo */
  const verGlobo = async p => { await guarapo(p).waitFor({ timeout: 20000 }); const sale = ms => globo(p).waitFor({ state: "visible", timeout: ms }).then(() => true, () => false); /* en un equipo lento tarda en colocarse: seguir bajando lo cerraría */ let si = await sale(1500); for (let i = 0; i < 30 && !si; i++) { await p.mouse.wheel(0, 250); si = await sale(1500); } if (!si) mal(`no saluda en ${p.url().replace(base, "")}`); };
  const movidas = p => [...new Set(p.pedidas)].filter(x => x !== "fijo");
  const guarapo = p => p.locator("#oc2-asistente .guarapo"), globo = p => p.locator("#oc2-asistente .globo");
  const estado = p => p.locator("#oc2-asistente .guarapo img").getAttribute("data-estado");
  const dentro = p => guarapo(p).evaluate(b => { const r = b.getBoundingClientRect(); return getComputedStyle(b).visibility === "visible" && r.top < innerHeight - 40; });
  const pasa = async (p, esperado) => { for (let i = 0; i < 20; i++) { if (await dentro(p) === esperado) return true; await p.waitForTimeout(200); } return false; };
  const casos = [
    async () => { /* una vez por visita: sale a los 4 segundos, el globo se va a los 7 y no vuelve en la página siguiente */
      const p = await abrir("televisores/");
      if (p.pedidas.length) mal("baja sus imágenes antes de que cargue la página");
      await verGlobo(p);
      const tardo = await p.evaluate(() => window.__entro - performance.getEntriesByType("navigation")[0].loadEventStart);
      if (tardo < 3900) mal(`entra antes de tiempo (${Math.round(tardo)} ms)`);
      if (await estado(p) !== "saluda") mal("no saluda al entrar");
      await p.waitForFunction(() => /saluda/.test(document.querySelector("#oc2-asistente").shadowRoot.querySelector(".guarapo img").src), null, { timeout: 5000 }).catch(() => mal("no se ve la animación de saludo"));
      await globo(p).waitFor({ state: "detached", timeout: 15000 }).catch(() => {});
      if (await globo(p).count() || await estado(p) !== "quieto") mal("el globo no se cierra solo");
      if (!/fijo\.webp$/.test(await p.locator("#oc2-asistente .guarapo img").getAttribute("src"))) mal("no se queda quieto después de saludar");
      if (movidas(p).join() !== "saluda") mal(`en la esquina bajó animaciones de más: ${movidas(p)}`);
      await p.evaluate(() => { location.href = "../laptops/"; });
      await p.waitForURL(/laptops/); await guarapo(p).waitFor();
      await p.waitForTimeout(5000);
      if (await globo(p).count()) mal("saluda 2 veces en la misma visita");
    },
    async () => { /* la X, y el asistente completo con sus estados */
      const p = await abrir("index.html");
      await verGlobo(p);
      await globo(p).locator("button").click({ timeout: 5000 });
      if (await globo(p).count() || await estado(p) !== "quieto") mal("la X no cierra el globo");
      const d = p.locator("#oc2-asistente dialog"), pregunta = async (q, e) => {
        await d.locator("input").fill(q); await p.keyboard.press("Enter");
        await p.waitForFunction(x => document.querySelector("#oc2-asistente").shadowRoot.querySelector("dialog img").dataset.estado === x, e, { timeout: 8000 }).catch(() => mal(`con «${q}» no pasa al estado ${e}`));
      };
      await guarapo(p).click(); await d.waitFor();
      await pregunta("¿Qué tele compro para un cuarto pequeño?", "listo");
      await pregunta("receta de arroz con pollo", "nada");
      if (!/Ese tema todavía no está en la página/.test(await d.innerText())) mal("ya no dice que el tema no está en la página");
    },
    async () => { /* estafa/: sin conexiones, es un enlace; el resultado no se esconde solo; se esconde mientras escriben y se sube con la barra */
      const p = await abrir("estafa/", {}, { referer: base });
      await guarapo(p).waitFor();
      if (await guarapo(p).getAttribute("href") !== base + "asistente/") mal("en estafa/ no lleva al asistente");
      await p.locator("#texto").focus();
      if (!await pasa(p, false)) mal("no se esconde mientras alguien escribe");
      await p.locator("#texto").blur();
      if (!await pasa(p, true)) mal("no vuelve al terminar de escribir");
      const tapa = async () => { const a = await guarapo(p).boundingBox(), b = await p.locator("#fijo").boundingBox(); return !!b && a.y + a.height > b.y + 1 && a.x < b.x + b.width && b.y < 740; };
      for (let i = 0; i < 15 && await tapa(); i++) await p.waitForTimeout(200);
      if (await tapa()) mal("tapa la barra de abajo en estafa/");
      /* Como en iPhone: el botón no recibe el foco, así que el cuadro lo suelta cuando el resultado ya está puesto */
      await p.fill("#texto", "Mi número nuevo es este, mamá. Necesito que me transfieras 300 dólares hoy");
      await p.locator("#f [type=submit]").evaluate(b => b.click());
      if (await p.locator("#res").isHidden()) mal("en estafa/ el resultado se esconde al enviar");
    },
    async () => { /* quien pide menos movimiento lo ve quieto */
      const p = await abrir("internet/", { reducedMotion: "reduce" });
      await verGlobo(p);
      await p.waitForTimeout(1500);
      if (await p.evaluate(() => document.querySelector("#oc2-asistente").shadowRoot.getAnimations().length) || movidas(p).length) mal("se mueve aunque pidan menos movimiento");
    }
  ];
  await Promise.all(casos.map(c => c().catch(e => mal(`la prueba se detuvo: ${e.message.split("\n")[0]}`))));
}
/* Guarapo nunca tapa un botón ni un enlace: ni su globo al saludar, ni él cuando la página se queda quieta.
   Se mira punto por punto qué hay debajo. De un enlace o botón grande (una tarjeta, la miniatura del video) cuenta su texto. */
async function sinTapar(nav, base) {
  const LISTA = ["index.html", "articulos/", "articulos/frio-bateria-telefono.html", "articulos/primer-dia-tecnologia.html", "articulos/comprar-ahora-o-ces-2027.html", "ces-2027/", "como-funciona/", "herramientas/", "internet/", "estafa/"];
  const cola = LISTA.flatMap(f => [[360, 640], [390, 844]].map(v => [f, v]));
  const casos = cola.length;
  const mira = () => {
    const a = document.querySelector("#oc2-asistente"), r = a && a.shadowRoot, out = [];
    if (!r) return null;
    const TOCA = "a[href], button, input, select, textarea, summary, label, [role=button], [role=slider]";
    for (const [n, e] of [["globo", r.querySelector(".globo:not(.espera)")], ["Guarapo", r.querySelector(".guarapo")]]) {
      if (!e || !e.checkVisibility({ checkVisibilityCSS: true, checkOpacity: true })) continue;
      const c = e.getBoundingClientRect();
      for (let y = c.top + 2; y < Math.min(c.bottom, innerHeight); y += 7) for (let x = c.left + 2; x < c.right; x += 7) for (const d of document.elementsFromPoint(x, y)) {
        const t = d.closest && d.closest(TOCA);
        if (!t || t === a) continue;
        const q = t.getBoundingClientRect();
        if (n === "Guarapo" && q.height > 150 && q.width > 150) {
          const w = document.createTreeWalker(t, NodeFilter.SHOW_TEXT); let toca = false;
          while (!toca && w.nextNode()) { if (!w.currentNode.data.trim() || !w.currentNode.parentElement.closest("h1, h2, h3, h4, b, span, .more")) continue; const g = document.createRange(); g.selectNodeContents(w.currentNode); toca = [...g.getClientRects()].some(z => x >= z.left && x <= z.right && y >= z.top && y <= z.bottom); }
          if (!toca) continue;
        }
        out.push(`${n} tapa «${(t.textContent.trim() || t.getAttribute("aria-label") || t.tagName).replace(/\s+/g, " ").slice(0, 40)}»`);
      }
    }
    return { mal: [...new Set(out)], globo: !!r.querySelector(".globo:not(.espera)"), ve: r.querySelector(".guarapo").checkVisibility({ checkVisibilityCSS: true }) && !r.querySelector(".esquina").hidden };
  };
  let saludos = 0, visto = 0, miradas = 0;
  const uno = async (f, [width, height]) => {
    const c = await nav.newContext({ serviceWorkers: "block", viewport: { width, height } }), p = await c.newPage();
    const ver = async cuando => { const r = await p.evaluate(mira); if (!r) return r; r.mal.forEach(t => fallo("Guarapo", `${f} a ${width} (${cuando}): ${t}`)); return r; };
    try {
      await p.goto(base + f, { waitUntil: "load" });
      await p.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; });
      await p.locator("#oc2-asistente .guarapo img").waitFor({ state: "attached", timeout: 20000 });
      let saludo = false;
      for (let i = 0; i < 12; i++) { const r = await ver("al entrar"); saludo ||= !!(r && r.globo); await p.waitForTimeout(150); }
      /* Bajar con el globo abierto: o se aparta o se cierra */
      for (let i = 0; i < 6; i++) { await p.mouse.wheel(0, 90); await p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(r))))); const r = await p.evaluate(mira); r.mal.filter(t => t.startsWith("globo")).forEach(t => fallo("Guarapo", `${f} a ${width} (bajando): ${t}`)); }
      const alto = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight);
      for (let i = 0; i <= 10; i++) { await p.evaluate(y => scrollTo(0, y), alto * i / 10); let r; for (let k = 0; k < 4; k++) { await p.waitForTimeout(600); r = await p.evaluate(mira); if (r && !r.mal.length) break; } /* apartarse le toma un momento */ r && r.mal.forEach(t => fallo("Guarapo", `${f} a ${width} (quieta): ${t}`)); miradas++; if (r && r.ve) visto++; saludo ||= !!(r && r.globo); }
      if (saludo) saludos++;
    } catch (e) { fallo("Guarapo", `${f} a ${width}: la prueba se detuvo: ${e.message.split("\n")[0]}`); }
    finally { await c.close(); }
  };
  await Promise.all(Array.from({ length: 4 }, async () => { while (cola.length) await uno(...cola.shift()); }));
  /* Apartarse no es desaparecer: si casi nunca se ve, tampoco sirve */
  if (visto < miradas * .6) fallo("Guarapo", `solo se ve en ${visto} de ${miradas} sitios`);
  if (saludos < casos / 2) fallo("Guarapo", `solo saludó en ${saludos} de ${casos} entradas`);
  console.log(`Guarapo no tapa nada: ${casos} entradas; saludó en ${saludos} y se vio en ${visto} de ${miradas} sitios`);
}
/* ---------- Página de artículos y botón «Compartir» ---------- */
async function articulosYCompartir(nav, base) {
  const g = "Página de artículos", mal = t => fallo(g, t), total = articulos().length;
  const abrir = async (f, antes) => { const c = await nav.newContext({ serviceWorkers: "block", viewport: { width: 390, height: 844 }, permissions: ["clipboard-read", "clipboard-write"] }), p = await c.newPage(); p.on("pageerror", e => mal(`${f}: ${e.message.slice(0, 160)}`)); if (antes) await p.addInitScript(antes); await p.goto(base + f, { waitUntil: "load" }); return p; };
  const ve = p => p.locator(".lista-art .card").evaluateAll(l => l.filter(a => a.checkVisibility()).map(a => [a.dataset.tema, a.getAttribute("href")]));
  const casos = [
    async () => {
      const p = await abrir("articulos/"), q = p.locator("#q");
      if ((await ve(p)).length !== total) mal("no enseña todos los artículos");
      for (const t of ["hardware", "gaming", "smartphones", "software"]) {
        await p.locator(`[data-filtro=${t}]`).click();
        const l = await ve(p); if (!l.length || l.some(x => x[0] !== t)) mal(`el filtro ${t} falla`);
      }
      await p.locator("[data-filtro=todos]").click();
      await q.fill("BATERIA"); if (!(await ve(p)).some(x => /carga-80/.test(x[1]))) mal("buscar «BATERIA» sin acento no encuentra carga-80-por-ciento");
      await q.fill("zzzz"); if ((await ve(p)).length || !/Ninguno/.test(await p.locator("#cuantos").innerText())) mal("sin resultados no lo dice");
    },
    async () => { /* los enlaces de antes, guardados o compartidos */
      const p = await abrir("index.html#articulos-gaming");
      await p.waitForURL(/articulos\/#articulos-gaming$/, { timeout: 8000 }).catch(() => mal("index.html#articulos-gaming no lleva a su tema"));
      await p.waitForLoadState(); const l = await ve(p); if (!l.length || l.some(x => x[0] !== "gaming")) mal("el enlace de un tema no lo filtra");
      const r = await abrir("index.html#articulos"); await r.waitForTimeout(1200);
      const y = await r.evaluate(() => document.getElementById("articulos").getBoundingClientRect().top);
      if (!r.url().endsWith("index.html#articulos") || y < 50 || y > 120) mal(`index.html#articulos no baja a la sección (${Math.round(y)})`);
      if (await r.locator("#articulos .card").count() !== 6) mal("la portada no tiene 6 artículos");
    },
    async () => { /* el menú del teléfono */
      const p = await abrir("articulos/cables-usb-c.html", () => { navigator.share = async d => { window.__comparte = d; }; });
      await p.locator("[data-compartir]").first().click();
      const d = await p.evaluate(() => window.__comparte); if (!d || d.url !== "https://oc2techhub.com/articulos/cables-usb-c.html" || !d.title) mal("Compartir no abre el menú del teléfono con el enlace");
      if (await p.locator(".comparte").count()) mal("Compartir enseña las opciones de más");
    },
    async () => { /* sin ese menú: WhatsApp y copiar */
      const p = await abrir("articulos/cables-usb-c.html", () => { Object.defineProperty(navigator, "share", { value: undefined }); });
      await p.locator("[data-compartir]").first().click();
      const w = decodeURIComponent(await p.locator('.comparte a[href^="https://wa.me/"]').getAttribute("href", { timeout: 4000 }));
      if (!w.endsWith("https://oc2techhub.com/articulos/cables-usb-c.html")) mal("el enlace de WhatsApp no lleva el artículo");
      await p.locator(".comparte button").click(); await p.locator(".comparte p", { hasText: "Enlace copiado" }).waitFor({ timeout: 4000 });
      if (await p.evaluate(() => navigator.clipboard.readText()) !== "https://oc2techhub.com/articulos/cables-usb-c.html") mal("Copiar enlace no copia el artículo");
    }
  ];
  await Promise.all(casos.map(c => c().catch(e => mal(`la prueba se detuvo: ${e.message.split("\n")[0]}`))));
  for (const f of paginas.filter(esArticulo)) { const h = leer(f); if ((h.match(/data-compartir/g) || []).length !== 2 || !h.includes("js/compartir.js")) mal(`${f}: le falta el botón «Compartir»`); }
}
/* ---------- La cabecera: menú, búsqueda, teclado y botón de atrás ---------- */
async function cabeceras(nav, base, axe) {
  const g = "Cabecera", filtros = [...leer("articulos/index.html").matchAll(/data-filtro="(\w+)"/g)].map(m => m[1]).filter(x => x !== "todos");
  const PAGINAS = ["index.html", "articulos/cables-usb-c.html", "herramientas/", "armador/", "hub/", "hub/my-craft-house/", "estafa/", "asistente/", "404.html"];
  const casos = [360, 390, 600, 1366].flatMap((w, i) => PAGINAS.filter((f, n) => i % 3 === 0 || n < 5 && n !== 2).flatMap(f => (f === "index.html" ? ["dark", "light"] : [i % 2 ? "light" : "dark"]).map(t => [f, w, t])));
  const uno = async (f, w, tema) => {
    const mal = t => fallo(g, `${f} a ${w} (${tema}): ${t}`), c = await nav.newContext({ serviceWorkers: "block", viewport: { width: w, height: 780 }, colorScheme: tema, reducedMotion: "reduce" }), p = await c.newPage();
    const url = base + f.replace(/(^|\/)index\.html$/, "$1");
    try {
      p.on("pageerror", e => mal(e.message.slice(0, 160)));
      p.on("console", m => m.type() === "error" && /Content Security/.test(m.text()) && !p.conAxe && mal(m.text().slice(0, 160)));
      const accesible = async que => {
        p.conAxe = true;
        await p.evaluate(axe);
        for (const v of await p.evaluate(async s => (await window.axe.run(s)).violations.map(v => `${v.id}: ${v.nodes[0].target.join(" ")}`), que)) mal(`accesibilidad en ${que}: ${v}`);
        p.conAxe = false;
      };
      const entrar = async () => { await p.goto(base + "privacidad.html"); await p.goto(url, { waitUntil: "load", referer: base }); };
      const sigue = () => p.url().split("#")[0] === url;
      /* Los resultados, y «Preguntarle a Guarapo» con lo escrito */
      const resultados = async (campo, caja) => {
        await campo.fill("cargador"); await caja.locator('a[href*="/carga/"]').first().waitFor({ timeout: 8000 }).catch(() => mal("«cargador» no enseña ¿Por qué carga lento?"));
        await campo.fill("ps6"); await caja.locator('a[href*="articulos/ps6"]').first().waitFor({ timeout: 8000 }).catch(() => mal("«ps6» no enseña su artículo"));
        await campo.fill("tele"); await caja.locator('a[href*="/televisores/"]').first().waitFor({ timeout: 8000 }).catch(() => mal("«tele» no enseña los televisores"));
        const grupos = await caja.locator(".cab-grupo").allTextContents();
        if (grupos.slice(0, 2).join() !== "Herramientas,Artículos") mal(`los resultados no van separados: ${grupos}`);
        if (!/Preguntarle a Guarapo/.test(await caja.locator("a, button").last().innerText())) mal("lo último no es «Preguntarle a Guarapo»");
        await p.keyboard.press("ArrowDown");
        if (!await caja.locator("a").first().evaluate(a => a === document.activeElement)) mal("la flecha no baja a los resultados");
        await p.keyboard.press("ArrowUp");
        if (!await campo.evaluate(x => x === document.activeElement)) mal("la flecha no vuelve a la barra");
        await accesible(".cab-lista:not([hidden])");
      };
      const guarapo = async () => {
        if (f === "estafa/" || f === "asistente/") { await p.waitForURL(/asistente\/$/, { timeout: 8000 }).catch(() => {}); await p.locator("#asistente .suya", { hasText: "ps6" }).waitFor({ timeout: 8000 }).catch(() => mal("Guarapo no recibe la pregunta")); }
        else await p.locator("#oc2-asistente dialog .suya", { hasText: "ps6" }).waitFor({ timeout: 8000 }).catch(() => mal("Guarapo no recibe la pregunta"));
        if (/pregunta=/.test(p.url())) mal("la pregunta se queda en la dirección");
      };
      await entrar();
      if (w >= 1000) {
        if (await p.locator("#cab-abrir").isVisible() || await p.locator("#cab-lupa").isVisible()) mal("se ven los botones de celular");
        const ve = await p.locator(".cab-nav a").evaluateAll(l => l.filter(a => a.checkVisibility()).map(a => a.textContent).join());
        if (ve !== "Artículos,Herramientas,Por dentro,OC2 Tech Hub,YouTube,Sobre") mal(`las secciones a la vista son: ${ve}`);
        const campo = p.locator("#cab-pregunta"), caja = p.locator(".cab-buscar .cab-lista");
        if (!await campo.isVisible() || await campo.getAttribute("placeholder") !== "Buscar en OC²Tech") mal("la barra de búsqueda no está a la vista");
        await campo.click(); await resultados(campo, caja);
        await p.keyboard.press("Escape"); if (await caja.isVisible()) mal("Escape no cierra los resultados");
        await campo.fill("ps6"); await caja.locator("a").first().waitFor(); await p.mouse.click(3, 500); if (await caja.isVisible()) mal("tocar fuera no cierra los resultados");
        await entrar(); await campo.fill("ps6"); await p.keyboard.press("Enter"); await guarapo();
        return;
      }
      const menu = p.locator(".cab-menu"), abre = async () => { await p.locator("#cab-abrir").click(); await menu.waitFor({ timeout: 5000 }); }, cerrado = async como => { await menu.waitFor({ state: "hidden", timeout: 4000 }).catch(() => mal(`el menú no se cierra con ${como}`)); await p.waitForTimeout(80); if (!sigue()) { mal(`${como} saca de la página`); await entrar(); } };
      const orden = await p.evaluate(() => ["#cab-abrir", ".cab-logo", "#cab-lupa"].map(s => document.querySelector(s).getBoundingClientRect()).every((r, i, l) => r.height >= 44 && r.width >= 44 && r.top >= 0 && r.bottom <= 57 && (!i || r.left >= l[i - 1].right)));
      if (!orden) mal("la fila no es: 3 rayitas, logo y lupa");
      await abre();
      const l = await menu.locator("a").evaluateAll(l => l.map(a => [a.textContent, a.href, a.getBoundingClientRect().height])), van = l.map(x => x[1].replace(base, "").replace(/^index\.html/, ""));
      for (const x of ["", "articulos/", "herramientas/", "#por-dentro", "hub/", "hub/servicios/", "hub/my-craft-house/", "https://www.youtube.com/@oc2tech-z7y", "sobre.html", ...filtros.map(x => `articulos/#articulos-${x}`), ...DE_LA_APP.filter(d => !/^(herramientas|asistente)\/$/.test(d))]) if (!van.includes(x)) mal(`al menú le falta ${x || "Inicio"}`);
      for (const [t, h, alto] of l) { if (alto < 43.5) mal(`«${t}» mide menos de 44 píxeles en el menú`); if (h.startsWith(base) && !archivoDe(h)) mal(`el menú lleva a ${h}, que no existe`); }
      await accesible(".cab-menu");
      await menu.locator(".cab-x").click(); await cerrado("la X");
      await abre(); await p.mouse.click(w - 12, 500); await cerrado("tocar fuera");
      await p.locator("#cab-abrir").focus(); await p.keyboard.press("Enter"); await menu.waitFor({ timeout: 5000 }).catch(() => mal("el menú no abre con el teclado"));
      for (let i = 0; i < 30; i++) await p.keyboard.press("Tab");
      if (!await p.evaluate(() => { const a = document.activeElement; return a === document.body || !!a.closest(".cab-menu"); })) mal("el teclado se sale del menú abierto");
      await p.keyboard.press("Escape"); await cerrado("Escape");
      if (!await p.evaluate(() => document.activeElement.id === "cab-abrir")) mal("al cerrar, el teclado no vuelve al botón");
      await abre(); await p.goBack().catch(() => {}); await cerrado("el botón de atrás");
      /* Después de abrir y cerrar, un solo «atrás» sale de la página; y al ir a otra desde el menú, un solo «atrás» vuelve */
      await abre(); await menu.locator("a", { hasText: "Sobre" }).click(); await p.waitForURL(/sobre\.html/, { timeout: 8000 });
      await p.goBack(); if (!sigue()) mal("desde otra página, «atrás» no vuelve con un solo toque");
      await entrar();
      const lupa = p.locator("#cab-lupa"), busca = p.locator(".cab-busca"), campo = busca.locator("input");
      await lupa.click(); await busca.waitFor();
      if (await campo.getAttribute("placeholder") !== "Buscar en OC²Tech" || !await campo.evaluate(x => x === document.activeElement)) mal("la lupa no abre la barra lista para escribir");
      await resultados(campo, busca.locator(".cab-lista"));
      await p.goBack().catch(() => {}); await busca.waitFor({ state: "hidden", timeout: 4000 }).catch(() => mal("la búsqueda no se cierra con el botón de atrás"));
      if (!sigue()) mal("en la búsqueda, «atrás» saca de la página");
      await lupa.click(); await campo.fill("ps6"); await busca.locator('a[href*="articulos/ps6"]').first().waitFor({ timeout: 8000 });
      await busca.locator(".cab-guarapo").click(); await guarapo();
    } catch (e) { mal(`la prueba se detuvo: ${e.message.split("\n")[0]}`); }
    finally { await c.close(); }
  };
  const cola = [...casos];
  await Promise.all(Array.from({ length: 4 }, async () => { while (cola.length) await uno(...cola.shift()); }));
  console.log(`Cabecera: ${casos.length} pruebas en ${PAGINAS.length} páginas`);
}
/* ---------- Fondos de la portada: en pantallas angostas cada pieza cabe entera en el hueco de su sección ---------- */
async function fondos(nav, base) {
  const g = "Fondos", PIEZAS = ["procesador", "grafica", "telefono", "televisor", "camara"];
  const casos = [430, 480, 600, 700, 719].flatMap(w => ["light", "dark"].map(t => [w, t])), cola = [...casos];
  const uno = async (w, tema) => {
    const c = await nav.newContext({ serviceWorkers: "block", viewport: { width: w, height: 900 }, colorScheme: tema }), p = await c.newPage();
    try {
      await p.addInitScript(() => {
        /* Un reloj parejo: si el equipo de GitHub va a tirones, el fondo no se retira en plena prueba */
        const pedir = window.requestAnimationFrame.bind(window); let real = 0, falso = 0;
        window.requestAnimationFrame = f => pedir(h => { if (h !== real) { real = h; falso += 16.7; } f(falso); });
        /* Se apunta dónde cae el dibujo de cada cuadro, sin contar el borde transparente de la imagen */
        const dibujar = CanvasRenderingContext2D.prototype.drawImage, cajas = new WeakMap();
        window.__piezas = [];
        const caja = (im, sx, sy, cw, ch) => {
          if (!cajas.has(im)) cajas.set(im, {});
          const k = sx + "," + sy, m = cajas.get(im);
          if (m[k]) return m[k];
          const l = document.createElement("canvas"); l.width = cw; l.height = ch;
          const x = l.getContext("2d", { willReadFrequently: true }); dibujar.call(x, im, sx, sy, cw, ch, 0, 0, cw, ch);
          const d = x.getImageData(0, 0, cw, ch).data, z = [];
          /* La silueta: primer y último punto visible de cada fila */
          for (let j = 0; j < ch; j++) { let a = -1, b = -1; for (let i = 0; i < cw; i++) if (d[(j * cw + i) * 4 + 3] > 8) { if (a < 0) a = i; b = i + 1; } if (a >= 0) z.push([a / cw, j / ch], [b / cw, (j + 1) / ch]); }
          return m[k] = z;
        };
        CanvasRenderingContext2D.prototype.drawImage = function (im, ...a) {
          const el = this.canvas.closest && this.canvas.closest("[data-hueco]");
          if (el && a.length === 8 && im.width >= 2400) {
            const [sx, sy, cw, ch, x, y, w, h] = a, t = this.getTransform(), e = this.canvas.width / this.canvas.clientWidth;
            const Y = caja(im, sx, sy, cw, ch).map(([u, v]) => (t.b * (x + u * w) + t.d * (y + v * h) + t.f) / e), s = el.getBoundingClientRect(), hueco = parseFloat(getComputedStyle(el).paddingBottom);
            window.__piezas.push([el.dataset.fondo, Math.max(...Y) - s.bottom, s.bottom - hueco - Math.min(...Y), Math.max(...Y) - Math.min(...Y), hueco]);
          }
          return dibujar.call(this, im, ...a);
        };
      });
      await p.goto(base + "index.html", { waitUntil: "load" });
      await p.addStyleTag({ content: "html { scroll-behavior: auto !important }" });
      for (const n of PIEZAS) {
        const vista = async () => p.evaluate(n => window.__piezas.some(x => x[0] === n), n);
        for (let vuelta = 0; vuelta < 6 && !await vista(); vuelta++) {   /* hasta que la pieza baje */
          await p.evaluate(async n => {
            const s = document.querySelector(`[data-hueco][data-fondo="${n}"]`), dos = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
            for (let k = 0; k <= 14; k++) { scrollTo(0, s.getBoundingClientRect().bottom + scrollY - 1140 + k * 80); await dos(); }
          }, n);
          if (!await vista()) await p.waitForTimeout(400);
        }
      }
      /* Una vuelta más con las piezas ya bajadas, para verlas en todo su recorrido */
      const z = await p.evaluate(async PIEZAS => {
        for (const n of PIEZAS) {
          const s = document.querySelector(`[data-hueco][data-fondo="${n}"]`), y = s.getBoundingClientRect().bottom + scrollY - 1140;
          for (let k = 0; k <= 28; k++) { scrollTo(0, y + k * 40); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); }
        }
        return window.__piezas;
      }, PIEZAS);
      for (const n of PIEZAS) {
        const m = z.filter(x => x[0] === n), abajo = Math.max(...m.map(x => x[1])), arriba = Math.max(...m.map(x => x[2]));
        if (!m.length) fallo(g, `${n} no se ve a ${w} px (${tema})`);
        else if (abajo > .5 || arriba > .5) fallo(g, `${n} no cabe en su hueco de ${m[0][4]} px a ${w} px (${tema}): mide ${Math.round(Math.max(...m.map(x => x[3])))} y se sale ${Math.round(Math.max(abajo, arriba))}`);
      }
    } catch (e) { fallo(g, `a ${w} px (${tema}) la prueba se detuvo: ${e.message.split("\n")[0]}`); }
    finally { await c.close(); }
  };
  await Promise.all([1, 2, 3].map(async () => { while (cola.length) await uno(...cola.shift()); }));
  console.log(`Fondos: ${PIEZAS.length} piezas en ${casos.length} pantallas`);
}
async function navegador() {
  const { chromium } = pedir("playwright"), axe = readFileSync(path.join(HERRAMIENTAS, "axe-core/axe.min.js"), "utf8");
  const s = await servidor(), base = `http://127.0.0.1:${s.address().port}/`, nav = await chromium.launch();
  const lista = paginas.filter(f => f.includes(opcion("solo"))), cola = lista.flatMap(f => [360, 390, 600, 1366].map(w => [f, w]));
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
  if (!opcion("solo") || "asistente".includes(opcion("solo"))) { await personaje(nav, base); await sinTapar(nav, base); }
  if (!opcion("solo") || "articulos/".includes(opcion("solo"))) await articulosYCompartir(nav, base);
  if (!opcion("solo") || "cabecera".includes(opcion("solo"))) await cabeceras(nav, base, axe);
  if (!opcion("solo") || "index.html".includes(opcion("solo"))) await fondos(nav, base);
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

/* ---------- La aplicación: que se instale, que abra sin conexión, que no deje datos viejos y que lo compartido no salga ---------- */
async function aplicacion() {
  const g = "Aplicación", m = JSON.parse(leer("app/oc2tech.webmanifest")), { chromium } = pedir("playwright"), mal = t => fallo(g, t);
  /* Un servidor que se puede apagar, que publica cambios y que apunta todo lo que le llega */
  const cambios = new Map(), pedidos = [], conexiones = new Set();
  const s = createServer((q, r) => {
    let cuerpo = "";
    q.on("data", d => { cuerpo += d; });
    q.on("end", () => {
      pedidos.push({ metodo: q.method, todo: decodeURIComponent(q.url) + JSON.stringify(q.headers) + cuerpo });
      const u = q.url.split("?")[0], f = q.method === "GET" && archivoDe("http://x" + u);
      if (!f) { r.writeHead(q.method === "GET" ? 404 : 405); return r.end(); }
      /* Como GitHub Pages: el navegador puede reusar un archivo 10 minutos sin preguntar */
      r.writeHead(200, { "content-type": TIPOS[f.split(".").pop()] || "application/octet-stream", "cache-control": "max-age=600" });
      r.end(cambios.has(f) ? cambios.get(f) : readFileSync(path.join(RAIZ, f)));
    });
  });
  s.on("connection", c => { conexiones.add(c); c.on("close", () => conexiones.delete(c)); });
  const encender = puerto => new Promise(ok => s.listen(puerto, "127.0.0.1", ok));
  const apagar = () => new Promise(ok => { s.close(ok); conexiones.forEach(c => c.destroy()); });
  await encender(0);
  const puerto = s.address().port, base = `http://127.0.0.1:${puerto}/`, nav = await chromium.launch();
  const publicar = (f, t) => {
    cambios.set(f, t);
    const l = JSON.parse(cambios.get("app/lista.json") || leer("app/lista.json"));
    l.version = "prueba" + cambios.size; l.archivos["/" + f] = createHash("sha256").update(t).digest("hex").slice(0, 16);
    cambios.set("app/lista.json", JSON.stringify(l));
  };
  try {
    const c = await nav.newContext({ viewport: { width: 390, height: 800 } }), p = await c.newPage();
    const errores = []; p.on("pageerror", e => errores.push(e.message));
    p.on("requestfailed", r => r.url().startsWith(base) && errores.push(`no llegó ${r.url().replace(base, "")}`));
    const estado = () => p.evaluate(async () => { for (const n of await caches.keys()) { const r = await (await caches.open(n)).match("/app/estado-de-la-copia"); if (r) return r.json(); } return null; });
    const esperar = async (que, bien) => { for (let i = 0; i < 80; i++) { if (bien(await estado())) return true; await espera(.5); } mal(que); return false; };

    const compartir = async (cuando, n) => {
      const secreto = `mensajesecreto${n} su paquete está retenido, pague en https://pagos${n}.example/x`;
      await p.goto(base + "herramientas/", { waitUntil: "load" });
      pedidos.length = 0;
      await p.evaluate(([a, t]) => { const f = document.createElement("form"); f.method = "post"; f.enctype = "multipart/form-data"; f.action = a; const i = document.createElement("textarea"); i.name = "text"; i.value = t; f.append(i); document.body.append(f); f.submit(); }, [m.share_target.action, secreto]);
      await p.waitForURL(/estafa\/$/, { timeout: 15000 }).catch(() => {});
      await p.waitForTimeout(800);
      if (await p.evaluate(() => (document.querySelector("#texto") || {}).value).catch(() => "") !== secreto) mal(`${cuando}: el texto compartido no llega a estafa/`);
      if (pedidos.some(x => x.metodo !== "GET" || x.todo.includes("secreto" + n))) mal(`${cuando}: el texto compartido SALIÓ hacia el servidor`);
      if (p.url().includes("secreto")) mal(`${cuando}: el texto compartido quedó en la dirección`);
      if (await p.evaluate(async () => { for (const n of await caches.keys()) for (const q of await (await caches.open(n)).keys()) if (/recibir/.test(q.url)) return true; return JSON.stringify(localStorage).includes("secreto"); })) mal(`${cuando}: el texto compartido quedó guardado`);
    };

    /* 1. Que se instale */
    for (const u of [m.start_url, ...m.shortcuts.map(x => x.url)]) if (!archivoDe(SITIO.slice(0, -1) + u)) mal(`el manifiesto abre ${u}, que no existe`);
    if (m.share_target.method !== "POST" || !leer("sw.js").includes(`"${m.share_target.action}"`)) mal("lo compartido desde Android ya no va por POST a sw.js");
    for (const d of DE_LA_APP) { const h = leer(d + "index.html"); if (!h.includes("app/oc2tech.webmanifest") || !h.includes("app/app.js")) mal(`${d} no carga la aplicación`); }
    await p.goto(base + "herramientas/", { waitUntil: "load" });
    const cdp = await c.newCDPSession(p);
    for (const e of (await cdp.send("Page.getInstallabilityErrors")).installabilityErrors) if (e.errorId !== "in-incognito") mal(`no se puede instalar: ${e.errorId}`);
    const man = await cdp.send("Page.getAppManifest");
    for (const e of man.errors) mal(`manifiesto: ${e.message}`);
    /* Si lo apagaron a propósito en sw.js, solo queda probar que lo compartido no salga */
    if (leer("sw.js").includes("const SIN_CONEXION = false;")) {
      await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(500);
      await compartir("Compartir con el modo sin conexión apagado", 0);
      return console.log("Aplicación: el modo sin conexión está APAGADO en sw.js");
    }
    if (!await esperar("la copia para usar sin conexión no se completó", e => e)) return;

    /* 2. Que funcione sin conexión, con el servidor apagado de verdad */
    const sinRed = async d => {
      errores.length = 0;
      await p.goto(base + d, { waitUntil: "load", timeout: 30000 });
      await p.waitForTimeout(800);
      const r = await p.evaluate(() => ({ h1: (document.querySelector("h1") || {}).textContent || "", copia: document.documentElement.dataset.copia, aviso: (document.querySelector(".aviso-app") || {}).textContent || "", letras: ["Outfit", "IBM Plex Sans"].filter(n => ![...document.fonts].some(f => f.family.replace(/"/g, "") === n && f.status === "loaded")), rotas: [...document.images].filter(i => i.complete && i.currentSrc && !i.naturalWidth).map(i => i.currentSrc) }));
      if (!r.copia || !r.h1) mal(`${d} no abre sin conexión`);
      if (!r.aviso.includes("Sin conexión") && !r.aviso.includes("no responde")) mal(`${d} no avisa que es la copia`);
      if (r.letras.length) mal(`${d} sin conexión no carga la letra ${r.letras.join(" ni ")}`);
      r.rotas.forEach(x => mal(`${d} sin conexión: falta ${x.replace(base, "")}`));
      errores.forEach(e => mal(`${d} sin conexión: ${e.slice(0, 160)}`));
    };
    await apagar();
    await cdp.send("Network.clearBrowserCache"); /* que no tape un hueco de la copia */
    for (const d of DE_LA_APP) await sinRed(d);
    const contesta = await p.evaluate(async () => { const r = await fetch("/asistente/indice.json"); return r.ok && (await r.json()).trozos.length; }).catch(() => 0);
    if (!contesta) mal("el asistente no tiene su índice sin conexión");
    for (const d of ["estafa/", "televisores/"]) { /* la cabecera sin conexión: menú y búsqueda */
      await p.goto(base + d, { waitUntil: "load" });
      await p.locator("#cab-abrir").click(); await p.locator(".cab-menu").waitFor({ timeout: 5000 }).catch(() => mal(`${d} sin conexión: el menú no abre`));
      await p.keyboard.press("Escape"); await p.waitForTimeout(300);
      await p.locator("#cab-lupa").click(); await p.locator(".cab-busca input").fill("cargador");
      await p.locator('.cab-busca a[href*="/carga/"]').first().waitFor({ timeout: 8000 }).catch(() => mal(`${d} sin conexión: la búsqueda no da resultados`));
    }
    await p.goto(base + "articulos/cables-usb-c.html").catch(() => {});
    if (!/necesita internet/.test(await p.title())) mal("un artículo sin conexión no enseña el aviso");

    /* 3. Que no queden datos viejos: con internet, lo nuevo sale a la primera; después también en la copia */
    await encender(puerto);
    publicar("televisores/catalogo.js", leer("televisores/catalogo.js") + "\nwindow.__publicado = 1;");
    await p.goto(base + "televisores/", { waitUntil: "load" });
    if (await p.evaluate(() => window.__publicado) !== 1) mal("con internet se vio un catálogo viejo después de publicar");
    if (await esperar("la copia no se puso al día después de publicar", e => e && e.version === "prueba1")) {
      await apagar();
      await sinRed("televisores/");
      if (await p.evaluate(() => window.__publicado) !== 1) mal("la copia sin conexión quedó con el catálogo viejo");
      if ((await p.evaluate(() => caches.keys())).length !== 1) mal("quedaron copias viejas guardadas");
      await encender(puerto);
    }

    /* 4. Lo compartido no sale del teléfono, ni con el modo sin conexión apagado */
    await compartir("Compartir", 1);

    /* 5. El interruptor: false en sw.js borra la copia y la página sigue abriendo */
    const sw = leer("sw.js").replace("const SIN_CONEXION = true;", "const SIN_CONEXION = false;");
    if (!/const SIN_CONEXION = (true|false);/.test(sw)) mal("sw.js no tiene el interruptor SIN_CONEXION");
    cambios.set("sw.js", sw);
    await p.goto(base + "herramientas/", { waitUntil: "load" });
    if (await esperar("al apagar el modo sin conexión la copia no se borra", e => !e)) {
      await p.goto(base + "armador/", { waitUntil: "load" });
      if (await p.evaluate(async () => (await caches.keys()).length)) mal("apagado, volvió a guardar una copia");
      await compartir("Compartir con el modo sin conexión apagado", 2);
    }
    console.log(`Aplicación: ${DE_LA_APP.length} páginas sin conexión, publicación, compartir e interruptor`);
  } catch (e) { mal(`la prueba se detuvo: ${e.message.split("\n")[0]}`); }
  finally { await nav.close(); s.close(); conexiones.forEach(x => x.destroy()); }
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
  for (let i = 0; i < 4 && !igual; i++) { if (i) await espera(90); igual = (await pide(SITIO + "?v=" + Date.now())).texto === leer("index.html") && (await pide(SITIO + "asistente/indice.json?v=" + Date.now())).texto === leer("asistente/indice.json") && (await pide(SITIO + "app/lista.json?v=" + Date.now())).texto === leer("app/lista.json"); }
  if (!igual) fallo("La página en vivo", "Lo que se ve no es lo último que se subió: GitHub Pages no lo publicó");
  /* La aplicación: cada archivo en vivo tiene que ser el de la lista. Si no, los equipos guardarían datos viejos */
  if (igual) {
    const lista = await pide(SITIO + "app/lista.json?v=" + Date.now());
    if (lista.texto !== leer("app/lista.json")) fallo("Aplicación", "app/lista.json en vivo no es la última");
    else {
      const cola = Object.entries(JSON.parse(lista.texto).archivos);
      await Promise.all(Array.from({ length: 8 }, async () => { while (cola.length) {
        const [u, h] = cola.shift(); let bien = false;
        for (let i = 0; i < 2 && !bien; i++) try { const r = await fetch(SITIO.slice(0, -1) + u, { headers: { ...AGENTE, accept: "*/*" }, signal: AbortSignal.timeout(25000) }); bien = r.ok && createHash("sha256").update(Buffer.from(await r.arrayBuffer())).digest("hex").slice(0, 16) === h; } catch { /* otra vez */ }
        if (!bien) fallo("Aplicación", `${u} en vivo no coincide con app/lista.json`);
      } }));
    }
    if ((await pide(SITIO + "sw.js?v=" + Date.now())).texto !== leer("sw.js")) fallo("Aplicación", "sw.js en vivo no es el último");
    if ((await pide(SITIO + "app/oc2tech.webmanifest")).estado !== 200) fallo("Aplicación", "el manifiesto no abre: no se puede instalar");
  }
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

if (orden === "codigo") { ponerCabecera(true).mal.forEach(t => fallo("Cabecera", t)); paginas.forEach(etiquetas); lugares(); calendario(); especial(); serie(); palabras(); await Promise.all([programas(), navegador()]); await aplicacion(); }
else if (orden === "aplicacion") await aplicacion();
else if (orden === "vivo") await vivo();
else if (orden === "semanal") { await enlacesExternos(); await velocidad(); }
else { console.error("Uso: node datos/vigilante.mjs codigo|aplicacion|vivo|semanal"); process.exit(2); }
terminar();

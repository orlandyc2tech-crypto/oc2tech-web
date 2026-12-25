/* Historial de precios. Vive en datos/historial-precios.csv: una fila por cada precio visto. Solo se agrega; nunca se borra ni se corrige una fila vieja.
     node datos/historial.mjs revisar            cada precio de las herramientas tiene su fila al día, y no falta ninguna fila anterior
     node datos/historial.mjs anotar filas.csv   agrega filas (o por la entrada estándar: ... anotar -)
     node datos/historial.mjs faltan             escribe las filas que faltan, listas para completar la tienda y pasarlas a «anotar»

   Cada fila que se anota, sin encabezado:
     visto,herramienta,id,version,tipo,precio,precio_alto,tienda,via,nota
     visto        día en que se vio, 2027-01-02
     herramienta  televisores, telefonos, laptops, actualizar o armador: el archivo donde está el precio
     version      pulgadas del televisor o GB del teléfono; vacío en lo demás
     tipo         visto (precio en una tienda), rebaja (la «oferta» de un teléfono) o lista (precio oficial)
     precio_alto  solo si la página muestra un rango; si no, vacío
     tienda       la que vende: Amazon, Best Buy, Newegg, Samsung.com... Nunca el medio que lo publicó
     via          de dónde se leyó: «directo» si fue en la tienda, o el nombre del medio
     nota         opcional. Si empieza por «en duda», la fila se guarda pero la página puede mostrar otro precio
   Un precio que se revisa y no cambió también se anota, con la fecha nueva. Lo estimado no se anota: no es un precio visto. */
import { readFileSync, appendFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";
import vm from "node:vm";

const RAIZ = fileURLToPath(new URL("../", import.meta.url)), ARCHIVO = "datos/historial-precios.csv";
const COLUMNAS = ["visto", "anotado", "herramienta", "id", "modelo", "version", "tipo", "precio", "precio_alto", "tienda", "via", "nota"];
const PIDE = COLUMNAS.filter(c => c !== "anotado" && c !== "modelo");
const HOY = new Date().toLocaleDateString("en-CA", { timeZone: "America/New_York" });
const leer = f => readFileSync(path.join(RAIZ, f), "utf8");

const celda = v => { v = String(v ?? ""); return /[",\n]/.test(v) ? `"${v.replaceAll('"', '""')}"` : v; };
function partir(l) {
  const r = [""]; let dentro = false;
  for (let i = 0; i < l.length; i++) {
    if (l[i] === '"') { if (dentro && l[i + 1] === '"') { r[r.length - 1] += '"'; i++; } else dentro = !dentro; }
    else if (l[i] === "," && !dentro) r.push("");
    else r[r.length - 1] += l[i];
  }
  return r;
}
const lineas = t => t.split(/\r?\n/).filter(Boolean);
const filas = (t, cols) => lineas(t).map(l => { const v = partir(l); return Object.fromEntries(cols.map((c, i) => [c, (v[i] || "").trim()])); });

/* «24 dic», «3 y 24 dic» o «24 de diciembre» dan 2026-12-24. Vale la última fecha del texto; sin año, la más reciente que ya pasó */
const MES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
function fecha(t) {
  const m = [...String(t || "").matchAll(/(\d{1,2}) (?:de )?(ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic)[a-z]*(?: de (20\d\d))?/g)].pop();
  if (!m) return "";
  const dia = a => `${a}-${String(MES.indexOf(m[2]) + 1).padStart(2, "0")}-${m[1].padStart(2, "0")}`, este = +HOY.slice(0, 4);
  return m[3] ? dia(m[3]) : dia(este) <= HOY ? dia(este) : dia(este - 1);
}

/* Lo que muestran las herramientas. Recibe cómo leer cada archivo, para poder mirar también una versión anterior */
export function actuales(leer) {
  const w = {}, c = vm.createContext({ window: w }), r = [], nombres = {};
  for (const f of ["televisores/catalogo.js", "telefonos/catalogo.js", "laptops/datos.js", "armador/piezas.js", "actualizar/datos.js", "armador/precios.js"]) {
    const t = leer(f); if (t) vm.runInContext(t.replace(/^OC2\./m, "window.OC2."), c);
  }
  const pon = (herramienta, id, modelo, version, tipo, precio, alto, visto) => {
    if (precio) r.push({ herramienta, id, modelo, version: String(version || ""), tipo, precio: String(precio), precio_alto: alto && alto !== precio ? String(alto) : "", visto });
  };
  for (const p of w.TVS?.televisores || []) for (const [s, [, v, f]] of Object.entries(p.tam)) pon("televisores", p.id, p.n, s, "visto", v, 0, fecha(f));
  for (const p of w.TEL?.telefonos || []) {
    pon("telefonos", p.id, p.n, p.gb, "lista", p.precio, 0, "");
    if (p.oferta) pon("telefonos", p.id, p.n, p.gb, "rebaja", p.oferta.p, 0, fecha(p.oferta.t));
  }
  for (const p of w.LAP?.laptops || []) pon("laptops", p.id, p.n, "", "visto", p.visto.p, 0, fecha(p.visto.f));
  const mira = o => {
    if (!o || typeof o !== "object") return;
    if (o.id && o.n) nombres[o.id] ??= o.n;
    Object.values(o).forEach(mira);
  };
  mira(w.OC2?.piezas); mira(w.ACT);
  for (const [id, [b, a, f, , est]] of Object.entries(w.ACT?.precios || {})) if (!est) pon("actualizar", id, nombres[id] || id, "", "visto", b, a, fecha(f));
  for (const [id, [b, a, est]] of Object.entries(w.OC2?.precios || {})) if (!est) pon("armador", id, nombres[id] || id, "", "visto", b, a, "");
  return r;
}
const clave = f => [f.herramienta, f.id, f.version, f.tipo].join("|");
const igual = (p, f) => +f.precio === +p.precio && +(f.precio_alto || 0) === +(p.precio_alto || 0);

/* Precios de la página sin su fila: cuenta el último día anotado de cada modelo */
function sinFila() {
  const h = {};
  for (const f of filas(leer(ARCHIVO), COLUMNAS).slice(1)) if (!/^en duda/i.test(f.nota)) (h[clave(f)] ??= []).push(f);
  return actuales(leer).filter(p => {
    const l = h[clave(p)] || [], ultimo = l.map(f => f.visto).sort().pop();
    return !l.some(f => f.visto === ultimo && igual(p, f) && (!p.visto || p.visto === ultimo));
  });
}
const nombre = p => `${p.herramienta}: ${p.modelo}${p.version ? ` (${p.version})` : ""}, $${p.precio}${p.precio_alto ? ` a $${p.precio_alto}` : ""}${p.visto ? `, ${p.visto}` : ""}`;

function revisar() {
  const texto = leer(ARCHIVO), mal = [], hay = new Set(lineas(texto)), todas = filas(texto, COLUMNAS).slice(1);
  if (lineas(texto)[0] !== COLUMNAS.join(",")) mal.push(`falla el encabezado de ${ARCHIVO}`);
  todas.forEach((f, i) => { if (!/^\d{4}-\d\d-\d\d$/.test(f.visto) || !(+f.precio > 0) || !f.tienda) mal.push(`falla la fila ${i + 2}: fecha, precio o tienda`); });
  for (const ref of ["HEAD", "HEAD^1", "origin/main"]) {
    let antes;
    try { antes = execFileSync("git", ["show", `${ref}:${ARCHIVO}`], { cwd: RAIZ, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], maxBuffer: 1e8 }); } catch { continue; }
    const n = lineas(antes).filter(l => !hay.has(l)).length;
    if (n) { mal.push(`falla: no están ${n} filas que sí están en ${ref}. El historial solo crece: traigan main o recuperen esas filas`); break; }
  }
  const s = sinFila();
  for (const p of s) mal.push(`falla, sin anotar en el historial: ${nombre(p)}`);
  if (s.length) mal.push("Para anotarlos: node datos/historial.mjs faltan");
  console.log(mal.length ? "FALLA el historial de precios\n  " + mal.join("\n  ") : `Historial de precios: ${todas.length} filas, todo lo que muestra la página está anotado`);
  return mal.length ? 1 : 0;
}

function anotar(origen) {
  const nuevas = filas(readFileSync(!origen || origen === "-" ? 0 : origen, "utf8"), PIDE), hoy = actuales(leer), mal = [], salida = [];
  const marca = f => [f.visto, clave(f), f.precio, f.precio_alto, f.tienda].join("|"), viejas = new Set(filas(leer(ARCHIVO), COLUMNAS).map(marca));
  nuevas.forEach((f, i) => {
    const p = hoy.find(x => x.herramienta === f.herramienta && x.id === f.id), e = [];
    if (!p) e.push(`no existe ${f.herramienta}/${f.id}`);
    if (!/^\d{4}-\d\d-\d\d$/.test(f.visto) || f.visto > HOY) e.push("la fecha va como 2027-01-02 y no puede ser futura");
    if (!["visto", "rebaja", "lista"].includes(f.tipo)) e.push("el tipo es visto, rebaja o lista");
    if (!(+f.precio > 0) || (f.precio_alto && !(+f.precio_alto > +f.precio))) e.push("el precio no es válido");
    if (!f.tienda || !f.via) e.push("falta la tienda o de dónde se leyó");
    if (e.length) return mal.push(`fila ${i + 1}: ${e.join("; ")}`);
    if (viejas.has(marca(f))) return;
    viejas.add(marca(f));
    salida.push(COLUMNAS.map(c => celda(c === "anotado" ? HOY : c === "modelo" ? p.modelo : f[c])).join(","));
  });
  if (mal.length) { console.error("No se anotó nada.\n  " + mal.join("\n  ")); return 1; }
  if (salida.length) appendFileSync(path.join(RAIZ, ARCHIVO), (leer(ARCHIVO).endsWith("\n") ? "" : "\n") + salida.join("\n") + "\n");
  console.log(`${salida.length} filas agregadas, ${nuevas.length - salida.length} ya estaban`);
  return 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [orden, origen] = process.argv.slice(2);
  if (orden === "revisar") process.exitCode = revisar();
  else if (orden === "anotar") process.exitCode = anotar(origen);
  else if (orden === "faltan") for (const p of sinFila()) console.log(PIDE.map(c => celda(c === "visto" ? p.visto || HOY : p[c])).join(","));
  else { console.error("Uso: node datos/historial.mjs revisar | anotar filas.csv | faltan"); process.exitCode = 2; }
}

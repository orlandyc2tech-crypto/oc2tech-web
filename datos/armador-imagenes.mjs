/* Catálogo del armador: revisa las piezas y dibuja las imágenes que falten.
     node datos/armador-imagenes.mjs revisar          datos, precio, medidas de gráfica e imagen de cada pieza (sin navegador)
     HERRAMIENTAS=/ruta/node_modules node datos/armador-imagenes.mjs crear [id id...]
   «crear» dibuja en armador/img/ solo las que faltan, o las que se nombren. Los gabinetes
   nuevos necesitan además su forma en CAJA (modelos3d.js) y se dibujan igual.
   Pasos para agregar un grupo de piezas: armador/LEEME.md. */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import path from "node:path";
import vm from "node:vm";

const RAIZ = fileURLToPath(new URL("../", import.meta.url)), IMG = path.join(RAIZ, "armador/img");
const [orden, ...pedidas] = process.argv.slice(2);
const leer = f => readFileSync(path.join(RAIZ, f), "utf8"), w = {};
const c = vm.createContext({ window: w });
for (const f of ["armador/piezas.js", "actualizar/datos.js", "armador/precios.js"]) vm.runInContext(f.endsWith("precios.js") ? leer(f).replace(/^OC2\./m, "window.OC2.") : leer(f), c);
const D = w.OC2, precios = { ...w.ACT.precios, ...D.precios }, todas = Object.entries(D.piezas).flatMap(([k, l]) => l.map(p => [k, p]));

const PIDE = {
  cpu: ["socket", "nuc", "hil", "ghz", "w", "igpu", "stock", "fam", "ram"], placa: ["socket", "chip", "ff", "ram", "slots", "max", "m2", "sata", "wifi"],
  ram: ["tipo", "gb", "mod", "mhz", "cl"], gpu: ["marca", "chip", "vram", "mm", "w", "psu", "res", "fans"], ssd: ["tb", "gen", "tipo"], ssd2: ["tb", "tipo"],
  caja: ["ff", "gpu", "alt", "psu", "psuMm", "rad", "bah", "fans", "tam"], disipador: ["tipo", "cap"], fuente: ["w", "ff", "mm", "h", "p8", "ef"], vent: ["cant", "mm"], so: ["lic"], monitor: ["res", "hz"]
};
const SIN_PRECIO = ["flare128d5"]; /* a propósito: explicado en precios.js */
const mal = [], vistos = new Set(), modelos = leer("armador/modelos3d.js");
for (const [k, p] of todas) {
  if (!/^[a-z0-9]+$/.test(p.id)) mal.push(`${p.id}: el id solo lleva letras minúsculas y números`);
  if (vistos.has(p.id)) mal.push(`${p.id}: id repetido`); vistos.add(p.id);
  for (const q of ["n", "costo", ...PIDE[k]]) if (p[q] === undefined) mal.push(`${p.id}: falta ${q}`);
  if (k === "gpu" && p.h && !p.adapt && p.adapt !== null) mal.push(`${p.id}: falta adapt (cables de 8 pines que usa el adaptador; null si el fabricante no lo dice)`);
  if (k === "gpu" && !p.h && p.p8 === undefined) mal.push(`${p.id}: falta p8 o h`);
  if (k === "gpu" && !new RegExp(`\\b${p.id}: \\[`).test(modelos)) mal.push(`${p.id}: falta su grosor y alto en GR (modelos3d.js)`);
  if (k === "caja" && !new RegExp(`\\b${p.id}: \\{`).test(modelos)) mal.push(`${p.id}: falta su forma en CAJA (modelos3d.js)`);
  if (!precios[p.id] && !precios[p.id.replace(/^x2/, "")] && !SIN_PRECIO.includes(p.id)) mal.push(`${p.id}: sin precio en precios.js`);
}

if (orden === "revisar") {
  for (const [, p] of todas) if (!existsSync(path.join(IMG, p.id + ".webp"))) mal.push(`${p.id}: sin imagen`);
  console.log(mal.length ? "FALLA\n  " + mal.join("\n  ") : `Bien: ${todas.length} piezas completas`);
  process.exit(mal.length ? 1 : 0);
}
if (orden !== "crear") { console.error("Uso: node datos/armador-imagenes.mjs revisar | crear [id...]"); process.exit(2); }
if (mal.length) { console.error("Corrijan esto primero:\n  " + mal.join("\n  ")); process.exit(1); }

const faltan = todas.filter(([, p]) => pedidas.length ? pedidas.includes(p.id) : !existsSync(path.join(IMG, p.id + ".webp")));
const { chromium } = createRequire(path.join(process.env.HERRAMIENTAS || path.join(RAIZ, "node_modules"), "x.js"))("playwright");
const nav = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }), pag = await nav.newPage();
const HTML = `<!doctype html><meta charset="utf-8"><canvas id="c"></canvas><script src="/armador/piezas.js"></script><script type="module">
import * as T from "/lib/three/three-oc2.min.js"; import * as M from "/armador/modelos3d.js";
const r = new T.WebGLRenderer({ canvas: c, antialias: true, alpha: true }); r.setSize(300, 225, false); r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.15;
const e = new T.PMREMGenerator(r).fromScene(new T.RoomEnvironment(), .04).texture;
window.foto = (cat, id) => {
  const s = new T.Scene(); s.environment = e; s.environmentIntensity = .9;
  const k = new T.DirectionalLight(0xffffff, 2.6); k.position.set(300, 500, 600); s.add(k); const q = new T.DirectionalLight(0x6da0ff, 1.6); q.position.set(-500, 200, -300); s.add(q);
  const g = new T.Group(); g.add(M.suelta(cat, OC2.piezas[cat].find(p => p.id === id))); s.add(g);
  const b = new T.Box3().setFromObject(g), o = b.getCenter(new T.Vector3()), cam = new T.PerspectiveCamera(24, 4 / 3, 1, 9000);
  const d = new T.Vector3(...({ caja: [1, .42, 1], fuente: [.6, .5, 1], placa: [.35, .12, 1] }[cat] || [.55, .32, 1])).normalize();
  for (let D = 100; D < 5000; D *= 1.03) { /* se aleja hasta que las ocho esquinas entran en el cuadro */
    cam.position.copy(o).addScaledVector(d, D); cam.lookAt(o); cam.updateMatrixWorld(); cam.updateProjectionMatrix(); let m = 0;
    for (let i = 0; i < 8; i++) { const v = new T.Vector3(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).project(cam); m = Math.max(m, Math.abs(v.x), Math.abs(v.y)); }
    if (m < .97) break;
  }
  r.render(s, cam); return c.toDataURL("image/webp", .86);
}; window.lista = 1;
</script>`;
await pag.route("**/*", x => {
  const f = new URL(x.request().url()).pathname; if (f === "/") return x.fulfill({ contentType: "text/html", body: HTML });
  return existsSync(path.join(RAIZ, f)) ? x.fulfill({ contentType: f.endsWith(".js") ? "text/javascript" : "application/octet-stream", body: readFileSync(path.join(RAIZ, f)) }) : x.fulfill({ status: 404, body: "" });
});
await pag.goto("http://armador.test/"); await pag.waitForFunction("window.lista");
for (const [k, p] of faltan) { writeFileSync(path.join(IMG, p.id + ".webp"), Buffer.from((await pag.evaluate(([a, b]) => foto(a, b), [k, p.id])).split(",")[1], "base64")); console.log("imagen", p.id); }
await nav.close();

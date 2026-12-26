/* Crea app/lista.json: los archivos que la aplicación guarda para abrir sin internet, con la huella de cada uno.
   Lo corre solo asistente/crear-indice.js en cada publicación. También se puede correr aparte:
     node app/crear-lista.js             la crea otra vez
     node app/crear-lista.js --revisar   no escribe; termina con error si quedó vieja */
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), ".."), SALIDA = join(RAIZ, "app/lista.json");
/* Las 9 herramientas, el asistente y lo que comparten. Una herramienta nueva se agrega aquí */
export const PAGINAS = ["herramientas", "televisores", "telefonos", "laptops", "armador", "internet", "carga", "actualizar", "estafa", "primer-dia", "asistente"];
const DENTRO = [...PAGINAS.map(p => p + "/"), "cabecera/", "img/herramientas/", "letras/", "lib/three/"];
const SUELTOS = ["estilo.css", "img/perfil.webp", "app/app.js", "app/sin-conexion.html", "js/fondo.js", "js/guardado.js"];
/* Las animaciones de Guarapo no se copian: sin internet se ve su imagen fija */
const FUERA = /^asistente\/guarapo\/(?!fijo)|(^|\/)(ficha\.json|crear-indice\.js|probar\.js|poner\.js|LICENSE)$|\.(md|txt)$/;

export function lista() {
  const todos = execFileSync("git", ["ls-files", "-co", "--exclude-standard"], { cwd: RAIZ, encoding: "utf8" }).trim().split("\n");
  const archivos = {}, total = createHash("sha256");
  for (const f of [...new Set(todos)].sort()) {
    if (!(SUELTOS.includes(f) || DENTRO.some(d => f.startsWith(d))) || FUERA.test(f) || !existsSync(join(RAIZ, f))) continue;
    if (f.endsWith(".webp") && existsSync(join(RAIZ, f.replace(/\.webp$/, "-640.webp")))) continue; /* basta la mediana */
    const h = createHash("sha256").update(readFileSync(join(RAIZ, f))).digest("hex").slice(0, 16), u = "/" + f.replace(/index\.html$/, "");
    archivos[u] = h;
    total.update(u + h);
  }
  return JSON.stringify({ version: total.digest("hex").slice(0, 12), archivos }, null, 0).replace(/,"\//g, ',\n"/') + "\n";
}
export function crearLista(revisar) {
  const nueva = lista(), n = Object.keys(JSON.parse(nueva).archivos).length;
  if (!revisar) { writeFileSync(SALIDA, nueva); console.log(`app/lista.json: ${n} archivos para usar sin internet. Hay que subirlo también.`); return true; }
  const bien = existsSync(SALIDA) && readFileSync(SALIDA, "utf8") === nueva;
  console[bien ? "log" : "error"](bien ? "La lista de la aplicación está al día." : "La lista de la aplicación está vieja. Vuelvan a crearla: node app/crear-lista.js");
  return bien;
}
if (import.meta.url === pathToFileURL(process.argv[1]).href && !crearLista(process.argv.includes("--revisar"))) process.exitCode = 1;

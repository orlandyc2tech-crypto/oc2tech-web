/* Escribe la cabecera de la página en todos los .html, igual en todos. Lo único que cambia es la ruta.
     node cabecera/poner.js             la escribe otra vez en todas las páginas
     node cabecera/poner.js --revisar   no escribe; termina con error si alguna página no la tiene o la tiene distinta
   La fila se cambia aquí. El menú de las 3 rayitas y la búsqueda, en cabecera.js. Ver LEEME.md */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..");
const ABRE = "<!-- cabecera: la escribe cabecera/poner.js, no cambiar aquí -->", CIERRA = "<!-- /cabecera -->";
/* Estas 2 páginas se ven en cualquier dirección: sus rutas empiezan en la raíz */
const SUELTAS = ["404.html", "app/sin-conexion.html"];

export function cabecera(f) {
  const r = SUELTAS.includes(f) ? "/" : "../".repeat(f.split("/").length - 1), portada = f === "index.html" ? "" : r + "index.html";
  return `${ABRE}
<header class="cabecera">
  <div class="cab-fila">
    <button class="cab-boton" id="cab-abrir" type="button" aria-haspopup="dialog" aria-label="Abrir el menú"><svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button>
    <a class="cab-logo" href="${portada || "#inicio"}"><img src="${r}img/perfil.webp" width="36" height="36" alt=""><span>OC²Tech</span></a>
    <nav class="cab-nav" aria-label="Principal"><a href="${portada}#articulos">Artículos</a><a href="${r}herramientas/">Herramientas</a><a href="${portada}#por-dentro">Por dentro</a><a href="${r}hub/">OC2 Tech Hub</a><a href="https://www.youtube.com/@oc2tech-z7y" target="_blank" rel="noopener noreferrer">YouTube</a><a href="${r}sobre.html">Sobre</a></nav>
    <form class="cab-buscar" role="search"><input id="cab-pregunta" type="search" placeholder="Buscar en OC²Tech" aria-label="Buscar en OC²Tech" maxlength="200" autocomplete="off" enterkeyhint="search"></form>
    <button class="cab-boton" id="cab-lupa" type="button" aria-haspopup="dialog" aria-label="Buscar en OC²Tech"><svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg></button>
  </div>
</header>
<script src="${r}cabecera/cabecera.js" defer></script>
${CIERRA}`;
}

export function ponerCabecera(revisar) {
  const paginas = execFileSync("git", ["ls-files", "-co", "--exclude-standard", "*.html"], { cwd: RAIZ, encoding: "utf8" }).trim().split("\n").filter(f => existsSync(join(RAIZ, f)));
  const mal = [];
  for (const f of paginas) {
    const h = readFileSync(join(RAIZ, f), "utf8"), a = h.indexOf(ABRE), b = h.indexOf(CIERRA);
    if (a < 0 || b < a) { mal.push(`${f}: no tiene las 2 marcas de la cabecera`); continue; }
    const nueva = h.slice(0, a) + cabecera(f) + h.slice(b + CIERRA.length);
    if (nueva === h) continue;
    if (revisar) mal.push(`${f}: su cabecera es distinta. Corran: node cabecera/poner.js`); else writeFileSync(join(RAIZ, f), nueva);
  }
  return { total: paginas.length, mal };
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const { total, mal } = ponerCabecera(process.argv.includes("--revisar"));
  mal.forEach(m => console.error("FALLA " + m));
  console.log(`Cabecera: ${total - mal.length} de ${total} páginas bien`);
  if (mal.length) process.exitCode = 1;
}

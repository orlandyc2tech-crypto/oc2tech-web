/* La lista completa de artículos vive en articulos/index.html, del más nuevo al más viejo.
   Este programa copia a la portada los 6 primeros y pone el primero en «Lo más reciente».
     node datos/portada.mjs             los escribe en index.html
     node datos/portada.mjs --revisar   no escribe; termina con error si la portada quedó distinta
   Artículo nuevo: su tarjeta va arriba del todo en articulos/index.html, y después se corre esto. */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const RAIZ = new URL("../", import.meta.url), CUANTOS = 6;
const lee = f => readFileSync(new URL(f, RAIZ), "utf8");
const MARCAS = n => [`<!-- ${n}: lo escribe datos/portada.mjs, no cambiar aquí -->`, `<!-- /${n} -->`];

export function articulos() {
  return [...lee("articulos/index.html").matchAll(/<a class="card" data-tema="(\w+)"[^>]*? href="([\w-]+)\.html">([\s\S]*?)<\/a>/g)].map(([, tema, id, h]) => {
    const [meta, texto] = [h.match(/<p class="meta">([\s\S]*?)<\/p>/), h.match(/<\/h3>\s*<p>([\s\S]*?)<\/p>/)].map(m => m ? m[1].trim() : "");
    return { tema, id, meta, texto, titulo: (h.match(/<h3>([\s\S]*?)<\/h3>/) || [])[1] || "" };
  });
}
const reciente = a => `        <a class="card destacada" href="articulos/${a.id}.html">
          <img src="img/articulos/${a.id}-640.webp" srcset="img/articulos/${a.id}-640.webp 640w, img/articulos/${a.id}.webp 1280w" sizes="(min-width: 720px) 560px, calc(100vw - 44px)" width="1280" height="720" alt="">
          <div>
          <p class="meta">${a.meta}</p>
          <h3>${a.titulo}</h3>
          <p>${a.texto}</p>
          <p class="more">Leer el artículo</p></div>
        </a>`;
const tarjeta = a => `        <a class="card" data-tema="${a.tema}" href="articulos/${a.id}.html">
          <img src="img/articulos/${a.id}-640.webp" width="640" height="360" loading="lazy" alt="">
          <p class="meta">${a.meta}</p>
          <h3>${a.titulo}</h3>
          <p>${a.texto}</p>
          <p class="more">Leer el artículo</p>
        </a>`;

export function ponerPortada(revisar) {
  const l = articulos(), antes = lee("index.html"), mal = [];
  let h = antes;
  for (const [n, texto] of [["reciente", reciente(l[0])], ["ultimos", l.slice(0, CUANTOS).map(tarjeta).join("\n")]]) {
    const [abre, cierra] = MARCAS(n), a = h.indexOf(abre), b = h.indexOf(cierra);
    if (a < 0 || b < a) { mal.push(`index.html: faltan las marcas de «${n}»`); continue; }
    h = `${h.slice(0, a)}${abre}\n${texto}\n        ${h.slice(b)}`;
  }
  if (h !== antes && !mal.length) { if (revisar) mal.push("index.html no tiene los 6 artículos más recientes de articulos/. Corran: node datos/portada.mjs"); else writeFileSync(new URL("index.html", RAIZ), h); }
  return { total: l.length, mal };
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const { total, mal } = ponerPortada(process.argv.includes("--revisar"));
  mal.forEach(m => console.error("FALLA " + m));
  console.log(`Artículos: ${total} en articulos/, ${CUANTOS} en la portada`);
  if (mal.length) process.exitCode = 1;
}

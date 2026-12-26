/* La puerta al buscador. La usan la ventana de Guarapo y la búsqueda de la cabecera: hay un solo índice y un solo motor.
     consultar(pregunta) lo que describe motor.js
     sugerir(texto)      resultados mientras se escribe, separados en herramientas, artículos y otras páginas
     direccion(base, t)  el enlace a un resultado */
let motor = null;

/* estafa/ prohíbe las conexiones: ahí el índice llega como programa (indice.js, el mismo contenido) */
const cerrada = () => { const m = document.querySelector('meta[http-equiv="Content-Security-Policy"]'); return !!m && /connect-src 'none'/.test(m.content); };
async function indice() {
  if (cerrada()) return (await import("./indice.js")).default;
  const r = await fetch(new URL("indice.json", import.meta.url), { cache: "no-cache" });
  if (!r.ok) throw new Error("indice " + r.status);
  return r.json();
}
export async function cargar() {
  motor ||= Promise.all([import("./motor.js"), indice()]).then(([{ preparar }, i]) => preparar(i));
  try { return await motor; } catch (e) { motor = null; throw e; }
}
export const consultar = async pregunta => (await cargar())(pregunta);
export const sugerir = async texto => (await cargar()).sugerir(texto);

export function direccion(base, t) {
  const url = base + t.u;
  if (t.h) return url + "#" + t.h;
  /* Los artículos no llevan anclas: este formato lleva directo al subtítulo en los navegadores que lo entienden */
  return t.tipo === "articulo" && t.t !== t.pagina ? url + "#:~:text=" + encodeURIComponent(t.t).replace(/-/g, "%2D") : url;
}

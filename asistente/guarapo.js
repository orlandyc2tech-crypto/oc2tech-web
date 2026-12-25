/* Guarapo, el personaje del asistente. Es una imagen por estado, en guarapo/ (168 x 185 píxeles):
   fijo.webp no se mueve; saluda, escucha, busca, listo (lo encontró) y nada (no lo encontró) son
   animaciones de 2 segundos. Cada animación se baja solo cuando hace falta. */
const imagen = n => new URL(`guarapo/${n}.webp`, import.meta.url).href;
/* Quien pide menos movimiento, ahorra datos o está sin conexión ve solo la imagen fija */
const quieta = matchMedia("(prefers-reduced-motion: reduce)");
const sinMover = () => quieta.matches || !navigator.onLine || !!document.documentElement.dataset.copia || !!(navigator.connection && navigator.connection.saveData);
/* Segundos que se mueve antes de quedarse quieto. «busca» dura lo que dure la búsqueda */
const MUEVE = 4;

export function guarapo(estado = "quieto") {
  const g = new Image(168, 185);
  g.className = "ch";
  g.alt = "";
  g.src = imagen("fijo");
  poner(g, estado);
  return g;
}

export function poner(g, estado) {
  g.dataset.estado = estado;
  clearTimeout(g.reloj);
  const fijo = () => { if (g.src !== imagen("fijo")) g.src = imagen("fijo"); };
  if (estado === "quieto" || sinMover()) return fijo();
  /* Un estado que pasa volando no llega a pedir su imagen. La anterior se queda hasta que la nueva esté lista */
  g.reloj = setTimeout(async () => {
    const n = new Image();
    n.src = imagen(estado);
    try { await n.decode(); } catch { if (g.dataset.estado === estado) fijo(); return; /* sin internet: la fija */ }
    if (g.dataset.estado !== estado || sinMover()) return;
    g.src = n.src;
    clearTimeout(g.reloj);
    if (estado !== "busca") g.reloj = setTimeout(fijo, MUEVE * 1000);
  }, 80);
}

/* Lo que dice al saludar. La clave es la carpeta o la página; "" es todo lo demás.
   Promete buscar, nunca conversar. */
const FRASES = {
  "": "¿Buscan algo? Pregúntenme.",
  "index.html": "¡Hola! ¿Les ayudo a elegir?",
  "herramientas/": "¿No saben cuál usar? Pregúntenme.",
  "televisores/": "¿No saben qué tele elegir? Pregúntenme.",
  "telefonos/": "¿No saben qué teléfono elegir? Pregúntenme.",
  "laptops/": "¿No saben qué laptop elegir? Pregúntenme.",
  "armador/": "¿Dudas con una pieza? Pregúntenme.",
  "actualizar/": "¿No saben qué pieza cambiar? Pregúntenme.",
  "estafa/": "¿Les llegó un mensaje raro? Yo les ayudo.",
  "internet/": "¿El wifi no llega al cuarto? Toquen aquí.",
  "carga/": "¿No saben qué cargador les sirve? Pregúntenme.",
  "primer-dia/": "¿Estrenaron algo? Pregúntenme qué revisar.",
  "articulos/": "¿Les quedó una duda? La busco en la página.",
  "hub/": "¿Buscan un servicio? Pregúntenme.",
  "hub/my-craft-house/": "¿Quieren stickers o una taza? Pregúntenme."
};
export function frase(pagina) {
  for (let p = pagina.replace(/^$/, "index.html"); p; p = p.replace(/[^/]*\/?$/, "")) if (FRASES[p]) return FRASES[p];
  return FRASES[""];
}

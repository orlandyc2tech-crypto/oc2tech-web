/* La ventana del asistente. La usan el botón de cada página (ventana) y la
   página asistente/ (panel). Todo el texto se pinta con textContent. */
import { EJEMPLOS } from "./datos.js";
import { guarapo, poner } from "./guarapo.js";

const CORREO = "admin@oc2techhub.com", CANAL = "https://www.youtube.com/@oc2tech-z7y";

/* Lo que hay detrás de la ventana. Para cambiar quién contesta (fase 2) basta con
   cambiar esta función: recibe la pregunta y devuelve lo que describe motor.js. */
let motor = null;
async function contestar(pregunta) {
  motor ||= (async () => {
    const [{ preparar }, r] = await Promise.all([import("./motor.js"), fetch(new URL("indice.json", import.meta.url), { cache: "no-cache" })]);
    if (!r.ok) throw new Error("indice " + r.status);
    return preparar(await r.json());
  })();
  try { return (await motor)(pregunta); } catch (e) { motor = null; throw e; }
}

const el = (etiqueta, clase, ...dentro) => { const n = document.createElement(etiqueta); if (clase) n.className = clase; n.append(...dentro); return n; };
const enlace = (href, texto, clase) => { const a = el("a", clase, texto); a.href = href; return a; };

/* Carpeta o archivo donde está el lector, desde la raíz del sitio */
const donde = base => location.pathname.slice(new URL(base).pathname.length).replace(/index\.html$/, "");
function ejemplos(pagina) {
  for (let p = pagina; p; p = p.replace(/[^/]*\/?$/, "")) if (EJEMPLOS[p]) return EJEMPLOS[p];
  return EJEMPLOS[""];
}

function direccion(base, t) {
  const url = base + t.u;
  if (t.h) return url + "#" + t.h;
  /* Los artículos no llevan anclas: este formato lleva directo al subtítulo en los navegadores que lo entienden */
  return t.tipo === "articulo" && t.t !== t.pagina ? url + "#:~:text=" + encodeURIComponent(t.t).replace(/-/g, "%2D") : url;
}

function fragmento(base, t) {
  const cita = el("blockquote", "cita");
  t.texto.split("\n").forEach(l => cita.append(el("p", "", l)));
  const pie = el("p", "fuente", enlace(direccion(base, t), t.pagina));
  if (t.fecha) pie.append(el("span", "fecha", "Actualizado el " + t.fecha));
  return el("div", "trozo", ...(t.t && t.t !== t.pagina ? [el("h3", "", t.t)] : []), cita, pie);
}

function pintar(base, r) {
  if (r.propia) return [el("p", "", "Soy Guarapo, el Asistente de OC²Tech: un buscador de lo que está publicado en esta página. No soy una persona. Pregunten por un equipo, un precio o un problema.")];
  const partes = [];
  if (r.herramienta) {
    const h = r.herramienta;
    const abrir = enlace(base + h.u + (h.h ? "#" + h.h : ""), "Abrir", "abrir");
    abrir.setAttribute("aria-label", "Abrir: " + h.t);
    partes.push(el("div", "herramienta", el("div", "", el("h3", "", h.t), el("p", "", h.c)), abrir));
  }
  /* No repite la frase que ya va en la tarjeta de la herramienta ni dos enlaces al mismo sitio */
  const vistos = new Set();
  const [primero, ...otros] = r.trozos
    .filter(t => !(r.herramienta && t.texto === r.herramienta.c))
    .filter(t => { const d = direccion(base, t); return !vistos.has(d) && vistos.add(d); });
  if (primero) partes.push(fragmento(base, primero));
  if (otros.length) {
    const lista = el("ul", "");
    otros.forEach(t => {
      const li = el("li", "", enlace(direccion(base, t), t.t || t.pagina));
      if (t.t && t.t !== t.pagina) li.append(el("span", "fecha", t.pagina));
      lista.append(li);
    });
    partes.push(el("div", "otros", el("h3", "", "También en la página"), lista));
  }
  if (!partes.length) {
    const canal = enlace(CANAL, "canal de YouTube");
    canal.target = "_blank";
    canal.rel = "noopener";
    partes.push(el("p", "", "Ese tema todavía no está en la página."), el("p", "", "Pueden escribir a ", enlace("mailto:" + CORREO, CORREO), " o dejar la pregunta en el ", canal, "."));
  }
  return partes;
}

/* Guarapo, el título y, en la ventana, el botón de cerrar */
function cabeza(estado, titulo, ...resto) {
  const dibujo = guarapo(estado);
  return { dibujo, fila: el("div", "cabeza", dibujo, titulo, ...resto) };
}

/* Arma la conversación dentro de `caja`. `dibujo` es el Guarapo de la cabeza. `alIr` se llama al seguir un enlace a esta misma página. */
export function panel(caja, base, dibujo, alIr = () => {}) {
  const pagina = donde(base);
  const charla = el("div", "charla");
  charla.setAttribute("role", "log");
  charla.setAttribute("aria-label", "Respuestas");
  charla.tabIndex = 0;

  const sugeridas = el("div", "ejemplos", el("p", "", "Por ejemplo:"));
  ejemplos(pagina).forEach(t => {
    const b = el("button", "ejemplo", t);
    b.type = "button";
    b.addEventListener("click", () => preguntar(t));
    sugeridas.append(b);
  });
  charla.append(el("p", "saludo", "Busco en lo que está publicado en esta página y les enseño el fragmento, con su enlace y su fecha. Si algo no está, se los digo."), sugeridas);

  const campo = el("input", "");
  Object.assign(campo, { type: "text", id: "pregunta", maxLength: 200, autocomplete: "off", enterKeyHint: "search" });
  const etiqueta = el("label", "", "Su pregunta");
  etiqueta.htmlFor = "pregunta";
  const enviar = el("button", "enviar", "Buscar");
  enviar.type = "submit";
  const forma = el("form", "", etiqueta, el("div", "fila", campo, enviar), el("p", "nota", "La pregunta no se guarda ni se envía."));
  forma.addEventListener("submit", e => { e.preventDefault(); preguntar(campo.value); });

  campo.addEventListener("input", () => { if (dibujo.dataset.estado !== "escucha") poner(dibujo, "escucha"); });

  async function preguntar(texto) {
    const pregunta = texto.trim();
    if (!pregunta) return campo.focus();
    campo.value = "";
    const turno = el("section", "turno", el("h2", "suya", pregunta));
    const respuesta = el("div", "respuesta", el("p", "", "Buscando…"));
    turno.append(respuesta);
    charla.append(turno);
    poner(dibujo, "busca");
    let partes;
    try {
      const r = await contestar(pregunta);
      partes = pintar(base, r);
      poner(dibujo, r.propia ? "saluda" : r.herramienta || r.trozos.length ? "listo" : "nada");
    } catch {
      poner(dibujo, "nada");
      const otra = el("button", "ejemplo", "Probar otra vez");
      otra.type = "button";
      otra.addEventListener("click", () => { turno.remove(); preguntar(pregunta); });
      partes = [el("p", "", "No se pudo cargar el buscador. Revisen su conexión."), otra];
    }
    respuesta.replaceChildren(...partes);
    charla.scrollTo({ top: turno.offsetTop - charla.offsetTop - 12, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }

  charla.addEventListener("click", e => {
    const a = e.target.closest("a");
    if (a && a.origin === location.origin && a.pathname.replace(/index\.html$/, "") === location.pathname.replace(/index\.html$/, "")) alIr();
  });

  caja.append(charla, forma);
  /* Se adelanta la descarga del índice para que la primera respuesta salga enseguida */
  contestar("").catch(() => {});
  return { campo };
}

/* La conversación dentro de una página (asistente/) */
export function fijo(caja, base) {
  const { dibujo, fila } = cabeza("quieto", el("h2", "", "Pregúntenme"));
  caja.append(fila);
  panel(caja, base, dibujo);
}

/* La misma conversación en una ventana que se abre encima de la página */
export function ventana(raiz, base) {
  const dialogo = el("dialog", "ventana");
  const titulo = el("h1", "", "Pregúntenme");
  titulo.id = "titulo";
  titulo.tabIndex = -1;
  dialogo.setAttribute("aria-labelledby", "titulo");
  const cerrar = el("button", "cerrar", "Cerrar");
  cerrar.type = "button";
  cerrar.addEventListener("click", () => dialogo.close());
  const { dibujo, fila } = cabeza("escucha", titulo, cerrar);
  dialogo.append(fila);
  const { campo } = panel(dialogo, base, dibujo, () => dialogo.close());
  /* Tocar fuera también cierra */
  dialogo.addEventListener("click", e => { if (e.target === dialogo) dialogo.close(); });
  raiz.append(dialogo);

  /* El teclado del teléfono tapa la parte de abajo: la ventana se ajusta a lo que queda visible */
  const vista = window.visualViewport;
  const ajustar = () => {
    if (!dialogo.open) return;
    dialogo.style.setProperty("--visible", vista.height + "px");
    dialogo.style.setProperty("--teclado", Math.max(0, innerHeight - vista.height - vista.offsetTop) + "px");
  };
  if (vista) ["resize", "scroll"].forEach(e => vista.addEventListener(e, ajustar));

  return {
    abrir() {
      if (!dialogo.open) dialogo.showModal();
      if (vista) ajustar();
      /* En pantallas táctiles no se abre el teclado de golpe: taparía los ejemplos */
      (matchMedia("(pointer: fine)").matches ? campo : titulo).focus();
    }
  };
}

/* asistente/: la misma conversación, abierta dentro de la página */
import { fijo } from "./ventana.js";

const raiz = document.getElementById("asistente").attachShadow({ mode: "open" });
const estilo = document.createElement("link");
estilo.rel = "stylesheet";
estilo.href = new URL("asistente.css", import.meta.url).href;
const caja = document.createElement("div");
caja.className = "panel";
caja.hidden = true;
estilo.addEventListener("load", () => { caja.hidden = false; });
raiz.append(estilo, caja);
const { preguntar } = fijo(caja, new URL("../", import.meta.url).href);

/* «Preguntarle a Guarapo», desde la búsqueda de la cabecera. En las páginas que no pueden abrir la ventana, la pregunta
   llega detrás del # de la dirección, que nunca se envía al servidor, y se borra de ahí enseguida */
addEventListener("oc2-preguntar", e => {
  e.preventDefault();
  document.getElementById("asistente").scrollIntoView({ block: "start" });
  if (e.detail) preguntar(e.detail);
});
const MARCA = "#pregunta=";
if (location.hash.startsWith(MARCA)) {
  let t = "";
  try { t = decodeURIComponent(location.hash.slice(MARCA.length)); } catch { /* dirección cortada */ }
  history.replaceState(null, "", location.pathname);
  if (t) preguntar(t);
}

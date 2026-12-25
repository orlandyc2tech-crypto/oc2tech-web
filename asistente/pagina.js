/* asistente/: la misma conversación, abierta dentro de la página */
import { panel } from "./ventana.js";

const raiz = document.getElementById("asistente").attachShadow({ mode: "open" });
const estilo = document.createElement("link");
estilo.rel = "stylesheet";
estilo.href = new URL("asistente.css", import.meta.url).href;
const caja = document.createElement("div");
caja.className = "panel";
caja.hidden = true;
estilo.addEventListener("load", () => { caja.hidden = false; });
raiz.append(estilo, caja);
panel(caja, new URL("../", import.meta.url).href);

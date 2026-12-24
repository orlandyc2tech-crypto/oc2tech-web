import { CORREO, SERVICIOS, NEGOCIOS, MATERIAL, CUANDO } from "./datos.js";
import { armar, necesidades, ajustarMaterial } from "./motor.js";
import { opciones, salidaMensaje, hoyISO } from "../comun.js";

const $ = id => document.getElementById(id);

/* Antes y después */
const r = $("ad-r"), ad = $("ad");
const deslizar = () => {
  ad.style.setProperty("--v", r.value / 100);
  r.setAttribute("aria-valuetext", `${r.value} % de la página de antes`);
};
r.addEventListener("input", deslizar);
if (matchMedia("(max-width: 640px)").matches) r.value = 34;
deslizar();

/* Armen su pedido */
const f = $("f");
opciones($("o-servicio"), "radio", "servicio", SERVICIOS);
opciones($("o-negocio"), "radio", "negocio", NEGOCIOS);
opciones($("o-material"), "checkbox", "material", MATERIAL);
opciones($("o-cuando"), "radio", "cuando", CUANDO);
$("fecha").min = hoyISO();

const leer = () => {
  const d = new FormData(f);
  return { ...Object.fromEntries(d), necesita: d.getAll("necesita"), material: d.getAll("material") };
};
const pintar = salidaMensaje({ correo: CORREO, armar: () => armar(leer()) });

function cambio(e) {
  const n = e?.target?.name;
  if (n === "servicio") {
    const lista = necesidades(leer().servicio);
    opciones($("o-necesita"), "checkbox", "necesita", lista);
    $("fs-necesita").hidden = !lista.length;
  }
  if (n === "material") {
    const quedan = ajustarMaterial(leer().material, e.target.value);
    f.querySelectorAll("[name=material]").forEach(i => { i.checked = quedan.includes(i.value); });
  }
  const d = leer();
  $("c-fecha").hidden = d.cuando !== "fecha";
  $("ojo-fecha").textContent = d.cuando === "fecha" && d.fecha && d.fecha < hoyISO() ? "Esa fecha ya pasó. Revísenla." : "";
  pintar();
}
f.addEventListener("input", cambio);
f.addEventListener("submit", e => e.preventDefault());
f.reset();
pintar();

document.querySelectorAll("[data-servicio]").forEach(a => a.addEventListener("click", () => {
  const i = f.querySelector(`[name=servicio][value=${a.dataset.servicio}]`);
  if (!i.checked) { i.checked = true; i.dispatchEvent(new Event("input", { bubbles: true })); }
}));

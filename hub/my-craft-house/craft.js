import { CORREO, PIEZAS, FORMAS, LETRAS, COLORES, MUESTRAS, OCASIONES, PRODUCTOS } from "./datos.js";
import { MAX_TEXTO, seLee, describir, armar } from "./motor.js";
import { DIBUJOS, dibujo, pintar, cargarLetra } from "./dibujo.js";
import { opciones, salidaMensaje, hoyISO, tiendaAbierta } from "../comun.js";
import { TIENDA } from "../config.js";

const $ = id => document.getElementById(id);
const f = $("d"), p = $("f");

/* Diseñador */
const INICIO = { pieza: "sticker", forma: "ondas", texto: "Luna cumple 5", letra: "redonda", fondo: "amarillo", tinta: "frambuesa", dibujo: "pastel" };
let diseno = "";

opciones($("o-pieza"), "radio", "pieza", PIEZAS);
opciones($("o-forma"), "radio", "forma", FORMAS);
opciones($("o-letra"), "radio", "letra", LETRAS);
f.querySelectorAll("[name=letra]").forEach((i, n) => i.nextElementSibling.classList.add("l-" + LETRAS[n].id));
for (const [caja, nombre] of [["o-fondo", "fondo"], ["o-tinta", "tinta"]]) {
  opciones($(caja), "radio", nombre, COLORES);
  f.querySelectorAll(`[name=${nombre}]`).forEach((i, n) => i.nextElementSibling.style.setProperty("--c", COLORES[n].hex));
}
opciones($("o-dibujo"), "radio", "dibujo", DIBUJOS);
f.querySelectorAll("[name=dibujo]").forEach((i, n) => {
  if (!n) return;
  const svg = DIBUJOS[n].partes.map(([d, r, l, w]) => `<path d="${d}" fill="${r || "none"}"${l ? ` stroke="${l}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"` : ""}/>`).join("");
  i.nextElementSibling.insertAdjacentHTML("afterbegin", `<svg viewBox="-3 -3 106 106" width="44" height="44" aria-hidden="true">${svg}</svg>`);
});

const leer = () => Object.fromEntries(new FormData(f));
function poner(d) {
  for (const [k, v] of Object.entries(d)) {
    if (k === "texto") f.texto.value = v;
    else f.querySelector(`[name=${k}][value=${v}]`).checked = true;
  }
}
let turno = 0;
async function ver() {
  const d = leer(), t = ++turno, taza = d.pieza === "taza";
  $("fs-forma").hidden = taza;
  $("l-fondo").textContent = taza ? "Color de la taza" : "Color de fondo";
  $("corte").hidden = taza;
  $("ojo").textContent = seLee(d) ? "" : "Con esos 2 colores la letra casi no se lee. Prueben uno más claro o más oscuro.";
  await cargarLetra(d.letra);
  if (t !== turno) return;
  pintar($("vista-previa"), d);
  $("vista-previa").setAttribute("aria-label", "Vista previa: " + describir(d, d.dibujo === "ninguno" ? "" : dibujo(d.dibujo).texto));
  if (diseno) { $("agregar").textContent = "Actualizar en mi pedido"; $("est-d").textContent = "Cambiaron el diseño. Actualícenlo en el pedido para que el mensaje lo diga."; }
}
f.addEventListener("input", ver);
f.addEventListener("submit", e => e.preventDefault());

$("bajar").addEventListener("click", async () => {
  const d = leer(), c = document.createElement("canvas");
  await cargarLetra(d.letra);
  pintar(c, d, 1400);
  c.toBlob(b => {
    if (!b) { $("est-d").textContent = "No se pudo crear la imagen. Hagan una captura de pantalla."; return; }
    const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(b), download: `my-craft-house-${d.pieza}.png` });
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    $("est-d").textContent = "Imagen descargada. Agréguenla ustedes al correo: la página no puede adjuntarla.";
  }, "image/png");
});

/* Pedido */
opciones($("o-ocasion"), "radio", "ocasion", OCASIONES);
opciones($("o-productos"), "checkbox", "productos", PRODUCTOS);
$("fecha").min = hoyISO();
const mensaje = salidaMensaje({ correo: CORREO, armar: () => {
  const d = new FormData(p);
  return armar({ ...Object.fromEntries(d), productos: d.getAll("productos") }, diseno);
} });
function cambio() {
  $("ojo-fecha").textContent = p.fecha.value && p.fecha.value < hoyISO() ? "Esa fecha ya pasó. Revísenla." : "";
  $("con-diseno").hidden = !diseno;
  $("d-resumen").textContent = diseno;
  mensaje();
}
p.addEventListener("input", cambio);
p.addEventListener("submit", e => e.preventDefault());

$("agregar").addEventListener("click", () => {
  const d = leer();
  diseno = describir(d, d.dibujo === "ninguno" ? "" : dibujo(d.dibujo).texto);
  const casilla = p.querySelector(`[value=${d.pieza === "taza" ? "tazas" : "stickers"}]`);
  casilla.checked = true;
  $("agregar").textContent = "Agregar a mi pedido";
  $("est-d").innerHTML = 'Agregado. <a href="#pedido">Completar el pedido</a>. Descarguen también la imagen para ponerla en el correo.';
  cambio();
});
$("quitar").addEventListener("click", () => {
  diseno = "";
  $("agregar").textContent = "Agregar a mi pedido"; $("est-d").textContent = "";
  cambio();
  $("h-ped").focus();
});

/* Plancha de la portada */
$("texto").maxLength = MAX_TEXTO;
f.reset(); p.reset();
poner(INICIO);
ver();
cambio();
Promise.all(LETRAS.map(l => cargarLetra(l.id))).then(() => {
  document.querySelectorAll("#plancha button").forEach((b, i) => {
    pintar(b.firstElementChild, MUESTRAS[i], 560);
    b.addEventListener("click", () => {
      poner(MUESTRAS[i]); ver();
      $("disenar").scrollIntoView({ block: "start" });
      $("h-dis").focus({ preventScroll: true });
    });
  });
});

/* Tienda: solo si está encendida en ../config.js */
if (tiendaAbierta()) {
  const a = Object.assign(document.createElement("a"), { className: "btn btn-ghost", href: TIENDA.url, textContent: "Comprar" });
  $("acciones").append(a);
}

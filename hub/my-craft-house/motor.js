// Reglas del diseñador y del pedido. No toca la pantalla.
import { FORMAS, LETRAS, COLORES, OCASIONES, PRODUCTOS } from "./datos.js";
import { fechaLarga, limpio } from "../comun.js";

export const MAX_TEXTO = 28;
const uno = (lista, id) => lista.find(x => x.id === id);
export const color = id => uno(COLORES, id).hex;

function luz(hex) {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
  return .2126 * r + .7152 * g + .0722 * b;
}
export function contraste(a, b) {
  const [x, y] = [luz(a), luz(b)].sort((m, n) => n - m);
  return (x + .05) / (y + .05);
}
// Aviso si la letra casi no se ve sobre el fondo. No impide seguir.
export const seLee = d => !limpio(d.texto, MAX_TEXTO) || contraste(color(d.fondo), color(d.tinta)) >= 2.2;

// Todas las formas de partir el texto en 1, 2 o 3 líneas sin cortar palabras.
export function particiones(texto) {
  const p = texto.split(" ").filter(Boolean), n = p.length;
  if (!n) return [];
  const une = (a, b) => p.slice(a, b).join(" ");
  const r = [[une(0, n)]];
  for (let i = 1; i < n; i++) {
    r.push([une(0, i), une(i, n)]);
    for (let j = i + 1; j < n; j++) r.push([une(0, i), une(i, j), une(j, n)]);
  }
  return r;
}

export function describir(d, nombreDibujo) {
  const t = limpio(d.texto, MAX_TEXTO), fondo = uno(COLORES, d.fondo).texto;
  const l = [d.pieza === "taza" ? `taza de color ${fondo}` : `sticker ${{ redondo: "redondo", ondas: "con borde de ondas", corazon: "en forma de corazón", cuadrado: "cuadrado", etiqueta: "tipo etiqueta", contorno: "cortado al contorno" }[uno(FORMAS, d.forma).id]}, fondo ${fondo}`];
  if (t) l.push(`texto «${t}» en letra ${uno(LETRAS, d.letra).texto.toLowerCase()} de color ${uno(COLORES, d.tinta).texto}`);
  l.push(nombreDibujo ? `dibujo: ${nombreDibujo.toLowerCase()}` : "sin dibujo");
  return l.join(", ");
}

export function armar(d, diseno = "") {
  const prod = PRODUCTOS.filter(x => d.productos?.includes(x.id)).map(x => x.texto);
  if (!prod.length && !diseno) return { falta: "Marquen qué quieren, o agreguen su diseño, y aquí aparece el mensaje." };
  const l = ["Hola, My Craft House:", "", "Quiero hacer un pedido.", ""];
  if (prod.length) l.push("Quiero: " + prod.join(", "));
  const oc = uno(OCASIONES, d.ocasion);
  if (oc) l.push("Ocasión: " + (oc.id === "otra" ? "otra" : oc.texto.toLowerCase()));
  const f = fechaLarga(d.fecha);
  if (f) l.push("Fecha: " + f);
  const c = Number(d.cantidad);
  if (Number.isInteger(c) && c > 0 && c <= 9999) l.push("Cantidad: " + c);
  const tema = limpio(d.tema), col = limpio(d.colores);
  if (tema) l.push("Tema: " + tema);
  if (col) l.push("Colores: " + col);
  if (diseno) l.push("Mi diseño: " + diseno, "(Agrego la imagen del diseño a este correo.)");
  l.push("", "¿Me pasan precio, fecha y forma de entrega? Gracias.");
  return { asunto: "Pedido para My Craft House" + (oc && oc.id !== "otra" ? `: ${oc.texto.toLowerCase()}` : ""), cuerpo: l.join("\n") };
}

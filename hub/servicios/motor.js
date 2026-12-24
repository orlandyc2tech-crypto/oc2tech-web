// Reglas de «Armen su pedido». No toca la pantalla.
import { SERVICIOS, NEGOCIOS, MATERIAL, CUANDO } from "./datos.js";
import { fechaLarga, limpio } from "../comun.js";

const uno = (lista, id) => lista.find(x => x.id === id);
const varios = (lista, ids = []) => lista.filter(x => ids.includes(x.id)).map(x => x.texto);

export const necesidades = servicio => uno(SERVICIOS, servicio)?.necesita ?? [];

// «Todavía nada» no puede ir con otra opción: gana la última que se tocó.
export function ajustarMaterial(ids, ultima) {
  return ultima === "nada" ? (ids.includes("nada") ? ["nada"] : ids) : ids.filter(x => x !== "nada");
}

export function armar(d) {
  const s = uno(SERVICIOS, d.servicio);
  if (!s) return { falta: "Elijan un servicio y aquí aparece el mensaje." };
  const l = ["Hola, OC2 Tech Hub:", "", s.id === "nose" ? "Todavía no sé qué servicio necesito." : `Me interesa ${s.asunto}.`, ""];
  const nec = varios(s.necesita, d.necesita);
  if (nec.length) l.push("Necesito: " + nec.join(", "));
  const neg = uno(NEGOCIOS, d.negocio), nt = limpio(d.negocioTexto);
  const tipo = neg && neg.id !== "otro" ? neg.texto : "";
  if (tipo || nt) l.push("Negocio: " + [tipo, nt].filter(Boolean).join(", "));
  else if (neg) l.push("Negocio: otro tipo");
  if (d.material?.includes("nada")) l.push("Material: todavía no tengo nada");
  else { const m = varios(MATERIAL, d.material); if (m.length) l.push("Ya tengo: " + m.join(", ")); }
  const c = uno(CUANDO, d.cuando), f = fechaLarga(d.fecha);
  if (c) l.push("Para cuándo: " + (c.id !== "fecha" ? c.texto.toLowerCase() : f || "tengo una fecha y la digo por correo"));
  const det = limpio(d.detalle, 300);
  if (det) l.push("Detalles: " + det);
  if (l.at(-1) !== "") l.push("");
  l.push("Quisiera una propuesta con precio y plazo. Gracias.");
  return { asunto: s.id === "nose" ? "Consulta sobre servicios" : `Pedido: ${s.texto.toLowerCase()}`, cuerpo: l.join("\n") };
}

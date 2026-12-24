// Lo que comparten las páginas de hub/: fechas, correo, copiar y tienda.
import { TIENDA } from "./config.js";

const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

export function hoyISO(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// "2027-01-09" -> "9 de enero de 2027". Vacío si la fecha no existe.
export function fechaLarga(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
  if (!m) return "";
  const [a, me, d] = [+m[1], +m[2], +m[3]];
  const f = new Date(a, me - 1, d);
  if (f.getMonth() !== me - 1 || f.getDate() !== d) return "";
  return `${d} de ${MESES[me - 1]} de ${a}`;
}

export const limpio = (t, max = 80) => String(t || "").replace(/\s+/g, " ").trim().slice(0, max);

export function enlaceCorreo(para, asunto, cuerpo) {
  return `mailto:${para}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo.replace(/\r?\n/g, "\r\n"))}`;
}

export async function copiar(texto) {
  try {
    await navigator.clipboard.writeText(texto);
    return true;
  } catch {
    const t = document.createElement("textarea");
    t.value = texto;
    t.className = "sr";
    document.body.append(t);
    t.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch { /* sin permiso */ }
    t.remove();
    return ok;
  }
}

export const tiendaAbierta = (t = TIENDA) => t.activa === true && /^https:\/\/[^\s]+$/.test(t.url);

// Opciones de un formulario: radio o casilla.
export function opciones(caja, tipo, nombre, lista, elegidas = []) {
  caja.replaceChildren(...lista.map(({ id, texto, nota }) => {
    const l = document.createElement("label");
    const i = Object.assign(document.createElement("input"), { type: tipo, name: nombre, value: id, checked: elegidas.includes(id) });
    const s = document.createElement("span");
    s.append(Object.assign(document.createElement("b"), { textContent: texto }));
    if (nota) s.append(Object.assign(document.createElement("small"), { textContent: nota }));
    l.append(i, s);
    return l;
  }));
}

// Mensaje final con sus 2 botones. armar() devuelve { asunto, cuerpo } o { falta }.
export function salidaMensaje({ correo, armar }) {
  const $ = id => document.getElementById(id);
  const [txt, cop, env, est] = [$("mensaje"), $("copiar"), $("enviar"), $("estado")];
  let actual = null;
  cop.addEventListener("click", async () => {
    if (!actual) return;
    est.textContent = await copiar(actual.cuerpo)
      ? "Copiado. Ya lo pueden pegar en su correo."
      : "El navegador no dejó copiar. Seleccionen el texto y cópienlo a mano.";
  });
  env.addEventListener("click", e => {
    if (!actual) { e.preventDefault(); return; }
    est.textContent = `Se abre su programa de correo con todo escrito. Si no se abre, copien el mensaje y envíenlo a ${correo}.`;
  });
  return function pintar() {
    const r = armar();
    actual = r.falta ? null : r;
    txt.textContent = r.falta || r.cuerpo;
    txt.classList.toggle("vacio", !!r.falta);
    cop.disabled = !actual;
    est.textContent = "";
    if (actual) { env.href = enlaceCorreo(correo, r.asunto, r.cuerpo); env.removeAttribute("aria-disabled"); }
    else { env.removeAttribute("href"); env.setAttribute("aria-disabled", "true"); }
  };
}

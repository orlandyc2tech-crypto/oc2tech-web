// Dibuja el sticker y la taza en un canvas. Dibujos propios, hechos con formas simples en una caja de 100 x 100.
import { LETRAS } from "./datos.js";
import { MAX_TEXTO, color, particiones } from "./motor.js";
import { limpio } from "../comun.js";

const c = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const giro = (n, f) => Array.from({ length: n }, (_, i) => f(2 * Math.PI * i / n)).join("");
const P = (r, a) => [50 + r * Math.sin(a), 50 - r * Math.cos(a)];
const estrella = Array.from({ length: 10 }, (_, i) => P(i % 2 ? 20 : 46, Math.PI * i / 5).map(v => v.toFixed(1)).join(" ")).join("L");

export const DIBUJOS = [
  { id: "ninguno", texto: "Sin dibujo", partes: [] },
  { id: "corazon", texto: "Corazón", partes: [["M50 88C20 66 6 50 6 32 6 17 17 8 29 8c9 0 17 5 21 13C54 13 62 8 71 8c12 0 23 9 23 24 0 18-14 34-44 56Z", "#E11D48"], ["M20 33c0-7 4-12 10-12", "", "#FFC2D1", 6]] },
  { id: "estrella", texto: "Estrella", partes: [["M" + estrella + "Z", "#FFC21A"], ["M" + estrella + "Z", "", "#F08A00", 3]] },
  { id: "flor", texto: "Flor", partes: [[giro(6, a => c(50 + 25 * Math.sin(a), 50 - 25 * Math.cos(a), 17)), "#F0509B"], [c(50, 50, 14), "#FFD23F"]] },
  { id: "globo", texto: "Globo", partes: [["M50 70q-8 10 1 16t0 12", "", "#7A5270", 3], ["M50 4c18 0 30 13 30 30S64 68 50 68 20 51 20 34 32 4 50 4Z", "#EF4444"], ["M44 74h12l-6-8Z", "#B91C1C"], ["M31 32c0-9 5-16 12-18", "", "#FFC9C9", 5]] },
  { id: "pastel", texto: "Pastel", partes: [["M46 24h8v18h-8Z", "#4CB5F5"], ["M50 4c6 8 7 11 7 13a7 7 0 0 1-14 0c0-2 1-5 7-13Z", "#FF9F1C"], ["M24 42h52v22H24Z", "#FFB3C7"], ["M12 62h76v30H12Z", "#FF7BA0"], ["M12 62h76v7a9.5 9.5 0 0 1-19 0 9.5 9.5 0 0 1-19 0 9.5 9.5 0 0 1-19 0 9.5 9.5 0 0 1-19 0Z", "#FFFFFF"], [c(28, 82, 3) + c(50, 84, 3) + c(72, 82, 3), "#6D28A8"]] },
  { id: "corona", texto: "Corona", partes: [["M12 80 6 30l23 19L50 14l21 35 23-19-6 50Z", "#FFC21A"], ["M12 80h76v9H12Z", "#F08A00"], [c(50, 66, 6), "#E11D48"], [c(29, 68, 4) + c(71, 68, 4), "#1D9BF0"], [c(6, 28, 5) + c(50, 12, 5) + c(94, 28, 5), "#F08A00"]] },
  { id: "lazo", texto: "Lazo", partes: [["M46 54 30 92l12-4 8 8 8-8 12 4-16-38Z", "#B0126A"], ["M50 46C36 24 16 18 9 24c-7 7-7 41 0 47 7 7 27-1 41-17 14 16 34 24 41 17 7-6 7-40 0-47-7-6-27 0-41 22Z", "#F0509B"], [c(50, 50, 10), "#B0126A"]] },
  { id: "sol", texto: "Sol", partes: [[giro(8, a => { const [x, y] = P(47, a), [x1, y1] = P(27, a - .3), [x2, y2] = P(27, a + .3); return `M${x.toFixed(1)} ${y.toFixed(1)}L${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}Z`; }), "#FF9F1C"], [c(50, 50, 26), "#FFD23F"], [c(41, 47, 3) + c(59, 47, 3), "#7A3B00"], ["M41 57q9 8 18 0", "", "#7A3B00", 3]] },
  { id: "arcoiris", texto: "Arcoíris", partes: [["M4 78a46 46 0 0 1 92 0H79a29 29 0 0 0-58 0Z", "#EF4444"], ["M11 78a39 39 0 0 1 78 0H72a22 22 0 0 0-44 0Z", "#FFC21A"], ["M19 78a31 31 0 0 1 62 0H67a17 17 0 0 0-34 0Z", "#22B573"], ["M27 78a23 23 0 0 1 46 0H61a11 11 0 0 0-22 0Z", "#1D9BF0"], [c(12, 78, 11) + c(26, 80, 9) + c(74, 80, 9) + c(88, 78, 11), "#EAF4FF"]] },
  { id: "mariposa", texto: "Mariposa", partes: [["M50 46C40 16 14 8 7 17c-7 10 4 36 24 37-14 3-18 20-9 29 9 8 24-6 28-29 4 23 19 37 28 29 9-9 5-26-9-29 20-1 31-27 24-37C86 8 60 16 50 46Z", "#8B5CF6"], [c(24, 32, 8) + c(76, 32, 8), "#FFD23F"], [c(31, 70, 5) + c(69, 70, 5), "#FFB3C7"], ["M50 40v36M50 42q-4-14-12-18M50 42q4-14 12-18", "", "#3A1030", 5]] },
  { id: "birrete", texto: "Birrete", partes: [["M26 50v22c0 7 11 12 24 12s24-5 24-12V50Z", "#3730A3"], ["M50 18 2 42l48 24 48-24Z", "#1E1B6B"], ["M50 42 86 50v24", "", "#FFC21A", 4], [c(86, 78, 6), "#FFC21A"]] },
];
export const dibujo = id => DIBUJOS.find(x => x.id === id);

function trazos(ctx, id, caja, halo) {
  const { x, y, l } = caja, d = dibujo(id);
  ctx.save();
  ctx.translate(x - l / 2, y - l / 2);
  ctx.scale(l / 100, l / 100);
  ctx.lineJoin = ctx.lineCap = "round";
  if (halo) {
    ctx.strokeStyle = ctx.fillStyle = halo.color;
    for (const [p, relleno, , w = 0] of d.partes) { ctx.lineWidth = halo.ancho * 200 / l + w; const q = new Path2D(p); ctx.stroke(q); if (relleno) ctx.fill(q); }
  } else for (const [p, relleno, linea, w] of d.partes) {
    const q = new Path2D(p);
    if (relleno) { ctx.fillStyle = relleno; ctx.fill(q); }
    if (linea) { ctx.strokeStyle = linea; ctx.lineWidth = w; ctx.stroke(q); }
  }
  ctx.restore();
}

/* Texto: prueba todas las particiones y se queda con la que da la letra más grande. */
function encajar(ctx, texto, letra, caja) {
  const L = LETRAS.find(x => x.id === letra);
  const fuente = t => `${L.peso} ${t}px "${L.familia}", sans-serif`;
  ctx.font = fuente(100);
  let mejor = null;
  for (const lineas of particiones(texto)) {
    const m = lineas.map(t => ctx.measureText(t));
    const ancho = Math.max(...m.map(k => k.actualBoundingBoxLeft + k.actualBoundingBoxRight));
    const sube = m[0].actualBoundingBoxAscent, baja = m.at(-1).actualBoundingBoxDescent, salto = letra === "cursiva" ? 128 : 102;
    const alto = sube + baja + salto * (lineas.length - 1);
    const t = Math.min(caja.w / ancho, caja.h / alto) * 100;
    if (!mejor || t > mejor.t) mejor = { t, lineas, sube, alto, salto, anchos: m };
  }
  mejor.t = Math.min(mejor.t, caja.max || 999);
  const k = mejor.t / 100, y0 = caja.y - mejor.alto * k / 2 + mejor.sube * k;
  return { fuente: fuente(mejor.t), t: mejor.t, lineas: mejor.lineas.map((s, i) => {
    const q = mejor.anchos[i], w = (q.actualBoundingBoxLeft + q.actualBoundingBoxRight) * k;
    return { s, x: caja.x - w / 2 + q.actualBoundingBoxLeft * k, y: y0 + i * mejor.salto * k, w, cy: y0 + i * mejor.salto * k - mejor.sube * k / 2 };
  }) };
}
function letras(ctx, e, tinta, ancho = 0) {
  ctx.font = e.fuente;
  ctx.textAlign = "left"; ctx.textBaseline = "alphabetic"; ctx.lineJoin = ctx.lineCap = "round";
  ctx.fillStyle = ctx.strokeStyle = tinta; ctx.lineWidth = ancho * 2;
  for (const l of e.lineas) { if (ancho) ctx.strokeText(l.s, l.x, l.y); ctx.fillText(l.s, l.x, l.y); }
}

/* Reparte el dibujo y el texto dentro de una zona { x, y (centro), w, h } */
function repartir(ctx, d, z, lado = false) {
  const texto = limpio(d.texto, MAX_TEXTO), hay = d.dibujo !== "ninguno";
  if (!texto) return { texto: null, arte: hay ? { x: z.x, y: z.y, l: Math.min(z.w, z.h) * .92 } : null };
  if (!hay) return { texto: encajar(ctx, texto, d.letra, { ...z, max: 300 }), arte: null };
  if (lado) {
    const l = Math.min(z.h, z.w * .34), w = z.w - l - 40;
    return { arte: { x: z.x - z.w / 2 + l / 2, y: z.y, l }, texto: encajar(ctx, texto, d.letra, { x: z.x + z.w / 2 - w / 2, y: z.y, w, h: z.h }) };
  }
  const l = z.h * .46, h = z.h * .5, arriba = z.y - z.h / 2;
  return { arte: { x: z.x, y: arriba + l / 2, l }, texto: encajar(ctx, texto, d.letra, { x: z.x, y: arriba + z.h - h / 2, w: z.w, h, max: 260 }) };
}

/* Formas en una caja de 1000 x 1000 */
const BORDE = 34;
const FORMA = {
  redondo: { zona: { x: 500, y: 500, w: 640, h: 590 }, trazo: p => p.arc(500, 500, 440, 0, 7) },
  cuadrado: { zona: { x: 500, y: 500, w: 720, h: 700 }, trazo: p => p.roundRect(70, 70, 860, 860, 110) },
  etiqueta: { zona: { x: 500, y: 500, w: 780, h: 320 }, lado: true, trazo: p => p.roundRect(50, 270, 900, 460, 90) },
  corazon: { zona: { x: 500, y: 440, w: 640, h: 440 }, trazo: p => { p.moveTo(500, 930); p.bezierCurveTo(210, 720, 50, 560, 50, 350); p.bezierCurveTo(50, 190, 165, 85, 295, 85); p.bezierCurveTo(385, 85, 460, 130, 500, 210); p.bezierCurveTo(540, 130, 615, 85, 705, 85); p.bezierCurveTo(835, 85, 950, 190, 950, 350); p.bezierCurveTo(950, 560, 790, 720, 500, 930); p.closePath(); } },
  ondas: { zona: { x: 500, y: 500, w: 610, h: 570 }, trazo: p => { const n = 14; for (let i = 0; i <= n; i++) { const a = 2 * Math.PI * i / n, r = 385 / Math.cos(Math.PI / n), x = 500 + r * Math.cos(a), y = 500 + r * Math.sin(a); if (!i) p.moveTo(x, y); else { const m = a - Math.PI / n; p.quadraticCurveTo(500 + 505 * Math.cos(m), 500 + 505 * Math.sin(m), x, y); } } p.closePath(); } },
  contorno: { zona: { x: 500, y: 500, w: 700, h: 640 } },
};

function sticker(ctx, d) {
  const f = FORMA[d.forma], fondo = color(d.fondo), CORTE = "#E6007E";
  const r = repartir(ctx, d, f.zona, f.lado);
  if (f.trazo) {
    const p = new Path2D();
    f.trazo(p);
    ctx.lineJoin = "round";
    for (const [w, col] of [[BORDE * 2 + 8, CORTE], [BORDE * 2, "#fff"], [0, fondo]]) {
      ctx.fillStyle = ctx.strokeStyle = col; ctx.lineWidth = w;
      if (w) ctx.stroke(p);
      ctx.fill(p);
    }
  } else if (r.texto || r.arte) {
    // El texto se pega al dibujo y el conjunto se centra.
    if (r.texto && r.arte) {
      const ls = r.texto.lineas, alto = 2 * (ls[0].y - ls[0].cy), sube = ls[0].y - alto - (r.arte.y + r.arte.l / 2 + 14);
      const centro = (r.arte.y - r.arte.l / 2 + ls.at(-1).y - sube) / 2 - 500;
      for (const l of ls) { l.y -= sube + centro; l.cy -= sube + centro; }
      r.arte.y -= centro;
    }
    // Al contorno: la silueta sale de engordar el dibujo y las letras.
    const g = 46;
    for (const [w, col] of [[g + BORDE + 4, CORTE], [g + BORDE, "#fff"], [g, fondo]]) {
      if (r.arte) trazos(ctx, d.dibujo, r.arte, { ancho: w, color: col });
      if (r.texto) {
        letras(ctx, r.texto, col, w);
        // Una barra por línea y otra vertical, para que nunca quede en trozos sueltos.
        const ls = r.texto.lineas;
        ctx.lineCap = "round"; ctx.lineWidth = w * 2; ctx.strokeStyle = col;
        ctx.beginPath();
        for (const l of ls) { const m = Math.max(0, l.w / 2 - 10); ctx.moveTo(500 - m, l.cy); ctx.lineTo(500 + m, l.cy); }
        ctx.moveTo(500, ls[0].cy); ctx.lineTo(500, ls.at(-1).cy);
        ctx.stroke();
        if (r.arte) { ctx.lineWidth = Math.min(ls[0].w, r.arte.l) * .5 + w * 2; ctx.lineCap = "butt"; ctx.beginPath(); ctx.moveTo(500, r.arte.y); ctx.lineTo(500, ls[0].cy); ctx.stroke(); }
      }
    }
  }
  if (r.arte) { if (f.trazo) trazos(ctx, d.dibujo, r.arte, { ancho: 9, color: "#fff" }); trazos(ctx, d.dibujo, r.arte); }
  if (r.texto) letras(ctx, r.texto, color(d.tinta));
}

function lienzo(w, h) { return Object.assign(document.createElement("canvas"), { width: w, height: h }); }

function taza(ctx, d) {
  const [cx, arriba, abajo, R, ry] = [430, 210, 810, 320, 58], base = color(d.fondo);
  const cuerpo = new Path2D();
  cuerpo.moveTo(cx - R, arriba); cuerpo.lineTo(cx - R, abajo - 30);
  cuerpo.ellipse(cx, abajo - 30, R, ry, 0, Math.PI, 0, true);
  cuerpo.lineTo(cx + R, arriba); cuerpo.ellipse(cx, arriba, R, ry, 0, 0, Math.PI, false); cuerpo.closePath();
  // Sombra del piso y asa
  ctx.fillStyle = "rgba(58,16,48,.16)"; ctx.beginPath(); ctx.ellipse(cx + 40, abajo + 28, R + 50, 34, 0, 0, 7); ctx.fill();
  const asa = new Path2D("M735 330C905 300 950 400 940 500S850 690 730 680");
  ctx.lineCap = "butt";
  for (const [w, col] of [[78, "rgba(58,16,48,.35)"], [72, base], [18, "rgba(255,255,255,.35)"]]) { ctx.lineWidth = w; ctx.strokeStyle = col; ctx.stroke(asa); }
  ctx.fillStyle = base; ctx.fill(cuerpo);
  // El diseño se dibuja plano y después se dobla sobre el cilindro, columna por columna.
  const W = 640, H = 440, e = 2, plano = lienzo(W * e, H * e), q = plano.getContext("2d");
  q.scale(e, e);
  const r = repartir(q, d, { x: W / 2, y: H / 2, w: W - 60, h: H - 30 });
  if (r.arte) { trazos(q, d.dibujo, r.arte, { ancho: 7, color: "#fff" }); trazos(q, d.dibujo, r.arte); }
  if (r.texto) letras(q, r.texto, color(d.tinta));
  const medio = W / 2 / R, y0 = 300, paso = .5;
  for (let x = -R * Math.sin(medio); x < R * Math.sin(medio); x += paso) {
    const a = Math.asin(x / R), b = Math.asin(Math.min(1, (x + paso) / R));
    ctx.drawImage(plano, (W / 2 + a * R) * e, 0, Math.max(1, (b - a) * R * e), H * e, cx + x, y0 + ry * Math.cos(a) - ry * .4, paso + .6, H);
  }
  // Luz y borde
  const g = ctx.createLinearGradient(cx - R, 0, cx + R, 0);
  for (const [p, col] of [[0, "rgba(40,8,32,.34)"], [.16, "rgba(40,8,32,.04)"], [.28, "rgba(255,255,255,.26)"], [.42, "rgba(255,255,255,0)"], [.75, "rgba(40,8,32,.06)"], [1, "rgba(40,8,32,.42)"]]) g.addColorStop(p, col);
  ctx.fillStyle = g; ctx.fill(cuerpo);
  ctx.fillStyle = base; ctx.beginPath(); ctx.ellipse(cx, arriba, R, ry, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.45)"; ctx.fill();
  ctx.fillStyle = "#F1E4E0"; ctx.beginPath(); ctx.ellipse(cx, arriba + 4, R - 20, ry - 13, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "rgba(58,16,48,.28)"; ctx.beginPath(); ctx.ellipse(cx, arriba + 12, R - 26, ry - 22, 0, 0, 7); ctx.fill();
  if (d.fondo === "blanco") { ctx.strokeStyle = "rgba(58,16,48,.22)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(cx, arriba, R, ry, 0, 0, 7); ctx.stroke(); }
}

export function pintar(lienzo, d, lado = 1000) {
  lienzo.width = lienzo.height = lado;
  const ctx = lienzo.getContext("2d");
  ctx.scale(lado / 1000, lado / 1000);
  (d.pieza === "taza" ? taza : sticker)(ctx, d);
}

const cargadas = new Map();
export function cargarLetra(id) {
  if (!cargadas.has(id)) {
    const L = LETRAS.find(x => x.id === id);
    const f = new FontFace(L.familia, `url(${new URL(`letras/${L.archivo}.woff2`, import.meta.url)}) format("woff2")`, { weight: String(L.peso) });
    cargadas.set(id, f.load().then(x => { document.fonts.add(x); }).catch(() => { /* sin la letra se usa la del sistema */ }));
  }
  return cargadas.get(id);
}

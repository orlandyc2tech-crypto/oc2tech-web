/* Laptop genérica en 3D, dibujada con código. No copia ningún modelo real.
   Cambia con las respuestas: tamafilasTeclaso, sistema, teclado numérico, lector de tarjetas y RAM.
   Una unidad = 1 centímetro. La pantalla mira hacia +z. */
import * as T from "../lib/three/three-oc2.min.js";

const NARANJA = "#FF7A1A";
const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Texturas dibujadas en un canvas ---------- */
function lienzo(w, h, f) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d"), w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}
/* Escritorio inventado: la barra cambia de sitio según el sistema */
function escritorio(so, prop, tactil) {
  return lienzo(1024, Math.round(1024 / prop), (g, w, h) => {
    const d = g.createLinearGradient(0, 0, w, h); d.addColorStop(0, "#00142D"); d.addColorStop(.55, "#0B3B86"); d.addColorStop(1, "#00142D"); g.fillStyle = d; g.fillRect(0, 0, w, h);
    [["#0F55C4", .6], ["#1C6AE8", .74], [NARANJA, .88], ["#061B3C", .95]].forEach(([c, y], i) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, h * y); g.bezierCurveTo(w * .35, h * (y - .24 + i * .03), w * .6, h * (y + .12), w, h * (y - .18)); g.lineTo(w, h); g.lineTo(0, h); g.fill(); });
    const caja = (x, y, a, b, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, a, b, r); g.fill(); };
    caja(w * .1, h * .15, w * .46, h * .5, 12, "rgba(234,241,251,.95)"); caja(w * .1, h * .15, w * .46, h * .07, 12, "#C9D8EE");
    for (let i = 0; i < 6; i++) caja(w * .13, h * (.27 + i * .058), w * [.38, .32, .4, .24, .36, .18][i], h * .024, 4, i ? "#9DB2CE" : "#0A1F44");
    const n = 6, s = h * .07, iconos = (x, y) => { for (let i = 0; i < n; i++) caja(x + i * s * 1.35, y, s, s, s * .24, ["#FF7A1A", "#4D8DFF", "#46C98B", "#FFB84D", "#EAF1FB", "#0F55C4"][i]); };
    if (so === "macOS") { caja(0, 0, w, h * .045, 0, "rgba(0,20,45,.7)"); caja(w / 2 - s * 4.4, h * .87, s * 8.8, h * .105, 20, "rgba(234,241,251,.35)"); iconos(w / 2 - s * 3.9, h * .887); }
    else if (so === "ChromeOS") { caja(0, h * .9, w, h * .1, 0, "rgba(234,241,251,.9)"); caja(w * .02, h * .915, s, s, s, "#0A1F44"); iconos(w / 2 - s * 3.9, h * .915); }
    else if (so === "Windows") { caja(0, h * .9, w, h * .1, 0, "rgba(0,20,45,.85)"); iconos(w / 2 - s * 3.9, h * .915); }
    else iconos(w * .1, h * .8);
    g.fillStyle = "#fff"; g.font = `600 ${h * .085}px Outfit, sans-serif`; g.textAlign = "center"; g.fillText(so === "libre" ? "¿Cuál?" : so, w * .78, h * .33);
    if (tactil) { for (let i = 0; i < 3; i++) { g.strokeStyle = NARANJA; g.globalAlpha = 1 - i * .3; g.lineWidth = 9; g.beginPath(); g.arc(w * .76, h * .56, h * (.045 + i * .05), 0, 7); g.stroke(); } g.globalAlpha = 1; }
  });
}
const circuito = () => lienzo(512, 256, (g, w, h) => {
  g.fillStyle = "#0B3A2E"; g.fillRect(0, 0, w, h); g.strokeStyle = "#2F8A6A"; g.lineWidth = 3;
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 60; i++) { let x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 3; k++) { r() > .5 ? x += (r() - .5) * 170 : y += (r() - .5) * 90; g.lineTo(x, y); } g.stroke(); g.fillStyle = "#D7B56D"; g.fillRect(x - 4, y - 4, 8, 8); }
});
const rotulo = (l, w, h, fondo, tinta) => lienzo(w, h, g => {
  g.fillStyle = fondo; g.fillRect(0, 0, w, h); g.fillStyle = tinta; g.textAlign = "center"; g.textBaseline = "middle";
  l.forEach(([t, s, y]) => { g.font = `600 ${s}px Outfit, sans-serif`; g.fillText(t, w / 2, h * y, w * .9); });
});

/* ---------- Formas ---------- */
function redondo(w, h, r) {
  const s = new T.Shape(), x = -w / 2, y = -h / 2; r = Math.min(r, w / 2 - .001, h / 2 - .001);
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2);
  s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return s;
}
/* Placa de esquinas redondas en el plano xy, centrada en z */
function placa(w, h, d, r, mat, canto = .04) {
  const b = Math.min(canto, d / 2 - .001), g = new T.ExtrudeGeometry(redondo(w - b * 2, h - b * 2, Math.max(r - b, .02)), { depth: d - b * 2, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: 12 });
  g.translate(0, 0, -d / 2 + b); return new T.Mesh(g, mat);
}
/* La misma placa, acostada: ancho en x, fondo en z, grosor en y */
function tabla(...a) { const m = placa(...a); m.geometry.rotateX(-Math.PI / 2); return m; }
function lamina(w, h, r, mat) {
  const g = new T.ShapeGeometry(redondo(w, h, r), 12), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5);
  return new T.Mesh(g, mat);
}
const acostada = (...a) => { const m = lamina(...a); m.geometry.rotateX(-Math.PI / 2); return m; };
const metal = (c, r = .36) => new T.MeshStandardMaterial({ color: c, metalness: .62, roughness: r });
const mate = (c, r = .7) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: .1 });
const pinta = (m, parte) => { m.traverse(o => { o.userData.parte = parte; }); return m; };
const en = (o, x, y, z) => { o.position.set(x, y, z); return o; };

/* Teclas: una sola malla repetida */
function teclas(ancho, fondo, num, color) {
  const g = new T.Group(), paso = fondo / 6, filas = [], hueco = num ? ancho * .235 : 0, w = ancho - hueco, m = new T.Matrix4(), l = [];
  const fila = (y, xs, x0) => { let x = x0; for (const a of xs) { filas.push([x + a / 2, y, a]); x += a; } };
  const u = w / 15, filasTeclas = [Array(15).fill(1), [...Array(13).fill(1), 2], [1.5, ...Array(12).fill(1), 1.5], [1.8, ...Array(11).fill(1), 2.2], [2.3, ...Array(10).fill(1), 2.7], [1.2, 1, 1, 1.2, 5.6, 1, 1, 1, 1, 1]];
  filasTeclas.forEach((f, i) => fila(-fondo / 2 + paso * (i + .5), f.map(v => v * u), -ancho / 2));
  if (num) for (let i = 0; i < 6; i++) fila(-fondo / 2 + paso * (i + .5), Array(4).fill((hueco - .5) / 4), ancho / 2 - hueco + .5);
  for (const [x, z, a] of filas) { m.makeScale(a - .16, 1, paso - .16); m.setPosition(x, 0, z); l.push(m.clone()); }
  const malla = (q, c) => { const k = new T.InstancedMesh(new T.BoxGeometry(1, .14, 1), mate(c, .6), q.length); q.forEach((x, i) => k.setMatrixAt(i, x)); g.add(k); };
  malla(num ? l.slice(0, -24) : l, color); if (num) malla(l.slice(-24), num === "marcado" ? NARANJA : color);
  return g;
}

/* o = { pulg, prop, so, tactil, num, lector, ram, precio, color, oscuro } */
export function crear(o) {
  const g = new T.Group(), anclas = {}, prop = o.prop || 1.6, W = o.pulg * 2.54 * prop / Math.hypot(prop, 1) + 1.3, D = (W - 1.3) / prop + 1.9, G = o.gruesa ? 2 : 1.35, col = o.color || "#A9B4C4";
  const base = new T.Group(), arriba = new T.Group(), lateral = new T.Group(); g.add(base, arriba);

  /* Fondo del chasis, con las piezas de adentro */
  const s = redondo(W, D, 1); s.holes.push(redondo(W - .7, D - .7, .7));
  const pared = new T.Mesh(new T.ExtrudeGeometry(s, { depth: G - .3, bevelEnabled: false, curveSegments: 12 }), metal(col)); pared.geometry.rotateX(-Math.PI / 2); base.add(pared, en(tabla(W, D, .16, 1, metal(col)), 0, .02, 0));
  const dentro = new T.Group(); base.add(dentro);
  const bat = new T.Group(); for (let i = 0; i < 3; i++) bat.add(en(tabla(W * .25, D * .34, .6, .25, mate("#20262F", .5), .06), (i - 1) * W * .262, 0, 0));
  const et = acostada(W * .74, 2.2, .2, new T.MeshStandardMaterial({ roughness: .6, map: rotulo([["BATERÍA", 92, .52]], 1024, 104, "#20262F", "#FF9A4D") })); bat.add(en(et, 0, .32, 0));
  dentro.add(pinta(en(bat, 0, .5, D * .27), "donde"));
  const pcb = acostada(W * .84, D * .4, .3, new T.MeshStandardMaterial({ map: circuito(), roughness: .6 })); dentro.add(en(pcb, 0, .3, -D * .2));
  const chip = new T.Group(); chip.add(tabla(3, 3, .3, .15, mate("#1B2029", .35)), en(acostada(2.8, 2.8, .1, new T.MeshStandardMaterial({ roughness: .5, map: rotulo([["CPU", 90, .5]], 256, 256, "#1B2029", "#D9E4F5") })), 0, .16, 0)); dentro.add(pinta(en(chip, -W * .04, .5, -D * .2), "uso"));
  for (const x of [-1, 1]) { const v = new T.Group(); v.add(new T.Mesh(new T.CylinderGeometry(2.3, 2.3, .4, 40), mate("#141922"))); for (let i = 0; i < 18; i++) { const a = new T.Mesh(new T.BoxGeometry(1.3, .3, .1), mate("#55617A")); a.position.set(Math.cos(i * .349) * 1.4, .15, Math.sin(i * .349) * 1.4); a.rotation.y = -i * .349 + .5; v.add(a); } v.add(new T.Mesh(new T.CylinderGeometry(.6, .6, .5, 24), metal("#8893A6"))); dentro.add(en(v, x * W * .31, .55, -D * .26)); }
  const ram = new T.Group(), sel = o.ram ? NARANJA : "#123A7A"; ram.add(tabla(5.4, 2.6, .14, .08, mate(sel, .5))); for (let i = 0; i < 4; i++) ram.add(en(tabla(.95, 1.5, .16, .05, mate("#141922", .4)), -1.95 + i * 1.3, .13, .15));
  ram.add(en(acostada(5.2, .55, .05, new T.MeshStandardMaterial({ map: rotulo([["RAM", 44, .54]], 512, 54, sel, "#FFFFFF") })), 0, .09, -.95)); dentro.add(pinta(en(ram, W * .115, .5, -D * .06), "extra"));

  /* Tapa del teclado */
  arriba.add(en(tabla(W, D, .32, 1, metal(col), .1), 0, G - .16, 0));
  const kw = W * (o.num ? .93 : .84), kd = Math.min(D * .43, 9.6), kz = -D * .5 + 2 + kd / 2, kb = new T.Group();
  kb.add(tabla(kw + .4, kd + .4, .05, .3, mate(o.oscuro ? "#0C1017" : "#1A2130", .8), .01), en(teclas(kw, kd, o.num, o.oscuro ? "#2A3240" : "#2B3443"), 0, .06, 0));
  arriba.add(pinta(en(kb, 0, G + .005, kz), "uso"));
  const pad = tabla(W * .34, D * .26, .05, .4, metal(col, .5), .01); arriba.add(en(pad, 0, G + .01, D * .5 - D * .13 - .9)); pad.material.color.offsetHSL(0, 0, -.05);
  if (o.precio) { const e = new T.Group(); e.add(tabla(6.2, 3.4, .06, .35, mate("#FFFFFF", .8), .01), en(acostada(5.9, 3.1, .25, new T.MeshStandardMaterial({ roughness: .8, map: rotulo([[o.precio[0], 62, .3], [o.precio[1], 118, .66]], 472, 248, "#FFFFFF", "#0A1F44") })), 0, .04, 0)); arriba.add(pinta(en(e, -W * .335, G + .04, D * .27), "precio")); }

  /* Puertos en los costados */
  const negro = () => mate("#05070B", .35), hoyo = (lado, z, l, a, c) => lateral.add(en(new T.Mesh(new T.BoxGeometry(.12, a, l), c || negro()), lado * (W / 2 - .02), G * .46, z));
  hoyo(-1, -D * .3, 1.5, .5); hoyo(-1, -D * .18, .9, .3); hoyo(-1, -D * .09, .9, .3);
  hoyo(1, -D * .3, 1.35, .55, mate("#1C6AE8", .4)); hoyo(1, -D * .17, 1.35, .55, mate("#1C6AE8", .4));
  const j = new T.Mesh(new T.CylinderGeometry(.2, .2, .1, 20), negro()); j.rotation.z = Math.PI / 2; lateral.add(en(j, W / 2 - .02, G * .46, -D * .07));
  if (o.lector) { hoyo(1, D * .06, 2.6, .3); const t = tabla(2.6, 2.3, .18, .15, mate(NARANJA, .5)); lateral.add(en(t, W / 2 + .75, G * .46, D * .06)); }
  base.add(pinta(lateral, "extra"));

  /* Pantalla con bisagra */
  const tapa = new T.Group(), H = D - .3; tapa.position.set(0, G, -D / 2 + .15); arriba.add(tapa);
  tapa.add(en(placa(W, H, .5, .9, metal(col), .1), 0, H / 2 + .1, -.2)); tapa.add(en(lamina(W - .3, H - .3, .75, mate("#05070B", .35)), 0, H / 2 + .1, .06));
  const im = lamina(W - 1.1, (W - 1.1) / prop, .3, new T.MeshBasicMaterial({ map: escritorio(o.so || "libre", prop, o.tactil), toneMapped: false })); tapa.add(en(im, 0, H / 2 + .25, .075)); tapa.add(en(new T.Mesh(new T.CircleGeometry(.13, 20), mate("#1B2A48", .2)), 0, H - .12, .08));
  pinta(tapa, "so");
  const eje = new T.Mesh(new T.CylinderGeometry(.3, .3, W * .8, 20), mate("#141922")); eje.rotation.z = Math.PI / 2; arriba.add(en(eje, 0, G - .02, -D / 2 + .1));

  anclas.so = { o: tapa, v: new T.Vector3(W * .3, H * .82, .1) }; anclas.uso = { o: kb, v: new T.Vector3(-kw * .3, .2, 0) }; anclas.donde = { o: bat, v: new T.Vector3(W * .28, .3, D * .1) };
  anclas.extra = { o: lateral, v: new T.Vector3(W / 2, G * .46, -D * .17) }; anclas.precio = { o: arriba, v: new T.Vector3(-W * .335, G + .1, D * .27) };
  const centro = new T.Group(); while (g.children.length) centro.add(g.children[0]); centro.position.y = -H * .42; g.add(centro);
  dentro.visible = false;
  return { g, anclas, W, H, D, abrir(t) { tapa.rotation.x = Math.PI / 2 * (1 - t) - .3 * t; }, despiece(t) { arriba.position.y = t * 12; dentro.visible = t > .002; } };
}

function liberar(o) { o.traverse(m => { if (m.geometry) m.geometry.dispose(); for (const t of [].concat(m.material || [])) { if (t.map) t.map.dispose(); t.dispose(); } }); }

/* ---------- Visor ---------- */
const VISTAS = { /* giro, inclinación, acercamiento, despiece, apertura, altura del foco */
  inicio: [-.5, .42, 1, 0, 1, 0], so: [-.22, .14, 1.1, 0, 1, 1], uso: [-.3, .85, 1.2, 0, 1, -3], extra: [-1.05, .36, 1.2, 0, 1, -3], donde: [-.4, .62, 1.05, 1, 1, 3.5], ram: [-.4, .7, 1.1, 1, 1, 1.5], precio: [.28, .8, 1.15, 0, 1, -3], cerrada: [-.5, .5, 1, 0, 0, -6], foto: [-.52, .34, 1, 0, 1, 0]
};
export class Visor {
  constructor(caja, { alTocar, nombre = "Laptop en 3D" } = {}) {
    this.caja = caja; this.alTocar = alTocar; const n = VISTAS.inicio; this.m = { yaw: n[0], pitch: n[1], zoom: 1, exp: 0, ab: 1, foco: 0 }; this.v = { ...this.m, ab: 0, yaw: n[0] - .5 }; if (quieto) this.v = { ...this.m };
    const r = this.r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: !!window.__captura }); r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1.12;
    r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.domElement.setAttribute("role", "img"); r.domElement.setAttribute("aria-label", nombre); caja.prepend(r.domElement);
    r.domElement.addEventListener("webglcontextlost", e => { if (!this.fin) { e.preventDefault(); if (this.alPerder) this.alPerder(); } });
    this.s = new T.Scene(); this.cam = new T.PerspectiveCamera(26, 1, 1, 600);
    const pm = new T.PMREMGenerator(r); this.env = pm.fromScene(new T.RoomEnvironment(), .04); this.s.environment = this.env.texture; this.s.environmentIntensity = .55; pm.dispose();
    const a = new T.DirectionalLight("#FFFFFF", 1.6), b = new T.DirectionalLight("#7FB0FF", .8), c = new T.DirectionalLight("#FFB27A", .5); this.cam.add(a, b, c); this.s.add(this.cam);
    a.position.set(-8, 16, 8); b.position.set(14, 3, 2); c.position.set(0, -12, 4);
    this.giro = new T.Group(); this.s.add(this.giro);
    this.ro = new ResizeObserver(() => { this.medir(); this.pedir(); }); this.ro.observe(caja);
    this.ve = true; this.io = new IntersectionObserver(x => { this.ve = x[x.length - 1].isIntersecting; if (this.ve) this.pedir(); }); this.io.observe(caja);
    this.arrastre(); this.medir();
  }
  medir() { const w = this.caja.clientWidth || 1, h = this.caja.clientHeight || 1; this.w = w; this.h = h; this.r.setSize(w, h); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); }
  parte(e) {
    const c = this.r.domElement, b = c.getBoundingClientRect(), px = e.clientX - b.left, py = e.clientY - b.top; if (!this.it) return null;
    for (const k in this.it.anclas) { const [x, y] = this.punto(k); if (Math.hypot(x - px, y - py) < 16) return k; } /* los puntos de las etiquetas también se tocan */
    const rc = this.rc || (this.rc = new T.Raycaster()); rc.setFromCamera(new T.Vector2(px / b.width * 2 - 1, 1 - py / b.height * 2), this.cam);
    const x = rc.intersectObject(this.giro, true).find(q => { let o = q.object; while (o) { if (!o.visible) return false; o = o.parent; } return true; }); return x ? x.object.userData.parte || null : null;
  }
  arrastre() {
    const c = this.r.domElement; let d = null; c.style.touchAction = "pan-y"; c.style.cursor = "grab";
    c.addEventListener("pointerdown", e => { d = { x: e.clientX, y: e.clientY, yaw: this.m.yaw, pitch: this.m.pitch, n: 0 }; c.setPointerCapture(e.pointerId); c.style.cursor = "grabbing"; });
    c.addEventListener("pointermove", e => {
      if (!d) { if (e.pointerType === "mouse") { const x = this.parte(e); c.style.cursor = x ? "pointer" : "grab"; this.brillar(x); } return; }
      const dx = e.clientX - d.x, dy = e.clientY - d.y; d.n = Math.max(d.n, Math.hypot(dx, dy)); this.m.yaw = d.yaw + dx * .009; this.m.pitch = Math.max(-.3, Math.min(1.35, d.pitch + dy * .007)); this.pedir();
    });
    c.addEventListener("pointerup", e => { if (d && d.n < 6 && this.alTocar) { const x = this.parte(e); if (x) this.alTocar(x); } d = null; c.style.cursor = "grab"; });
    c.addEventListener("pointercancel", () => { d = null; }); c.addEventListener("pointerleave", () => this.brillar());
  }
  /* Resalta en naranja la parte bajo el cursor */
  brillar(parte) {
    if (parte === this.bk || !this.it) return; this.bk = parte;
    this.it.g.traverse(o => { if (o.material && o.material.emissive && o.userData.parte) { const si = parte && o.userData.parte === parte; o.material.emissive.set(si ? NARANJA : "#000"); o.material.emissiveIntensity = si ? .26 : 1; } }); this.pedir();
  }
  poner(o) { if (this.it) { this.giro.remove(this.it.g); liberar(this.it.g); } this.bk = null; this.it = crear(o); this.giro.add(this.it.g); this.pedir(); }
  vista(n, ya) { const [y, p, z, e, a, f] = VISTAS[n] || VISTAS.inicio, t = Math.PI * 2; this.m = { yaw: y + t * Math.round((this.v.yaw - y) / t), pitch: p, zoom: z, exp: e, ab: a, foco: f }; if (ya || quieto) this.v = { ...this.m }; this.pedir(); }
  pedir() { if (!this.f && !this.fin) this.f = requestAnimationFrame(t => { this.f = 0; this.cuadro(t); }); }
  cuadro(t) {
    if (!this.ve || !this.it) { this.ta = 0; return; }
    const dt = Math.min((t - (this.ta || t - 16)) / 1000, .1), k = quieto ? 1 : 1 - Math.exp(-dt * 6); let mueve = false;
    for (const x in this.m) { const q = this.m[x] - this.v[x]; if (Math.abs(q) > .0008) { this.v[x] += q * k; mueve = true; } else this.v[x] = this.m[x]; }
    this.dibujar(); this.ta = mueve ? t : 0; if (mueve) this.pedir();
  }
  dibujar() {
    const v = this.v, i = this.it; i.abrir(v.ab); i.despiece(v.exp); this.giro.rotation.set(v.pitch, v.yaw, 0, "XYZ");
    const f = Math.tan(this.cam.fov * Math.PI / 360), ancho = Math.hypot(i.W, i.D * .7), alto = i.H * 1.62 + v.exp * 11, lado = this.margen ? (this.w > 520 ? 1 - Math.min(2 * this.margen / this.w, .42) : .74) : .94;
    const dist = Math.max(alto / 2 / f, ancho / 2 / (f * this.cam.aspect * lado)) / v.zoom + i.D * .55;
    this.cam.position.set(0, v.foco, dist); this.cam.lookAt(0, v.foco, 0); this.r.render(this.s, this.cam); if (this.alDibujar) this.alDibujar();
  }
  /* Posición en pantalla de una parte */
  punto(parte) { const a = this.it.anclas[parte], v = a.v.clone(); a.o.updateWorldMatrix(true, false); v.applyMatrix4(a.o.matrixWorld).project(this.cam); return [(v.x + 1) / 2 * this.w, (1 - v.y) / 2 * this.h]; }
  destruir() { this.fin = true; cancelAnimationFrame(this.f); this.ro.disconnect(); this.io.disconnect(); if (this.it) liberar(this.it.g); this.env.dispose(); this.r.dispose(); this.r.forceContextLoss(); this.r.domElement.remove(); }
}

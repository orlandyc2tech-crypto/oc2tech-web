/* Teléfonos en 3D: se dibujan con código a partir de las medidas y las cámaras de catalogo.js.
   Son modelos orientativos, no réplicas. Una unidad = 1 centímetro.
   La pantalla mira hacia +z y la espalda hacia -z. */
import * as T from "../lib/three/three-oc2.min.js";
const { RoomEnvironment } = T;

const NARANJA = "#FF7A1A";
const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Texturas dibujadas en un canvas ---------- */
function lienzo(w, h, f) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d"), w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}
/* reloj = altura de la hora en la pantalla (parte del alto); 0 la quita */
function fondo(color, prop, reloj = .24) {
  return lienzo(512, Math.round(512 / prop), (g, w, h) => {
    const d = g.createLinearGradient(0, 0, w, h); d.addColorStop(0, "#00142D"); d.addColorStop(.55, "#0B3B86"); d.addColorStop(1, "#00142D");
    g.fillStyle = d; g.fillRect(0, 0, w, h);
    const ondas = [["#0F55C4", .62], [color, .74], [NARANJA, .86], ["#061B3C", .93]];
    ondas.forEach(([c, y], i) => { g.fillStyle = c; g.globalAlpha = .9; g.beginPath(); g.moveTo(0, h * y); g.bezierCurveTo(w * .35, h * (y - .22 + i * .03), w * .6, h * (y + .12), w, h * (y - .16)); g.lineTo(w, h); g.lineTo(0, h); g.fill(); });
    g.globalAlpha = 1;
    if (reloj) { g.fillStyle = "#fff"; g.textAlign = "center"; const s = Math.min(w, h) * .2; g.font = `600 ${s}px Outfit, sans-serif`; g.fillText("10:09", w / 2, h * reloj); }
  });
}
const circuito = () => lienzo(512, 512, (g, w) => {
  g.fillStyle = "#0B3A2E"; g.fillRect(0, 0, w, w); g.strokeStyle = "#2F8A6A"; g.lineWidth = 3;
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 70; i++) { let x = r() * w, y = r() * w; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 3; k++) { r() > .5 ? x += (r() - .5) * 170 : y += (r() - .5) * 170; g.lineTo(x, y); } g.stroke(); g.fillStyle = "#D7B56D"; g.fillRect(x - 5, y - 5, 10, 10); }
});
const rotulo = (l, w, h, fondo, tinta) => lienzo(w, h, g => {
  g.fillStyle = fondo; g.fillRect(0, 0, w, h); g.fillStyle = tinta; g.textAlign = "center"; g.textBaseline = "middle";
  l.forEach(([t, s, y]) => { g.font = `600 ${s}px Outfit, sans-serif`; g.fillText(t, w / 2, h * y, w * .88); });
});

/* ---------- Formas ---------- */
/* recto = lado con esquinas casi rectas ("x-" izquierdo, "x+" derecho, "y-" abajo, "y+" arriba): lo usan las mitades de los plegables */
function redondo(w, h, r, recto) {
  const s = new T.Shape(), x = -w / 2, y = -h / 2; r = Math.min(r, w / 2 - .001, h / 2 - .001);
  const q = (...l) => l.includes(recto) ? .03 : r, a = q("x-", "y-"), b = q("x+", "y-"), c = q("x+", "y+"), d = q("x-", "y+");
  s.moveTo(x + a, y); s.lineTo(x + w - b, y); s.absarc(x + w - b, y + b, b, -Math.PI / 2, 0); s.lineTo(x + w, y + h - c); s.absarc(x + w - c, y + h - c, c, 0, Math.PI / 2);
  s.lineTo(x + d, y + h); s.absarc(x + d, y + h - d, d, Math.PI / 2, Math.PI); s.lineTo(x, y + a); s.absarc(x + a, y + a, a, Math.PI, Math.PI * 1.5); return s;
}
/* Placa de esquinas redondas centrada en z */
function placa(w, h, d, r, mat, canto = .03, recto) {
  const b = Math.min(canto, d / 2 - .001), g = new T.ExtrudeGeometry(redondo(w - b * 2, h - b * 2, Math.max(r - b, .02), recto), { depth: d - b * 2, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: 14 });
  g.translate(0, 0, -d / 2 + b); return new T.Mesh(g, mat);
}
/* Lámina plana con textura que ocupa toda la forma */
function lamina(w, h, r, mat, recto) {
  const g = new T.ShapeGeometry(redondo(w, h, r, recto), 14), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5);
  return new T.Mesh(g, mat);
}
const metal = (c, r = .28) => new T.MeshStandardMaterial({ color: c, metalness: .8, roughness: r });
const vidrio = c => new T.MeshPhysicalMaterial({ color: c, metalness: .05, roughness: .42, clearcoat: .55, clearcoatRoughness: .18 });
const mate = (c, r = .7) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: .1 });
const pinta = (m, parte) => { m.traverse(o => { o.userData.parte = parte; }); return m; };

function lente(r) {
  const g = new T.Group(), cil = (rad, alto, m, z, rad2 = rad) => { const c = new T.Mesh(new T.CylinderGeometry(rad, rad2, alto, 40), m); c.rotation.x = Math.PI / 2; c.position.z = z; g.add(c); };
  cil(r, .16, metal("#8D949E", .22), -.08);
  cil(r * .88, .02, new T.MeshPhysicalMaterial({ color: "#04070D", roughness: .08, clearcoat: 1 }), -.165);
  cil(r * .52, .02, mate("#11161F", .35), -.172);
  cil(r * .36, .02, new T.MeshPhysicalMaterial({ color: "#0B1630", roughness: .08, metalness: .3, clearcoat: 1, iridescence: .7, iridescenceIOR: 1.6 }), -.178);
  cil(r * .14, .02, new T.MeshPhysicalMaterial({ color: "#02040A", roughness: .02, clearcoat: 1 }), -.186);
  const luz = new T.Mesh(new T.CircleGeometry(r * .09, 20), new T.MeshBasicMaterial({ color: "#9FC2FF", transparent: true, opacity: .8 })); luz.rotation.y = Math.PI; luz.position.set(r * .2, r * .22, -.199); g.add(luz);
  return g;
}

/* Cámaras: posición medida desde la esquina superior izquierda vista por detrás.
   isla = [x, y, ancho, alto, radio] */
function camaras(p, W) {
  const c = {
    una: { l: [[1.5, 1.5, .78]], f: [2.75, 1.5] },
    dos: { isla: [.45, .45, 2.35, 4.1, 1.17], l: [[1.62, 1.6, .8], [1.62, 3.4, .8]], f: [3.35, 2.5] },
    meseta: { isla: [.3, .3, W - .6, 4, 1.25], l: [[1.55, 1.45, .8], [1.55, 3.15, .8], [3.25, 2.3, .8]], f: [W - 1.3, 1.5] },
    columna: { isla: [.55, .55, 1.75, 5.4, .87], l: [[1.42, 1.45, .64], [1.42, 3.2, .64], [1.42, 4.95, p.zoom ? .64 : .44]], f: [2.85, 1.45] },
    ultra: { l: [[1.55, 1.6, .78], [1.55, 3.5, .78], [1.55, 5.4, .78], [3.3, 2.5, .5], [3.3, 4.4, .5]], f: [3.3, 1.4] },
    barra: { isla: [.3, 1.5, W - .6, 2.2, 1.1], l: [[1.45, 2.6, .66], [3, 2.6, .66], ...(p.zoom ? [[4.55, 2.6, .5]] : [])], f: [W - 1.2, 2.6] },
    cuadro: { isla: [.5, .5, 3.9, 3.9, .95], l: [[1.55, 1.55, .72], [3.35, 1.55, .72], [1.55, 3.35, .72]], f: [3.35, 3.35] },
    concha: { l: [[1.45, 1.45, .75], [3.25, 1.45, .75]], f: [4.7, 1.45] },
    libro: { isla: [.55, .55, 1.8, 3.7, .9], l: [[1.45, 1.5, .68], [1.45, 3.3, .68]], f: [2.95, 1.5] }
  }[p.dib];
  return c;
}
/* Pone las cámaras en un grupo cuya espalda está en z = zb */
function ponerCamaras(g, p, W, H, zb) {
  const c = camaras(p, W), k = new T.Group(), fino = p.id === "p10a", alto = fino ? .03 : .16;
  const pos = (x, y) => [W / 2 - x, H / 2 - y];
  if (c.isla) { const [x, y, w, h, r] = c.isla, m = placa(w, h, alto + .06, r, p.dib === "barra" ? vidrio("#10141B") : metal(p.color, .34), .05), q = pos(x + w / 2, y + h / 2); m.position.set(q[0], q[1], -alto / 2 + .03); k.add(m); }
  for (const [x, y, r] of c.l) { const m = lente(r), q = pos(x, y); m.position.set(q[0], q[1], c.isla ? -alto + .02 : 0); k.add(m); }
  if (c.f) { const f = new T.Mesh(new T.CylinderGeometry(.2, .2, .03, 24), new T.MeshStandardMaterial({ color: "#FFF3D6", emissive: "#FFE2A0", emissiveIntensity: .35, roughness: .4 })), q = pos(...c.f); f.rotation.x = Math.PI / 2; f.position.set(q[0], q[1], c.isla && ["meseta", "barra", "cuadro"].includes(p.dib) ? -alto - .01 : -.01); k.add(f); }
  k.position.z = zb; g.add(pinta(k, "cam"));
  const a = pos(c.l[0][0], c.l[0][1]);
  return { grupo: k, ancla: new T.Vector3(a[0], a[1], -.3) };
}
function lapiz(H) {
  const g = new T.Group(), m = mate("#1A1F28", .4), a = new T.Mesh(new T.CylinderGeometry(.24, .24, H * .62, 24), m), b = new T.Mesh(new T.ConeGeometry(.24, .7, 24), metal("#9AA3AF"));
  b.rotation.z = Math.PI; b.position.y = -H * .31 - .35; const c = new T.Mesh(new T.CylinderGeometry(.24, .24, .5, 24), metal(NARANJA, .4)); c.position.y = H * .31 + .25; g.add(a, b, c); return g;
}

/* ---------- Teléfono rígido, con piezas interiores ---------- */
function rigido(p) {
  const g = new T.Group(), [H, W, D] = p.mm.map(v => v / 10), R = p.marca === "Samsung" && p.dib === "ultra" ? .75 : 1.05, e = .1, zb = -D / 2, capas = [], anclas = {};
  const capa = (o, dz, z = o.position.z) => { capas.push({ o, z, dz }); g.add(o); return o; };

  /* Marco hueco con botones, puerto y bandeja */
  const s = redondo(W, H, R); s.holes.push(redondo(W - .5, H - .5, R - .2));
  const mg = new T.ExtrudeGeometry(s, { depth: D - e * 2 - .08, bevelThickness: .04, bevelSize: .04, bevelOffset: -.04, bevelSegments: 3, curveSegments: 14 }); mg.translate(0, 0, -(D - e * 2 - .08) / 2);
  const marco = new T.Group(), mm = metal(p.color); marco.add(new T.Mesh(mg, mm));
  const boton = (y, l, lado) => { const b = placa(.09, l, .26, .05, mm, .02); b.position.set(lado * (W / 2 + .025), y, 0); marco.add(b); };
  boton(H * .2, 1.5, 1); boton(H * .24, 1, -1); boton(H * .13, 1, -1);
  const puertos = new T.Group(), usb = placa(.92, .34, .12, .17, mate("#05070B", .3), .02); usb.rotation.x = Math.PI / 2; usb.position.y = -H / 2 - .02; puertos.add(usb);
  for (let i = 0; i < 5; i++) { const b = new T.Mesh(new T.CylinderGeometry(.07, .07, .06, 16), mate("#05070B")); b.position.set(1 + i * .26, -H / 2 - .015, 0); puertos.add(b); }
  if (p.jack) { const j = new T.Mesh(new T.TorusGeometry(.2, .05, 12, 28), metal("#C8CDD4")), h = new T.Mesh(new T.CylinderGeometry(.18, .18, .05, 24), mate("#020305")); j.rotation.x = Math.PI / 2; j.position.set(-1.5, -H / 2 - .03, 0); h.position.set(-1.5, -H / 2 - .02, 0); puertos.add(j, h); }
  if (p.sim !== false) { const b = placa(.1, 1.3, .24, .05, metal("#AEB6C1", .4), .02); b.position.set(-W / 2 - .02, -H * .12, 0); puertos.add(b); }
  marco.add(pinta(puertos, "extra")); capa(marco, 0);
  anclas.extra = { o: marco, v: new T.Vector3(0, -H / 2, 0) };

  /* Pantalla */
  const pan = new T.Group(), cr = placa(W - .06, H - .06, e, R - .03, new T.MeshPhysicalMaterial({ color: "#05070B", roughness: .12, clearcoat: 1 }), .03), im = lamina(W - .42, H - .42, R - .2, new T.MeshBasicMaterial({ map: fondo(p.color, W / H), toneMapped: false }));
  im.position.z = e / 2 + .004; pan.add(cr, im);
  const ojo = p.marca === "Apple" ? placa(1.7, .46, .012, .23, mate("#000", .2), .002) : new T.Mesh(new T.CircleGeometry(.17, 28), mate("#000", .2)); ojo.position.set(0, H / 2 - .62, e / 2 + .012); pan.add(ojo);
  pan.position.z = D / 2 - e / 2; capa(pinta(pan, "tam"), 3.4); anclas.tam = { o: pan, v: new T.Vector3(-W * .36, -H * .3, .1) };

  /* Interior: batería, placa, procesador y antena de carga */
  const bw = W * .56, bh = H * .5, dentro = Math.max(D - .5, .25), bat = placa(bw, bh, dentro, .2, mate("#171B22", .55), .04);
  const et = lamina(bw - .3, bh - .3, .12, new T.MeshStandardMaterial({ roughness: .6, map: rotulo([[p.mah ? p.mah.toLocaleString("en-US") : "Li-ion", 118, .42], [p.mah ? "mAh" : "batería", 64, .56]], 384, Math.round(384 * bh / bw), "#20262F", "#FF9A4D") }));
  et.rotation.y = Math.PI; et.position.z = -dentro / 2 - .006; const bt = new T.Group(); bt.add(bat, et); bt.position.set(W * .14, -H * .13, 0); capa(pinta(bt, "bat"), 0);
  anclas.bat = { o: bt, v: new T.Vector3(0, 0, -dentro / 2) };
  const pcb = new T.MeshStandardMaterial({ map: circuito(), roughness: .55 }), pl = new T.Group(), a1 = placa(W - .8, H * .24, .1, .15, pcb, .01), a2 = placa(W * .22, H * .52, .1, .1, pcb, .01);
  a1.position.y = H * .3; a2.position.set(-W * .31, -H * .1, 0); pl.add(a1, a2);
  const uv = a => { const q = a.geometry.attributes, n = q.position.count; for (let i = 0; i < n; i++) q.uv.setXY(i, q.position.getX(i) / 8 + .5, q.position.getY(i) / 8 + .5); }; uv(a1); uv(a2);
  const ch = (x, y, w, h, l, parte, f = "#1B2029", t = "#D9E4F5") => { const k = new T.Group(), b = placa(w, h, .13, .06, mate(f, .35), .02), r = lamina(w - .1, h - .1, .04, new T.MeshStandardMaterial({ roughness: .45, map: rotulo(l, 384, Math.round(384 * h / w), f, t) })); r.rotation.y = Math.PI; r.position.z = -.07; k.add(b, r); k.position.set(x, y, -.11); pl.add(pinta(k, parte)); return k; };
  const nom = p.chip.replace(/ de 2026/, "").split(" "), corte = Math.ceil(nom.length / 2);
  const cpu = ch(-W * .13, H * .3, 1.75, 1.75, nom.length > 1 ? [[nom.slice(0, corte).join(" "), 74, .4], [nom.slice(corte).join(" "), 74, .62]] : [[p.chip, 80, .5]], "uso");
  const mem = ch(-W * .31, H * .06, 1.05, 1.35, [[p.ram + " GB", 100, .5]], "anos", "#123A7A");
  for (let i = 0; i < 9; i++) { const b = placa(.3, .18, .08, .03, mate(i % 3 ? "#B9A36A" : "#3A4150", .4), .01); b.position.set(-W * .31 + (i % 3 - 1) * .38, -H * .06 - Math.floor(i / 3) * .5, -.09); pl.add(b); }
  capa(pl, 0); anclas.uso = { o: cpu, v: new T.Vector3(0, 0, -.1) }; anclas.anos = { o: mem, v: new T.Vector3(0, 0, -.1) };
  if (p.ina) { const c = new T.Group(), cu = metal("#D08A4E", .35); for (let i = 0; i < 7; i++) c.add(new T.Mesh(new T.TorusGeometry(1.15 + i * .15, .045, 8, 64), cu)); c.position.set(0, -H * .1, zb + .2); capa(pinta(c, "bat"), -2.6); }

  /* Espalda y cámaras */
  const es = new T.Group(); es.add(placa(W - .06, H - .06, e, R - .03, vidrio(p.color), .04)); es.position.z = zb + e / 2; const c = ponerCamaras(es, p, W, H, -e / 2);
  capa(es, -5.2); anclas.cam = { o: c.grupo, v: c.ancla };
  if (p.lapiz) { const l = lapiz(H); l.position.set(-W / 2 - .75, 0, 0); g.add(pinta(l, "extra")); }
  for (const k of capas) k.o.userData.dentro = ![marco, pan, es].includes(k.o); /* lo interior no se dibuja con el teléfono cerrado */
  return { g, anclas, W, H, D, abrir(t) { for (const k of capas) { k.o.position.z = k.z + k.dz * t; if (k.o.userData.dentro) k.o.visible = t > .002; } }, doblar() {} };
}

/* ---------- Plegables: dos mitades con bisagra ---------- */
function plegable(p) {
  const libro = p.pliega === "libro", [H, W, D] = p.mm.map(v => v / 10), w = libro ? W / 2 : W, h = libro ? H : H / 2, g = new T.Group(), anclas = {}, e = .08;
  const media = (sx, sy) => {
    const rec = sx ? (sx > 0 ? "x-" : "x+") : sy > 0 ? "y-" : "y+";
    const m = new T.Group(), c = new T.Group(); c.position.set(sx * w / 2, sy * h / 2, -D / 2); m.add(c);
    c.add(placa(w - (libro ? .02 : .03), h - (libro ? .03 : .02), D - .02, .65, metal(p.color), .06, rec));
    const at = placa(w - .16, h - .16, e, .58, vidrio(p.color), .03, rec); at.position.z = -D / 2 - e / 2 + .05; c.add(at);
    return { m, c, rec, sx, sy };
  };
  const fija = libro ? media(1, 0) : media(0, 1), movil = libro ? media(-1, 0) : media(0, -1);
  const tex = fondo(p.color, W / H);
  [[fija, libro ? .5 : 0, libro ? 0 : .5], [movil, 0, 0]].forEach(([k, ox, oy]) => {
    const lw = w - (libro ? .1 : .2), lh = h - (libro ? .2 : .1), l = lamina(lw, lh, .5, new T.MeshBasicMaterial({ map: tex.clone(), toneMapped: false }), k.rec), uv = l.geometry.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, ox + uv.getX(i) * (libro ? .5 : 1), oy + uv.getY(i) * (libro ? 1 : .5));
    l.position.set(-k.sx * .05, -k.sy * .05, D / 2 + .012); k.c.add(l);
  });
  pinta(fija.m, "tam"); pinta(movil.m, "tam");
  const zb = -D / 2 - e + .05, negro = () => new T.MeshPhysicalMaterial({ color: "#05070B", roughness: .1, clearcoat: 1 });
  const exterior = (k, a, b) => { const v = placa(a, b, .05, .55, negro(), .02), i = lamina(a - .2, b - .2, .45, new T.MeshBasicMaterial({ map: fondo(p.color, a / b, libro ? .24 : .56), toneMapped: false })); v.position.z = zb - .02; i.position.z = zb - .05; i.rotation.y = Math.PI; k.c.add(v, i); return v; };
  exterior(libro ? movil : fija, w - .22, h - .22);
  const c = ponerCamaras(fija.c, p, w, h, libro ? zb : zb - .05);
  const hx = new T.Mesh(new T.CylinderGeometry(D * .55, D * .55, (libro ? h : w) - .5, 24), metal(p.color, .4)); if (!libro) hx.rotation.z = Math.PI / 2; hx.position.z = -D * .62; g.add(hx);
  const usb = placa(.9, .28, .1, .14, mate("#05070B", .3), .02); usb.rotation.x = Math.PI / 2; const base = libro ? fija : movil; usb.position.y = -h / 2; base.c.add(pinta(usb, "extra"));
  const centro = new T.Group(); centro.add(fija.m, movil.m, hx); centro.position.z = D / 2; g.add(centro);
  Object.assign(anclas, { cam: { o: c.grupo, v: c.ancla }, tam: { o: movil.c, v: new T.Vector3(libro ? 0 : -w * .36, -h * .3, D / 2) }, extra: { o: base.c, v: new T.Vector3(0, -h / 2, 0) }, bat: { o: fija.c, v: new T.Vector3(0, -h * .25, -D / 2) }, uso: { o: movil.c, v: new T.Vector3(w * .2, h * .2, -D / 2) }, anos: { o: movil.c, v: new T.Vector3(-w * .2, -h * .2, -D / 2) } });
  const r = { g, anclas, W, H, D, pliega: true, abrir() {}, doblar(t) {
    const a = Math.PI * t; if (libro) { movil.m.rotation.y = a; centro.position.x = -w / 2 * t; } else { movil.m.rotation.x = -a; centro.position.y = -h / 2 * t; }
    r.dw = libro ? W * (1 - t / 2) : W; r.dh = libro ? H : H * (1 - t / 2);
  } };
  r.doblar(0); return r;
}

export const crear = p => p.pliega ? plegable(p) : rigido(p);

/* Tarjeta de banco como referencia de tamaño: 85.6 x 54 mm */
function tarjeta() {
  const g = new T.Group(); g.add(placa(8.56, 5.4, .08, .32, mate("#0F55C4", .45), .01));
  const l = lamina(8.4, 5.24, .28, new T.MeshStandardMaterial({ roughness: .5, map: lienzo(856, 540, c => { const d = c.createLinearGradient(0, 0, 856, 540); d.addColorStop(0, "#0B3B86"); d.addColorStop(1, "#1C6AE8"); c.fillStyle = d; c.fillRect(0, 0, 856, 540); c.fillStyle = "#D7B56D"; c.fillRect(80, 180, 120, 90); c.fillStyle = "#fff"; c.font = "600 52px Outfit, sans-serif"; c.fillText("Tarjeta de banco", 80, 400); c.font = "500 34px Outfit, sans-serif"; c.fillText("para comparar el tamaño", 80, 450); }) }));
  l.position.z = .045; g.add(l); return { g, W: 8.56, H: 5.4, abrir() {}, doblar() {} };
}

function liberar(o) { o.traverse(m => { if (m.geometry) m.geometry.dispose(); for (const t of [].concat(m.material || [])) { if (t.map) t.map.dispose(); t.dispose(); } }); }

/* ---------- Visor ---------- */
const VISTAS = { /* giro, inclinación, acercamiento, despiece, altura del foco (parte del alto) */
  atras: [Math.PI + .5, .12, 1, 0, 0], frente: [-.45, .1, 1, 0, 0], tam: [-.3, .06, 1, 0, 0], cam: [Math.PI + .42, .2, 1.75, 0, .27], bat: [Math.PI + 1, .16, 1, 1, 0], uso: [Math.PI + 1, .2, 1.3, 1, .14],
  anos: [Math.PI + 1, .2, 1.3, 1, .08], extra: [Math.PI + .5, -.62, 1.35, 0, -.22], dentro: [Math.PI + 1, .16, 1, 1, 0], precio: [Math.PI + .5, .12, 1, 0, 0], so: [-.45, .1, 1, 0, 0], canto: [Math.PI * 1.5 - .1, .04, 1, 0, 0]
};
export class Visor {
  constructor(caja, { alTocar, nombre = "Modelo 3D" } = {}) {
    this.caja = caja; this.alTocar = alTocar; this.items = []; this.m = { yaw: Math.PI + .5, pitch: .12, zoom: 1, exp: 0, foco: 0, dob: 0 }; this.v = { ...this.m };
    const r = this.r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: !!window.__captura }); r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1.12;
    r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.domElement.setAttribute("role", "img"); r.domElement.setAttribute("aria-label", nombre); caja.prepend(r.domElement);
    this.s = new T.Scene(); this.cam = new T.PerspectiveCamera(24, 1, 1, 400);
    const pm = new T.PMREMGenerator(r), ev = new RoomEnvironment(); this.env = pm.fromScene(ev, .04); this.s.environment = this.env.texture; this.s.environmentIntensity = .5; pm.dispose();
    const a = new T.DirectionalLight("#FFFFFF", 1.5); const b = new T.DirectionalLight("#7FB0FF", .8); const c = new T.DirectionalLight("#FFB27A", .5); this.cam.add(a, b, c); this.s.add(this.cam);
    a.position.set(-6, 10, 6); b.position.set(12, 2, 2); c.position.set(0, -12, 4);
    this.giro = new T.Group(); this.s.add(this.giro);
    this.ro = new ResizeObserver(() => { this.medir(); this.pedir(); }); this.ro.observe(caja);
    this.io = new IntersectionObserver(x => { this.ve = x[0].isIntersecting; if (this.ve) this.pedir(); }); this.io.observe(caja); this.ve = true;
    this.arrastre(); this.medir();
  }
  medir() { const w = this.caja.clientWidth || 1, h = this.caja.clientHeight || 1; this.w = w; this.h = h; this.r.setSize(w, h); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); }
  arrastre() {
    const c = this.r.domElement, rc = new T.Raycaster(); let d = null; c.style.touchAction = "pan-y"; c.style.cursor = "grab";
    const parte = e => {
      const b = c.getBoundingClientRect(), px = e.clientX - b.left, py = e.clientY - b.top;
      if (!this.fila && this.margen) for (const k in this.items[0].anclas) { const [x, y] = this.punto(k); if (Math.hypot(x - px, y - py) < 14) return { parte: k, i: 0 }; } /* los puntos de las etiquetas también se tocan */
      rc.setFromCamera(new T.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), this.cam); const x = rc.intersectObject(this.giro, true)[0]; let o = x && x.object; const i = o && this.items.findIndex(k => { let q = o; while (q) { if (q === k.g) return true; q = q.parent; } return false; }); return o ? { parte: o.userData.parte, i } : null; };
    c.addEventListener("pointerdown", e => { d = { x: e.clientX, y: e.clientY, yaw: this.m.yaw, pitch: this.m.pitch, n: 0 }; c.setPointerCapture(e.pointerId); c.style.cursor = "grabbing"; });
    c.addEventListener("pointermove", e => { if (!d) { if (this.alTocar && e.pointerType === "mouse") { const x = parte(e); c.style.cursor = x && (x.parte || this.fila) ? "pointer" : "grab"; this.brillar(x && x.parte, x && x.i); } return; }
      const dx = e.clientX - d.x, dy = e.clientY - d.y; d.n = Math.max(d.n, Math.hypot(dx, dy)); this.m.yaw = d.yaw + dx * .011; this.m.pitch = Math.max(-1.1, Math.min(1.1, d.pitch + dy * .008)); this.pedir(); });
    c.addEventListener("pointerup", e => { if (d && d.n < 6 && this.alTocar) { const x = parte(e); if (x) this.alTocar(x.parte, x.i); } d = null; c.style.cursor = "grab"; });
    c.addEventListener("pointercancel", () => { d = null; }); c.addEventListener("pointerleave", () => this.brillar());
  }
  /* Resalta en naranja la parte bajo el cursor */
  brillar(parte, i) {
    const k = parte + "|" + i; if (k === this.bk) return; this.bk = k;
    this.items.forEach((it, n) => it.g.traverse(o => { if (o.material && o.material.emissive && o.userData.parte) { const si = parte && !this.fila && n === i && o.userData.parte === parte; if (o.userData.em === undefined) o.userData.em = [o.material.emissive.getHex(), o.material.emissiveIntensity]; o.material.emissive.set(si ? NARANJA : o.userData.em[0]); o.material.emissiveIntensity = si ? .28 : o.userData.em[1]; } }));
    this.pedir();
  }
  poner(ps, { fila = false, conTarjeta = false } = {}) {
    for (const i of this.items) { this.giro.remove(i.g); liberar(i.g); } this.fila = fila; this.bk = null;
    this.items = [].concat(ps).map(p => ({ ...crear(p), p })); if (conTarjeta) this.items.push(tarjeta());
    if (fila) { const hueco = 1.6, total = this.items.reduce((s, i) => s + i.W, 0) + hueco * (this.items.length - 1); let x = -total / 2; const alto = Math.max(...this.items.map(i => i.H)); for (const i of this.items) { const q = new T.Group(); q.position.set(x + i.W / 2, (i.H - alto) / 2, 0); q.add(i.g); i.eje = q; x += i.W + hueco; this.giro.add(q); } this.tam = [total, alto]; this.giro.rotation.set(0, 0, 0); }
    else { this.giro.add(this.items[0].g); this.tam = null; }
    this.pedir(true);
  }
  vista(n, ya) { const [y, p, z, e, f] = VISTAS[n] || VISTAS.atras, t = Math.PI * 2; this.m.yaw = y + t * Math.round((this.v.yaw - y) / t); Object.assign(this.m, { pitch: p, zoom: z, exp: e, foco: f }); if (ya || quieto) this.v = { ...this.m }; this.pedir(); }
  doblar(t) { this.m.dob = t; if (quieto) this.v.dob = t; this.pedir(); }
  pedir() { if (!this.f && !this.fin) this.f = requestAnimationFrame(t => { this.f = 0; this.cuadro(t); }); }
  cuadro(t) {
    if (!this.ve || !this.items.length) { this.ta = 0; return; }
    const dt = Math.min((t - (this.ta || t - 16)) / 1000, .1), k = quieto ? 1 : 1 - Math.exp(-dt * 7); let mueve = false;
    for (const x in this.m) { const q = this.m[x] - this.v[x]; if (Math.abs(q) > .0008) { this.v[x] += q * k; mueve = true; } else this.v[x] = this.m[x]; }
    this.dibujar(); this.ta = mueve ? t : 0; if (mueve) this.pedir();
  }
  dibujar() {
    const v = this.v, i0 = this.items[0]; let ancho, alto;
    for (const i of this.items) { i.abrir(v.exp); i.doblar(v.dob); }
    if (this.fila) { for (const i of this.items) i.eje.rotation.set(v.pitch, i.p ? v.yaw : 0, 0); [ancho, alto] = this.tam; ancho += 1; }
    else { this.giro.rotation.set(v.pitch, v.yaw, 0, "XYZ"); ancho = (i0.dw || i0.W) + (i0.p.lapiz ? 2 : 0) + (i0.pliega ? 0 : v.exp * 5.6); alto = (i0.dh || i0.H) + (i0.pliega ? 0 : v.exp * 1.2); }
    const f = Math.tan(this.cam.fov * Math.PI / 360), lado = this.margen && this.w > 520 ? 1 - Math.min(2 * this.margen / this.w, .55) : this.margen ? .47 : .92, dist = Math.max(alto * 1.14 / 2 / f, ancho / 2 / (f * this.cam.aspect * lado)) / v.zoom + (i0.D || 1);
    const foco = this.fila ? 0 : v.foco * i0.H; this.cam.position.set(0, foco, dist); this.cam.lookAt(0, foco, 0); this.r.render(this.s, this.cam); if (this.alDibujar) this.alDibujar();
  }
  /* Posición en pantalla de una parte del teléfono */
  punto(parte) { const a = this.items[0].anclas[parte], v = a.v.clone(); a.o.updateWorldMatrix(true, false); v.applyMatrix4(a.o.matrixWorld).project(this.cam); return [(v.x + 1) / 2 * this.w, (1 - v.y) / 2 * this.h]; }
  /* En la fila: centro horizontal de cada elemento, en píxeles */
  centro(i) { const v = new T.Vector3(); this.items[i].eje.getWorldPosition(v); return (v.project(this.cam).x + 1) / 2 * this.w; }
  destruir() { this.fin = true; cancelAnimationFrame(this.f); this.ro.disconnect(); this.io.disconnect(); for (const i of this.items) liberar(i.g); this.env.dispose(); this.r.dispose(); this.r.forceContextLoss(); this.r.domElement.remove(); }
}

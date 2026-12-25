/* Modelos 3D de las piezas, dibujados por código con las medidas de piezas.js.
   Unidad: milímetros. Son ilustraciones a escala, no copias de cada producto. */
import * as T from "../lib/three/three-oc2.min.js";
const { RoundedBoxGeometry } = T;

/* ---------- Materiales compartidos ---------- */
const std = (color, metalness, roughness, x) => new T.MeshStandardMaterial({ color, metalness, roughness, ...x });
export const luz = new T.MeshStandardMaterial({ color: 0x111111, emissive: 0x4d8dff, emissiveIntensity: 2.2, roughness: .4 });
const MAT = {
  negro: std(0x1b1f26, .35, .46), negroMate: std(0x1a1e25, .15, .72), grafito: std(0x2b3038, .7, .38), gris: std(0x6d757f, .75, .36),
  plata: std(0xc6ccd4, .95, .26), aluminio: std(0xaab2bc, .9, .34), cobre: std(0xc77b4c, 1, .24), oro: std(0xd9a93c, 1, .3),
  blanco: std(0xdfe4ea, .15, .45), plastico: std(0x0c0e11, .05, .55), beis: std(0xcfb896, .05, .6), marron: std(0x5a3423, .05, .6),
  rojo: std(0xb3202a, .3, .4), naranja: std(0xff7a1a, .2, .45), cable: std(0x14171c, .05, .7), cableB: std(0x23539e, .05, .65),
  aspa: std(0x1b1f26, .1, .5, { side: T.DoubleSide }), aspaBlanca: std(0xe9eef4, .05, .5, { side: T.DoubleSide }), aspaMarron: std(0x6b3d28, .05, .55, { side: T.DoubleSide }),
  aspaTras: new T.MeshPhysicalMaterial({ color: 0x9fb7d9, roughness: .35, transparent: true, opacity: .62, side: T.DoubleSide })
};
export { MAT };

/* ---------- Ayudas de geometría ---------- */
const cache = new Map();
const una = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };
const M4 = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(s, s, s));
/* Une varias geometrías en una sola, para dibujar menos veces por cuadro. */
function juntar(l) {
  const g = l.map(([a, m]) => { const b = a.index ? a.toNonIndexed() : a.clone(); if (m) b.applyMatrix4(m); return b; });
  const n = g.reduce((s, x) => s + x.attributes.position.count, 0), o = new T.BufferGeometry();
  for (const [k, t] of [["position", 3], ["normal", 3], ["uv", 2]]) {
    const v = new Float32Array(n * t); let i = 0;
    for (const x of g) { if (x.attributes[k]) v.set(x.attributes[k].array, i); i += x.attributes.position.count * t; }
    o.setAttribute(k, new T.BufferAttribute(v, t));
  }
  return o;
}
const malla = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
const gCaja = (w, h, d, r = 1) => una(`b${w}|${h}|${d}|${r}`, () => r ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01)) : new T.BoxGeometry(w, h, d));
const caja = (w, h, d, m, x, y, z, r) => malla(gCaja(w, h, d, r), m, x, y, z);
const gCil = (r, h, eje = "y", s = 32) => una(`c${r}|${h}|${eje}|${s}`, () => { const g = new T.CylinderGeometry(r, r, h, s); if (eje === "z") g.rotateX(Math.PI / 2); if (eje === "x") g.rotateZ(Math.PI / 2); return g; });
const cil = (r, h, m, x, y, z, eje) => malla(gCil(r, h, eje), m, x, y, z);
function repetir(g, m, ps) { const o = new T.InstancedMesh(g, m, ps.length); ps.forEach((p, i) => o.setMatrixAt(i, M4(...p))); o.castShadow = o.receiveShadow = true; o.computeBoundingSphere(); return o; }
function extruir(forma, h, bisel = 1) { return new T.ExtrudeGeometry(forma, { depth: h - bisel * 2, bevelEnabled: bisel > 0, bevelSize: bisel, bevelThickness: bisel, bevelSegments: 2, curveSegments: 28 }); }
function rectR(w, h, r, x = -w / 2, y = -h / 2) { const s = new T.Shape(); s.moveTo(x + r, y).lineTo(x + w - r, y).quadraticCurveTo(x + w, y, x + w, y + r).lineTo(x + w, y + h - r).quadraticCurveTo(x + w, y + h, x + w - r, y + h).lineTo(x + r, y + h).quadraticCurveTo(x, y + h, x, y + h - r).lineTo(x, y + r).quadraticCurveTo(x, y, x + r, y); return s; }
export const tubo = (pts, r, m, seg = 40) => { const o = malla(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), seg, r, 10), m); o.userData.propia = true; return o; };

/* Textos e imágenes pintados en un lienzo */
function lienzo(w, h, f) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d"), w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}
function letrero(txt, w, h, { color = "#e8eef7", fondo, peso = 600, al = "center", brillo, tam } = {}) {
  return una(["t", txt, w, h, color, fondo, brillo].join("|"), () => {
    const k = 1024 / Math.max(w, h), tx = lienzo(Math.round(w * k), Math.round(h * k), (c, W, H) => {
      if (fondo) { c.fillStyle = fondo; c.fillRect(0, 0, W, H); }
      const ls = String(txt).split("\n"); let s = tam ? tam * k : H / ls.length * .74;
      c.font = `${peso} ${s}px Outfit, "Segoe UI", sans-serif`;
      const an = Math.max(...ls.map(l => c.measureText(l).width)); if (an > W * .94) { s *= W * .94 / an; c.font = `${peso} ${s}px Outfit, "Segoe UI", sans-serif`; }
      c.fillStyle = color; c.textBaseline = "middle"; c.textAlign = al;
      ls.forEach((l, i) => c.fillText(l, al === "left" ? W * .04 : W / 2, H * (i + .5) / ls.length));
    });
    const m = new T.MeshStandardMaterial({ map: tx, transparent: !fondo, roughness: .5, metalness: .1, polygonOffset: true, polygonOffsetFactor: -2 });
    if (brillo) { m.emissive = new T.Color(0xffffff); m.emissiveMap = tx; m.emissiveIntensity = brillo; }
    return m;
  });
}
function rotulo(txt, w, h, x, y, z, op, rx = 0, ry = 0, rz = 0) { const o = new T.Mesh(una(`p${w}|${h}`, () => new T.PlaneGeometry(w, h)), letrero(txt, w, h, op)); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; }

/* Chapa perforada: orificios que dejan ver el interior */
function perforada(w, h, paso, color = 0x15181d, aire = .36) {
  const t = una("perf" + aire, () => { const c = lienzo(64, 111, (x, W, H) => { x.fillStyle = "#fff"; x.fillRect(0, 0, W, H); x.globalCompositeOperation = "destination-out"; const r = W * aire; for (const [a, b] of [[W / 2, H / 2], [0, 0], [W, 0], [0, H], [W, H]]) { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); } }); c.wrapS = c.wrapT = T.RepeatWrapping; return c; });
  const map = t.clone(); map.needsUpdate = true; map.repeat.set(Math.round(w / paso), Math.round(h / (paso * 1.732)));
  return new T.MeshStandardMaterial({ map, color, metalness: .5, roughness: .5, transparent: true, alphaTest: .04, side: T.DoubleSide });
}
const madera = () => una("madera", () => new T.MeshStandardMaterial({ roughness: .55, map: lienzo(256, 512, (c, W, H) => {
  c.fillStyle = "#9a6a42"; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 260; i++) { c.strokeStyle = `rgba(${i % 3 ? "60,32,14" : "205,150,100"},${.05 + (i * 37 % 10) / 70})`; c.lineWidth = .6 + i * 13 % 3; const x = i * 71 % W; c.beginPath(); c.moveTo(x, 0); c.bezierCurveTo(x + 9 * Math.sin(i), H * .3, x - 9 * Math.cos(i), H * .7, x + 5, H); c.stroke(); }
}) }));

/* ---------- Ventilador. Mira hacia +z y su centro es el origen ---------- */
function gAspas(R, n, prof) {
  return una(`a${R}|${n}|${prof}`, () => {
    const l = [], r0 = R * .33, NR = 7, NA = 5;
    for (let k = 0; k < n; k++) {
      const p = [], ix = [], b = k / n * Math.PI * 2;
      for (let i = 0; i <= NR; i++) for (let j = 0; j <= NA; j++) {
        const u = i / NR, v = j / NA, r = r0 + (R - r0) * u, a = b + u * u * .5 + v * (5.4 / n) * (1 - .12 * u);
        p.push(Math.cos(a) * r, Math.sin(a) * r, (v - .5) * prof * (.95 - .35 * u) + Math.sin(v * Math.PI) * 1.6);
      }
      for (let i = 0; i < NR; i++) for (let j = 0; j < NA; j++) { const q = i * (NA + 1) + j; ix.push(q, q + NA + 1, q + 1, q + 1, q + NA + 1, q + NA + 2); }
      const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); l.push([g]);
    }
    return juntar(l);
  });
}
export function ventilador(tam, { marco = MAT.negro, aspa = MAT.aspa, conLuz = false, prof = 25, n = 9, soloAspas = false, centro } = {}) {
  const g = new T.Group(), R = tam / 2 - 4, giro = new T.Group();
  if (!soloAspas) {
    g.add(malla(una(`m${tam}|${prof}`, () => { const s = rectR(tam, tam, tam * .07), h = new T.Path(); h.absarc(0, 0, R + 1.6, 0, Math.PI * 2); s.holes.push(h); for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const t = new T.Path(); t.absarc(a * tam * .437, b * tam * .437, 2.2, 0, Math.PI * 2); s.holes.push(t); } const e = extruir(s, prof, .8); e.translate(0, 0, -prof / 2 + .8); return e; }), marco));
    g.add(malla(una(`s${R}`, () => juntar([0, 1, 2, 3].map(i => [new T.BoxGeometry(R, 5, 2.4), new T.Matrix4().makeRotationZ(i * Math.PI / 2 + .5).multiply(M4(R / 2 + 2, 0, 0))]))), marco, 0, 0, -prof / 2 + 1.6));
  }
  giro.add(malla(gAspas(R, n, prof * .82), aspa));
  giro.add(cil(R * .345, prof * .72, aspa === MAT.aspaTras ? MAT.blanco : aspa, 0, 0, 0, "z"));
  giro.add(cil(R * .27, .8, centro || MAT.grafito, 0, 0, prof * .37, "z"));
  g.add(giro); (g.userData.giros = []).push(giro);
  if (conLuz) { const t = new T.Mesh(una(`l${R}`, () => new T.TorusGeometry(R + 1.4, 1.7, 8, 56)), luz); t.position.z = prof / 2 - .6; g.add(t); const q = t.clone(); q.position.z = -prof / 2 + .6; g.add(q); }
  return g;
}

/* ---------- Placa madre. Origen: esquina superior izquierda, mira a +z ---------- */
export const PL = { ATX: { w: 244, h: 305, cpu: [98, -84], ram: 158, pcie: -176, m2: [100, -146], m2b: [100, -246] }, mATX: { w: 244, h: 244, cpu: [98, -80], ram: 158, pcie: -170, m2: [100, -140], m2b: [100, -224] }, ITX: { w: 170, h: 170, cpu: [80, -70], ram: 142, pcie: -160, m2: [80, -134], m2b: [80, -134] } };
function pcb(w, h, tinta, txt) {
  return una(`pcb${w}|${h}|${txt}`, () => new T.MeshStandardMaterial({ roughness: .62, metalness: .12, map: lienzo(1024, Math.round(1024 * h / w), (c, W, H) => {
    c.fillStyle = tinta; c.fillRect(0, 0, W, H); let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < 210; i++) { c.strokeStyle = `rgba(150,170,200,${.05 + r() * .09})`; c.lineWidth = 1 + r() * 1.5; let x = r() * W, y = r() * H; c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 4; j++) { const d = 20 + r() * 110, a = Math.floor(r() * 8) * Math.PI / 4; x += Math.cos(a) * d; y += Math.sin(a) * d; c.lineTo(x, y); } c.stroke(); c.fillStyle = "rgba(200,180,120,.35)"; c.beginPath(); c.arc(x, y, 2.4, 0, 7); c.fill(); }
    c.fillStyle = "rgba(230,238,248,.75)"; c.font = `600 ${W * .026}px sans-serif`; if (txt) c.fillText(txt, W * .05, H * .975);
    c.strokeStyle = "rgba(230,238,248,.3)"; for (let i = 0; i < 60; i++) c.strokeRect(r() * W, r() * H, 8 + r() * 14, 5 + r() * 8);
  }) }));
}
export function placa(p) {
  const d = PL[p.ff], g = new T.Group(), add = o => (g.add(o), o), itx = p.ff === "ITX";
  const tuf = /TUF/.test(p.n), claro = /STRIX|EDGE|Steel/.test(p.n), met = claro ? MAT.plata : tuf ? MAT.grafito : /AORUS|TOMAHAWK/.test(p.n) ? MAT.gris : MAT.grafito;
  add(caja(d.w, d.h, 1.6, pcb(d.w, d.h, "#0d1117", ""), d.w / 2, -d.h / 2, -.8, 0));
  const [cx, cy] = d.cpu;
  /* Zócalo */
  add(caja(66, 66, 3, MAT.plastico, cx, cy, 1.5, 1.5)); add(malla(una("marcoCPU", () => { const s = rectR(62, 62, 4), h = rectR(43, 43, 2); s.holes.push(h); const e = extruir(s, 2.4, .5); return e; }), MAT.plata, cx, cy, 3));
  add(tubo([[cx + 34, cy + 26, 4], [cx + 34, cy - 30, 4], [cx + 28, cy - 34, 4]], 1, MAT.plata, 12));
  /* Disipadores de la alimentación, con ranuras */
  const vrm = (w, h, x, y) => { add(caja(w, h, 26, met, x, y, 14, 3)); const v = w > h, n = Math.floor((v ? w : h) / 7) - 1; const q = []; for (let i = 0; i < n; i++) q.push(v ? [x - w / 2 + 7 + i * 7, y, 27] : [x, y - h / 2 + 7 + i * 7, 27]); add(repetir(gCaja(v ? 2.2 : w * .84, v ? h * .8 : 2.2, 1.2, 0), MAT.negroMate, q)); };
  vrm(itx ? 24 : 28, itx ? 62 : 92, cx - 52, cy); if (!itx || claro) vrm(itx ? 62 : 86, itx ? 18 : 24, cx, cy + (itx ? 50 : 58));
  /* Cubierta de los puertos */
  add(caja(itx ? 18 : 24, itx ? 120 : 152, 38, claro ? MAT.blanco : MAT.negro, 9, itx ? -72 : -86, 19, 3));
  add(rotulo(p.n.split(" ")[0] === "ASUS" ? (tuf ? "TUF" : /\bROG\b/.test(p.n) ? "ROG" : "ASUS") : p.n.split(" ")[0].toUpperCase(), 66, 14, itx ? 9 : 10, itx ? -72 : -90, 38.4, { color: claro ? "#20262e" : "#dfe7f2" }, 0, 0, Math.PI / 2));
  /* Ranuras de memoria */
  for (let i = 0; i < p.slots; i++) { add(caja(6, 140, 8, i % 2 && p.slots > 2 ? MAT.grafito : MAT.plastico, d.ram + i * 9.6, cy - 2, 4, .8)); }
  /* PCIe: la principal lleva refuerzo metálico */
  const pc = [d.pcie]; if (!itx) pc.push(d.pcie - 41); if (p.ff === "ATX") pc.push(d.pcie - 82, d.pcie - 102);
  pc.forEach((y, i) => { const w = i === 0 || i === pc.length - 1 ? 90 : 40; add(caja(w, 8, 11, i ? MAT.plastico : MAT.plata, 34 + w / 2, y, 5.5, 1)); add(caja(w - 5, 2, 1, MAT.negroMate, 34 + w / 2, y, 11.2, 0)); });
  /* Cubiertas M.2: la principal queda abierta para que se vea el SSD */
  add(caja(12, 24, 5, MAT.plastico, d.m2[0] + 47, d.m2[1], 2.5, 1));
  if (!itx) { const x = d.m2b; if (p.ff === "ATX") { add(caja(98, 24, 7, met, x[0] + 8, d.pcie - 62, 4, 2)); add(rotulo("M.2", 24, 8, x[0] - 20, d.pcie - 62, 7.8, {})); } add(caja(12, 24, 5, MAT.plastico, x[0] + 47, x[1], 2.5, 1));
    /* Chipset */
    const y = p.ff === "ATX" ? -246 : -205; add(caja(58, 58, 9, met, 204, y, 5, 4)); add(rotulo(p.chip, 44, 16, 204, y, 9.8, { color: met === MAT.plata ? "#20262e" : "#dfe7f2" })); }
  /* Conectores, batería y componentes pequeños */
  const xe = d.w - 5; add(caja(9, 52, 12, MAT.plastico, xe, itx ? -52 : -112, 6, 1)); add(caja(20, 10, 12, MAT.plastico, itx ? 34 : 40, -7, 6, 1));
  for (let i = 0; i < p.sata / 2; i++) add(caja(10, 15, 15, MAT.plastico, xe, (itx ? -100 : -178) - i * 18, 7.5, 1));
  add(cil(9.6, 3, MAT.plata, itx ? 152 : 150, itx ? -156 : d.pcie - 24, 2, "z"));
  const cap = [], res = []; let s = 11; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 10; i++) cap.push([cx - 32 + i * 7, cy + 39, 5, Math.PI / 2]); for (let i = 0; i < 6; i++) cap.push([itx ? 120 : 24 + i * 9, -d.h + 9 + (itx ? i * 9 : 0), 5, Math.PI / 2]);
  for (let i = 0; i < 50; i++) res.push([r() * (d.w - 10) + 5, -r() * (d.h - 10) - 5, .8]);
  add(repetir(gCil(3.1, 9, "y", 14), MAT.grafito, cap)); add(repetir(gCaja(2.4, 1.3, 1.2, 0), MAT.gris, res));
  add(malla(gCaja(9.8, 9.8, 1.6, 0), MAT.negroMate, itx ? 120 : 172, -d.h + 26, 1));
  return g;
}

/* ---------- Procesador ---------- */
export function cpu(p) {
  const g = new T.Group(), amd = /AMD/.test(p.n), am4 = p.socket === "AM4", nom = p.n.replace(/^AMD |^Intel /, "").toUpperCase();
  g.add(caja(amd ? 40 : 37.5, amd ? 40 : 45, 1.6, una("sus", () => std(0x1d5b45, .1, .6)), 0, 0, .8, .4));
  const s = amd && !am4 ? 37 : amd ? 38 : 32, h = amd ? s : 40;
  g.add(caja(s, h, 3, MAT.plata, 0, 0, 3.1, 1.2));
  if (amd && !am4) for (const [x, y] of [[-1, 0], [1, 0], [0, 1], [0, -1]]) for (const k of [-9, 9]) g.add(caja(x ? 3.4 : 6, x ? 6 : 3.4, 3.2, MAT.negroMate, x * (s / 2 - 1.4) + (x ? 0 : k), y * (s / 2 - 1.4) + (y ? 0 : k), 3.1, .5));
  const [a, ...b] = nom.split(" "); const l = nom.match(/^(RYZEN \d|CORE \S+(?: \d)?)\s*-?\s*(.*)$/) || [0, a, b.join(" ")];
  g.add(rotulo((amd ? "AMD\n" : "INTEL\n") + l[1] + "\n" + l[2], 27, 21, 0, 1, 4.66, { color: "#3a424d" }));
  return g;
}

/* ---------- Memoria. Un módulo: x grosor, y largo, z alto ---------- */
/* Una pieza con generico: 1 se dibuja sin marca. La usa la guía de actualizar, con equipos fuera del catálogo. */
const capacidad = tb => tb < 1 ? Math.round(tb * 1000) + " GB" : tb + " TB";
export function modulo(p) {
  const g = new T.Group(), v = /Vulcan/.test(p.n), f = /Flare/.test(p.n), k = /FURY/.test(p.n), alto = v ? 38 : f ? 33 : 34.5;
  g.add(caja(1.3, 133, 30, una("pcbr", () => std(0x0b2a20, .2, .6)), 0, 0, 17, 0)); g.add(caja(1.5, 128, 3.4, MAT.oro, 0, 0, 1.8, 0));
  const forma = new T.Shape(); const pt = v ? [[-66, 6], [66, 6], [66, alto - 8], [54, alto], [18, alto - 5], [-18, alto - 5], [-54, alto], [-66, alto - 8]] : f ? [[-66, 6], [66, 6], [66, alto - 5], [46, alto], [-66, alto]] : k ? [[-66, 6], [66, 6], [66, alto - 3], [40, alto - 3], [36, alto], [-36, alto], [-40, alto - 3], [-66, alto - 3]] : [[-66, 6], [66, 6], [66, alto - 4], [62, alto], [-62, alto], [-66, alto - 4]];
  pt.forEach((q, i) => i ? forma.lineTo(...q) : forma.moveTo(...q));
  const ge = una("ram" + (v ? 1 : f ? 2 : k ? 3 : 4), () => { const e = extruir(forma, 7.4, .7); e.translate(0, 0, -3); e.applyMatrix4(new T.Matrix4().makeBasis(new T.Vector3(0, 1, 0), new T.Vector3(0, 0, 1), new T.Vector3(1, 0, 0))); return e; });
  g.add(malla(ge, v ? MAT.gris : MAT.negro));
  const txt = p.generico ? p.tipo : v ? "T-FORCE" : f ? "FLARE X5" : k ? "FURY" : "VENGEANCE", col = v ? "#c22c33" : f ? "#e8edf4" : "#f0f3f7";
  for (const s of [-1, 1]) { g.add(rotulo(txt, 74, 13, s * 4.6, s * -8, 20, { color: col }, 0, s * Math.PI / 2, s * Math.PI / 2)); g.add(rotulo(`${p.tipo}-${p.mhz}`, 34, 6, s * 4.6, s * 44, 13, { color: "#aeb9c8" }, 0, s * Math.PI / 2, s * Math.PI / 2)); }
  const q = []; for (let i = 0; i < 9; i++) q.push([0, -52 + i * 13, alto - .2]); if (!v && !f) g.add(repetir(gCaja(7.6, 1.2, 1.4, 0), MAT.negroMate, q));
  return g;
}

/* ---------- Tarjeta gráfica. x: largo desde el soporte; z: hacia el frente; -y: grosor ---------- */
const GR = { rtx5050: [40, 122], rx7600: [42, 118], b580: [42, 122], rtx5060: [48, 122], rx9060xt: [45, 124], rtx5060ti: [48, 122], rx9070: [51.5, 128], rtx5070: [50, 126], rx9070xt: [61.6, 128], rtx5070ti: [50, 126], rtx5080: [50, 126], rtx5090: [72, 146],
  rtx5060msi: [40, 120], rx9060xtgb: [40, 118], rtx5060tigb: [40, 120], rtx5070msi: [49, 121], rx9070xtas: [58, 131], rtx5070tigb: [70, 142] };
export const grosorGPU = p => (GR[p.id] || [50, 124])[0];
export function gpu(p) {
  const g = new T.Group(), L = p.mm - 12, [G, H] = GR[p.id] || [50, 124], n = p.fans || 2;
  const pulse = /Pulse/.test(p.n), tuf = /TUF/.test(p.n), arc = /Arc/.test(p.n), xfx = /XFX/.test(p.n), prime = /Prime/.test(p.n);
  const cuerpo = tuf ? MAT.grafito : arc ? MAT.gris : MAT.negro, ac = pulse ? MAT.rojo : arc || prime ? MAT.plata : xfx ? MAT.grafito : MAT.gris;
  /* Placa trasera */
  g.add(caja(L, 2.4, H - 4, tuf || prime ? MAT.grafito : MAT.negro, L / 2, 2.6, H / 2, 1));
  g.add(rotulo(p.chip.toUpperCase(), 110, 24, L * .36, 4, H * .52, { color: "#c9d3e0" }, -Math.PI / 2, 0, 0));
  g.add(repetir(gCaja(2.2, .8, H * .34, 0), MAT.negroMate, Array.from({ length: 9 }, (_, i) => [L - 26 - i * 7, 3.9, H * .5, 0, .35, 0])));
  /* Aletas */
  const nf = Math.floor((L - 26) / 3.4); g.add(repetir(gCaja(.6, G - 16, H - 14, 0), MAT.aluminio, Array.from({ length: nf }, (_, i) => [14 + i * 3.4, -G / 2 + 2, H / 2])));
  for (let i = 0; i < 4; i++) g.add(cil(3, L - 34, MAT.cobre, L / 2, -12 - (i % 2) * 7, 22 + i * (H - 44) / 3, "x"));
  /* Carcasa con un hueco por ventilador */
  const rf = Math.min((L - 14) / n / 2 - 2.5, H / 2 - 8), xf = i => L * (i + .5) / n + (n === 2 ? (i ? -3 : 3) : 0);
  g.add(malla(una(`gpu${p.id}|${p.mm}`, () => {
    const s = new T.Shape(), c = tuf ? 16 : 10; [[c, 1], [L * .32, 1], [L * .34, pulse ? 5 : 1], [L * .64, pulse ? 5 : 1], [L * .66, 1], [L - c, 1], [L, c], [L, H - c], [L - c, H], [L * .7, H], [L * .68, H - 4], [L * .3, H - 4], [L * .28, H], [c, H], [0, H - c], [0, c]].forEach((q, i) => i ? s.lineTo(...q) : s.moveTo(...q)); s.closePath();
    for (let i = 0; i < n; i++) { const h = new T.Path(); h.absarc(xf(i), H / 2, rf + 1.5, 0, Math.PI * 2); s.holes.push(h); }
    const e = extruir(s, 15, 1.6); e.rotateX(Math.PI / 2); e.translate(0, -G + 15, 0); return e;
  }), cuerpo));
  for (let i = 0; i < n; i++) { const f = ventilador(rf * 2 + 7, { soloAspas: true, prof: 11, n: tuf ? 13 : 11, aspa: MAT.aspa, centro: ac }); f.rotation.x = Math.PI / 2; f.position.set(xf(i), -G + 8, H / 2); g.add(f); (g.userData.giros ||= []).push(...f.userData.giros); const t = malla(una(`ag${rf}`, () => new T.TorusGeometry(rf + 1.8, 1.1, 8, 60)), ac, xf(i), -G + .3, H / 2); t.rotation.x = Math.PI / 2; g.add(t); }
  /* Canto visible: franja, nombre y luz */
  g.add(caja(L - 8, 4, 2.2, ac, L / 2, -G + 17, H - 2.6, .8)); g.add(caja(L * .56, G - 26, 3, cuerpo, L * .4, -G / 2 + 6, H - 3, 1));
  g.add(rotulo((p.marca === "NVIDIA" ? "GEFORCE " : p.marca === "AMD" ? "RADEON " : "INTEL ") + p.chip.toUpperCase(), Math.min(L * .5, 150), 13, L * .4, -G / 2 + 6, H - 1.3, { color: "#ffffff", brillo: .8 }));
  if (tuf || prime && p.costo > 3) { const l = new T.Mesh(gCaja(46, 3.4, 1.6, .5), luz); l.position.set(L * .82, -G / 2 + 6, H - .8); g.add(l); }
  /* Conectores de energía */
  const cx = L * .7; if (p.h) g.add(caja(20, 10, 9, MAT.plastico, cx, -6, H - 3, 1)); else for (let i = 0; i < (p.p8 || 0); i++) g.add(caja(19, 11, 9, MAT.plastico, cx + i * 22, -6, H - 3, 1));
  g.userData.con = [cx, -6, H + 2];
  /* Soporte y contactos */
  g.add(malla(una(`br${G}`, () => { const s = rectR(G - 3, 116, 1), k = Math.floor((G - 8) / 7); for (let i = 0; i < k; i++) for (let j = 0; j < 3; j++) { const h = rectR(4, 18, 1.6, -G / 2 + 5 + i * 7, -50 + j * 23); s.holes.push(h); } const e = extruir(s, 1.4, .2); e.rotateZ(Math.PI / 2); e.applyMatrix4(new T.Matrix4().makeBasis(new T.Vector3(0, 0, 1), new T.Vector3(0, 1, 0), new T.Vector3(1, 0, 0))); return e; }), MAT.plata, -5, -G / 2 + 3, 62));
  g.add(caja(86, 1.4, 9, MAT.oro, 78, 2, -3, 0));
  return g;
}

/* ---------- Almacenamiento ---------- */
export function m2(p) {
  const g = new T.Group(), wd = /WD_/.test(p.n), sam = /Samsung/.test(p.n), nv = /NV3/.test(p.n);
  g.add(caja(80, 22, .9, una(nv ? "azul" : "ngr", () => std(nv ? 0x123a6b : 0x0b0d10, .2, .55)), 0, 0, 0, 0)); g.add(caja(4, 19, 1, MAT.oro, 38.5, 0, 0, 0));
  [[-26, 15], [-7, 15], [13, 11], [27, 9]].forEach(([x, w]) => g.add(caja(w, 13, 1.5, MAT.negroMate, x, 0, 1.1, .3)));
  const cap = p.generico ? capacidad(p.tb) : p.tb + "TB", nom = p.generico ? "" : wd ? p.n.match(/SN\d+/)[0] : sam ? p.n.match(/990 \S+(?: \S+)?/)[0].replace(/ \dTB/, "") : "NV3";
  g.add(rotulo(p.generico ? `SSD NVMe  ${cap}` : `${wd ? "WD_BLACK" : sam ? "SAMSUNG" : "KINGSTON"} ${nom}  ${cap}`, 66, 18, -4, 0, 2.0, { fondo: wd ? "#16181b" : sam ? "#101318" : "#e9edf2", color: wd ? "#ff8a3d" : sam ? "#f1f4f8" : "#b3202a" }));
  return g;
}
export function hdd(p) {
  if (p.sata) { /* SSD de 2.5 pulgadas */
    const s = new T.Group(); s.add(caja(100, 7, 70, MAT.negro, 0, 0, 0, 2)); s.add(rotulo(`SSD SATA\n${capacidad(p.tb)}`, 72, 40, 0, 3.8, 0, { color: "#f1f4f8" }, -Math.PI / 2)); s.add(rotulo("SSD SATA", 40, 5, 0, 0, 35.3, { color: "#f1f4f8" })); return s;
  }
  const g = new T.Group(); g.add(caja(147, 26, 101, MAT.aluminio, 0, 0, 0, 2)); g.add(caja(140, 1.2, 94, MAT.plata, 0, 13, 0, .5));
  g.add(rotulo(p.generico ? `DISCO DURO\n${capacidad(p.tb)}` : `SEAGATE\n${/Iron/.test(p.n) ? "IRONWOLF" : "BARRACUDA"}\n${p.tb} TB`, 92, 58, 0, 13.8, 6, { fondo: "#eef2f6", color: /Iron/.test(p.n) ? "#b3202a" : "#17653c" }, -Math.PI / 2)); g.add(rotulo(capacidad(p.tb), 40, 16, 0, 0, 51, { color: "#15202e" })); return g;
}

/* ---------- Disipadores. Origen: centro del procesador, crece hacia +z ---------- */
export function radiador(p) { /* a lo largo de x, aire en y; ventiladores hacia -y */
  const g = new T.Group(), n = p.rad / 120, gr = /ARCTIC/.test(p.n) ? 38 : 27, L = p.rad + 37, kr = /NZXT/.test(p.n);
  g.add(repetir(gCaja(.5, gr - 5, 106, 0), MAT.negroMate, Array.from({ length: Math.floor(p.rad / 2.6) }, (_, i) => [-p.rad / 2 + i * 2.6 + 1, 0, 0])));
  g.add(repetir(gCaja(p.rad, gr - 9, 2, 0), MAT.grafito, Array.from({ length: 12 }, (_, i) => [0, 0, -52 + i * 9.45])));
  for (const s of [-1, 1]) { g.add(caja(L, gr, 5, MAT.negro, 0, 0, s * 58, 1.5)); g.add(caja(19, gr, 120, MAT.negro, s * (L / 2 - 9), 0, 0, 3)); }
  for (let i = 0; i < n; i++) { const f = ventilador(120, { conLuz: kr }); f.rotation.x = Math.PI / 2; f.position.set((i - (n - 1) / 2) * 120, -gr / 2 - 13, 0); g.add(f); (g.userData.giros ||= []).push(...f.userData.giros); }
  g.userData.gr = gr; return g;
}
export function bomba(p) {
  const g = new T.Group(), kr = /NZXT/.test(p.n);
  g.add(caja(kr ? 72 : 78, kr ? 72 : 92, 8, MAT.plata, 0, 0, 5, 3)); g.add(caja(44, 44, 5, MAT.cobre, 0, 0, 1.5, 1));
  if (kr) { g.add(cil(37, 42, MAT.negro, 0, 0, 29, "z")); g.add(rotulo("31°", 40, 28, 0, 0, 51.2, { color: "#fff", brillo: 1.4 })); const t = new T.Mesh(new T.TorusGeometry(34, 1.5, 8, 60), luz); t.position.z = 50; g.add(t); }
  else { g.add(caja(74, 90, 36, MAT.negro, 0, 0, 26, 12)); const f = ventilador(58, { soloAspas: true, prof: 9 }); f.position.set(0, 17, 44); g.add(f); g.userData.giros = f.userData.giros; if (!p.generico) g.add(rotulo("ARCTIC", 38, 9, 0, -31, 44.3, {})); }
  return g;
}
export function aire(p) {
  const g = new T.Group(), giros = g.userData.giros = [], noc = /Noctua/.test(p.n), A = p.alt;
  const vent = (t, x, y, z, eje, o) => { const f = ventilador(t, { marco: noc ? MAT.beis : MAT.negro, aspa: noc ? MAT.aspaMarron : MAT.aspa, centro: noc ? MAT.beis : MAT.grafito, ...o }); if (eje === "x") f.rotation.y = Math.PI / 2; f.position.set(x, y, z); g.add(f); giros.push(...f.userData.giros); };
  if (p.incluido) {
    const q = []; for (let i = 0; i < 44; i++) { const a = i / 44 * Math.PI * 2; q.push([Math.cos(a) * 33, Math.sin(a) * 33, 16, 0, 0, a + .35]); }
    g.add(cil(20, 28, MAT.aluminio, 0, 0, 15, "z")); g.add(repetir(gCaja(28, 1.1, 26, 0), MAT.aluminio, q)); vent(98, 0, 0, 40, "z", { prof: 20, n: 7 }); return g;
  }
  g.add(caja(44, 42, 9, MAT.plata, 0, 0, 4.5, 2)); g.add(caja(76, 16, 3, MAT.plata, 0, 0, 11, 1));
  if (/AXP90/.test(p.n)) {
    g.add(repetir(gCaja(1, 90, 16, 0), MAT.aluminio, Array.from({ length: 40 }, (_, i) => [-44 + i * 2.25, 0, 23]))); for (let i = 0; i < 4; i++) g.add(tubo([[0, -15 + i * 10, 5], [38, -18 + i * 12, 6], [49, -20 + i * 13, 14], [36, -22 + i * 14, 23], [-40, -22 + i * 14, 23]], 2.9, MAT.cobre)); vent(92, 0, 0, A - 8, "z", { prof: 15 }); return g;
  }
  const dos = p.fans === 2, tw = dos ? 44 : 48, xs = dos ? [-37, 37] : [-8], z0 = 38, W = noc ? 150 : 120, paso = 2.35, nf = Math.floor((A - z0 - 5) / paso);
  const ge = una(`al${tw}|${W}`, () => { const s = rectR(tw, W, 3), k = new T.Path(); const e = new T.ExtrudeGeometry(s, { depth: .5, bevelEnabled: false, curveSegments: 4 }); return e; });
  for (const x of xs) {
    g.add(repetir(ge, MAT.aluminio, Array.from({ length: nf }, (_, i) => [x, 0, z0 + i * paso])));
    g.add(malla(una(`tapa${tw}|${W}|${noc}`, () => extruir(rectR(tw + 1, W + 1, 4), 3.4, .8)), noc ? MAT.plata : MAT.negro, x, 0, A - 3.4));
    if (!noc && !p.generico) g.add(rotulo("THERMALRIGHT", 86, 9, x, 0, A + .4, { color: "#c5cfdc" }, 0, 0, Math.PI / 2));
    const nt = dos ? 6 : 5; for (let i = 0; i < nt; i++) { const y = (i - (nt - 1) / 2) * (W - 34) / (nt - 1), yb = (i - (nt - 1) / 2) * 7; g.add(tubo([[0, yb, 6], [x * .45, yb * 1.3, 8], [x * .92, y * .8, 20], [x, y, 34], [x, y, A - 7]], 3, MAT.plata, 30)); g.add(cil(3, 2.4, MAT.plata, x, y, A + .2, "z")); }
  }
  const zc = Math.max(A - 62, 86) + (noc ? -6 : 0), t = noc ? 140 : 120;
  if (dos) { vent(t, 0, 0, zc, "x"); vent(t, 73, 0, zc + 2, "x"); } else vent(t, 30, 0, zc, "x");
  return g;
}

/* ---------- Fuente. x: largo; y: alto; z: ancho. Centro en el origen ---------- */
export const medFuente = p => p.ff === "SFX" ? [p.mm, 63.5, 125] : [p.mm, 86, 150];
export function fuente(p) {
  const g = new T.Group(), [L, H, W] = medFuente(p), oro = p.ef === "Gold" ? "#d9b257" : p.ef === "Platinum" ? "#cfd8e2" : "#c98a5a";
  g.add(caja(L, H, W, MAT.negro, 0, 0, 0, 2));
  const serie = p.n.replace(/ (2025|SFX)$/, "").replace(/^Corsair |^Cooler Master /, "");
  g.add(rotulo(serie, L * .84, H * .32, 0, H * .12, W / 2 + .5, { color: "#f2f5f9" })); g.add(rotulo(`${p.w} W   80 PLUS ${p.ef.toUpperCase()}`, L * .7, H * .13, 0, -H * .22, W / 2 + .5, { color: oro }));
  g.add(rotulo(`${serie}\n${p.w} W`, L * .8, W * .5, 0, H / 2 + .5, 0, { color: "#f2f5f9" }, -Math.PI / 2, 0, 0));
  const R = Math.min(L, W) / 2 - 9; const rej = una(`rej${R}`, () => juntar([...[1, .84, .68, .52, .36, .2].map(k => [new T.TorusGeometry(R * k, .9, 6, 48)]), ...[0, 1, 2].map(i => [new T.BoxGeometry(R * 2, 2, 1.6), M4(0, 0, 0, 0, 0, i * Math.PI / 3)])]));
  const f = ventilador(R * 2 + 6, { soloAspas: true, prof: 14, n: 9 }); for (const s of [-1]) { const o = malla(rej, MAT.gris, 0, s * (H / 2 + .8), 0); o.rotation.x = Math.PI / 2; g.add(o); }
  g.add(cil(R + 2, .6, MAT.negroMate, 0, -H / 2 - .1, 0, "y"));
  const co = []; for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) co.push([L / 2 + 1.2, H * (.22 - j * .42), -W * .36 + i * W * .18]); g.add(repetir(gCaja(3.4, 11, 18, .8), MAT.plastico, co));
  g.add(caja(1, H * .62, W * .5, perforada(W * .5, H * .62, 6), -L / 2 - .7, 0, W * .1, 0)); g.add(caja(2, 20, 28, MAT.plastico, -L / 2 - .8, 0, -W * .32, .6));
  return g;
}

/* ---------- Gabinete. Origen: esquina trasera inferior del lado de la bandeja ----------
   d,w,h: fondo, ancho y alto aproximados. est: distribución interna. */
export const CAJA = {
  q300lv2: { d: 387, w: 230, h: 383, est: "torre", sinTapa: 1, fr: "malla", v: ["R"] },
  montechxr: { d: 412, w: 230, h: 475, est: "torre", fr: "vidrio", v: ["L", "L", "R"], conLuz: 1 },
  air903: { d: 470, w: 230, h: 494, est: "torre", fr: "malla", v: ["F", "F", "F"], vt: 140 },
  a3matx: { d: 443, w: 194, h: 306, est: "mini", fr: "malla", v: [] },
  frame4000d: { d: 487, w: 239, h: 486, est: "torre", fr: "malla", v: [] },
  h5flow: { d: 446, w: 225, h: 465, est: "torre", fr: "malla", v: ["F", "R"] },
  lancool217: { d: 482, w: 238, h: 503, est: "torre", fr: "maderaTiras", v: ["F", "F", "R", "S", "S"], vt: 170 },
  north: { d: 447, w: 215, h: 469, est: "torre", fr: "madera", v: ["F", "F"], vt: 140 },
  h9flow: { d: 481, w: 315, h: 506, est: "doble", fr: "vidrio", v: ["L", "L", "L", "R"], vt: 140 },
  nr200pv2: { d: 376, w: 185, h: 292, est: "mini", fr: "malla", v: ["T"] },
  terra: { d: 343, w: 153, h: 218, est: "sandwich", fr: "aluminio", v: [] }
};
export function gabinete(p) {
  const c = CAJA[p.id] || CAJA.h5flow, { d, w, h } = c, g = new T.Group(), add = o => (g.add(o), o), t = 2.4, met = c.fr === "aluminio" ? MAT.aluminio : MAT.negro, zt = c.est === "doble" ? 100 : c.est === "sandwich" ? 78 : 20;
  const X = d / 2, Y = h / 2, Z = w / 2, plano = (a, b, m, x, y, z, rx = 0, ry = 0) => { const o = malla(new T.PlaneGeometry(a, b), m, x, y, z); o.rotation.set(rx, ry, 0); o.userData.propia = true; o.castShadow = false; return o; };
  /* Bandeja con pasacables */
  if (c.est !== "sandwich") add(malla(una("band" + p.id, () => { const s = rectR(d - 6, h - 6, 3); const bx = PL[p.ff[0]].w + 30 - X; for (const y of [.12, .32, .52]) { const q = rectR(15, h * .13, 7, Math.min(bx, X - 60), h * (.36 - y)); s.holes.push(q); } return extruir(s, 2, .3); }), MAT.negroMate, X, Y, zt - 3));
  else add(caja(d - 110, h - 24, 3, MAT.grafito, X - 50, Y, zt - 6, 1));
  if (c.est !== "sandwich") add(caja(d - 4, h - 4, 1.6, met, X, Y, 1, .6));
  /* Suelo, techo, parte trasera y marco */
  add(caja(d, t * 2, w, met, X, t, Z, 2)); const techo = add(plano(d - 26, w - 26, perforada(d - 26, w - 26, 7, met === MAT.aluminio ? 0xaab2bc : 0x1b1f26), X, h - 2, Z, -Math.PI / 2)); techo.receiveShadow = false;
  for (const z of [7, w - 7]) { add(caja(d, 9, 14, met, X, h - 4, z, 3)); add(caja(d, 9, 12, met, X, 5, z, 3)); } for (const x of [6, d - 6]) add(caja(12, 9, w, met, x, h - 4, Z, 3));
  add(caja(5, h, 8, met, d - 3, Y, w - 4, 2)); add(caja(5, h, 8, met, 3, Y, w - 4, 2)); add(caja(5, h, 8, met, d - 3, Y, 4, 2));
  const tras = PL[p.ff[0]]; add(malla(una("tras" + p.id, () => {
    const s = rectR(w - 2, h - 4, 2), Zz = z => z - Z; if (c.est !== "sandwich") { const top = h - (c.est === "torre" || c.est === "doble" ? 62 : 42);
      s.holes.push(rectR(42, 156, 1, Zz(zt + 2), top - 168 - Y)); const f = new T.Path(); f.absarc(Zz(Math.min(zt + 108, w - 66)), top - 78 - Y, 54, 0, Math.PI * 2); if (w - zt > 170) s.holes.push(f); }
    const e = extruir(s, 2, .3); e.applyMatrix4(new T.Matrix4().makeBasis(new T.Vector3(0, 0, 1), new T.Vector3(0, 1, 0), new T.Vector3(-1, 0, 0))); return e; }), met, 3, Y, Z));
  /* Cubierta de la fuente */
  const hs = 104; if (c.est === "torre" && !c.sinTapa) { add(caja(d - 34, 2, w - 30, MAT.negro, X - 6, hs, Z + 6, .6)); add(caja(d - 34, 7, 2, MAT.negro, X - 6, hs - 3, w - 10, .5)); }
  /* Frente */
  const fr = new T.Group(); g.add(fr); g.userData.frente = fr;
  const alH = h - 14, alW = w - 16;
  if (c.fr === "malla" || c.fr === "maderaTiras") { fr.add(plano(alW, alH, perforada(alW, alH, p.id === "frame4000d" ? 11 : 6.5), d + 4, Y, Z, 0, Math.PI / 2)); for (const z of [5, w - 5]) fr.add(caja(16, h - 2, 9, met, d + 1, Y, z, 3)); for (const y of [6, h - 6]) fr.add(caja(16, 10, w - 6, met, d + 1, y, Z, 3)); }
  if (c.fr === "maderaTiras") for (const y of [h - 9, 24]) fr.add(caja(18, 16, w - 4, madera(), d + 2, y, Z, 3));
  if (c.fr === "madera") { const n = 9; for (let i = 0; i < n; i++) fr.add(caja(9, h - 26, 13, madera(), d + 6, Y, 16 + i * (w - 32) / (n - 1), 2.5)); fr.add(plano(w - 24, h - 30, perforada(w - 24, h - 30, 6), d, Y, Z, 0, Math.PI / 2)); for (const y of [7, h - 7]) fr.add(caja(16, 13, w - 2, met, d + 3, y, Z, 3)); fr.add(caja(30, 3, 4, MAT.oro, d - 4, h + .5, 26, 1)); }
  if (c.fr === "aluminio") { fr.add(caja(4, h - 24, w, MAT.aluminio, d, Y + 11, Z, 1.6)); fr.add(caja(6, 26, w, madera(), d, 14, Z, 2)); }
  const vm = una("vid", () => new T.MeshPhysicalMaterial({ color: 0x9db8dc, metalness: 0, roughness: .04, transparent: true, opacity: .075, envMapIntensity: .9, clearcoat: .5, clearcoatRoughness: .03, depthWrite: false }));
  if (c.fr === "vidrio") { const v = new T.Mesh(gCaja(3.6, h - 10, w - 6, 1), vm); v.position.set(d + 1, Y, Z); v.renderOrder = 5; fr.add(v); if (c.est === "torre" || c.est === "doble") for (let i = 0; i < 3; i++) add(caja(4, 120, 3, MAT.negroMate, d - 30, 170 + i * 122 > h ? h - 70 : 170 + i * 122, zt, 0)); }
  /* Panel lateral: vidrio, o malla de aluminio en el Terra */
  const lat = new T.Group(); g.add(lat); g.userData.vidrio = lat;
  if (c.est === "sandwich") { lat.add(plano(d - 14, h - 40, perforada(d - 14, h - 40, 8, 0xaab2bc, .4), X, Y + 10, w - .5)); lat.add(caja(d, 22, 3, met, X, 14, w, 1)); }
  else { const v = new T.Mesh(gCaja(d - 5, h - 8, 3.6, 1.2), vm); v.position.set(X, Y, w + 1.6); v.renderOrder = 6; lat.add(v); }
  /* Patas, botones y puertos */
  for (const x of [38, d - 38]) for (const z of [24, w - 24]) add(cil(13, 12, MAT.plastico, x, -6, z, "y"));
  if (c.fr !== "madera") { add(cil(6, 3, MAT.plata, d - 22, h + 1, w - 34, "y")); add(caja(13, 2, 5, MAT.plastico, d - 22, h + .6, w - 58, .8)); add(caja(13, 2, 5, MAT.plastico, d - 22, h + .6, w - 74, .8)); }
  g.userData.zt = zt; g.userData.c = c; return g;
}

/* ---------- Monitor y pantalla ---------- */
export function monitor(p, so) {
  const g = new T.Group(), in_ = p && p.n.match(/(\d\d)"/) ? +p.n.match(/(\d\d)"/)[1] : 27, w = in_ * 22.1, h = w * 9 / 16, y = h / 2 + 118;
  g.add(caja(w + 10, h + 12, 16, MAT.negro, 0, y, 0, 4)); g.add(caja(w * .4, h * .5, 26, MAT.negroMate, 0, y, -18, 8)); g.add(caja(34, y, 14, MAT.gris, 0, y / 2, -34, 4)); g.add(caja(250, 7, 170, MAT.gris, 0, 3.5, -14, 3));
  const k = so ? so.id : "", m = una("pant" + k + (p ? p.res + p.hz : ""), () => { const t = lienzo(1280, 720, (c, W, H) => {
    const a = c.createLinearGradient(0, 0, W, H), col = k === "linux" ? ["#31104f", "#c2452d"] : ["#04285e", "#2e7bff"]; a.addColorStop(0, col[0]); a.addColorStop(1, col[1]); c.fillStyle = a; c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = "screen"; for (let i = 0; i < 7; i++) { const r = c.createRadialGradient(W * (.5 + .1 * i), H * .95, 10, W * (.4 + .1 * i), H * .7, 420); r.addColorStop(0, `hsla(${k === "linux" ? 18 : 205 + i * 9},90%,60%,.35)`); r.addColorStop(1, "transparent"); c.fillStyle = r; c.beginPath(); c.ellipse(W * (.25 + i * .09), H * .72, 90 + i * 36, 420, .5 + i * .16, 0, 7); c.fill(); }
    c.globalCompositeOperation = "source-over"; c.fillStyle = "rgba(8,16,32,.72)"; if (k) k === "linux" ? c.fillRect(0, 0, W, 34) : c.fillRect(0, H - 48, W, 48);
    c.fillStyle = "#fff"; c.textAlign = "center"; c.font = "600 74px Outfit, sans-serif"; c.fillText(so ? (k === "linux" ? "Linux" : so.n.replace("Microsoft ", "")) : p ? p.res : "", W / 2, H * .44); if (p) { c.font = "500 38px Outfit, sans-serif"; c.fillStyle = "rgba(255,255,255,.85)"; c.fillText(`${so ? p.res + ", " : ""}${p.hz} Hz`, W / 2, H * .54); }
    if (k) for (let i = 0; i < 7; i++) { c.fillStyle = `hsl(${200 + i * 26},75%,64%)`; k === "linux" ? c.fillRect(12, 60 + i * 62, 42, 42) : c.fillRect(W / 2 - 160 + i * 46, H - 38, 28, 28); }
  }); return new T.MeshBasicMaterial({ map: t, toneMapped: false, color: 0xd8d8d8 }); });
  const s = new T.Mesh(new T.PlaneGeometry(w, h), m); s.position.set(0, y + 1, 8.4); s.userData.propia = true; g.add(s); g.userData.med = [w, h + 125]; return g;
}

/* Pieza suelta, centrada, para las imágenes del catálogo */
export function suelta(cat, p) {
  const g = new T.Group(); let o;
  if (cat === "ram") { for (let i = 0; i < p.mod; i++) { const m = modulo(p); m.position.x = i * 22; g.add(m); } g.rotation.set(-Math.PI / 2, 0, 0); g.rotation.order = "YXZ"; g.rotation.y = 1.15; }
  else if (cat === "gpu") { o = gpu(p); o.rotation.set(-2.05, 0, 0); g.add(o); }
  else if (cat === "disipador" && p.rad) { o = radiador(p); o.rotation.x = -1.95; g.add(o); const b = bomba(p); b.position.set(p.rad / 2 - 30, -130, 60); g.add(b); for (const s of [0, 1]) g.add(tubo([[p.rad / 2 - 8, -50, s * 22 - 30], [p.rad / 2 + 44 + s * 14, -80, 0], [p.rad / 2 + 40 + s * 10, -140, 40], [p.rad / 2 + 2, -140 + s * 22, 80]], 6, MAT.cable)); }
  else if (cat === "disipador") { o = aire(p); if (!p.incluido && !/AXP/.test(p.n)) o.rotation.x = -Math.PI / 2; else o.rotation.x = -.75; g.add(o); }
  else if (cat === "vent") { const n = Math.min(p.cant, 3); for (let i = 0; i < n; i++) { const noc = /Noctua/.test(p.n), f = ventilador(p.mm, { marco: noc ? MAT.beis : MAT.negro, aspa: noc ? MAT.aspaMarron : MAT.aspa }); f.position.set(i * 62, 0, -i * 58); g.add(f); } }
  else if (cat === "fuente") { o = fuente(p); g.add(o); }
  else if (cat === "ssd" || cat === "ssd2") { o = p.gen ? m2(p) : hdd(p); if (p.gen) o.rotation.x = -.7; g.add(o); }
  else if (cat === "cpu") { o = cpu(p); o.rotation.x = -.8; g.add(o); }
  else if (cat === "placa") g.add(placa(p));
  else if (cat === "caja") { o = gabinete(p); g.add(o); }
  else if (cat === "monitor") g.add(monitor(p)); else if (cat === "so") g.add(monitor(null, p));
  return g;
}

/* Escena 3D del PC. Separada de las pantallas para poder usarla en otras herramientas.

   import { crear } from "../armador/pc3d.js";
   const pc = crear(contenedor, { alTocar(cat) {}, alPasar(cat) {}, iconos, rotulos: true });
   pc.montar({ cpu: "r79800x3d", ... })   ids de piezas.js, u objetos con los mismos campos
   pc.resaltar("gpu", "#F0413A")          marca una pieza con un color; null lo quita
   pc.enfocar("gpu")                      acerca la cámara; null muestra todo
   pc.separar(true)  pc.vidrio(true)  pc.luces("#FF7A1A" | null)  pc.girar(true)
   pc.mover(otroContenedor)               cambia de sitio el lienzo sin recargarlo
   pc.captura(ancho, alto)                devuelve una imagen webp
   pc.destruir()
   crear() lanza un error si el navegador no tiene WebGL. */
import * as T from "../lib/three/three-oc2.min.js";
import * as P from "./modelos3d.js";

export const NOMBRES = { cpu: "Procesador", placa: "Placa madre", ram: "Memoria RAM", gpu: "Tarjeta gráfica", ssd: "SSD principal", caja: "Gabinete", disipador: "Disipador", fuente: "Fuente de poder", ssd2: "Segundo disco", vent: "Ventiladores", so: "Sistema operativo", monitor: "Monitor" };
const CATS = Object.keys(NOMBRES), IZQ = ["disipador", "cpu", "ssd", "placa", "gpu", "fuente"], DER = ["caja", "ram", "vent", "ssd2", "monitor", "so"];
/* Hacia dónde sale cada pieza al separar y al montarse */
const SALE = { cpu: [0, 0, 95], placa: [0, 0, 22], ram: [26, 40, 105], gpu: [30, -34, 235], ssd: [0, 0, 62], disipador: [0, 0, 225], fuente: [-20, -10, 260], ssd2: [40, 0, 190], vent: [150, 0, 0], caja: [0, 0, 0], monitor: [140, 0, 0], so: [0, 0, 0] };
/* Al mirar una pieza se apartan las que la tapan */
const APARTA = { cpu: ["disipador"], placa: ["disipador", "gpu", "ram"], ssd: ["disipador", "gpu"], ssd2: ["gpu"] };
const VISTA = { cpu: [.22, .22], placa: [.25, .12], ram: [.62, .32], gpu: [.42, -.1], ssd: [.2, .3], disipador: [.6, .28], fuente: [.4, .12], ssd2: [.4, .3], vent: [1.02, .12], caja: [.72, .2], monitor: [.1, .06], so: [.1, .06] };
const BASE = [.56, .17];

export function crear(host, op = {}) {
  const calma = matchMedia("(prefers-reduced-motion: reduce)").matches, movil = matchMedia("(pointer: coarse)").matches;
  const R = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance", preserveDrawingBuffer: !!op.captura });
  R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.36; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; R.shadowMap.autoUpdate = false;
  let dpr = Math.min(devicePixelRatio || 1, movil ? 1.75 : 2); R.setPixelRatio(dpr);
  const raiz = document.createElement("div"); raiz.className = "pc3d"; raiz.append(R.domElement);
  R.domElement.setAttribute("role", "img"); R.domElement.setAttribute("aria-label", "PC en 3D. Las piezas se eligen con los botones que lo acompañan.");
  const S = new T.Scene(), pm = new T.PMREMGenerator(R); S.environment = pm.fromScene(new T.RoomEnvironment(), .04).texture; S.environmentIntensity = .62; pm.dispose();
  const cam = new T.PerspectiveCamera(27, 1, 20, 14000);
  const sol = new T.DirectionalLight(0xfff4e8, 2.7); sol.position.set(520, 900, 900); sol.castShadow = true; sol.shadow.mapSize.set(movil ? 1024 : 2048, movil ? 1024 : 2048); Object.assign(sol.shadow.camera, { left: -620, right: 900, top: 620, bottom: -420, near: 100, far: 2600 }); sol.shadow.bias = -.0006; sol.shadow.normalBias = 1.6; S.add(sol, sol.target);
  const contra = new T.DirectionalLight(0x5b8dff, 1.9); contra.position.set(-700, 380, -420); S.add(contra);
  const rell = new T.DirectionalLight(0xbcd2ff, 1.3); rell.position.set(-420, 160, 800); S.add(rell);
  const l1 = new T.PointLight(0x4d8dff, 0, 620, 1), l2 = l1.clone(); S.add(l1, l2);
  const mundo = new T.Group(); S.add(mundo);
  const suelo = new T.Mesh(new T.CircleGeometry(1900, 48), new T.ShadowMaterial({ opacity: .42 })); suelo.rotation.x = -Math.PI / 2; suelo.position.y = -12.5; suelo.receiveShadow = true; S.add(suelo);
  const halo = new T.Mesh(new T.PlaneGeometry(1250, 900), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: .3, toneMapped: false, map: (() => { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,255,255,.75)"); g.addColorStop(.45, "rgba(255,255,255,.2)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); })() })); halo.rotation.x = -Math.PI / 2; halo.position.y = -11.8; S.add(halo);

  /* ---------- Piezas ---------- */
  const matF = new T.MeshBasicMaterial({ color: 0x5d97ff, transparent: true, opacity: .13, depthWrite: false }), matL = new T.LineBasicMaterial({ color: 0x86b2ff, transparent: true, opacity: .62 });
  const ran = {}; for (const c of CATS) { const g = new T.Group(); g.userData.cat = c; mundo.add(g); ran[c] = { g, t: 1, ap: 0, caja: new T.Box3(), p: null, giros: [] }; }
  const cables = new T.Group(); mundo.add(cables);
  let b = {}, lay = null, exp = 0, expM = 0, conVidrio = false, foco = null, color = "#4D8DFF", fant = op.fantasmas !== false, primera = true, giro = !!op.girar && !calma;
  const obj = (c, x) => !x ? null : typeof x === "object" ? x : ((window.OC2 && window.OC2.piezas[c]) || []).find(p => p.id === x) || null;

  function plano() {
    const id = b.caja ? b.caja.id : "h5flow", c = P.CAJA[id] || P.CAJA.h5flow, zt = c.est === "doble" ? 100 : c.est === "sandwich" ? 78 : 20;
    const ff = b.placa ? b.placa.ff : c.est === "sandwich" || id === "nr200pv2" ? "ITX" : c.est === "mini" || id === "q300lv2" ? "mATX" : "ATX", pl = P.PL[ff];
    const top = c.h - (c.est === "torre" || c.est === "doble" ? 62 : c.est === "mini" ? 42 : 22), zb = zt + 8;
    return { c, zt, ff, pl, top, zb, x0: 22, cpu: [22 + pl.cpu[0], top + pl.cpu[1], zb] };
  }
  function fantasma(w, h, d, x, y, z) {
    const g = new T.Group(), ge = new T.BoxGeometry(w, h, d); g.add(new T.Mesh(ge, matF), new T.LineSegments(new T.EdgesGeometry(ge), matL)); g.position.set(x, y, z); g.children[0].renderOrder = 8; return g;
  }
  const pon = (o, x, y, z, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; };
  const HP = Math.PI / 2;

  /* Lugares para ventiladores: F frente, L lateral, T techo, R atrás, S sobre la cubierta, B abajo */
  function sitios(tam, radEn) {
    const { c, zt, top } = lay, r = {};
    const fila = (n, t, cen) => Array.from({ length: n }, (_, i) => cen + (i - (n - 1) / 2) * t);
    const nF = Math.min(3, Math.floor((c.h - 30) / tam)); r.F = c.fr === "vidrio" || radEn === "frente" || c.est === "sandwich" ? [] : fila(nF, tam, c.h / 2).reverse().map(y => [c.d - 20, y, c.w / 2 + 6, 0, HP, 0]);
    r.L = c.est === "doble" || c.fr === "vidrio" ? fila(3, tam, c.h / 2 + 24).reverse().map(y => [c.d - tam / 2 - 18, y, zt + 15]) : [];
    r.R = c.w - zt > 170 ? [[20, top - 78, Math.min(zt + 108, c.w - 66), 0, HP, 0]] : [];
    r.T = radEn === "techo" || c.est === "sandwich" ? [] : fila(c.d > 400 ? 3 : 2, 124, c.d / 2 + 4).map(x => [x, c.h - 21, c.w / 2 + 8, -HP, 0, 0]);
    r.S = c.est === "torre" && !c.sinTapa ? [[c.d - 120, 119, c.w / 2 + 8, -HP, 0, 0], [c.d - 244, 119, c.w / 2 + 8, -HP, 0, 0]] : [];
    r.B = c.est === "doble" ? fila(3, 124, c.d / 2 + 10).map(x => [x, 24, c.w / 2 + 40, -HP, 0, 0]) : [];
    return r;
  }

  function hacer(cat, p) {
    const { c, zt, pl, top, zb, x0, cpu } = lay, g = new T.Group(), [cx, cy] = cpu; let o;
    const giros = []; const mete = x => { g.add(x); if (x.userData.giros) giros.push(...x.userData.giros); return x; };
    if (!p) {
      if (cat === "caja") return { g: fantasma(c.d, c.h, c.w, c.d / 2, c.h / 2, c.w / 2), giros };
      const f = { cpu: [40, 40, 7, cx, cy, zb + 5], placa: [pl.w, pl.h, 6, x0 + pl.w / 2, top - pl.h / 2, zb], ram: [40, 133, 36, x0 + pl.ram + (lay.ff === "ITX" ? 5 : 14), cy - 2, zb + 24], gpu: [270, 46, 122, 150, top + pl.pcie - 21, zb + 70], ssd: [80, 22, 5, x0 + pl.m2[0], top + pl.m2[1], zb + 6], disipador: [120, 118, 120, cx + 4, cy, zb + 88], fuente: [150, 86, 150, 90, 56, c.w / 2 + 6], ssd2: [147, 26, 100, c.d - 100, 30, c.w / 2 + 8] }[cat];
      if (cat === "fuente") { if (c.est === "mini") f.splice(0, 6, 110, 64, 125, c.d - 90, c.h - 112, zt + 74); if (c.est === "doble") f.splice(0, 6, 150, 150, 86, 110, 120, 52); if (c.est === "sandwich") f.splice(0, 6, 100, 125, 62, c.d - 75, 100, zt + 38); }
      if (cat === "gpu" && c.est === "sandwich") f.splice(0, 6, 250, 122, 46, 145, c.h - 92, zt - 38);
      if (cat === "ssd2") { if (c.est === "sandwich") return null; if (c.est === "mini") f.splice(0, 6, 26, 100, 147, c.d - 34, 70, c.w / 2 + 6); }
      if (cat === "vent") { const r = c.est === "sandwich" ? null : sitios(120, lay.rad); if (!r) return null; const l = [...r.F, ...r.L, ...r.T].slice(0, 3 - Math.min(2, c.v.length ? 1 : 0)); if (!l.length) return null; for (const s of l) { const q = fantasma(118, 118, 25, 0, 0, 0); pon(q, ...s); g.add(q); } return { g, giros }; }
      if (!f) return null; g.add(fantasma(...f)); return { g, giros };
    }
    if (cat === "caja") {
      o = mete(P.gabinete(p)); const r = sitios(c.vt || 120, lay.rad), us = {}; 
      for (const k of c.v) { const s = (r[k] || [])[us[k] = (us[k] ?? -1) + 1]; if (!s) continue; const t = k === "F" || k === "L" ? c.vt || 120 : c.est === "mini" && k === "R" ? 92 : 120; mete(pon(P.ventilador(t, { conLuz: !!c.conLuz }), ...s)); }
      lay.usados = us;
    }
    if (cat === "placa") mete(pon(P.placa(p), x0, top, zb));
    if (cat === "cpu") mete(pon(P.cpu(p), cx, cy, zb + 4));
    if (cat === "ram") { const n = b.placa ? b.placa.slots : lay.ff === "ITX" ? 2 : 4, idx = p.mod === 1 ? [n > 2 ? 1 : 0] : p.mod === 2 && n > 2 ? [1, 3] : Array.from({ length: Math.min(p.mod, n) }, (_, i) => i); for (const i of idx) mete(pon(P.modulo(p), x0 + pl.ram + i * 9.6, cy - 2, zb + 6)); }
    if (cat === "gpu") { o = mete(P.gpu(p)); c.est === "sandwich" ? pon(o, 12, c.h - 30, zt - 14, HP) : pon(o, 12, top + pl.pcie, zb + 10); lay.con = c.est === "sandwich" ? null : [12 + o.userData.con[0], top + pl.pcie + o.userData.con[1], zb + 10 + o.userData.con[2]]; }
    if (cat === "ssd") mete(pon(P.m2(p), x0 + pl.m2[0], top + pl.m2[1], zb + 5));
    if (cat === "ssd2") { if (p.gen) mete(pon(P.m2(p), x0 + pl.m2b[0], top + pl.m2b[1], zb + (lay.ff === "ITX" ? 17 : 5))); else c.est === "mini" ? mete(pon(P.hdd(p), c.d - 34, 70, c.w / 2 + 6, 0, HP, HP)) : mete(pon(P.hdd(p), c.d - 100, 27, c.w / 2 + 10)); }
    if (cat === "fuente") { o = mete(P.fuente(p)); const [L, H, W] = P.medFuente(p); c.est === "torre" ? pon(o, 14 + L / 2, 12 + H / 2, c.w - 22 - W / 2) : c.est === "mini" ? pon(o, c.d - 30 - L / 2, c.h - 80 - H / 2, zt + 12 + W / 2) : c.est === "doble" ? pon(o, 34 + L / 2, 16 + W / 2, 4 + H / 2, -HP) : pon(o, c.d - 24 - L / 2, 34 + W / 2, zt + 4 + H / 2, HP); }
    if (cat === "disipador") {
      if (!p.rad) mete(pon(P.aire(p), cx, cy, zb + 9));
      else {
        mete(pon(P.bomba(p), cx, cy, zb + 9)); o = mete(P.radiador(p)); const gr = o.userData.gr, L = p.rad + 37, z = c.w / 2 + 10, zp = zb + 34;
        if (lay.rad !== "frente") { const rx = Math.min(c.d - 16 - L / 2, c.d / 2 + 14), y = c.h - 14 - gr / 2; pon(o, rx, y, z); const e = Math.min(rx + L / 2 - 9, c.d - 26); for (const s of [0, 1]) mete(P.tubo([[e, y - gr / 2, z - 16 + s * 34], [e - 2, y - gr / 2 - 42 - s * 10, z + 6 + s * 22], [(e + cx) / 2 + 30, cy + 8 - s * 14, zp + 74 + s * 6], [cx + 72, cy + 4 - s * 20, zp + 16], [cx + 34, cy + 10 - s * 20, zp - 8]], 6.2, P.MAT.cable, 60)); }
        else { const y = c.h / 2 + 34, x = c.d - 16 - gr / 2; pon(o, x, y, z, 0, 0, -HP); const e = y + L / 2 - 10; for (const s of [0, 1]) mete(P.tubo([[x - gr / 2, e, z - 16 + s * 34], [x - 70, e - 14 - s * 8, z + 6 + s * 20], [(x + cx) / 2, cy + 30 - s * 14, zp + 66], [cx + 72, cy + 4 - s * 20, zp + 16], [cx + 34, cy + 10 - s * 20, zp - 8]], 6.2, P.MAT.cable, 60)); }
      }
    }
    if (cat === "vent") { const r = sitios(p.mm, lay.rad), us = b.caja ? c.v.reduce((a, k) => (a[k] = (a[k] || 0) + 1, a), {}) : {}, l = ["F", "L", "R", "T", "B"].flatMap(k => (r[k] || []).slice(us[k] || 0)).slice(0, p.cant), noc = /Noctua/.test(p.n); for (const s of l) mete(pon(P.ventilador(p.mm, { marco: noc ? P.MAT.beis : P.MAT.negro, aspa: noc ? P.MAT.aspaMarron : P.MAT.aspa }), ...s)); if (!l.length) return null; }
    if (cat === "monitor") { o = mete(P.monitor(p, b.so)); pon(o, c.d + 150 + o.userData.med[0] / 2, -12, c.w / 2 - 40, 0, -.24); }
    if (cat === "so") { if (b.monitor) return null; o = mete(P.monitor(null, p)); pon(o, c.d + 150 + 300, -12, c.w / 2 - 40, 0, -.24); }
    return { g, giros };
  }

  function soltar(g) { g.traverse(o => { if (o.isInstancedMesh) o.dispose(); if (o.userData.propia || o.isLineSegments) o.geometry.dispose(); }); g.clear(); }
  function montar(lista) {
    const n = {}; for (const c of CATS) { const p = obj(c, lista && lista[c]); if (p) n[c] = p; }
    const antes = b, clave = x => (x ? x.id || x.n : ""); b = n; const l0 = lay ? lay.clave : ""; lay = plano();
    const lug = b.caja && b.disipador && b.disipador.rad ? Object.keys(b.caja.rad).filter(k => b.caja.rad[k].includes(b.disipador.rad)) : [];
    lay.rad = b.disipador && b.disipador.rad ? (lug.length && !lug.includes("techo") ? "frente" : "techo") : ""; lay.con = null;
    lay.clave = [lay.c.d, lay.c.h, lay.ff, lay.rad, lay.zt].join();
    for (const c of CATS) {
      const s = ran[c], k = clave(b[c]), cambia = k !== clave(antes[c]);
      soltar(s.g); const r = b[c] || fant && !["monitor", "so"].includes(c) ? hacer(c, b[c]) : null; s.giros = r ? r.giros : []; s.p = b[c] || null; s.hay = !!r;
      if (r) { s.g.add(r.g); s.g.position.set(0, 0, 0); s.g.updateMatrixWorld(true); s.caja.setFromObject(r.g); } else s.caja.makeEmpty();
      if (cambia && b[c] && !primera) s.t = 0;
    }
    soltar(cables); const { pl, x0, top, zb, zt } = lay;
    if (b.fuente && lay.c.est !== "sandwich") {
      const xh = x0 + P.PL[b.caja ? (b.caja.ff[0]) : lay.ff].w + 30, haz = (a, n, paso) => { for (let i = 0; i < n; i++) cables.add(P.tubo(a.map(([x, y, z]) => [x, y + (i - (n - 1) / 2) * paso, z]), 1.75, i % 3 === 1 ? P.MAT.cableB : P.MAT.cable, 26)); };
      if (b.placa) { const y = top - (lay.ff === "ITX" ? 52 : 112), xe = x0 + pl.w - 5; haz([[xh, y, zt - 6], [xh - 1, y, zt + 26], [(xh + xe) / 2 + 6, y, zb + 38], [xe, y, zb + 30], [xe, y, zb + 11]], 12, 3.9); }
      if (lay.con) { const [x, y, z] = lay.con, k = Math.max(b.gpu.h ? 1 : b.gpu.p8 || 1, 1), n = b.gpu.h ? 6 : 4 * k; for (let i = 0; i < n; i++) { const dx = (i - (n - 1) / 2) * 3.7 + (k > 1 ? 11 : 0); cables.add(P.tubo([[xh, y - 34 + i * 2, zt - 4], [xh + 2, y - 34 + i * 2, zt + 60], [x + dx + 24, y - 14, z + 34], [x + dx + 3, y - 2, z + 26], [x + dx, y, z]], 1.75, i % 3 === 1 ? P.MAT.cableB : P.MAT.cable, 34)); } }
    }
    const cc = lay.c; l1.position.set(cc.d * .55, cc.h * .82, cc.w * .8); l2.position.set(cc.d * .78, cc.h * .34, cc.w * .7); halo.position.x = cc.d / 2; halo.position.z = cc.w / 2; sol.target.position.set(cc.d / 2, cc.h / 2, cc.w / 2);
    primera = false; pintarLuces(); encuadrar(); rehacerMarcos(); textos(); sucio = 3;
  }

  /* ---------- Marcos de selección y colores de estado ---------- */
  const marcos = new T.Group(); mundo.add(marcos); const estado = {}; let sobre = null;
  function marco(cat, col, relleno) {
    const s = ran[cat]; if (!s.hay) return; const q = s.caja.clone().expandByScalar(5), z = q.getSize(new T.Vector3()), c = q.getCenter(new T.Vector3()), g = new T.Group(), m = new T.MeshBasicMaterial({ color: col, toneMapped: false }), e = 1.3 + Math.min(1.6, z.length() / 400);
    for (const a of [0, 1, 2]) for (const u of [-1, 1]) for (const v of [-1, 1]) for (const w of [-1, 1]) { const L = Math.min(z.getComponent(a) * .24, 44), d = [e, e, e]; d[a] = L; const o = new T.Mesh(new T.BoxGeometry(...d), m), p = [0, 0, 0]; p[a] = w * (z.getComponent(a) / 2 - L / 2); p[(a + 1) % 3] = u * z.getComponent((a + 1) % 3) / 2; p[(a + 2) % 3] = v * z.getComponent((a + 2) % 3) / 2; o.position.set(c.x + p[0], c.y + p[1], c.z + p[2]); g.add(o); }
    if (relleno) { const o = new T.Mesh(new T.BoxGeometry(z.x, z.y, z.z), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: .17, depthWrite: false, toneMapped: false })); o.position.copy(c); o.renderOrder = 9; g.add(o); }
    g.userData.cat = cat; marcos.add(g);
  }
  function rehacerMarcos() { marcos.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); marcos.clear(); for (const c in estado) marco(c, estado[c], c !== "caja"); if (sobre && !estado[sobre]) marco(sobre, "#FF9440"); else if (foco && !estado[foco] && foco !== "caja" && !b[foco]) marco(foco, "#FF7A1A"); sucio = 3; }

  /* ---------- Cámara ---------- */
  const C = { az: BASE[0], el: BASE[1], d: 2000, t: new T.Vector3() }, G = { az: BASE[0], el: BASE[1], d: 2000, t: new T.Vector3() }; let W = 1, H = 1, zoom = 1, ancho = false, listo = false;
  function limites() {
    const q = new T.Box3(), c = lay.c;
    if (foco && ran[foco].hay) { q.copy(ran[foco].caja); if (foco === "monitor" || foco === "so") q.union(new T.Box3(new T.Vector3(0, 0, 0), new T.Vector3(c.d, c.h, c.w))); return q; }
    if (foco === "so" && b.monitor) return q.copy(ran.monitor.caja).union(new T.Box3(new T.Vector3(0, 0, 0), new T.Vector3(c.d, c.h, c.w)));
    q.set(new T.Vector3(0, -12, 0), new T.Vector3(c.d, c.h, c.w)); if (expM) { q.max.z += 200; q.max.x += 40; q.min.x -= 40; } return q;
  }
  function encuadrar(suave = true) {
    if (!lay) return; const q = limites(), z = q.getSize(new T.Vector3()), v = foco ? VISTA[foco] : BASE; q.getCenter(G.t); let az = v[0], el = v[1];
    if (foco && lay.c.est === "sandwich" && foco === "gpu") az = Math.PI - .5; if (foco && lay.c.est === "doble" && foco === "fuente") az = Math.PI - .45;
    if (!giro || foco) { G.az = az; G.el = el; const vuelta = Math.round((C.az - az) / (2 * Math.PI)) * 2 * Math.PI; G.az += vuelta; }
    /* Distancia: que las ocho esquinas entren en el área libre */
    const util = foco ? .74 : .8, col = ancho && op.rotulos ? Math.min(214 / W * 2, .56) : 0, tan = Math.tan(cam.fov * Math.PI / 360), ax = tan * W / H * (foco ? .82 - col * .6 : 1 - col) , ay = tan * util;
    const dir = new T.Vector3(Math.sin(G.az) * Math.cos(G.el), Math.sin(G.el), Math.cos(G.az) * Math.cos(G.el)), der = new T.Vector3(Math.cos(G.az), 0, -Math.sin(G.az)), arr = new T.Vector3().crossVectors(dir, der); let d = 0;
    for (let i = 0; i < 8; i++) { const p = new T.Vector3((i & 1 ? .5 : -.5) * z.x, (i & 2 ? .5 : -.5) * z.y, (i & 4 ? .5 : -.5) * z.z), f = p.dot(dir); d = Math.max(d, f + Math.abs(p.dot(der)) / ax, f + Math.abs(p.dot(arr)) / ay); }
    G.d = Math.max(d * (foco && !b[foco] ? 1.75 : 1), foco ? 300 : 400); zoom = 1; if (!suave || !listo) { Object.assign(C, { az: G.az, el: G.el, d: G.d }); C.t.copy(G.t); listo = true; } sucio = 3;
  }

  /* ---------- Tocar, arrastrar y pasar por encima ---------- */
  const rayo = new T.Raycaster(), pt = new T.Vector2(), tmp = new T.Box3(), v3 = new T.Vector3();
  function quien(ev) {
    const r = R.domElement.getBoundingClientRect(); pt.set((ev.clientX - r.left) / r.width * 2 - 1, 1 - (ev.clientY - r.top) / r.height * 2); rayo.setFromCamera(pt, cam); let m = null, dm = 1e9;
    for (const c of CATS) { const s = ran[c]; if (!s.hay || s.ap > .5 || !s.g.visible) continue; if (c === "caja") continue; tmp.copy(s.caja).translate(s.g.position).expandByScalar(4); if (rayo.ray.intersectBox(tmp, v3)) { let d = v3.distanceTo(rayo.ray.origin); if (c === "placa") d += 60; if (!s.p) d += 25; if (d < dm) { dm = d; m = c; } } }
    if (!m && rayo.ray.intersectBox(tmp.copy(ran.caja.caja), v3)) m = "caja"; return m;
  }
  let arr = null; const el = R.domElement; el.style.touchAction = "pan-y"; const dedos = new Map(); let pz = 0;
  const baja = e => { uso = 0; dedos.set(e.pointerId, [e.clientX, e.clientY]); arr = { x: e.clientX, y: e.clientY, m: 0, t: performance.now() }; if (dedos.size === 2) { const [p, q] = [...dedos.values()]; pz = Math.hypot(p[0] - q[0], p[1] - q[1]); } else { try { el.setPointerCapture(e.pointerId); } catch (x) {} } };
  const mueve = e => {
    if (!dedos.has(e.pointerId)) { if (e.pointerType === "mouse") pasar(quien(e)); return; }
    dedos.set(e.pointerId, [e.clientX, e.clientY]);
    if (dedos.size === 2) { const [p, q] = [...dedos.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (pz) acercar(pz / d); pz = d; arr.m = 99; return; }
    const dx = e.clientX - arr.x, dy = e.clientY - arr.y; arr.m += Math.abs(dx) + Math.abs(dy); arr.x = e.clientX; arr.y = e.clientY; if (arr.m < 5) return; giro = false; G.az -= dx * .0075; G.el = Math.max(-.32, Math.min(1.25, G.el + dy * .0055)); C.az += (G.az - C.az) * .5; el.style.cursor = "grabbing"; sucio = 3;
  };
  const sube = e => { const era = dedos.delete(e.pointerId); if (dedos.size < 2) pz = 0; if (era && arr && arr.m < 9 && performance.now() - arr.t < 600 && e.type === "pointerup") { const c = quien(e); if (c && op.alTocar) op.alTocar(c); } el.style.cursor = sobre ? "pointer" : "grab"; };
  const acercar = k => { zoom = Math.max(.45, Math.min(1.7, zoom * k)); sucio = 3; };
  el.addEventListener("pointerdown", baja); el.addEventListener("pointermove", mueve); el.addEventListener("pointerup", sube); el.addEventListener("pointercancel", sube); el.addEventListener("pointerleave", () => pasar(null));
  el.addEventListener("wheel", e => { if (op.rueda === false || !(rueda || e.ctrlKey)) return; e.preventDefault(); acercar(Math.exp(e.deltaY * .0011)); }, { passive: false }); let rueda = op.rueda !== "ctrl"; el.style.cursor = "grab";
  function pasar(c) { if (c === sobre) return; sobre = c; el.style.cursor = c ? "pointer" : "grab"; for (const k in pin) pin[k].classList.toggle("sobre", k === c); rehacerMarcos(); if (op.alPasar) op.alPasar(c); }

  /* ---------- Rótulos: columnas en pantalla ancha, puntos en teléfono ---------- */
  const pin = {}, linea = {}; let capa, svg;
  if (op.rotulos) {
    svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"); svg.setAttribute("class", "pc3d-lin"); svg.setAttribute("aria-hidden", "true"); capa = document.createElement("div"); capa.className = "pc3d-rot"; raiz.append(svg, capa);
    for (const c of CATS) { const e = pin[c] = document.createElement("button"); e.type = "button"; e.id = "pin-" + c; e.className = "pin"; e.addEventListener("click", () => op.alTocar && op.alTocar(c)); e.addEventListener("pointerenter", x => x.pointerType === "mouse" && pasar(c)); e.addEventListener("pointerleave", () => pasar(null)); e.addEventListener("focus", () => { if (e.matches(":focus-visible")) pasar(c); }); e.addEventListener("blur", () => pasar(null)); capa.append(e); linea[c] = svg.appendChild(document.createElementNS("http://www.w3.org/2000/svg", "path")); }
  }
  function textos() {
    if (!op.rotulos) return;
    for (const c of CATS) { const p = b[c], e = pin[c], n = p ? String(p.n || "").replace(/^(AMD|Intel|ASUS|Corsair|Microsoft|NVIDIA|Thermalright|Sapphire|Cooler Master|G\.Skill|MSI|Gigabyte|ASRock) /, "") : "";
      e.classList.toggle("si", !!p); e.classList.toggle("act", foco === c); e.setAttribute("aria-label", NOMBRES[c] + (p ? ": " + p.n : ", sin elegir")); e.replaceChildren();
      const i = document.createElement("i"); i.innerHTML = (op.iconos && op.iconos[c]) || ""; const t = document.createElement("span"), a = document.createElement("b"), d = document.createElement("small"); a.textContent = NOMBRES[c]; d.textContent = p ? n : "+ Elegir"; t.append(a, d); e.append(i, t); e.style.setProperty("--est", estado[c] || ""); e.classList.toggle("est", !!estado[c]); }
  }
  const ancla = c => { const s = ran[c]; if (!s.hay) { if (c === "monitor" || c === "so") return null; return null; } s.caja.getCenter(v3); const q = s.caja; if (c === "placa") v3.set(q.min.x + 190, q.min.y + 26, q.max.z - 20); else if (c === "caja") v3.set(q.max.x - 8, q.max.y - 6, q.max.z); else if (c === "gpu") v3.set(q.min.x + 70, (q.min.y + q.max.y) / 2, q.max.z); else if (c === "disipador") v3.set(v3.x, v3.y + (b.disipador && b.disipador.rad ? 0 : 24), q.max.z); else if (c === "cpu") v3.x -= 10; else if (c === "fuente") v3.set(q.min.x + 50, v3.y, q.max.z); else if (c === "so") v3.y += 40; if ((c === "monitor" || c === "so") && foco !== "monitor" && foco !== "so") return null; return v3.add(s.g.position).project(cam); };
  function rotular() {
    if (!op.rotulos) return; const an = {}; for (const c of CATS) { const a = ancla(c) || (c === "so" && b.so && b.monitor && ran.monitor.hay && (foco === "so" || foco === "monitor") ? ran.monitor.caja.getCenter(v3).project(cam) : null); an[c] = a ? [(a.x + 1) / 2 * W, (1 - a.y) / 2 * H] : null; }
    if (ancho) {
      for (const [l, lado] of [[IZQ, 0], [DER, 1]]) { const n = l.length, alto = Math.min(66, (H - 90) / n), y0 = (H - 56 - alto * n) / 2 + 6; l.forEach((c, i) => {
        const y = y0 + i * alto + alto / 2, e = pin[c], a = an[c]; e.style.transform = `translate(${lado ? W - 12 : 12}px,${y}px) translate(${lado ? "-100%" : "0"},-50%)`; e.style.display = ""; const x = lado ? W - 12 - e.offsetWidth : 12 + e.offsetWidth;
        const fuera = !a || a[0] < 8 || a[0] > W - 8 || a[1] < 4 || a[1] > H - 4 || foco && c !== foco; linea[c].setAttribute("d", fuera ? "" : `M${x} ${y}L${x + (a[0] - x) * .35} ${y}L${a[0]} ${a[1]}m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0`); linea[c].setAttribute("class", (b[c] ? "si" : "") + (c === foco || c === sobre ? " act" : "")); }); }
    } else {
      const l = CATS.filter(c => an[c]).map(c => ({ c, x: an[c][0], y: an[c][1], ax: an[c][0], ay: an[c][1] }));
      for (let k = 0; k < 14; k++) for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { let dx = l[j].x - l[i].x, dy = l[j].y - l[i].y, d = Math.hypot(dx, dy) || .1; if (d < 40) { if (d < .2) { dx = .1; dy = i % 2 ? .1 : -.1; } const m = (40 - d) / 2 / d; l[i].x -= dx * m; l[i].y -= dy * m; l[j].x += dx * m; l[j].y += dy * m; } }
      for (const c of CATS) { const q = l.find(o => o.c === c), v = q && q.ax > 0 && q.ax < W && q.ay > 0 && q.ay < H && !(foco && foco !== c); pin[c].style.display = v ? "" : "none"; if (v) { const x = Math.max(20, Math.min(W - 20, q.x)), y = Math.max(58, Math.min(H - 20, q.y)); pin[c].style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`; linea[c].setAttribute("d", Math.hypot(x - q.ax, y - q.ay) > 14 ? `M${x} ${y}L${q.ax} ${q.ay}` : ""); } else linea[c].setAttribute("d", ""); linea[c].setAttribute("class", b[c] ? "si" : ""); }
    }
  }

  /* ---------- Luces ---------- */
  function pintarLuces() { const on = !!color, c = new T.Color(color || "#000"); P.luz.emissive.copy(c); P.luz.emissiveIntensity = on ? 2.4 : 0; for (const l of [l1, l2]) { l.color.copy(c); l.intensity = on ? (b.caja || !fant ? 560 : 260) : 0; } halo.material.color.copy(c); halo.material.opacity = on ? .34 : 0; contra.color.set("#5b8dff"); sucio = 3; }

  /* ---------- Bucle: solo dibuja si algo cambió o si se ve en pantalla ---------- */
  let sucio = 3, visto = true, vivo = true, ult = 0, lento = 0, cuadro = 0, uso = 0; const suave = t => 1 - Math.pow(1 - t, 3);
  function paso(t) {
    if (!vivo) return; requestAnimationFrame(paso); if (!visto || document.hidden || !lay || W < 2) { ult = t; return; }
    const dt = Math.min(.05, (t - ult) / 1000 || .016); cuadro++; const k = calma ? 1 : 1 - Math.exp(-dt * 6.5); let mov = false, sombra = sucio > 0;
    if (giro) { G.az += dt * .16; mov = true; } const d = G.d * zoom;
    for (const [a, z] of [["az", G.az], ["el", G.el], ["d", d]]) { const x = z - C[a]; if (Math.abs(x) > (a === "d" ? .4 : .0004)) { C[a] += x * k; mov = true; } } if (C.t.distanceToSquared(G.t) > .06) { C.t.lerp(G.t, k); mov = true; }
    if (Math.abs(expM - exp) > .001) { exp += (expM - exp) * k; mov = sombra = true; } else exp = expM;
    for (const c of CATS) { const s = ran[c]; if (!s.hay) continue; const q = foco && (APARTA[foco] || []).includes(c) && !expM ? 1 : 0; if (Math.abs(q - s.ap) > .002) { s.ap += (q - s.ap) * k; mov = sombra = true; } else s.ap = q; if (s.t < 1) { s.t = Math.min(1, s.t + dt / (calma ? .01 : .85)); mov = sombra = true; }
      const z = SALE[c], m = exp + s.ap * 1.5 + (1 - suave(s.t)) * (c === "caja" ? 0 : 1.25); if (c === "caja" && s.t < 1) s.g.scale.setScalar(.9 + .1 * suave(s.t)); else s.g.scale.setScalar(1); let dz = z[2]; if (lay.c.est === "sandwich" && c === "gpu" || lay.c.est === "doble" && c === "fuente") dz = -dz; if (c === "disipador" && b.disipador && b.disipador.rad) dz *= .5; s.g.position.set(z[0] * m, z[1] * m, dz * m); s.g.visible = s.ap < .93 && (c !== "monitor" && c !== "so" || foco === "monitor" || foco === "so"); }
    cables.visible = exp < .04 && !(foco && APARTA[foco]) && ["gpu", "fuente", "placa"].every(c => ran[c].t > .98);
    const cg = ran.caja.g.children[0] && ran.caja.g.children[0].children[0]; if (cg && cg.userData.vidrio) { const v = cg.userData.vidrio, m = conVidrio && !foco && exp < .5 ? 0 : 1; const x = v.userData.m ?? m; const y = x + (m - x) * k; if (Math.abs(m - x) > .002) mov = sombra = true; v.userData.m = Math.abs(m - y) < .002 ? m : y; v.position.z = v.userData.m * 150; v.visible = v.userData.m < .96; v.position.y = v.userData.m * v.userData.m * 30; }
    for (const g of marcos.children) g.position.copy(ran[g.userData.cat].g.position);
    if (mov || !uso) uso = t; let gira = false; if (!calma && (!movil || t - uso < 15000)) for (const c of CATS) { const s = ran[c]; if (s.p && s.giros.length && s.t >= 1 && s.g.visible) { gira = true; for (const g of s.giros) g.rotation.z -= dt * (c === "gpu" ? 3.2 : 4.6); } }
    if (!(mov || sucio > 0 || gira && (cuadro % 2 === 0))) { ult = t; return; } if (sucio > 0) sucio--;
    const e = Math.cos(C.el); cam.position.set(C.t.x + Math.sin(C.az) * e * C.d, C.t.y + Math.sin(C.el) * C.d, C.t.z + Math.cos(C.az) * e * C.d); if (cam.position.y < 4) cam.position.y = 4; cam.lookAt(C.t); suelo.visible = halo.visible = cam.position.y > 0;
    if (sombra) R.shadowMap.needsUpdate = true; R.render(S, cam); if (mov || sucio) rotular();
    /* Si el equipo no llega, se baja la nitidez en lugar de trabarse */
    if (mov && t - ult > 34) lento++; else if (lento) lento -= .5; if (lento > 24 && dpr > .9) { dpr = Math.max(.85, dpr * .8); R.setPixelRatio(dpr); lento = 0; if (dpr < 1.2 && sol.shadow.mapSize.x > 512) { sol.shadow.mapSize.set(512, 512); if (sol.shadow.map) { sol.shadow.map.dispose(); sol.shadow.map = null; } } medir(); }
    ult = t;
  }
  function medir() { const r = raiz.getBoundingClientRect(); if (r.width < 2) return; const cambio = r.width !== W || r.height !== H; W = r.width; H = r.height; ancho = W >= 680 && H >= 360; raiz.classList.toggle("ancho", ancho); R.setSize(W, H, false); cam.aspect = W / H; cam.setViewOffset(W, H, 0, op.sube ?? 22, W, H); if (svg) svg.setAttribute("viewBox", `0 0 ${W} ${H}`); if (cambio) encuadrar(listo); sucio = 3; }
  const ro = new ResizeObserver(medir), io = new IntersectionObserver(x => { visto = x[x.length - 1].isIntersecting; sucio = 3; }); ro.observe(raiz); io.observe(raiz);
  R.domElement.addEventListener("webglcontextlost", e => { e.preventDefault(); if (op.alFallar) op.alFallar(); });
  host.append(raiz); medir(); requestAnimationFrame(paso);

  return {
    montar, encuadrar, acercar,
    resaltar(c, col) { if (c === null) for (const k in estado) delete estado[k]; else if (col) estado[c] = col; else delete estado[c]; rehacerMarcos(); textos(); },
    enfocar(c) { if (c === foco) return; foco = c || null; if (foco) giro = false; encuadrar(); rehacerMarcos(); textos(); },
    separar(v) { expM = v ? 1 : 0; encuadrar(); }, vidrio(v) { conVidrio = !!v; sucio = 3; }, luces(c) { color = c; pintarLuces(); },
    rotulos(v) { op.rotulos = !!(v && svg); if (svg) { capa.style.display = svg.style.display = v ? "" : "none"; } textos(); encuadrar(); },
    girar(v) { giro = !!v && !calma; sucio = 3; }, fantasmas(v) { fant = !!v; }, rueda(v) { rueda = !!v; }, girando: () => giro,
    mover(h) { if (raiz.parentNode !== h) { h.append(raiz); medir(); encuadrar(false); } },
    captura(w, h, fondo) { const a = [W, H, dpr]; raiz.style.cssText = `position:fixed;left:0;top:0;width:${w}px;height:${h}px`; W = w; H = h; ancho = false; R.setPixelRatio(1); R.setSize(w, h, false); cam.aspect = w / h; cam.clearViewOffset(); cam.updateProjectionMatrix(); for (const c of CATS) ran[c].t = 1; encuadrar(false); if (fondo) S.background = new T.Color(fondo); sucio = 3; return new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(() => ok(R.domElement.toDataURL("image/webp", .88))))); },
    puntos() { const o = {}; for (const c of CATS) { const a = ancla(c); if (a) o[c] = [Math.round((a.x + 1) * 500) / 10, Math.round((1 - a.y) * 500) / 10]; } return o; },
    destruir() { vivo = false; ro.disconnect(); io.disconnect(); R.dispose(); raiz.remove(); }, info: () => R.info.render, vista(az, e) { G.az = C.az = az; G.el = C.el = e; giro = false; sucio = 3; }
  };
}

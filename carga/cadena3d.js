/* La cadena en 3D: cargador, cable (o base) y equipo. El eslabón que frena se pinta en rojo.
   El puerto, los contactos y el conector USB-C siguen los modelos "usbc" y "cable" de js/modelos.js,
   que ese archivo no exporta. Medidas en centímetros aproximados. */
import * as T from "../lib/three/three-oc2.min.js";

const ROJO = 0xff3b30, NARANJA = 0xff7a1a, quieto = matchMedia("(prefers-reduced-motion: reduce)");
const mat = (color, roughness = .5, metalness = 0, x = {}) => new T.MeshPhysicalMaterial({ color, roughness, metalness, ...x });
const caja = (w, h, d, m, r = .1) => new T.Mesh(new T.RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), m);
const en = (o, x, y, z) => { o.position.set(x, y, z); return o; };
function rotulo(w, h, pinta, brillo = .9) {
  const c = document.createElement("canvas"); c.width = Math.round(w * 110); c.height = Math.round(h * 110); pinta(c.getContext("2d"), c.width, c.height);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, color: new T.Color(brillo, brillo, brillo) })); m.userData.fijo = 1; return m;
}
const letra = (t, color, tam = .5) => (c, w, h) => { let p = h * tam; c.font = `700 ${p}px Outfit, sans-serif`; const a = c.measureText(t).width; if (a > w * .92) { p *= w * .92 / a; c.font = `700 ${p}px Outfit, sans-serif`; } c.fillStyle = color; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(t, w / 2, h / 2); };
function pildora(w, h) { const s = new T.Shape(), r = h / 2, x = w / 2 - r; s.moveTo(-x, -r); s.lineTo(x, -r); s.absarc(x, 0, r, -Math.PI / 2, Math.PI / 2, false); s.lineTo(-x, r); s.absarc(-x, 0, r, Math.PI / 2, Math.PI * 1.5, false); return s; }
function tubo(w, h, g, largo, m) { const s = pildora(w, h); s.holes.push(new T.Path(pildora(w - g * 2, h - g * 2).getPoints(16))); const q = new T.ExtrudeGeometry(s, { depth: largo, bevelEnabled: false, curveSegments: 18 }); q.translate(0, 0, -largo / 2); return new T.Mesh(q, m); }

/* Conector que mira hacia +z local; el cable sale por -z */
function conector(clase) {
  const g = new T.Group(), goma = mat(0x26344c, .6), metal = mat(0xc9d2de, .24, 1, { side: T.DoubleSide }), oro = mat(0xe8b64f, .25, 1);
  if (clase === "a") { g.add(en(caja(1.5, .8, 2.1, goma, .2), 0, 0, -1.05), en(caja(1.2, .45, 1.1, metal, .04), 0, 0, .5)); }
  else if (clase === "iman") { g.add(en(caja(1.7, .55, 1, mat(0xaab4c2, .3, .9), .2), 0, 0, -.5)); for (let i = -2; i < 3; i++) g.add(en(caja(.12, .12, .1, oro, .04), i * .2, 0, .04)); }
  else { const s = new T.ExtrudeGeometry(pildora(1.25, .68), { depth: 1.9, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, curveSegments: 18 }); s.translate(0, 0, -1.95); g.add(new T.Mesh(s, goma), en(tubo(.9, .32, .035, .75, metal), 0, 0, .37)); for (let i = 0; i < 6; i++) g.add(en(caja(.04, .02, .5, oro, .008), (i - 2.5) * .09, .06, .35)); }
  return g;
}
function cargador(s) {
  const g = new T.Group(), cuerpo = mat(0xe9eef6, .42, 0, { clearcoat: .35 }), metal = mat(0xb9c3d1, .25, 1);
  g.add(caja(4.6, 4.8, 3.4, cuerpo, .65)); [-.75, .75].forEach(x => g.add(en(caja(.2, 1.4, .65, metal, .05), x, 3, 0)));
  const l = en(rotulo(4, 1.7, letra(s.w, "#0A1F44", .82)), 0, .25, 1.72); l.userData.texto = 1; g.add(l, en(caja(1.3, .1, .06, mat(NARANJA, .5), .03), 0, -1.35, 1.7));
  const boca = s.puerto === "a" ? caja(.12, .6, 1.5, mat(0x14171c, .6), .03) : caja(.12, .42, 1.1, mat(0x14171c, .6), .2); g.add(en(boca, 2.28, -.6, 0));
  return { g, sale: new T.Vector3(2.4, -.6, 0) };
}
/* entra: punto del puerto. dir: hacia dónde mira el puerto (de ahí llega el cable) */
function equipo(s) {
  const g = new T.Group(), aro = mat(0x8f9bb0, .28, .9), negro = mat(0x07090d, .12, .2, { clearcoat: 1 }), oscuro = mat(0x2b3648, .5, .3);
  const pant = (w, h, y = 0, z = 0) => { const p = en(rotulo(w, h, (c, a, b) => { const q = c.createLinearGradient(0, 0, a, b); q.addColorStop(0, "#0A2C5C"); q.addColorStop(1, "#0B54D6"); c.fillStyle = q; c.fillRect(0, 0, a, b); const bw = Math.min(a, b) * .5, bh = bw * .5, x = a / 2 - bw / 2, yy = b / 2 - bh * (s.llega ? 1.35 : .5); c.strokeStyle = "#EAF1FB"; c.lineWidth = bw * .05; c.beginPath(); c.roundRect(x, yy, bw, bh, bh * .22); c.stroke(); c.fillStyle = "#EAF1FB"; c.fillRect(x + bw * 1.04, yy + bh * .3, bw * .06, bh * .4); c.fillStyle = s.peligro ? "#FF3B30" : "#FF9440"; c.beginPath(); c.roundRect(x + bw * .07, yy + bh * .14, bw * .4, bh * .72, bh * .1); c.fill(); if (s.llega) { let p = Math.min(b * .22, a * .28); c.font = `700 ${p}px Outfit, sans-serif`; const m = c.measureText(s.llega).width; if (m > a * .88) { p *= a * .88 / m; c.font = `700 ${p}px Outfit, sans-serif`; } c.fillStyle = "#fff"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(s.llega, a / 2, yy + bh * 1.95); } }), 0, y, z); p.userData.texto = 1; return p; };
  let entra, dir;
  if (s.tipo === "telefono") { g.add(caja(5.4, 11, .7, aro, .34), en(caja(5.2, 10.8, .1, negro, .05), 0, 0, .34), pant(4.85, 10.4, 0, .4)); entra = [0, -5.5, 0]; dir = [0, -1, 0]; }
  if (s.tipo === "tableta") { g.add(caja(12, 8.6, .6, aro, .29), en(caja(11.8, 8.4, .1, negro, .05), 0, 0, .29), pant(11, 7.6, 0, .35)); entra = [-6, 0, 0]; dir = [-1, 0, 0]; }
  if (s.tipo === "laptop") { const b = caja(12.6, .5, 8.4, aro, .2), t = new T.Group(); g.add(en(b, 0, -4, 1.6), en(caja(11, .06, 3.4, oscuro, .03), 0, -3.73, .4), en(caja(4, .05, 2.4, mat(0x77839a, .4, .7), .03), 0, -3.73, 3.9)); t.add(en(caja(12.6, 8, .32, aro, .15), 0, 4, 0), en(caja(12.2, 7.6, .06, negro, .03), 0, 4, .16), pant(11.8, 7.2, 4, .2)); t.position.set(0, -3.8, -2.5); t.rotation.x = -.2; g.add(t); entra = [-6.3, -4, .2]; dir = [-1, 0, 0]; }
  if (s.tipo === "consola") { g.add(caja(8.4, 6, .9, oscuro, .2), pant(7.6, 5.2, 0, .46)); [-1, 1].forEach(l => { const m = caja(2.5, 6.2, 1.3, mat(l < 0 ? 0x1c6ae8 : 0xf06a0c, .5), .6); g.add(en(m, l * 5.4, 0, 0)); const p = new T.Mesh(new T.CylinderGeometry(.55, .65, .5, 28), mat(0x11151c, .6)); p.rotation.x = Math.PI / 2; g.add(en(p, l * 5.4, l < 0 ? 1.4 : -.6, .85)); }); entra = [0, -3, 0]; dir = [0, -1, 0]; }
  if (s.tipo === "audifonos") { const bl = mat(0xe9eef6, .3, 0, { clearcoat: .6 }); g.add(en(caja(6.4, 3.4, 2.8, bl, 1.3), 0, -1.1, 0), en(caja(6.4, 2.4, 2.8, bl, 1.15), 0, 1.5, 0), en(new T.Mesh(new T.SphereGeometry(.16, 16, 12), new T.MeshBasicMaterial({ color: NARANJA })), 0, -.6, 1.4)); if (s.llega) g.add(en(Object.assign(rotulo(4, 1.2, letra(s.llega, "#0A1F44", .8)), {}), 0, -1.7, 1.42)); entra = [0, -2.8, 0]; dir = [0, -1, 0]; }
  if (dir[0]) g.add(en(caja(.1, .34, .95, mat(0x14171c, .6), .15), entra[0], entra[1], entra[2])); else g.add(en(caja(.95, .1, .34, mat(0x14171c, .6), .04), entra[0], entra[1], entra[2]));
  return { g, entra: new T.Vector3(...entra), dir: new T.Vector3(...dir) };
}

export class Cadena {
  constructor(marco, { alTocar, alCaer }) {
    this.marco = marco; const r = this.r = new T.WebGLRenderer({ antialias: true, alpha: true }), c = this.c = r.domElement;
    r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.toneMapping = T.NeutralToneMapping; c.setAttribute("role", "img"); c.style.touchAction = "pan-y"; marco.append(c);
    this.s = new T.Scene(); this.cam = new T.PerspectiveCamera(26, 1, 1, 300); const pm = new T.PMREMGenerator(r); this.env = pm.fromScene(new T.RoomEnvironment(), .04); this.s.environment = this.env.texture; this.s.environmentIntensity = .6; pm.dispose();
    const a = new T.DirectionalLight(0xffffff, 1.7), b = new T.DirectionalLight(0x4d8dff, 1.3); a.position.set(-6, 10, 12); b.position.set(12, 3, -4); this.s.add(a, b);
    this.giro = new T.Group(); this.s.add(this.giro); this.yaw = this.metaYaw = -.12; this.pitch = this.metaPitch = .1; this.t = 0; this.ve = false;
    let d = null; const rayo = new T.Raycaster(), parte = e => { const q = c.getBoundingClientRect(); rayo.setFromCamera(new T.Vector2((e.clientX - q.left) / q.width * 2 - 1, 1 - (e.clientY - q.top) / q.height * 2), this.cam); let o = rayo.intersectObject(this.giro, true)[0]; o = o && o.object; while (o && !o.userData.parte) o = o.parent; return o && o.userData.parte; };
    c.addEventListener("pointerdown", e => { d = { x: e.clientX, y: e.clientY, a: this.metaYaw, b: this.metaPitch, n: 0 }; c.setPointerCapture(e.pointerId); });
    c.addEventListener("pointermove", e => { if (!d) { if (e.pointerType === "mouse") c.style.cursor = parte(e) ? "pointer" : "grab"; return; } const x = e.clientX - d.x, y = e.clientY - d.y; d.n = Math.max(d.n, Math.hypot(x, y)); this.metaYaw = Math.max(-1.1, Math.min(1.1, d.a + x * .008)); this.metaPitch = Math.max(-.35, Math.min(.8, d.b + y * .006)); this.pedir(); });
    c.addEventListener("pointerup", e => { if (d && d.n < 7) { const k = parte(e); if (k) alTocar(k); } d = null; }); c.addEventListener("pointercancel", () => { d = null; });
    this.perdido = e => { e.preventDefault(); if (!this.fin) alCaer(); }; c.addEventListener("webglcontextlost", this.perdido);
    this.ro = new ResizeObserver(() => { this.medir(); this.dibujar(); }); this.ro.observe(marco);
    this.io = new IntersectionObserver(x => { this.ve = x[x.length - 1].isIntersecting; this.pedir(); }); this.io.observe(marco);
    this.vis = () => { if (!document.hidden) this.pedir(); }; document.addEventListener("visibilitychange", this.vis); this.medir();
  }
  medir() { const w = this.marco.clientWidth || 1, h = this.marco.clientHeight || 1; this.r.setSize(w, h, false); this.cam.aspect = w / h; const f = Math.tan(this.cam.fov * Math.PI / 360); this.cam.position.set(0, 0, Math.max(15.5 / 2 / f, 27.5 / 2 / (f * this.cam.aspect)) + 3); this.cam.updateProjectionMatrix(); }
  poner(s) {
    const k = JSON.stringify(s); if (k === this.k) return; this.k = k; this.vaciar(); this.flujo = s.peligro ? 0 : s.flujo;
    const car = cargador(s), eq = equipo(s), cab = new T.Group(), ina = s.cable === "ina"; car.g.position.set(-9.6, 1.4, 0);
    /* El equipo se inclina un poco hacia quien mira */
    const ancho = s.tipo === "laptop" || s.tipo === "tableta", ex = s.tipo === "consola" ? 6.2 : ancho ? 7.4 : 7.6; if (ancho) eq.g.scale.setScalar(.86); eq.g.position.set(ex, s.tipo === "telefono" ? 1.4 : ina ? .6 : 1.2, 0); eq.g.rotation.y = s.tipo === "laptop" ? -.3 : -.18;
    if (ina) eq.g.position.y = s.tipo === "telefono" ? 1.6 : 0;
    [car.g, eq.g].forEach(g => g.updateMatrixWorld(true)); const p0 = car.sale.clone().applyMatrix4(car.g.matrixWorld), punta = conector(s.puerto === "a" ? "a" : "c"); punta.position.copy(p0); punta.lookAt(p0.clone().add(new T.Vector3(-1, 0, 0))); cab.add(punta);
    const ini = p0.clone().add(new T.Vector3(2, 0, 0)); let pts, goma = mat(0x3b5170, .55);
    if (ina) {
      /* La base queda detrás del teléfono, de pie; debajo del estuche en los audífonos */
      const disco = new T.Mesh(new T.CylinderGeometry(3.1, 3.1, .6, 56), mat(0xe9eef6, .35, .1, { clearcoat: .5 })), y = eq.g.position.y; let fin;
      if (s.tipo === "telefono") { disco.rotation.x = Math.PI / 2; disco.position.set(ex, y + .5, -1.3); eq.g.rotation.y = -.5; fin = new T.Vector3(ex - .5, y - 2.6, -1.4); const pie = caja(1.2, 5.2, .5, mat(0xaab4c2, .3, .8), .2); cab.add(en(pie, ex, y - 3.6, -1.9), en(caja(5, .4, 4, mat(0xaab4c2, .3, .8), .19), ex, y - 6.1, -1.2)); fin = new T.Vector3(ex - 2.4, y - 6.1, -1.2); }
      else { disco.position.set(ex, y - 3.2, 0); disco.scale.set(1.35, 1, 1.1); fin = new T.Vector3(ex - 4.1, y - 3.2, 0); }
      cab.add(disco); pts = [ini, ini.clone().add(new T.Vector3(1.6, -.1, 0)), new T.Vector3((ini.x + fin.x) / 2, Math.min(ini.y, fin.y) - .4, .6), fin.clone().add(new T.Vector3(-1.2, 0, 0)), fin];
    } else {
      const p1 = eq.entra.clone().applyMatrix4(eq.g.matrixWorld), d1 = eq.dir.clone().transformDirection(eq.g.matrixWorld), q = conector(s.cable === "iman" ? "iman" : "c"); q.position.copy(p1); q.lookAt(p1.clone().sub(d1)); cab.add(q);
      const fin = p1.clone().addScaledVector(d1, s.cable === "iman" ? 1 : 2), baja = d1.y < -.5, hueco = fin.x - ini.x, hondo = Math.min(ini.y, fin.y) - (s.tipo === "laptop" ? 1.3 : 2.8);
      pts = baja ? [ini, ini.clone().add(new T.Vector3(1.4, -.2, 0)), new T.Vector3(-1.2, Math.max(-6.6, fin.y - .9), .8), new T.Vector3(fin.x - 2.6, Math.max(-7, fin.y - 1.3), .5), fin.clone().add(new T.Vector3(-.25, -.45, 0)), fin] : [ini, ini.clone().add(new T.Vector3(.9, -.25, 0)), new T.Vector3(ini.x + hueco * .36, hondo, .7), new T.Vector3(ini.x + hueco * .66, hondo, .7), fin.clone().addScaledVector(d1, .9).add(new T.Vector3(0, -.25, 0)), fin];
    }
    this.curva = new T.CatmullRomCurve3(pts, false, "centripetal"); cab.add(new T.Mesh(new T.TubeGeometry(this.curva, 90, s.grueso ? .34 : .25, 14), goma));
    this.luces = []; if (this.flujo) for (let i = 0; i < 7; i++) { const m = new T.Mesh(new T.SphereGeometry(s.grueso ? .46 : .38, 16, 12), new T.MeshBasicMaterial({ color: 0xffb27a, transparent: true, opacity: .92 })); m.userData.fijo = 1; cab.add(m); this.luces.push(m); }
    [[car.g, "cargador"], [cab, "cable"], [eq.g, "equipo"]].forEach(([g, n]) => { g.userData.parte = n; this.giro.add(g); if (s.frenan.includes(n) || s.peligro) g.traverse(o => { if (!o.isMesh || o.userData.fijo || !o.material.emissive) return; o.material.color.lerp(new T.Color(ROJO), .82); o.material.emissive.setHex(ROJO); o.material.emissiveIntensity = .32; o.material.metalness *= .4; }); });
    this.c.setAttribute("aria-label", `Cadena de carga en 3D${s.frenan.length ? ". En rojo, lo que frena: " + s.frenan.map(x => ({ cargador: "cargador", cable: ina ? "base" : "cable" })[x]).join(" y ") : ""}`); this.mover(); this.dibujar(); this.pedir();
  }
  mover() { (this.luces || []).forEach((m, i) => m.position.copy(this.curva.getPointAt((this.t + i / this.luces.length) % 1))); }
  dibujar() { this.giro.rotation.set(this.pitch, this.yaw, 0); this.r.render(this.s, this.cam); }
  pedir() { if (!this.f && !this.fin && this.ve && !document.hidden) this.f = requestAnimationFrame(t => { this.f = 0; this.cuadro(t); }); }
  cuadro(t) {
    if (!this.ve || document.hidden) { this.ta = 0; return; } const dt = Math.min((t - (this.ta || t - 16)) / 1000, .1), k = quieto.matches ? 1 : 1 - Math.exp(-dt * 8); this.yaw += (this.metaYaw - this.yaw) * k; this.pitch += (this.metaPitch - this.pitch) * k;
    const corre = this.flujo && !quieto.matches, vivo = corre || Math.abs(this.metaYaw - this.yaw) + Math.abs(this.metaPitch - this.pitch) > .001; if (corre) { this.t = (this.t + dt * (.05 + this.flujo * .25)) % 1; this.mover(); }
    this.dibujar(); this.ta = vivo ? t : 0; if (vivo) this.pedir();
  }
  vaciar() { this.giro.traverse(o => { if (o.isMesh) { o.geometry.dispose(); if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); this.giro.clear(); }
  destruir() { this.fin = true; cancelAnimationFrame(this.f); this.ro.disconnect(); this.io.disconnect(); document.removeEventListener("visibilitychange", this.vis); this.vaciar(); this.env.dispose(); this.r.dispose(); this.r.forceContextLoss(); this.c.remove(); }
}

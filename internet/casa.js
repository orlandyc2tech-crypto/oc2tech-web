/* La casa en 3D. Módulo: se carga solo cuando la sección entra en pantalla y hay WebGL 2.
   Medidas en metros. Dibuja; las cuentas y los colores del piso llegan desde fuera (op.pintar). */
import * as T from "../lib/three/three-oc2.min.js";

const ALTO = 1.25;
const CUARTOS = {
  2: [[0, 0, .52, 1], [.52, 0, 1, 1]],
  3: [[0, 0, .56, 1], [.56, 0, 1, .54], [.56, .54, 1, 1]],
  4: [[0, 0, .5, .5], [.5, 0, 1, .5], [0, .5, .5, 1], [.5, .5, 1, 1]],
  6: [[0, 0, .34, .5], [.34, 0, .67, .5], [.67, 0, 1, .5], [0, .5, .34, 1], [.34, .5, .67, 1], [.67, .5, 1, 1]]
};

export function crear(cont, op) {
  const R = new T.WebGLRenderer({ antialias: true, alpha: true });
  R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.toneMapping = T.NoToneMapping;
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; R.shadowMap.autoUpdate = false;
  const lienzo = R.domElement; lienzo.setAttribute("aria-hidden", "true"); cont.prepend(lienzo);
  const esc = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, .5, 200);
  esc.add(new T.HemisphereLight(0xdfeaff, 0x51607a, 2.1));
  const sol = new T.DirectionalLight(0xfff2df, 2.3); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.radius = 3; sol.shadow.bias = -.0006; sol.shadow.normalBias = .03;
  const sc = sol.shadow.camera; sc.left = -11; sc.right = 11; sc.top = 12; sc.bottom = -12; sc.near = 1; sc.far = 50; esc.add(sol, sol.target);

  /* ---------- Texturas de pared: 1 unidad = 1 metro ---------- */
  function tela(f) { const c = document.createElement("canvas"); c.width = c.height = 256; f(c.getContext("2d")); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }
  let sem = 5; const az = () => (sem = sem * 16807 % 2147483647) / 2147483647;
  function hiladas(junta, tono, col, fil) { return tela(g => { g.fillStyle = junta; g.fillRect(0, 0, 256, 256); const w = 256 / col, h = 256 / fil; for (let j = 0; j < fil; j++) for (let i = -1; i <= col; i++) { g.fillStyle = tono(((i + col) % col + j * 7) % 5); g.fillRect(i * w + (j % 2) * w / 2 + 2, j * h + 2, w - 4, h - 4); } }); }
  const grano = (base, n) => tela(g => { g.fillStyle = base; g.fillRect(0, 0, 256, 256); for (let i = 0; i < n; i++) { g.fillStyle = az() < .5 ? "rgba(0,0,0,.07)" : "rgba(255,255,255,.09)"; g.fillRect(az() * 256, az() * 256, 3, 3); } });
  const PIEL = {
    tablaroca: [grano("#eef1f5", 200), 0xffffff],
    ladrillo: [hiladas("#d8cabb", i => ["#b4593c", "#a94f35", "#bd6444", "#9f4a33", "#b35f45"][i], 4, 12), 0xd08a6c],
    bloque: [hiladas("#8d97a4", i => ["#b9c1ca", "#b2bac4", "#c0c7cf", "#adb6c0", "#bbc3cc"][i], 2, 5), 0xd3d9df],
    concreto: [grano("#9aa3ad", 2600), 0xb7bec6]
  };
  const M = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: .85, ...o });
  const pieles = {}; for (const k in PIEL) { const lado = M(0xffffff, { map: PIEL[k][0] }), tapa = M(PIEL[k][1]); pieles[k] = [lado, lado, tapa, tapa, lado, lado]; }
  const mLosa = M(0x173a6d), mPuerta = M(0x8a5a35), mAzul = M(0x3b639c), mClaro = M(0xdfe6ef), mMadera = M(0x9a6a42), mNar = M(0xff7a1a), mNegro = M(0x10151d, { roughness: .4 });

  const grupo = (p, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); return g; };
  function caja(p, w, h, d, mat, x, y, z, r = .04) { const m = new T.Mesh(new T.RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m; }
  function muro(p, w, d, mat, x, z) {
    if (w <= .01 || d <= .01) return;
    const g = new T.BoxGeometry(w, ALTO, d), u = g.attributes.uv, L = [[d, ALTO], [d, ALTO], [w, d], [w, d], [w, ALTO], [w, ALTO]];
    for (let i = 0; i < 24; i++) { const l = L[i >> 2]; u.setXY(i, u.getX(i) * l[0], u.getY(i) * l[1]); }
    const m = new T.Mesh(g, mat); m.position.set(x, ALTO / 2, z); m.castShadow = m.receiveShadow = true; p.add(m);
  }

  /* ---------- Muebles, uno por cuarto, contra la pared del fondo ---------- */
  const MUEBLE = [
    g => { caja(g, 1.9, .32, .8, mAzul, 0, .2, .45, .1); caja(g, 1.9, .45, .22, mAzul, 0, .45, .13, .1); caja(g, .38, .3, .12, mNar, -.6, .5, .33, .06); caja(g, .9, .28, .5, mMadera, 0, .14, 1.45); },
    g => { caja(g, 1.5, .28, 1.95, mMadera, 0, .18, 1.02); caja(g, 1.44, .2, 1.8, mClaro, 0, .4, 1.05, .08); caja(g, 1.46, .1, 1.15, mAzul, 0, .5, 1.4, .05); caja(g, 1.5, .8, .1, mMadera, 0, .4, .06); },
    g => { caja(g, 1.3, .08, .8, mMadera, 0, .68, .95); [[-.55, .65], [.55, .65], [-.55, 1.25], [.55, 1.25]].forEach(([x, z]) => caja(g, .07, .66, .07, mMadera, x, .33, z)); [[-.35, .35], [.35, .35], [-.35, 1.55], [.35, 1.55]].forEach(([x, z]) => caja(g, .4, .42, .38, mClaro, x, .21, z, .06)); },
    g => { caja(g, 1.4, .07, .62, mClaro, 0, .72, .4); [-.63, .63].forEach(x => caja(g, .07, .7, .55, mClaro, x, .35, .4)); caja(g, .75, .44, .05, mNegro, 0, 1, .22); caja(g, .48, .45, .45, mNar, 0, .24, 1.05, .1); }
  ];

  /* ---------- Router, teléfono y línea ---------- */
  function hacerRouter(alfa) {
    const g = grupo(esc), o = alfa < 1 ? { transparent: true, opacity: alfa, depthWrite: false } : {}, a = M(0xf3f6fa, { roughness: .45, ...o }), b = M(0x10151d, { roughness: .4, ...o }), l = new T.MeshBasicMaterial({ color: 0x4dffb0, ...o });
    caja(g, .62, .5, .42, M(0x6d4a30, o), 0, .25, 0, .03); caja(g, .74, .15, .46, a, 0, .59, 0, .06);
    [-.3, -.1, .1, .3].forEach((x, i) => { const p = caja(g, .05, .55, .05, b, x + (i - 1.5) * .05, .9, -.16, .02); p.rotation.z = (1.5 - i) * .13; });
    [-.2, -.1, 0].forEach(x => { const m = new T.Mesh(new T.SphereGeometry(.02, 8, 6), l); m.position.set(x, .6, .235); g.add(m); });
    if (alfa < 1) g.traverse(m => { m.castShadow = false; }); return g;
  }
  const router = hacerRouter(1), antes = hacerRouter(.4); antes.visible = false;
  const tel = grupo(esc), luzTel = new T.MeshBasicMaterial({ color: 0xffffff });
  caja(tel, .42, .84, .07, mNegro, 0, .62, 0, .05); caja(tel, .36, .74, .02, luzTel, 0, .62, .035, .01); caja(tel, .5, .08, .4, mClaro, 0, .16, 0, .03); caja(tel, .12, .12, .12, mClaro, 0, .07, 0, .02);
  const disco = new T.Mesh(new T.RingGeometry(.42, .52, 48), luzTel); disco.rotation.x = -Math.PI / 2; disco.position.y = .03; tel.add(disco);
  const linea = new T.Mesh(new T.CylinderGeometry(.022, .022, 1, 6), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .75 })); esc.add(linea);
  const ondas = [0, 1, 2].map(() => { const m = new T.Mesh(new T.RingGeometry(.94, 1, 72), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide })); m.rotation.x = -Math.PI / 2; esc.add(m); return m; });

  /* ---------- Casa ---------- */
  let k = null, conf = null, clave = "", W = 1, H = 1, giro = .62, giroA = .62, muerto = false, visible = true, cuadro = 0, sucio = 2, hasta = 0, r = null, f = null;
  const pisos = [], cuerpo = grupo(esc), V = (x, y, z) => new T.Vector3(x, y, z);
  const yDe = p => k && k.pisos === 2 ? (p - .5) * (k.w + k.d) * .43 : 0, mundo = (q, h = 0) => V(q.x - k.w / 2, yDe(q.p) + h, q.y - k.d / 2);
  function vaciar() { cuerpo.traverse(m => { if (m.geometry) m.geometry.dispose(); }); cuerpo.clear(); pisos.forEach(p => { p.tex.dispose(); p.mat.dispose(); }); pisos.length = 0; }
  function construir() {
    vaciar(); const mat = pieles[conf.pared], g = op.grosor(conf.pared), { w, d } = k;
    for (let p = 0; p < k.pisos; p++) {
      const G = grupo(cuerpo, 0, yDe(p), 0); caja(G, w + g * 2 + .3, .22, d + g * 2 + .3, mLosa, 0, -.12, 0, .06);
      const c = document.createElement("canvas"); c.width = 768; c.height = Math.round(768 * d / w); const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8;
      const mp = new T.MeshStandardMaterial({ map: tex, roughness: .9, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: .22 }), s = new T.Mesh(new T.PlaneGeometry(w, d), mp); s.rotation.x = -Math.PI / 2; s.receiveShadow = true; G.add(s); pisos.push({ c, tex, mat: mp });
      [-1, 1].forEach(s => { muro(G, w + g * 2, g, mat, 0, s * (d + g) / 2); muro(G, g, d, mat, s * (w + g) / 2, 0); });
      k.muros.forEach(([x1, y1, x2, y2, t]) => {
        const vert = x1 === x2, l = vert ? y2 - y1 : x2 - x1, hp = .45, a = Math.max(hp + .1, Math.min(l - hp - .1, l * t));
        [[0, a - hp], [a + hp, l]].forEach(([i, j]) => vert ? muro(G, g, j - i, mat, x1 - w / 2, y1 + (i + j) / 2 - d / 2) : muro(G, j - i, g, mat, x1 + (i + j) / 2 - w / 2, y1 - d / 2));
        vert ? caja(G, .07, ALTO - .06, hp * 2, mPuerta, x1 - w / 2, ALTO / 2 - .03, y1 + a - d / 2, .01) : caja(G, hp * 2, ALTO - .06, .07, mPuerta, x1 + a - w / 2, ALTO / 2 - .03, y1 - d / 2, .01);
      });
      CUARTOS[conf.cuartos].forEach((q, i) => { const m = grupo(G, (q[0] + q[2]) / 2 * w - w / 2, 0, q[1] * d - d / 2 + g / 2 + .08); MUEBLE[(i + p) % 4](m); const cabe = Math.min(1, ((q[2] - q[0]) * w - 1) / 2, ((q[3] - q[1]) * d - .9) / 2); m.scale.setScalar(Math.max(.6, cabe)); });
    }
    sol.position.set(-9, 17, 7); sol.castShadow = k.pisos === 1; /* con dos pisos, el de arriba taparía de sombra al de abajo */
    encuadrar();
  }
  function encuadrar() {
    if (!k) return; const y0 = yDe(0) - .3, y1 = yDe(k.pisos - 1) + ALTO + .5, centro = V(0, (y0 + y1) / 2, 0), pts = [];
    const incl = k.pisos === 2 ? .62 : .82, dir = V(Math.sin(giroA) * Math.cos(incl), Math.sin(incl), Math.cos(giroA) * Math.cos(incl));
    [-1, 1].forEach(a => [-1, 1].forEach(b => [y0, y1].forEach(y => pts.push(V(a * (k.w / 2 + .4), y, b * (k.d / 2 + .4))))));
    cam.aspect = W / H; cam.updateProjectionMatrix(); let lo = 5, hi = 150;
    for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; cam.position.copy(centro).addScaledVector(dir, m); cam.lookAt(centro); cam.updateMatrixWorld(); pts.every(p => { const q = p.clone().project(cam); return Math.abs(q.x) < .97 && Math.abs(q.y) < .95; }) ? hi = m : lo = m; }
  }

  const color = new T.Color();
  function poner(e) {
    k = e.k; conf = e.conf; r = e.r; f = e.f; const nueva = [conf.pisos, conf.cuartos, conf.tam, conf.pared].join();
    if (nueva !== clave) { clave = nueva; construir(); }
    pisos.forEach((p, i) => { op.pintar(p.c, k, r, i); p.tex.needsUpdate = true; });
    router.position.copy(mundo(r)); antes.visible = !!e.hoy; if (e.hoy) antes.position.copy(mundo(e.hoy)); tel.position.copy(mundo(f)); luzTel.color.copy(color.set(e.tinte));
    const a = mundo(r, .75), b = mundo(f, .65), v = b.clone().sub(a), l = v.length(); linea.visible = l > .3; linea.position.copy(a).addScaledVector(v, .5); linea.scale.y = Math.max(.01, l); linea.quaternion.setFromUnitVectors(V(0, 1, 0), v.normalize());
    R.shadowMap.needsUpdate = true; if (!op.quieto()) hasta = performance.now() + 3600; pedir(2);
  }

  /* ---------- Dibujar solo cuando hace falta ---------- */
  function pedir(n = 1) { sucio = Math.max(sucio, n); if (!cuadro && visible && !muerto) cuadro = requestAnimationFrame(paso); }
  function paso(t) {
    cuadro = 0; if (!k) return; const dg = giro - giroA; if (Math.abs(dg) > .002) { giroA += op.quieto() ? dg : dg * .16; sucio = 2; } else giroA = giro;
    if (sucio) encuadrar(); tel.rotation.y = giroA; const viva = t < hasta;
    ondas.forEach((o, i) => { const q = ((t / 1800 + i / 3) % 1); o.visible = viva; if (viva) { o.position.copy(router.position); o.position.y += .06; o.scale.setScalar(.4 + q * 3.4); o.material.opacity = (1 - q) * .6 * Math.min(1, (hasta - t) / 700); } });
    R.render(esc, cam); op.alMover(); if (sucio) sucio--; if (viva || sucio || giro !== giroA) pedir(0);
  }
  function medir() { const w = cont.clientWidth, h = cont.clientHeight; if (!w || !h) return; W = w; H = h; R.setSize(w, h, false); pedir(2); }
  const ro = new ResizeObserver(medir); ro.observe(cont);
  let enVista = true; const ver = () => { visible = enVista && !document.hidden; if (visible) pedir(1); };
  const io = new IntersectionObserver(l => { enVista = l[l.length - 1].isIntersecting; ver(); }); io.observe(cont); document.addEventListener("visibilitychange", ver);
  lienzo.addEventListener("webglcontextlost", e => { e.preventDefault(); muerto = true; op.alCaer(); });

  /* Girar arrastrando el fondo. En el teléfono, el gesto vertical sigue moviendo la página */
  let gx = null; lienzo.style.touchAction = "pan-y"; lienzo.style.cursor = "grab";
  lienzo.addEventListener("pointerdown", e => { gx = e.clientX; try { lienzo.setPointerCapture(e.pointerId); } catch (x) {} });
  lienzo.addEventListener("pointermove", e => { if (gx == null) return; giro -= (e.clientX - gx) * .008; gx = e.clientX; pedir(1); });
  ["pointerup", "pointercancel"].forEach(n => lienzo.addEventListener(n, () => { gx = null; }));

  const rayo = new T.Raycaster(), pt = new T.Vector2(), plano = new T.Plane(), h = V(0, 0, 0);
  medir();
  return {
    poner, girar(s) { giro += s * Math.PI / 4; pedir(1); },
    /* Punto de la casa a píxeles dentro del marco */
    aPantalla(q, alto) { const v = mundo(q, alto).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; },
    /* Píxeles a punto de la casa. Gana el piso que se toca; fuera de los dos, el que ya tenía */
    aCasa(x, y, alto, p0) {
      pt.set(x / W * 2 - 1, 1 - y / H * 2); rayo.setFromCamera(pt, cam); let fuera = null;
      for (const p of k.pisos === 2 ? [1, 0] : [0]) { plano.set(V(0, 1, 0), -(yDe(p) + alto)); if (!rayo.ray.intersectPlane(plano, h)) continue; const q = { x: h.x + k.w / 2, y: h.z + k.d / 2, p }; if (q.x >= 0 && q.y >= 0 && q.x <= k.w && q.y <= k.d) return q; if (p === p0) fuera = q; }
      return fuera;
    },
    giro: () => giroA, foto() { paso(performance.now()); return lienzo; },
    fin() { muerto = true; cancelAnimationFrame(cuadro); ro.disconnect(); io.disconnect(); document.removeEventListener("visibilitychange", ver); vaciar(); R.dispose(); lienzo.remove(); }
  };
}

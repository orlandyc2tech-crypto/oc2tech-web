// Globo del artículo sobre rastreo: hasta dónde puede estar un equipo según su ping.
const fig = document.querySelector('.globo');
const caja = fig.querySelector('.modelo-escena');
const rango = fig.querySelector('input');
const salida = fig.querySelector('output');
const texto = fig.querySelector('.modelo-texto');
const botones = [...fig.querySelectorAll('[data-servidor]')];
const lista = fig.querySelector('.ciudades');
const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;

const LUGAR = {
  Singapur: [1.35, 103.82], Virginia: [39.04, -77.49], 'São Paulo': [-23.55, -46.63], Shanghái: [31.23, 121.47],
  Miami: [25.76, -80.19], Tokio: [35.68, 139.69], Londres: [51.51, -0.13], Dubái: [25.2, 55.27], 'Hong Kong': [22.32, 114.17], 'Kuala Lumpur': [3.14, 101.69],
};
const rad = Math.PI / 180;
const km = ([a, b], [c, d]) => {
  const h = Math.sin(((c - a) * rad) / 2) ** 2 + Math.cos(a * rad) * Math.cos(c * rad) * Math.sin(((d - b) * rad) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
};
const num = (n) => Math.round(n).toLocaleString('en-US');
let servidor = 'Singapur';
let pintar = () => {};

function ver() {
  const ms = +rango.value;
  const r = ms * 100;
  salida.textContent = `${ms} ms`;
  const otras = Object.keys(LUGAR).filter((c) => c !== servidor).map((c) => ({ c, d: km(LUGAR[servidor], LUGAR[c]) })).sort((a, b) => a.d - b.d);
  const fuera = otras.filter((o) => o.d > r);
  texto.innerHTML = r >= 20000
    ? '<strong>Todo el planeta.</strong> Con esta respuesta no se descarta ningún lugar.'
    : `<strong>${num(r)} km como máximo.</strong> Una respuesta de ${ms} ms desde ${servidor} descarta ${fuera.length} de las ${otras.length} ciudades marcadas.`;
  lista.innerHTML = otras.map((o) => `<li class="${o.d > r ? 'no' : 'si'}"><span>${o.c}</span> <span>${num(o.d)} km</span> <b>${o.d > r ? 'Descartada' : 'Posible'}</b></li>`).join('');
  pintar(r);
}
rango.addEventListener('input', ver);
botones.forEach((b) => b.addEventListener('click', () => {
  servidor = b.dataset.servidor;
  botones.forEach((q) => q.setAttribute('aria-pressed', String(q === b)));
  ver();
  pintar.girar?.();
}));
ver();

async function iniciar() {
  const [T, datos] = await Promise.all([import('../lib/three/three-oc2.min.js'), fetch(new URL('../lib/tierra.bin', import.meta.url)).then((r) => r.arrayBuffer())]);
  const p = new Int16Array(datos);
  const pos = ([la, lo], r = 1) => new T.Vector3().setFromSphericalCoords(r, (90 - la) * rad, (lo + 90) * rad);
  const escena = new T.Scene();
  const cam = new T.PerspectiveCamera(28, 1, 0.1, 50);
  cam.position.set(0, 0, 4.6);
  const lienzo = document.createElement('canvas');
  lienzo.setAttribute('role', 'img');
  lienzo.setAttribute('aria-label', 'Globo terráqueo con la zona posible del equipo');
  const render = new T.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true });
  render.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  caja.append(lienzo);
  const luz = new T.DirectionalLight(0xffffff, 2.4);
  luz.position.set(-3, 4, 5);
  cam.add(luz);
  escena.add(cam, new T.AmbientLight(0x6a8fd0, 1.6));
  escena.add(new T.Mesh(new T.SphereGeometry(0.995, 64, 48), new T.MeshStandardMaterial({ color: 0x0b2a5c, roughness: 0.75 })));

  const n = p.length / 2;
  const puntos = new T.InstancedMesh(new T.CircleGeometry(0.0085, 6), new T.MeshBasicMaterial(), n);
  const dirs = [];
  const o = new T.Object3D();
  for (let i = 0; i < n; i++) {
    const v = pos([p[i * 2] / 100, p[i * 2 + 1] / 100], 1.001);
    dirs.push(v.clone().normalize());
    o.position.copy(v);
    o.lookAt(v.clone().multiplyScalar(2));
    o.updateMatrix();
    puntos.setMatrixAt(i, o.matrix);
  }
  escena.add(puntos);
  const aro = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: 0xff7a1a }));
  const domo = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: 0xff7a1a, transparent: true, opacity: 0.2, depthWrite: false }));
  escena.add(aro, domo);

  const marcas = Object.entries(LUGAR).map(([c, l]) => {
    const m = new T.Mesh(new T.SphereGeometry(0.017, 16, 12), new T.MeshBasicMaterial());
    m.position.copy(pos(l, 1.008));
    escena.add(m);
    const e = document.createElement('span');
    e.className = 'etiqueta';
    e.textContent = c;
    caja.append(e);
    return { c, m, e, l };
  });

  const control = new T.OrbitControls(cam, lienzo);
  control.enableZoom = control.enablePan = false;
  control.enableDamping = !reducido;
  control.rotateSpeed = 0.6;
  lienzo.style.touchAction = 'pan-y';
  let sucio = true;
  let meta = null;
  control.addEventListener('change', () => { sucio = true; });
  control.addEventListener('start', () => { meta = null; });

  const claro = new T.Color(0xffc089);
  const base = new T.Color(0x5f8fd8);
  const Y = new T.Vector3(0, 1, 0);
  pintar = (r) => {
    const c = pos(LUGAR[servidor]).normalize();
    const ang = Math.min(Math.PI, r / 6371);
    const cos = Math.cos(ang);
    dirs.forEach((d, i) => puntos.setColorAt(i, d.dot(c) >= cos ? claro : base));
    puntos.instanceColor.needsUpdate = true;
    domo.geometry.dispose();
    domo.geometry = new T.SphereGeometry(1.004, 64, 32, 0, Math.PI * 2, 0, ang);
    domo.quaternion.setFromUnitVectors(Y, c);
    aro.geometry.dispose();
    aro.geometry = new T.TorusGeometry(Math.max(0.0001, Math.sin(ang)) * 1.004, 0.0055, 8, 160);
    aro.geometry.rotateX(Math.PI / 2);
    aro.geometry.translate(0, cos * 1.004, 0);
    aro.quaternion.copy(domo.quaternion);
    aro.visible = ang < 3.12;
    marcas.forEach((m) => {
      const yo = m.c === servidor;
      const si = yo || km(LUGAR[servidor], m.l) <= r;
      m.m.material.color.set(yo ? 0xffffff : si ? 0xff7a1a : 0xeaf1fb);
      m.e.classList.toggle('servidor', yo);
      m.e.classList.toggle('no', !si);
    });
    sucio = true;
  };
  pintar.girar = () => {
    const [la, lo] = LUGAR[servidor];
    meta = pos([la * 0.6 + 8, lo + (servidor === 'Singapur' ? 8 : 0)], cam.position.length());
    if (reducido) { cam.position.copy(meta); meta = null; }
    sucio = true;
  };
  const tmp = new T.Vector3();
  function cuadro(dt) {
    if (meta) {
      const L = meta.length();
      cam.position.lerp(meta, 1 - Math.exp(-dt * 4)).setLength(L);
      if (cam.position.distanceTo(meta) < 0.01) meta = null;
      sucio = true;
    }
    control.update();
    if (!sucio) return;
    sucio = false;
    render.render(escena, cam);
    const w = caja.clientWidth;
    const h = caja.clientHeight;
    const puestas = [];
    const orden = [...marcas].sort((a, b) => (b.c === servidor) - (a.c === servidor) || (b.c === 'Shanghái') - (a.c === 'Shanghái'));
    orden.forEach(({ m, e }) => {
      const frente = m.position.dot(tmp.copy(cam.position).sub(m.position)) > 0.12;
      tmp.copy(m.position).project(cam);
      const x = (tmp.x * 0.5 + 0.5) * w;
      const y = (0.5 - tmp.y * 0.5) * h;
      const ancho = e.textContent.length * 7.6 + 18;
      const choca = puestas.some((q) => Math.abs(q.y - y) < 22 && x < q.x + q.a && q.x < x + ancho);
      const ok = frente && !choca && x + ancho < w;
      e.style.opacity = ok ? 1 : 0;
      e.style.transform = `translate(${x + 8}px, ${y - 12}px)`;
      if (ok) puestas.push({ x, y, a: ancho });
    });
  }
  const medir = () => {
    const w = caja.clientWidth;
    const h = caja.clientHeight;
    render.setSize(w, h, false);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
    cam.position.setLength((1.1 / Math.sin(14 * rad)) * Math.max(1, h / w));
    sucio = true;
  };
  pintar.girar();
  cam.position.copy(meta || cam.position);
  meta = null;
  medir();
  ver();
  cuadro(0.016);
  new ResizeObserver(() => { medir(); cuadro(0.016); }).observe(caja);
  fig.classList.add('listo');
  let visible = false;
  let antes = 0;
  const bucle = (t) => {
    if (!visible) return;
    cuadro(Math.min(0.06, (t - antes) / 1000));
    antes = t;
    requestAnimationFrame(bucle);
  };
  new IntersectionObserver(([e]) => {
    const estaba = visible;
    visible = e.isIntersecting;
    if (visible && !estaba) { sucio = true; requestAnimationFrame(bucle); }
  }).observe(caja);
}
new IntersectionObserver(([e], ob) => {
  if (!e.isIntersecting) return;
  ob.disconnect();
  iniciar().catch((x) => { console.warn('No se pudo iniciar el globo', x); fig.classList.add('fijo'); });
}, { rootMargin: '500px' }).observe(caja);

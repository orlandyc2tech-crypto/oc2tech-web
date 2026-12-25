/* Fondos con hardware: pistas de circuito y piezas en 3D detrás del contenido, que se mueven con el scroll.
   Una etiqueta por página, y en cada sección que lo lleva:
     <section data-fondo="grafica">   una pieza de img/fondos/ y las pistas
     <section data-fondo="pistas">    solo las pistas (páginas que ya tienen un modelo 3D)
   Opciones y cómo hacer otra pieza: js/FONDOS.md */
(() => {
  const yo = document.currentScript, base = new URL("../", yo.src).href;
  const FUERZA = +yo.dataset.fuerza || .3, EN = yo.dataset.en;   /* .3 suave, .58 media */
  /* Cada pieza es una sola imagen con 24 cuadros en 6 columnas y 4 filas. El scroll elige el cuadro. */
  const COL = 6, FILAS = 4, N = COL * FILAS, FIJO = 14;
  const HUECO = 250;           /* celular, secciones con data-hueco: alto del espacio del final. Va con el de estilo.css */
  const BORDE = 22;            /* margen difuminado alrededor de cada texto */
  const LIMPIA = .8;           /* cuánto se borra el dibujo detrás del texto: así se lee en los dos temas */

  const red = navigator.connection || {}, pide = q => matchMedia(q).matches;
  const ahorro = !!red.saveData || /2g/.test(red.effectiveType || "") || pide("(prefers-reduced-data: reduce)");
  const quieto = ahorro || pide("(prefers-reduced-motion: reduce)");
  const sinPiezas = ahorro || !navigator.onLine || !!document.documentElement.dataset.copia;

  const lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), suave = t => t * t * (3 - 2 * t);
  const zonas = new Map(), vistas = new Set();
  let W = 0, H = 0, D = 1, pedido = 0, listo = false;

  /* ---------- Pistas: siempre las mismas, con una luz que las recorre al bajar ---------- */
  let sem = 7;
  const az = () => (sem = sem * 16807 % 2147483647) / 2147483647;
  const PISTAS = Array.from({ length: 26 }, () => {
    const p = [[az(), az() * 1.6]];
    let a = az() < .5;
    for (let i = 0; i < 4; i++) {
      const [x, y] = p[p.length - 1], l = .06 + az() * .2, s = az() < .5 ? -1 : 1;
      p.push(a ? [x + l * s, y] : [x, y + l]);
      p.push([p[p.length - 1][0] + .025 * s, p[p.length - 1][1] + .025]);
      a = !a;
    }
    return p;
  });
  const luz = color => {
    const c = document.createElement("canvas"), x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    c.width = c.height = 64;
    g.addColorStop(0, color); g.addColorStop(1, color + "00");
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    return c;
  };
  const LUCES = [luz("#FF7A1A"), luz("#5C9BFF")];
  function pistas(cx, z, desde, hasta, corre) {
    const m = Math.max(W, 700), alto = 1.6 * m, brillo = z.pieza ? .2 + FUERZA * .5 : .22;
    cx.lineWidth = 1.5; cx.lineJoin = "round"; cx.strokeStyle = z.oscura ? "#1A4585" : "#9AB6E0";
    for (let vuelta = Math.floor((desde + corre * .22) / alto) - 1; vuelta * alto - corre * .22 < hasta; vuelta++) PISTAS.forEach((p, i) => {
      const dy = vuelta * alto - corre * .22;
      if (p[0][1] * m + dy > hasta || p[p.length - 1][1] * m + dy < desde) return;
      const q = p.map(([x, y]) => [x * m, y * m + dy]), f = q[q.length - 1];
      cx.globalAlpha = .35 + FUERZA * .3;
      cx.beginPath(); q.forEach(([x, y], k) => k ? cx.lineTo(x, y) : cx.moveTo(x, y)); cx.stroke();
      cx.beginPath(); cx.arc(f[0], f[1], 3.5, 0, 7); cx.stroke();
      if (quieto) return;
      const v = ((corre / 900 + i * .37) % 1) * (q.length - 1), a = Math.floor(v), t = v - a;
      cx.globalAlpha = brillo;
      cx.drawImage(LUCES[i % 5 ? 1 : 0], q[a][0] + (q[a + 1][0] - q[a][0]) * t - 16, q[a][1] + (q[a + 1][1] - q[a][1]) * t - 16, 32, 32);
    });
  }

  /* ---------- El texto manda: detrás de cada línea el dibujo casi desaparece ---------- */
  const sello = document.createElement("canvas");
  {
    const l = BORDE * 3, x = sello.getContext("2d");
    sello.width = sello.height = l;
    const d = x.createImageData(l, l), b = i => suave(lim(Math.min(i + .5, l - i - .5) / BORDE));
    for (let i = 0; i < l * l; i++) d.data[i * 4 + 3] = 255 * b(i % l) * b(Math.floor(i / l));
    x.putImageData(d, 0, 0);
  }
  function medirTextos(z) {
    const r0 = z.caja.getBoundingClientRect(), t = document.createTreeWalker(z.el, NodeFilter.SHOW_TEXT), g = document.createRange();
    z.textos = [];
    for (let n = t.nextNode(); n; n = t.nextNode()) {
      if (!/\S/.test(n.data)) continue;
      g.selectNodeContents(n);
      const r = g.getBoundingClientRect();
      if (r.width > 2 && r.height > 2) z.textos.push([r.left - r0.left, r.top - r0.top, r.width, r.height]);
    }
  }
  function limpiar(cx, z, r, desde, hasta) {
    cx.globalCompositeOperation = "destination-out";
    cx.globalAlpha = LIMPIA;
    const B = BORDE, F = B - 5;   /* el texto queda dentro de la parte plena, con 5 px de sobra */
    for (const [tx, ty, tw, th] of z.textos) {
      const x = r.left + tx - 5, y = r.top + ty - 5, w = tw + 10, h = th + 10;
      if (y + h + B < desde || y - B > hasta) continue;
      const X = [x - B, x, x + w], Y = [y - B, y, y + h], A = [B, w, B], L = [B, h, B];
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) cx.drawImage(sello, i * B, j * B, B, B, X[i], Y[j], A[i], L[j]);
    }
    cx.globalCompositeOperation = "source-over";
  }

  /* ---------- Piezas: se bajan después de la página, cuando van a verse, y se sueltan al alejarse ---------- */
  function traer(z) {
    if (z.im || sinPiezas) return;
    const im = z.im = new Image();
    im.fetchPriority = "low";
    im.src = `${base}img/fondos/${z.pieza}${W > 700 ? "" : "-m"}.webp`;
    im.decode().then(() => self.createImageBitmap ? createImageBitmap(im) : im).then(b => {
      if (z.im !== im) { if (b.close) b.close(); return; }
      z.mapa = b;
      if (quieto) dibujar(z); else pedir();
    }).catch(() => { /* sin la pieza quedan las pistas */ });
  }
  function soltar(z) {
    if (z.mapa && z.mapa.close) z.mapa.close();
    z.im = z.mapa = null;
  }
  function pieza(cx, z, r, corto) {
    const hueco = z.hueco && W < 720;
    if (hueco) r = new DOMRect(r.left, r.bottom - HUECO, r.width, HUECO);
    const p = quieto ? .5 : (H - r.top) / (H + r.height), a = lim((Math.sin(Math.PI * p) - .32) * 2.4) * FUERZA;
    if (p <= 0 || p >= 1 || a <= 0) return;
    const im = z.mapa, cw = im.width / COL, ch = im.height / FILAS, ancho = W > 900;
    const q = lim((p - (z.primera ? .4 : .22)) / .5), c = quieto ? FIJO : Math.round(q * (N - 1)), e = suave(q);
    const medio = hueco ? r.top + HUECO / 2 + (quieto ? 0 : (.5 - p) * 40) : quieto ? r.top + Math.min(r.height, H) / 2 : (Math.max(r.top, 0) + Math.min(r.bottom, H)) / 2 + (.5 - p) * H * .25;
    let w = Math.min(ancho ? Math.min(W * .66, 980) : Math.min(W * 1.28, 620), Math.max(corto, 420) * 1.7);
    let x = W / 2 + z.lado * W * (ancho ? .21 : .1), giro = 0;
    if (!quieto) {
      if (z.pieza === "televisor") x -= z.lado * (1 - e) * W * -.3;
      if (z.pieza === "camara") w *= .82 + .34 * e;
      if (z.pieza === "telefono") giro = (e - .5) * .16;
      if (z.pieza === "grafica") w *= 1.12 - .12 * e;
    }
    if (hueco) { x = W / 2 + (x - W / 2) * .4; w = W * (z.pieza === "telefono" ? .78 : 1); }
    const h = w * ch / cw;
    cx.save();
    cx.globalAlpha = a; cx.translate(x, medio); cx.rotate(giro);
    cx.drawImage(im, c % COL * cw, Math.floor(c / COL) * ch, cw, ch, -w / 2, -h / 2, w, h);
    cx.restore();
  }

  /* ---------- Una zona es una ventana en la sección: el lienzo no se mueve y la sección lo recorta ---------- */
  function dibujar(z) {
    if (!z.lienzo) return;
    const cx = z.cx, r0 = z.caja.getBoundingClientRect(), corre = quieto ? 0 : scrollY;
    /* Quieto: el lienzo va pegado a la sección, así que todo se mide desde su esquina */
    const r = quieto ? new DOMRect(0, 0, r0.width, r0.height) : r0, alto = z.lienzo.height / z.d;
    const desde = Math.max(0, r.top), hasta = Math.min(alto, r.bottom);
    cx.setTransform(z.d, 0, 0, z.d, 0, 0);
    cx.clearRect(0, 0, W, alto);
    if (hasta <= desde) return;
    cx.save();
    cx.beginPath(); cx.rect(0, desde, W, hasta - desde); cx.clip();
    pistas(cx, z, desde, hasta, corre);
    if (z.pieza) {
      if (z.mapa) pieza(cx, z, z.ancla && !quieto ? z.ancla.getBoundingClientRect() : z.ancla ? relativo(z.ancla, r0) : r, (z.ancla || z.caja).offsetHeight);
      limpiar(cx, z, r, desde, hasta);
    }
    if (z.hasta) {   /* en los artículos se apaga antes de que empiece el texto largo */
      const f = Math.min(120, r.height * .3), g = cx.createLinearGradient(0, r.bottom - f, 0, r.bottom);
      g.addColorStop(0, "#0000"); g.addColorStop(1, "#000");
      cx.globalCompositeOperation = "destination-out"; cx.globalAlpha = 1; cx.fillStyle = g;
      cx.fillRect(0, r.bottom - f, W, f);
    }
    cx.restore();
    cx.globalCompositeOperation = "source-over";
  }
  const relativo = (n, r0) => { const r = n.getBoundingClientRect(); return new DOMRect(r.left - r0.left, r.top - r0.top, r.width, r.height); };

  function poner(z) {
    if (!z.lienzo) {
      z.lienzo = document.createElement("canvas");
      z.cx = z.lienzo.getContext("2d");
      z.lienzo.style.position = quieto ? "absolute" : "fixed";
      z.caja.append(z.lienzo);
    }
    const alto = quieto ? (z.hueco && W < 720 ? z.caja.offsetHeight : Math.min(z.caja.offsetHeight, 2400)) : H;
    z.d = quieto ? 1 : D;
    const w = Math.round(W * z.d), h = Math.round(alto * z.d);
    if (z.lienzo.width !== w || z.lienzo.height !== h) {
      z.lienzo.width = w; z.lienzo.height = h;
      z.lienzo.style.width = W + "px"; z.lienzo.style.height = alto + "px";
    }
    z.oscura = +(getComputedStyle(z.el).color.match(/\d+/) || [0])[0] > 128;
    if (z.pieza) { medirTextos(z); traer(z); }
    dibujar(z);
  }
  function quitar(z) {
    if (z.lienzo) { z.lienzo.width = z.lienzo.height = 0; z.lienzo.remove(); z.lienzo = z.cx = null; }
    soltar(z);
  }

  const pintar = () => { pedido = 0; vistas.forEach(dibujar); };
  function pedir() { if (!pedido) pedido = requestAnimationFrame(pintar); }
  let reloj = 0;
  const volverAMedir = () => { clearTimeout(reloj); reloj = setTimeout(() => { medir(); acomodar(); vistas.forEach(poner); }, 120); };
  function medir() {
    W = document.documentElement.clientWidth; H = innerHeight;
    D = Math.min(devicePixelRatio || 1, W > 700 ? 2 : 1.5);
  }
  /* La zona de un artículo termina donde dice data-hasta */
  function acomodar() {
    zonas.forEach((z, el) => {
      if (!z.hasta) return;
      const fin = el.querySelector(z.hasta);
      z.caja.style.bottom = "auto";
      z.caja.style.height = (fin ? Math.max(0, fin.getBoundingClientRect().top - el.getBoundingClientRect().top) : 0) + "px";
    });
  }

  const cerca = new IntersectionObserver(es => es.forEach(e => {
    const z = zonas.get(e.target.parentNode);
    if (!z || z.caja !== e.target) return;
    if (e.isIntersecting) { vistas.add(z); poner(z); } else { vistas.delete(z); quitar(z); }
  }), { rootMargin: "30% 0px" });
  const cambia = new ResizeObserver(volverAMedir);

  function buscar() {
    zonas.forEach((z, el) => { if (!el.isConnected) { cerca.unobserve(z.caja); cambia.unobserve(el); vistas.delete(z); quitar(z); zonas.delete(el); } });
    if (EN) document.querySelectorAll(EN).forEach(el => { if (!el.dataset.fondo && el.firstElementChild && !el.parentElement.closest("[data-fondo]")) el.dataset.fondo = "pistas"; });
    let n = 0;
    document.querySelectorAll("[data-fondo]").forEach(el => {
      const con = el.dataset.fondo !== "pistas", orden = con ? n++ : 0;
      let z = zonas.get(el);
      if (!z) {
        const caja = document.createElement("div");
        caja.className = "fondo-capa";
        caja.setAttribute("aria-hidden", "true");
        z = { el, caja, pieza: con ? el.dataset.fondo : "", primera: !orden, lado: orden % 2 ? -1 : 1, hasta: el.dataset.hasta, hueco: el.dataset.hueco !== undefined, ancla: el.dataset.ancla && el.querySelector(el.dataset.ancla), textos: [] };
        zonas.set(el, z);
        el.append(caja);
        cerca.observe(caja); cambia.observe(el);
      } else if (z.caja.parentNode !== el && el.firstElementChild) el.append(z.caja);   /* la herramienta volvió a escribir su sección */
    });
  }

  function empezar() {
    if (listo) return;
    listo = true;
    medir(); buscar(); acomodar();
    if (!quieto) addEventListener("scroll", pedir, { passive: true });
    addEventListener("resize", volverAMedir);
    matchMedia("(prefers-color-scheme: light)").addEventListener("change", volverAMedir);
    if (document.fonts) document.fonts.ready.then(volverAMedir);
    new MutationObserver(ms => {
      if (ms.every(m => zonas.has(m.target) && [...m.addedNodes, ...m.removedNodes].every(x => x.className === "fondo-capa") || m.target.className === "fondo-capa")) return;
      buscar(); volverAMedir();
    }).observe(document.querySelector("main"), { subtree: true, childList: true });
  }
  /* Después de la página: nada de esto compite con el texto ni con las imágenes */
  const luego = () => (self.requestIdleCallback || (f => setTimeout(f, 200)))(empezar, { timeout: 1500 });
  if (document.readyState === "complete") luego(); else addEventListener("load", luego, { once: true });
})();

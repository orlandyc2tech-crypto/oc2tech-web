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
  const HUECO = 240;           /* celular, secciones con data-hueco: alto del espacio del final. Va con el de estilo.css */
  const VAIVEN = 16;           /* lo que sube la pieza dentro de ese espacio al bajar la página */
  /* Dónde empieza y termina lo visible en cada dibujo, de 0 a 1 de su alto (al telefono se le suma lo que ocupa inclinado) */
  const VISIBLE = { procesador: [.21, .96], grafica: [.243, .81], telefono: [.06, .94], televisor: [.15, .847], camara: [.187, .803] };
  const BORDE = 30;            /* margen difuminado alrededor de cada texto */
  const LIMPIA = [.78, .8];           /* cuánto se borra el dibujo detrás del texto: así se lee. [tema claro, tema oscuro] */
  const CLARO = .6;            /* en el tema claro la pieza va más tenue: un azul oscuro sobre blanco pesa más */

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
  /* Los trazos se dibujan una sola vez por tema y tamaño; después solo se copian */
  const planas = {};
  function plana(oscura, m, alto, d) {
    const k = oscura ? "oscura" : "clara", clave = `${m} ${W} ${d}`;
    if (planas[k] && planas[k].clave === clave) return planas[k].c;
    const c = document.createElement("canvas"), cx = c.getContext("2d");
    c.width = Math.ceil(W * d); c.height = Math.ceil(alto * d);
    cx.setTransform(d, 0, 0, d, 0, 0);
    cx.lineWidth = 1.5; cx.lineJoin = "round"; cx.strokeStyle = oscura ? "#1A4585" : "#A9C2E6"; cx.globalAlpha = .35 + FUERZA * .3;
    /* Lo que se sale por abajo entra por arriba, para que se repita sin corte */
    for (const dy of [0, -alto]) PISTAS.forEach(p => {
      const f = p[p.length - 1];
      cx.beginPath(); p.forEach(([x, y], n) => n ? cx.lineTo(x * m, y * m + dy) : cx.moveTo(x * m, y * m + dy)); cx.stroke();
      cx.beginPath(); cx.arc(f[0] * m, f[1] * m + dy, 3.5, 0, 7); cx.stroke();
    });
    planas[k] = { clave, c };
    return c;
  }
  function pistas(cx, z, desde, hasta, corre) {
    const m = Math.max(W, 700), alto = Math.round(1.6 * m), c = plana(z.oscura, m, alto, z.d), brillo = z.oscura ? .22 : .14;   /* pasan por detrás del texto: más fuertes, lo tapan */
    for (let y = -(Math.round(corre * .22 * z.d) / z.d % alto) - alto; y < hasta; y += alto) {
      const a = Math.max(desde, y), b = Math.min(hasta, y + alto);
      if (b > a) cx.drawImage(c, 0, (a - y) * z.d, W * z.d, (b - a) * z.d, 0, a, W, b - a);
      if (quieto) continue;
      cx.globalAlpha = brillo;
      PISTAS.forEach((p, i) => {
        const v = ((corre / 900 + i * .37) % 1) * (p.length - 1), n = Math.floor(v), t = v - n;
        const x = (p[n][0] + (p[n + 1][0] - p[n][0]) * t) * m, l = (p[n][1] + (p[n + 1][1] - p[n][1]) * t) * m + y;
        if (l > desde - 16 && l < hasta + 16 && x > -16 && x < W + 16) cx.drawImage(LUCES[i % 5 ? 1 : 0], x - 16, l - 16, 32, 32);
      });
      cx.globalAlpha = 1;
    }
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
  /* c = dónde cayó la pieza: el texto que no la toca se deja como está */
  function limpiar(cx, z, r, c, desde, hasta) {
    cx.globalCompositeOperation = "destination-out";
    cx.globalAlpha = LIMPIA[+z.oscura]; cx.fillStyle = "#000";
    const B = BORDE;
    for (const [tx, ty, tw, th] of z.textos) {
      const x = r.left + tx - 5, y = r.top + ty - 5, w = tw + 10, h = th + 10;
      if (y + h + B < Math.max(desde, c[1]) || y - B > Math.min(hasta, c[3]) || x + w + B < c[0] || x - B > c[2]) continue;
      const X = [x - B, x, x + w], Y = [y - B, y, y + h], A = [B, w, B], L = [B, h, B];
      cx.fillRect(x, y, w, h);
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if (i !== 1 || j !== 1) cx.drawImage(sello, i * B, j * B, B, B, X[i], Y[j], A[i], L[j]);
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
    const p = quieto ? .5 : (H - r.top) / (H + r.height), a = lim((Math.sin(Math.PI * p) - .32) * 2.4) * FUERZA * (z.oscura ? 1 : CLARO);
    if (p <= 0 || p >= 1 || a <= 0) return;
    const im = z.mapa, cw = im.width / COL, ch = im.height / FILAS, ancho = W > 900;
    const q = lim((p - (z.primera ? .4 : .22)) / .5), c = quieto ? FIJO : Math.round(q * (N - 1)), e = suave(q);
    let medio = hueco ? r.top + HUECO / 2 + (quieto ? 0 : (.5 - p) * VAIVEN) : quieto ? r.top + Math.min(r.height, H) / 2 : (Math.max(r.top, 0) + Math.min(r.bottom, H)) / 2 + (.5 - p) * H * .25;
    let w = Math.min(ancho ? Math.min(W * .66, 980) : Math.min(W * 1.28, 620), Math.max(corto, 420) * 1.7);
    let x = W / 2 + z.lado * W * (ancho ? .21 : .1), giro = 0;
    if (!quieto) {
      if (z.pieza === "televisor") x -= z.lado * (1 - e) * W * -.3;
      if (z.pieza === "camara") w *= .82 + .34 * e;
      if (z.pieza === "telefono") giro = (e - .5) * .16;
      if (z.pieza === "grafica") w *= 1.12 - .12 * e;
    }
    if (hueco) {   /* entera y centrada en su espacio, por ancha que sea la pantalla */
      const [de, a] = VISIBLE[z.pieza];
      x = W / 2 + (x - W / 2) * .4;
      w = Math.min(W * (z.pieza === "telefono" ? .78 : 1), (HUECO - VAIVEN) / (a - de) * cw / ch);
      medio -= ((de + a) / 2 - .5) * w * ch / cw;
    }
    const h = w * ch / cw;
    cx.save();
    cx.globalAlpha = a; cx.translate(x, medio); cx.rotate(giro);
    cx.drawImage(im, c % COL * cw, Math.floor(c / COL) * ch, cw, ch, -w / 2, -h / 2, w, h);
    cx.restore();
    return [x - w / 2, medio - h / 2, x + w / 2, medio + h / 2];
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
      const c = z.mapa && pieza(cx, z, z.ancla && !quieto ? z.ancla.getBoundingClientRect() : z.ancla ? relativo(z.ancla, r0) : r, (z.ancla || z.caja).offsetHeight);
      if (c) limpiar(cx, z, r, c, desde, hasta);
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

  /* El detalle se gana: empieza en el medio y sube si el equipo va sobrado.
     Si se atrasa al bajar, baja; y si ni con el mínimo alcanza, el fondo se retira y la página queda como antes */
  const DETALLE = [1, .6, .4];
  let ritmo = 0, lentos = 0, bien = 0, paso = 1, subio = false;
  function pintar(ahora) {
    pedido = 0;
    vistas.forEach(dibujar);
    if (vistas.size) requestAnimationFrame(t => contar(t - ahora));
  }
  /* d = lo que tardó en llegar el cuadro que sigue a un dibujo, contra el ritmo normal de esta pantalla */
  function contar(d) {
    if (!ritmo || d < 5 || d > 250) return;
    if (d > ritmo * 1.5) { lentos++; bien = 0; } else { bien++; lentos = Math.max(0, lentos - .1); }
    if (lentos >= (paso === 2 ? 12 : 4)) {   /* retirarlo pide más pruebas que bajar el detalle */
      lentos = 0; subio = true;
      if (++paso >= DETALLE.length) { cerca.disconnect(); vistas.forEach(quitar); vistas.clear(); removeEventListener("scroll", pedir); return; }
    } else if (bien >= 40 && !subio) { subio = true; paso = 0; } else return;
    medir(); vistas.forEach(poner);
  }
  function tomarRitmo() {
    const t = [];
    const f = h => { t.push(h); if (t.length < 9) requestAnimationFrame(f); else ritmo = t.slice(1).map((x, i) => x - t[i]).sort((a, b) => a - b)[4]; };
    requestAnimationFrame(f);
  }
  function pedir() { if (!pedido) pedido = requestAnimationFrame(pintar); }
  let reloj = 0;
  const volverAMedir = () => { clearTimeout(reloj); reloj = setTimeout(() => { medir(); acomodar(); vistas.forEach(poner); }, 120); };
  function medir() {
    W = document.documentElement.clientWidth; H = innerHeight;
    D = Math.min(devicePixelRatio || 1, W > 700 ? 2 : 1) * (quieto ? 1 : DETALLE[Math.min(paso, 2)]);   /* en celular basta 1: la pieza ya viene a ese tamaño */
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
    if (!scrollY) paso = 0;   /* sin moverse no hay prisa: la primera pantalla sale nítida */
    medir(); buscar(); acomodar();
    if (!quieto) { tomarRitmo(); addEventListener("scroll", pedir, { passive: true }); }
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
  const cargada = f => document.readyState === "complete" ? f() : addEventListener("load", f, { once: true });
  /* data-espera (portada): ni se dibuja ni se baja nada hasta que empiecen a bajar por la página */
  if (yo.dataset.espera === undefined || scrollY > 0) cargada(luego);
  else addEventListener("scroll", () => cargada(luego), { once: true, passive: true });
})();

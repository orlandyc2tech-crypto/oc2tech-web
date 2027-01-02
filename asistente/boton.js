/* Guarapo, el personaje que abre el asistente. Una sola etiqueta por página:
     <script src="../asistente/boton.js" defer></script>   (en la portada: asistente/boton.js)
   Entra cuando la página ya cargó. La ventana y el índice se descargan al tocarlo. */
(() => {
  const base = new URL("../", document.currentScript.src).href;
  const casa = base + "asistente/";
  if (location.href.startsWith(casa) || document.getElementById("oc2-asistente")) return;

  /* Segundos: cuánto espera para salir a saludar y cuánto dura el globo */
  const SALE = 4, GLOBO = 7;

  /* Saluda una vez por visita, y no guarda nada para saberlo: si llegaron desde otra página
     de este sitio, recargaron o volvieron atrás, la visita ya había empezado. */
  const deCasa = () => { try { return new URL(document.referrer).origin === location.origin; } catch { return false; } };
  const entrada = performance.getEntriesByType("navigation")[0];
  const saluda = !deCasa() && (!entrada || entrada.type === "navigate");

  /* Una página que prohíbe las conexiones (estafa/) no puede leer el índice: ahí es un enlace */
  const csp = document.querySelector('meta[http-equiv="Content-Security-Policy"]');
  const cerrada = !!csp && /connect-src 'none'/.test(csp.content);

  const nuevo = (etiqueta, clase) => { const n = document.createElement(etiqueta); n.className = clase; return n; };
  const caja = document.createElement("aside");
  caja.id = "oc2-asistente";
  caja.setAttribute("aria-label", "Guarapo, el asistente de OC²Tech");
  const raiz = caja.attachShadow({ mode: "open" });
  const estilo = document.createElement("link");
  estilo.rel = "stylesheet";
  estilo.href = casa + "asistente.css";

  const esquina = nuevo("div", "esquina");
  esquina.hidden = true;
  const boton = nuevo(cerrada ? "a" : "button", "guarapo");
  boton.setAttribute("aria-label", "Preguntarle a Guarapo");
  if (cerrada) boton.href = casa;
  else { boton.type = "button"; boton.setAttribute("aria-haspopup", "dialog"); }
  esquina.append(boton);

  /* Que no tape lo último del pie */
  const pie = document.querySelector("footer");
  if (pie) pie.style.paddingBottom = parseFloat(getComputedStyle(pie).paddingBottom) + 104 + "px";

  /* ---------- Que no estorbe ---------- */
  /* Algunas herramientas tienen su propia barra abajo: se pone encima */
  const BARRAS = ".barra, .fijo, .compbar, #barra";
  /* Y nunca tapa un botón ni un enlace. Cuando la página se queda quieta, sube hasta el primer sitio libre;
     si no hay, se aparta hasta que lo haya. De un enlace o botón grande (una tarjeta, la miniatura de un video)
     cuenta su texto. El globo es más estricto: no toca ni las tarjetas. */
  const TOCA = "a[href], button, input, select, textarea, summary, label, [role=button], [role=slider]";
  const AIRE = 6, PASO = 12;
  function estorbos(ancho, estricto) {
    const l = [], izq = innerWidth - ancho - 12;
    const mete = (r, e) => {
      const x1 = Math.max(r.left, izq), x2 = Math.min(r.right, innerWidth), y1 = Math.max(r.top, 0), y2 = Math.min(r.bottom, innerHeight);
      if (x2 - x1 < 1 || y2 - y1 < 1) return;
      /* ¿Se ve de verdad, o lo recorta su caja o lo cubre la cabecera? */
      if ([[.5, .5], [.1, .1], [.9, .9], [.1, .9], [.9, .1]].some(([a, b]) => document.elementsFromPoint(x1 + (x2 - x1) * a, y1 + (y2 - y1) * b).some(q => e.contains(q)))) l.push([x1, y1, x2, y2]);
    };
    for (const e of document.querySelectorAll(TOCA)) {
      const r = e.getBoundingClientRect();
      if (r.right <= izq || r.bottom <= 0 || r.top >= innerHeight || !r.width || !r.height) continue;
      if (estricto || r.height <= 150 || r.width <= 150) { for (const z of e.getClientRects()) mete(z, e); continue; } /* un enlace partido en 2 renglones son 2 piezas */
      for (const t of e.querySelectorAll("h1, h2, h3, h4, b, span, .more")) {
        const g = document.createRange(); g.selectNodeContents(t);
        for (const z of g.getClientRects()) mete(z, t);
      }
    }
    return l;
  }
  const libre = (l, x1, y1, x2, y2) => !l.some(r => r[0] < x2 + AIRE && r[2] > x1 - AIRE && r[1] < y2 + AIRE && r[3] > y1 - AIRE);
  /* Las medidas salen de dónde va a quedar, no de dónde va la animación */
  const globoLibre = (l, g, s) => { const der = innerWidth - 8 - 84 - 4, y = innerHeight - 8 - s - 44; return y - g.offsetHeight > 64 && libre(l, der - g.offsetWidth, y - g.offsetHeight, der, y); };
  /* Cuánto hay que subir para que quepa todo lo que se ve. null: no hay sitio. Con globo sube poco: más arriba taparía lo que están leyendo */
  function hueco(desde, g) {
    const ancho = g ? 88 + g.offsetWidth : 84, l = estorbos(ancho + 8, false), lg = g ? estorbos(ancho + 8, true) : [], der = innerWidth - 8;
    for (let s = desde; s <= Math.max(desde, innerHeight * (g ? .15 : .55)); s += PASO) {
      const y = innerHeight - 8 - s;
      if (y - 92 < 64) break;
      if (libre(l, der - 84, y - 92, der, y) && (!g || globoLibre(lg, g, s))) return s;
    }
    return null;
  }
  let pedido = 0, subido = 0, seguro = 0, quieta = 0, globo = null, porDecir = null;
  function barras() {
    const yo = boton.getBoundingClientRect();
    let alto = seguro; /* la franja de abajo de los iPhone */
    document.querySelectorAll(BARRAS).forEach(b => {
      const r = b.getBoundingClientRect(), e = getComputedStyle(b);
      if (!r.width || !r.height || e.visibility === "hidden" || e.opacity === "0" || !/fixed|sticky/.test(e.position)) return;
      const estorba = r.right > yo.left - 8 && r.left < yo.right + 8 && r.top < innerHeight && r.bottom > innerHeight - yo.height - 28;
      if (estorba) alto = Math.max(alto, innerHeight - r.top);
    });
    return alto;
  }
  const poner = s => { subido = s; esquina.style.setProperty("--subir", s + "px"); };
  function colocar() {
    if (esquina.hidden || !boton.offsetWidth) return;
    /* Con el teclado encima de él no se mueve ni se va */
    if (raiz.activeElement && esquina.contains(raiz.activeElement) && boton.matches(":focus-visible")) return;
    const s = hueco(barras(), globo);
    if (s === null && globo) { callar(); return colocar(); }
    /* El saludo espera al primer sitio donde quepa el globo sin tapar nada */
    if (porDecir) { const con = hueco(barras(), porDecir.g); if (con !== null) { const d = porDecir.decir; porDecir = null; esquina.classList.remove("aparte"); poner(con); return d(); } }
    esquina.classList.toggle("aparte", s === null);
    if (s !== null && s !== subido) poner(s);
  }
  /* Mientras se baja: el globo que empiece a tapar algo se cierra en el acto */
  function subir() {
    pedido = 0;
    if (esquina.hidden) return;
    if (globo && !globoLibre(estorbos(96 + globo.offsetWidth, true), globo, subido)) callar();
    const alto = barras();
    if (alto > subido) poner(alto);
    clearTimeout(quieta);
    quieta = setTimeout(colocar, 160);
  }
  const mirar = () => { if (!pedido) pedido = requestAnimationFrame(subir); };
  addEventListener("scroll", mirar, { passive: true, capture: true });
  addEventListener("resize", mirar);
  ["click", "input", "transitionend", "hashchange"].forEach(e => addEventListener(e, () => { mirar(); setTimeout(mirar, 350); }, true));
  /* Una barra también puede aparecer sola, sin que nadie toque nada */
  let aviso = 0;
  new MutationObserver(() => { aviso ||= setTimeout(() => { aviso = 0; mirar(); }, 120); }).observe(document.body, { subtree: true, childList: true, attributeFilter: ["class", "hidden"] });

  /* Se esconde mientras alguien escribe en la página */
  const escribe = n => n instanceof Element && n.matches('textarea, [contenteditable]:not([contenteditable="false"]), input:not([type]), input:is([type=text], [type=search], [type=email], [type=url], [type=tel], [type=number], [type=password])');
  const esconder = si => { esquina.classList.toggle("escondida", si); if (si) callar(); };
  let callar = () => {};
  addEventListener("focusin", e => { if (e.target !== caja) esconder(escribe(e.target)); });
  addEventListener("input", e => { if (e.target !== caja && escribe(e.target)) esconder(true); }, true);
  addEventListener("focusout", () => esconder(false));
  addEventListener("submit", () => esconder(false), true);

  /* ---------- Entrar ---------- */
  const esperar = s => new Promise(r => setTimeout(r, s * 1000));
  let puesto = null;
  const montar = () => puesto ||= new Promise((r, no) => {
    estilo.addEventListener("load", r); estilo.addEventListener("error", no);
    raiz.append(estilo, esquina);
    document.body.append(caja);
  });
  async function entrar() {
    if (saluda) await esperar(SALE);
    if (document.visibilityState === "hidden") await new Promise(r => document.addEventListener("visibilitychange", r, { once: true }));
    const [{ guarapo, poner: gesto, frase }] = await Promise.all([import(casa + "guarapo.js"), montar()]);
    const dibujo = guarapo("quieto");
    boton.append(dibujo);
    esconder(escribe(document.activeElement));
    esquina.hidden = false;
    seguro = parseFloat(getComputedStyle(esquina).bottom) - 8 || 0;
    colocar();
    if (!saluda || abierto || esquina.classList.contains("escondida")) return;

    esquina.classList.add("entra");
    const g = nuevo("div", "globo espera"), dice = nuevo("p", ""), x = nuevo("button", "");
    dice.textContent = frase(location.href.split(/[?#]/)[0].slice(base.length).replace(/index\.html$/, ""));
    x.type = "button";
    x.textContent = "×";
    x.setAttribute("aria-label", "Cerrar el globo");
    g.append(dice, x);
    x.addEventListener("click", () => callar());
    dice.addEventListener("click", () => boton.click());
    esquina.prepend(g);
    callar = () => { porDecir = null; callar = () => {}; g.remove(); };
    porDecir = { g, decir() {
      g.classList.remove("espera");
      globo = g;
      gesto(dibujo, "saluda");
      /* Si están leyendo el globo con el puntero o el teclado encima, espera a que salgan */
      const hasta = Date.now() + GLOBO * 1000, reloj = setInterval(() => { if (Date.now() > hasta && !g.matches(":hover, :focus-within")) callar(); }, 250);
      callar = () => {
        clearInterval(reloj);
        callar = () => {};
        if (g.contains(raiz.activeElement)) boton.focus();
        g.remove();
        globo = null;
        mirar();
        gesto(dibujo, "quieto");
      };
    } };
    colocar();
  }
  /* Después de todo lo demás; si algo externo se queda cargando, no lo espera para siempre */
  if (document.readyState === "complete") entrar().catch(() => {});
  else Promise.race([new Promise(r => addEventListener("load", r, { once: true })), esperar(8)]).then(entrar).catch(() => {});

  /* ---------- Abrir ---------- */
  let ventana = null, abierto = false;
  async function abrir(pregunta) {
    abierto = true;
    callar();
    if (cerrada || boton.getAttribute("aria-busy")) return;
    boton.setAttribute("aria-busy", "true");
    try {
      await montar();
      ventana ||= (await import(casa + "ventana.js")).ventana(raiz, base);
      ventana.abrir(pregunta);
    } catch {
      location.href = casa;
    } finally {
      boton.removeAttribute("aria-busy");
    }
  }
  boton.addEventListener("click", () => abrir());
  /* «Preguntarle a Guarapo», desde la búsqueda de la cabecera. En estafa/ no contesta: la cabecera abre asistente/ */
  if (!cerrada) addEventListener("oc2-preguntar", e => { e.preventDefault(); abrir(e.detail); });
})();

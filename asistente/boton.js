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
  let pedido = 0;
  function subir() {
    pedido = 0;
    const yo = boton.getBoundingClientRect();
    if (!yo.width) return;
    let alto = 0;
    document.querySelectorAll(BARRAS).forEach(b => {
      const r = b.getBoundingClientRect(), e = getComputedStyle(b);
      if (!r.width || !r.height || e.visibility === "hidden" || e.opacity === "0" || !/fixed|sticky/.test(e.position)) return;
      const estorba = r.right > yo.left - 8 && r.left < yo.right + 8 && r.top < innerHeight && r.bottom > innerHeight - yo.height - 28;
      if (estorba) alto = Math.max(alto, innerHeight - r.top);
    });
    esquina.style.setProperty("--subir", alto + "px");
  }
  const mirar = () => { if (!pedido) pedido = requestAnimationFrame(subir); };
  addEventListener("scroll", mirar, { passive: true });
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
    const [{ guarapo, poner, frase }] = await Promise.all([import(casa + "guarapo.js"), montar()]);
    const dibujo = guarapo("quieto");
    boton.append(dibujo);
    esconder(escribe(document.activeElement));
    esquina.hidden = false;
    subir();
    if (!saluda || abierto || esquina.classList.contains("escondida")) return;

    esquina.classList.add("entra");
    poner(dibujo, "saluda");
    const globo = nuevo("div", "globo"), dice = nuevo("p", ""), x = nuevo("button", "");
    dice.textContent = frase(location.href.split(/[?#]/)[0].slice(base.length).replace(/index\.html$/, ""));
    x.type = "button";
    x.textContent = "×";
    x.setAttribute("aria-label", "Cerrar el globo");
    globo.append(dice, x);
    /* Si están leyendo el globo con el puntero o el teclado encima, espera a que salgan */
    const reloj = setInterval(() => { if (Date.now() > hasta && !globo.matches(":hover, :focus-within")) callar(); }, 250);
    const hasta = Date.now() + GLOBO * 1000;
    callar = () => {
      clearInterval(reloj);
      callar = () => {};
      if (globo.contains(raiz.activeElement)) boton.focus();
      globo.remove();
      poner(dibujo, "quieto");
    };
    x.addEventListener("click", () => callar());
    dice.addEventListener("click", () => boton.click());
    esquina.prepend(globo);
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

/* Botón «Pregunten». Una sola etiqueta por página:
     <script src="../asistente/boton.js" defer></script>   (en la portada: asistente/boton.js)
   Solo pinta el botón. La ventana y el índice se descargan al pulsarlo. */
(() => {
  const base = new URL("../", document.currentScript.src).href;
  const casa = base + "asistente/";
  if (location.href.startsWith(casa) || document.getElementById("oc2-asistente")) return;

  /* Una página que prohíbe las conexiones (estafa/) no puede leer el índice: ahí el botón es un enlace */
  const csp = document.querySelector('meta[http-equiv="Content-Security-Policy"]');
  const cerrada = !!csp && /connect-src 'none'/.test(csp.content);

  const caja = document.createElement("aside");
  caja.id = "oc2-asistente";
  caja.setAttribute("aria-label", "Asistente de OC²Tech");
  const raiz = caja.attachShadow({ mode: "open" });

  const estilo = document.createElement("link");
  estilo.rel = "stylesheet";
  estilo.href = casa + "asistente.css";

  const boton = document.createElement(cerrada ? "a" : "button");
  boton.className = "pregunten";
  boton.hidden = true;
  if (cerrada) boton.href = casa;
  else { boton.type = "button"; boton.setAttribute("aria-haspopup", "dialog"); }
  boton.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 4h16v12H10l-5 4v-4H4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M8 8.5h8M8 12h5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  const texto = document.createElement("span");
  texto.textContent = "Pregunten";
  boton.append(texto);

  /* Sin la hoja de estilos el botón saldría suelto al final de la página */
  estilo.addEventListener("load", () => { boton.hidden = false; subir(); });
  raiz.append(estilo, boton);
  document.body.append(caja);

  /* Que el botón no tape lo último del pie */
  const pie = document.querySelector("footer");
  if (pie) pie.style.paddingBottom = parseFloat(getComputedStyle(pie).paddingBottom) + 64 + "px";

  /* Algunas herramientas tienen su propia barra abajo: el botón se pone encima */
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
    boton.style.setProperty("--subir", alto + "px");
  }
  const mirar = () => { if (!pedido) pedido = requestAnimationFrame(subir); };
  addEventListener("scroll", mirar, { passive: true });
  addEventListener("resize", mirar);
  ["click", "input", "transitionend", "hashchange"].forEach(e => addEventListener(e, () => { mirar(); setTimeout(mirar, 350); }, true));

  if (cerrada) return;
  let ventana = null;
  boton.addEventListener("click", async () => {
    if (boton.getAttribute("aria-busy")) return;
    boton.setAttribute("aria-busy", "true");
    try {
      ventana ||= (await import(casa + "ventana.js")).ventana(raiz, base);
      ventana.abrir();
    } catch {
      location.href = casa;
    } finally {
      boton.removeAttribute("aria-busy");
    }
  });
})();

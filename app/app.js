/* La aplicación instalable: activa sw.js, avisa cuando se ve la copia sin conexión y maneja el botón «Instalar».
   Una etiqueta por página de la aplicación: <script src="../app/app.js" defer></script>. Ver app/LEEME.md */
(() => {
  const instalada = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  const sw = navigator.serviceWorker;

  /* ---------- Avisos ---------- */
  let caja = null;
  function avisar(texto, boton) {
    if (!caja) {
      caja = document.createElement("div");
      caja.className = "aviso-app";
      caja.setAttribute("role", "status");
      const cabecera = document.querySelector("body > header");
      cabecera ? cabecera.after(caja) : document.body.prepend(caja);
    }
    const p = document.createElement("p");
    p.textContent = texto;
    caja.replaceChildren(p);
    if (boton) {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = boton;
      b.addEventListener("click", () => location.reload());
      caja.append(b);
    }
  }
  function avisarCopia(iso) {
    const dia = new Date(iso).toLocaleDateString("es", { day: "numeric", month: "long" });
    avisar(`${navigator.onLine ? "La conexión no responde" : "Sin conexión"}. Ven la copia del ${dia}: puede haber datos más nuevos.`, navigator.onLine ? "Reintentar" : "");
    addEventListener("online", () => avisar("Ya hay conexión. Actualicen para ver lo último.", "Actualizar"), { once: true });
  }
  const copia = document.documentElement.dataset.copia;
  if (copia) avisarCopia(copia);

  /* ---------- Modo sin conexión ---------- */
  if (sw) {
    let primera = "", ultima = 0;
    /* Con el ahorro de datos encendido no se baja la copia (unos 3 MB) hasta que instalen la aplicación */
    const preparar = async todo => {
      ultima = Date.now();
      const r = await sw.ready, canal = new MessageChannel();
      canal.port1.onmessage = ev => {
        if (!primera) primera = ev.data.version;
        else if (primera !== ev.data.version) avisar("Hay datos más nuevos.", "Actualizar");
      };
      r.active.postMessage({ que: "preparar", ahorro: !todo && !instalada && !!(navigator.connection && navigator.connection.saveData) }, [canal.port2]);
    };
    sw.addEventListener("message", ev => { if (ev.data && ev.data.copia && !caja) avisarCopia(ev.data.copia); });
    sw.register("/sw.js", { updateViaCache: "none" }).then(() => {
      const ya = () => setTimeout(preparar, 1500);
      document.readyState === "complete" ? ya() : addEventListener("load", ya);
      addEventListener("appinstalled", () => preparar(true));
      /* La aplicación puede quedar abierta días: al volver a ella se mira si se publicó algo */
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState !== "visible" || Date.now() - ultima < 36e5) return;
        sw.getRegistration().then(r => r && r.update()).catch(() => {});
        preparar();
      });
    }).catch(() => { /* navegador sin permiso para guardar: la página funciona igual */ });
    if (instalada && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  }

  /* ---------- Botón «Instalar» (solo está en herramientas/) ---------- */
  const boton = document.getElementById("instalar"), pasos = document.getElementById("pasos-iphone");
  let oferta = null;
  addEventListener("beforeinstallprompt", ev => {
    ev.preventDefault(); /* sin ventanas que nadie pidió: el botón decide */
    oferta = ev;
    if (boton) boton.hidden = false;
  });
  addEventListener("appinstalled", () => { oferta = null; if (boton) boton.hidden = true; });
  if (!boton) return;
  const iphone = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1);
  if (iphone && !instalada) boton.hidden = false;
  boton.addEventListener("click", async () => {
    if (iphone) { pasos.showModal(); return; }
    if (!oferta) return;
    const o = oferta;
    oferta = null;
    o.prompt();
    await o.userChoice;
    boton.hidden = true;
  });
  pasos.querySelector("button").addEventListener("click", () => pasos.close());
})();

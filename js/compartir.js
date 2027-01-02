// Botón «Compartir» de los artículos. Abre el menú del teléfono; si el navegador no lo tiene,
// enseña WhatsApp y copiar enlace. Sin programas de terceros: WhatsApp es solo un enlace.
(() => {
  const url = (document.querySelector('link[rel="canonical"]') || location).href.split("#")[0];
  const titulo = document.querySelector("h1").textContent.trim();
  async function copiar() {
    try { await navigator.clipboard.writeText(url); return true; } catch { /* sin permiso o sin HTTPS: a la antigua */ }
    const t = document.createElement("textarea");
    t.value = url; t.readOnly = true; t.style.cssText = "position:fixed;top:0;opacity:0";
    document.body.append(t); t.select();
    let bien = false;
    try { bien = document.execCommand("copy"); } catch { /* se enseña la dirección */ }
    t.remove();
    return bien;
  }
  function opciones(b) {
    const fila = b.closest(".ar-fila, .ar-fin"), ya = fila.nextElementSibling;
    if (ya && ya.matches(".comparte")) { ya.hidden = !ya.hidden; b.setAttribute("aria-expanded", String(!ya.hidden)); return; }
    const caja = document.createElement("div"), w = document.createElement("a"), c = document.createElement("button"), dice = document.createElement("p");
    caja.className = "comparte";
    w.className = "btn btn-primary"; w.textContent = "Enviar por WhatsApp";
    w.href = "https://wa.me/?text=" + encodeURIComponent(titulo + " " + url);
    w.target = "_blank"; w.rel = "noopener noreferrer";
    c.type = "button"; c.className = "compartir"; c.textContent = "Copiar enlace";
    dice.setAttribute("role", "status");
    c.addEventListener("click", async () => { const bien = await copiar(); dice.textContent = bien ? "Enlace copiado." : "No se pudo copiar. El enlace es " + url; });
    caja.append(w, c, dice);
    fila.after(caja);
    b.setAttribute("aria-expanded", "true");
  }
  document.querySelectorAll("button[data-compartir]").forEach((b) => b.addEventListener("click", async () => {
    if (!navigator.share) return opciones(b);
    try { await navigator.share({ title: titulo, url }); }
    catch (e) { if (e.name !== "AbortError") opciones(b); } /* AbortError: cerraron el menú sin elegir */
  }));
})();

/* Aviso de que lo guardado es privado, y enlace para llevarlo a otro equipo.
   Lo usan el armador y las herramientas que recuerdan respuestas. Los estilos (.guardado) están en estilo.css.
   El enlace lleva las respuestas dentro, después de #datos-: el navegador no envía esa parte a ningún servidor.
   Lo que llega por un enlace no es de fiar: cada herramienta lo revisa igual que lo que lee del navegador. */
(function () {
  const MARCA = "#datos-";
  const empacar = o => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const abrir = t => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0))));
  const G = window.GUARDADO = {
    /* Lo que hay que avisar si la página se abrió con un enlace */
    aviso: "",
    /* cero y enlace: valor de data-a de cada botón. Sin enlace, ese botón no sale */
    linea: (cero, enlace) => `<div class="guardado"><span>Sus respuestas están guardadas solo en este navegador. Nadie más las ve.</span><button type="button" data-a="${cero}">Empezar de cero</button>${enlace ? `<button type="button" data-a="${enlace}">Copiar enlace para otro equipo</button>` : ""}</div>`,
    /* Respuestas del enlace, si lo hay, o las guardadas en este navegador */
    leer(clave) {
      if (location.hash.startsWith(MARCA)) {
        const t = location.hash.slice(MARCA.length);
        history.replaceState(null, "", location.pathname + location.search);
        try { const g = abrir(t); if (g && typeof g === "object") { G.aviso = "Respuestas del enlace cargadas."; return g; } } catch (e) { /* enlace cortado o cambiado */ }
        G.aviso = "Ese enlace está incompleto. Cópienlo otra vez.";
      }
      return JSON.parse(localStorage.getItem(clave));
    },
    enlace: o => location.href.split("#")[0] + MARCA + empacar(o)
  };
  /* Un enlace pegado con la herramienta ya abierta solo cambia el final de la dirección */
  addEventListener("hashchange", () => { if (location.hash.startsWith(MARCA)) location.reload(); });
})();

/* La cabecera de la página: el menú de las 3 rayitas y la búsqueda. La fila está en cada .html (la escribe poner.js).
   La búsqueda es la de Guarapo: asistente/consulta.js. No guarda ni envía lo que se escribe. Ver LEEME.md */
(() => {
  const base = new URL("../", document.currentScript.src).href, YOUTUBE = "https://www.youtube.com/@oc2tech-z7y";

  /* ---------- Lo que lleva el menú ---------- */
  const MENU = [
    ["Inicio", "index.html"],
    ["Artículos", "articulos/", [["Hardware", "articulos/#articulos-hardware"], ["Gaming", "articulos/#articulos-gaming"], ["Smartphones", "articulos/#articulos-smartphones"], ["Software", "articulos/#articulos-software"], ["Cómo funciona", "como-funciona/"]], "cab-dos"],
    ["Herramientas", "herramientas/", [
      ["Qué televisor les conviene", "televisores/"], ["Qué smartphone les conviene", "telefonos/"], ["Qué laptop les conviene", "laptops/"], ["Armador de PC en 3D", "armador/"],
      ["¿Por qué va lento mi internet?", "internet/"], ["¿Por qué carga lento?", "carga/"], ["¿Qué actualizo primero?", "actualizar/"],
      ["¿Esto es una estafa?", "estafa/"], ["Primer día", "primer-dia/"]]],
    ["Por dentro", "index.html#por-dentro"],
    ["OC2 Tech Hub", "hub/", [["Servicios", "hub/servicios/"], ["My Craft House", "hub/my-craft-house/"]]],
    ["YouTube", YOUTUBE],
    ["Sobre", "sobre.html"]
  ];

  const el = (etiqueta, clase, ...dentro) => { const n = document.createElement(etiqueta); if (clase) n.className = clase; n.append(...dentro); return n; };
  const limpia = u => u.split(/[?#]/)[0].replace(/index\.html$/, ""), aqui = limpia(location.href), enPortada = aqui === base;
  /* En la portada, sus secciones son enlaces dentro de la misma página: no se vuelve a cargar */
  const enlace = (texto, u) => {
    const a = el("a", "", texto);
    a.href = u.includes("://") ? u : enPortada && u.startsWith("index.html#") ? u.slice(10) : base + u;
    if (u.includes("://")) { a.target = "_blank"; a.rel = "noopener noreferrer"; }
    if (!u.includes("#") && limpia(a.href) === aqui) a.setAttribute("aria-current", "page");
    return a;
  };
  document.querySelectorAll(".cab-nav a").forEach(a => { if (!a.hash && limpia(a.href) === aqui) a.setAttribute("aria-current", "page"); });
  const cruz = () => {
    const x = el("button", "cab-x");
    x.type = "button"; x.setAttribute("aria-label", "Cerrar");
    x.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
    return x;
  };

  /* ---------- Abrir y cerrar: X, tocar fuera, Escape y el botón de atrás ---------- */
  /* Al abrir se añade un paso al historial: así «atrás» cierra en vez de salir de la página. Al cerrar de otra forma, se quita */
  let abierta = null, paso = false, espera = null;
  function abrir(capa) {
    if (abierta && !abierta.open) cerrada(); /* se cerró hace un instante y su aviso aún no llega */
    if (espera) { espera.then(() => abrir(capa)); return; }
    if (abierta) return;
    abierta = capa;
    capa.showModal();
    history.pushState({ cabecera: true }, "");
    paso = true;
  }
  addEventListener("popstate", () => { if (abierta && paso) { paso = false; abierta.close(); } });
  function cerrada() {
    abierta = null;
    if (!paso) return;
    paso = false;
    espera = new Promise(ok => { const listo = () => { removeEventListener("popstate", listo); espera = null; ok(); }; addEventListener("popstate", listo); setTimeout(listo, 3000); });
    history.back();
  }
  function capa(clase, titulo) {
    const d = el("dialog", "cab-capa " + clase);
    d.setAttribute("aria-label", titulo);
    d.addEventListener("close", () => { if (abierta === d && !d.open) cerrada(); });
    d.addEventListener("click", e => {
      if (e.target === d || e.target.closest(".cab-x")) return d.close();
      const a = e.target.closest("a");
      if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (a.target) return d.close();
      /* La página nueva ocupa el paso que se añadió al abrir: «atrás» vuelve aquí con un solo toque */
      e.preventDefault();
      paso = false;
      d.close();
      abierta = null;
      location.replace(a.href);
    });
    document.body.append(d);
    return d;
  }

  /* ---------- Menú ---------- */
  let menu = null;
  document.getElementById("cab-abrir").addEventListener("click", () => {
    if (!menu) {
      const lista = (l, clase) => el("ul", clase || "", ...l.map(([t, u, dentro, c]) => el("li", "", enlace(t, u), ...(dentro ? [lista(dentro, c)] : []))));
      const titulo = el("h2", "", "Menú");
      titulo.tabIndex = -1; titulo.autofocus = true;
      menu = capa("cab-menu", "Menú");
      menu.append(el("div", "cab-techo", titulo, cruz()), lista(MENU));
    }
    menu.scrollTop = 0;
    abrir(menu);
  });

  /* ---------- Búsqueda ---------- */
  let consulta = null;
  const buscador = () => consulta ||= import(base + "asistente/consulta.js").catch(e => { consulta = null; throw e; });
  let cuenta = 0;
  /* campo: donde se escribe; lista: donde salen los resultados; irse: qué cerrar antes de llamar a Guarapo */
  function busqueda(campo, lista, irse) {
    const id = "cab-l" + ++cuenta, aviso = el("p", "oculto");
    aviso.setAttribute("role", "status");
    lista.id = id;
    campo.setAttribute("aria-controls", id);
    let turno = 0, reloj = 0;

    async function preguntar() {
      const texto = campo.value.trim();
      await irse();
      if (dispatchEvent(new CustomEvent("oc2-preguntar", { detail: texto, cancelable: true }))) location.href = base + "asistente/" + (texto ? "#pregunta=" + encodeURIComponent(texto) : "");
    }
    function guarapo(texto) {
      const cara = el("img");
      cara.src = base + "asistente/guarapo/fijo.webp"; cara.alt = ""; cara.width = 40; cara.height = 44;
      const b = el("button", "cab-guarapo", cara, el("span", "", texto ? `Preguntarle a Guarapo: «${texto.length > 60 ? texto.slice(0, 60) + "…" : texto}»` : "Preguntarle a Guarapo"));
      b.type = "button";
      b.addEventListener("click", preguntar);
      return b;
    }
    function grupo(nombre, l, direccion) {
      if (!l.length) return [];
      const t = el("p", "cab-grupo", nombre), u = el("ul", "", ...l.map(x => {
        const a = el("a", "", el("b", "", x.pagina), el("span", "", x.t !== x.pagina ? x.t : x.c));
        a.href = direccion(base, x);
        return el("li", "", a);
      }));
      t.id = `${id}-${nombre.split(" ")[0].toLowerCase()}`;
      u.setAttribute("aria-labelledby", t.id);
      return [t, u];
    }
    async function pintar() {
      const mio = ++turno, texto = campo.value.trim();
      lista.hidden = false;
      if (!texto) { aviso.textContent = ""; lista.replaceChildren(el("p", "", "Escriban un equipo, un precio o un problema."), guarapo(""), aviso); buscador().then(m => m.cargar()).catch(() => {}); return; }
      let partes;
      try {
        const m = await buscador(), r = await m.sugerir(texto), n = r.herramientas.length + r.articulos.length + r.otras.length;
        if (mio !== turno) return;
        partes = [...grupo("Herramientas", r.herramientas, m.direccion), ...grupo("Artículos", r.articulos, m.direccion), ...grupo("Otras páginas", r.otras, m.direccion)];
        if (!n) partes.push(el("p", "", "Nada publicado con esas palabras."));
        aviso.textContent = n === 1 ? "1 resultado" : `${n} resultados`;
      } catch {
        if (mio !== turno) return;
        partes = [el("p", "", "No se pudo cargar el buscador. Revisen su conexión.")];
        aviso.textContent = "";
      }
      lista.replaceChildren(...partes, guarapo(texto), aviso);
      lista.scrollTop = 0;
    }
    campo.addEventListener("input", () => { clearTimeout(reloj); reloj = setTimeout(pintar, 90); });
    campo.form.addEventListener("submit", e => { e.preventDefault(); if (campo.value.trim()) preguntar(); });
    /* Las flechas recorren los resultados */
    const flechas = e => {
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      const l = [...lista.querySelectorAll("a, button")], i = l.indexOf(document.activeElement) + (e.key === "ArrowDown" ? 1 : -1);
      if (lista.hidden || !l.length || i >= l.length || i < -1) return;
      e.preventDefault();
      (i < 0 ? campo : l[i]).focus();
    };
    campo.addEventListener("keydown", flechas);
    lista.addEventListener("keydown", flechas);
    return { pintar, callar() { clearTimeout(reloj); turno++; } };
  }

  /* En computadora: la barra está a la vista y los resultados salen debajo */
  const forma = document.querySelector(".cab-buscar"), barra = document.getElementById("cab-pregunta"), debajo = el("div", "cab-lista");
  debajo.hidden = true;
  forma.append(debajo);
  const quitar = () => { fila.callar(); debajo.hidden = true; }, fila = busqueda(barra, debajo, quitar);
  barra.addEventListener("focus", () => { if (debajo.hidden) fila.pintar(); });
  barra.addEventListener("click", () => { if (debajo.hidden) fila.pintar(); });
  forma.addEventListener("focusout", e => { if (e.relatedTarget && !forma.contains(e.relatedTarget)) quitar(); });
  forma.addEventListener("keydown", e => { if (e.key === "Escape" && !debajo.hidden) { e.preventDefault(); barra.focus(); quitar(); } });
  addEventListener("pointerdown", e => { if (!debajo.hidden && !forma.contains(e.target)) quitar(); });
  debajo.addEventListener("click", e => { if (e.target.closest("a")) quitar(); });

  /* En celular: la lupa la abre encima de la página */
  let busca = null;
  document.getElementById("cab-lupa").addEventListener("click", () => {
    if (!busca) {
      const d = capa("cab-busca", "Buscar en OC²Tech"), campo = barra.cloneNode(), pide = el("form", "", campo), lista = el("div", "cab-lista");
      campo.id = "cab-pregunta-2"; campo.value = "";
      pide.setAttribute("role", "search");
      d.append(el("div", "cab-pide", pide, cruz()), lista);
      const m = busqueda(campo, lista, async () => { d.close(); await new Promise(ok => setTimeout(ok)); await espera; });
      /* El teclado del teléfono tapa la parte de abajo: los resultados se ajustan a lo que queda visible */
      const vista = window.visualViewport, medir = () => d.style.setProperty("--cab-visible", vista.height + "px");
      if (vista) { medir(); vista.addEventListener("resize", medir); }
      busca = { d, campo, m };
    }
    busca.m.pintar();
    abrir(busca.d);
    busca.campo.focus();
    busca.campo.select();
  });
})();

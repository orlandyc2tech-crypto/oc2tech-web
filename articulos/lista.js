// Página de todos los artículos: filtra por tema y busca por palabras, sin acentos ni mayúsculas.
// El menú lleva directo a un tema: #articulos-hardware. No guarda ni envía lo que se escribe.
(() => {
  const plano = (t) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const caja = document.getElementById("q"), cuantos = document.getElementById("cuantos");
  const botones = [...document.querySelectorAll(".filtros button")];
  const fichas = [...document.querySelectorAll(".lista-art .card")].map((f) => ({ f, tema: f.dataset.tema, texto: plano(f.textContent + " " + f.dataset.busca + " " + f.dataset.tema) }));
  const VACIAS = new Set("a al con de del el en es la las lo los mi mis o para por que se su un una y".split(" "));
  let tema = "todos";
  function filtrar() {
    const palabras = plano(caja.value).split(/[^a-z0-9]+/).filter((p) => p && !VACIAS.has(p));
    let n = 0;
    fichas.forEach((x) => { x.f.hidden = !((tema === "todos" || x.tema === tema) && palabras.every((p) => x.texto.includes(p))); if (!x.f.hidden) n++; });
    botones.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filtro === tema)));
    cuantos.textContent = n === 1 ? "1 artículo" : n ? n + " artículos"
      : tema !== "todos" && fichas.some((x) => palabras.every((p) => x.texto.includes(p))) ? "Ninguno en este tema. Toquen «Todos» para buscar en los demás." : "Ninguno con esas palabras. Prueben con una sola, como «batería».";
  }
  const deLaDireccion = () => {
    const b = botones.find((q) => location.hash === "#articulos-" + q.dataset.filtro);
    if (b) { tema = b.dataset.filtro; caja.value = ""; filtrar(); }
    return b;
  };
  botones.forEach((b) => b.addEventListener("click", () => {
    tema = b.dataset.filtro;
    /* La dirección recuerda el tema: así se puede compartir y «atrás» vuelve a la misma lista */
    history.replaceState(history.state, "", tema === "todos" ? location.pathname : "#articulos-" + tema);
    filtrar();
  }));
  caja.addEventListener("input", filtrar);
  addEventListener("hashchange", () => { if (deLaDireccion()) scrollTo(0, 0); });
  addEventListener("pageshow", filtrar); /* al volver atrás, el navegador puede devolver lo escrito */
  deLaDireccion() || filtrar();
})();

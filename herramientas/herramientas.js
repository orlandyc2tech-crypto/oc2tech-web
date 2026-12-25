// Buscador de la página de herramientas: filtra las tarjetas por palabras, sin acentos ni mayúsculas.
(() => {
  const plano = (t) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const caja = document.getElementById("q"), cuantas = document.getElementById("cuantas");
  const grupos = [...document.querySelectorAll(".grupo")].filter((g) => getComputedStyle(g).display !== "none").map((g) => ({
    g, fichas: [...g.querySelectorAll("[data-busca]")].map((f) => ({ f, texto: plano(f.textContent + " " + f.dataset.busca + " " + g.querySelector("h2").textContent) })),
  }));
  const VACIAS = new Set("a al con de del el en es la las lo los mi mis o para por que un una y".split(" "));
  function filtrar() {
    const palabras = plano(caja.value).split(/[^a-z0-9]+/).filter((p) => p && !VACIAS.has(p));
    let total = 0;
    grupos.forEach(({ g, fichas }) => {
      let vistas = 0;
      fichas.forEach(({ f, texto }) => { f.hidden = !palabras.every((p) => texto.includes(p)); if (!f.hidden) vistas++; });
      g.hidden = !vistas; total += vistas;
    });
    cuantas.textContent = !palabras.length ? "" : !total ? "No hay ninguna con esas palabras. Prueben con una sola, como “cable”." : total === 1 ? "1 resultado" : total + " resultados";
  }
  document.getElementById("buscar").hidden = false;
  caja.addEventListener("input", filtrar);
  filtrar();
})();

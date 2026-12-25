/* Puente entre la página y la laptop en 3D (modelo3d.js).
   three.js se descarga solo cuando la escena entra en pantalla. Con "Sin 3D", o si el
   navegador no puede, queda la imagen y las etiquetas siguen funcionando. */
(function () {
  const CLAVE = "oc2laptops3d";
  let mod;
  const cargar = () => mod || (mod = import("./modelo3d.js").catch(e => { mod = null; throw e; }));
  const boton = (v, t) => `<button type="button" data-vista="${v}">${t}</button>`;

  class Explorador {
    /* partes = { izq: [[clave, nombre]], der: [...] } */
    constructor({ partes, alTocar }) {
      this.alTocar = alTocar; this.vista = "inicio";
      const et = l => l.map(([k, n]) => `<button type="button" class="et" data-parte="${k}" aria-pressed="false"><b>${n}</b><small></small></button>`).join("");
      const el = this.el = document.createElement("div"); el.className = "esc3d sin3d";
      el.innerHTML = `<div class="lienzo"><img class="prev" src="img/generica.webp" width="640" height="480" alt="Laptop genérica abierta"><svg class="hilos" aria-hidden="true"></svg><div class="ets izq">${et(partes.izq)}</div><div class="ets der">${et(partes.der)}</div></div>
        <div class="mandos"><span class="nombre3d">Laptop de ejemplo, no es un modelo real</span><div class="vistas solo3d" role="group" aria-label="Vista de la laptop">${boton("inicio", "Abierta")}${boton("cerrada", "Cerrada")}${boton("donde", "Por dentro")}</div><button type="button" class="b3d"></button></div>`;
      const q = s => el.querySelector(s);
      this.caja = q(".lienzo"); this.svg = q(".hilos"); this.b3d = q(".b3d"); this.ets = [...el.querySelectorAll(".et")];
      el.addEventListener("click", ev => {
        const e = ev.target.closest(".et"), v = ev.target.closest("[data-vista]");
        if (e) this.alTocar(e.dataset.parte); else if (v) this.ver(v.dataset.vista); else if (ev.target.closest(".b3d")) { this.plano = !this.plano; try { localStorage.setItem(CLAVE, this.plano ? "no" : "si"); } catch (x) { /* sin almacenamiento */ } this.modo(); }
      });
      this.ets.forEach(e => { e.addEventListener("pointerenter", () => this.v && this.v.brillar(e.dataset.parte)); e.addEventListener("pointerleave", () => this.v && this.v.brillar()); });
      try { this.plano = localStorage.getItem(CLAVE) === "no"; } catch (x) { this.plano = false; }
      new IntersectionObserver((x, o) => { if (x.some(i => i.isIntersecting)) { o.disconnect(); this.cerca = true; this.modo(); } }, { rootMargin: "120px" }).observe(el);
      this.rotulo();
    }
    rotulo(t) { this.b3d.textContent = t || (this.plano ? "Ver en 3D" : "Sin 3D"); }
    modo() {
      this.rotulo();
      if (this.plano) { if (this.v) this.v.destruir(); this.v = null; this.el.className = "esc3d sin3d"; return; }
      if (!this.cerca || this.v || this.carga) return;
      this.carga = true;
      cargar().then(m => {
        this.carga = false; if (this.plano) return;
        this.v = new m.Visor(this.caja, { nombre: "Laptop genérica en 3D. Se gira arrastrando.", alTocar: k => this.alTocar(k) });
        this.v.margen = 118; this.v.alDibujar = () => this.hilos(); this.v.alPerder = () => this.fallo();
        if (this.o) this.v.poner(this.o); this.el.className = "esc3d listo"; this.ver(this.vista);
      }).catch(() => { this.carga = false; this.fallo(); });
    }
    fallo() { if (this.v) { try { this.v.destruir(); } catch (e) { /* ya no hay contexto */ } } this.v = null; this.plano = true; this.el.className = "esc3d sin3d"; this.rotulo("Probar en 3D"); }
    poner(o) { const k = JSON.stringify(o); if (k === this.k0) return; this.k0 = k; this.o = o; if (this.v) this.v.poner(o); }
    ver(n) { this.vista = n; if (this.v) this.v.vista(n); this.el.querySelectorAll("[data-vista]").forEach(b => b.setAttribute("aria-pressed", b.dataset.vista === n)); }
    marcar(k) { this.k = k; this.ets.forEach(e => e.setAttribute("aria-pressed", e.dataset.parte === k)); if (this.v) this.v.pedir(); }
    textos(o) { this.ets.forEach(e => { e.lastElementChild.textContent = o[e.dataset.parte] || ""; }); if (this.v) this.v.pedir(); }
    hilos() {
      this.svg.innerHTML = this.ets.map(e => {
        const [x, y] = this.v.punto(e.dataset.parte), c = e.parentElement, izq = c.classList.contains("izq");
        const x0 = c.offsetLeft + e.offsetLeft + (izq ? e.offsetWidth : 0), y0 = c.offsetTop + e.offsetTop + e.offsetHeight / 2;
        return `<g${e.dataset.parte === this.k ? ' class="si"' : ""}><path d="M${x0} ${y0}H${x0 + (izq ? 10 : -10)}L${x.toFixed(1)} ${y.toFixed(1)}"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.5"/></g>`;
      }).join("");
    }
    static olvidar() { try { localStorage.removeItem(CLAVE); } catch (e) { /* sin almacenamiento */ } }
  }
  window.TRES = { Explorador };
})();

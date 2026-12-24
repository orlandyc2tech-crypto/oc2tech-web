/* Puente entre la página y los modelos 3D (modelo3d.js).
   Explorador: un teléfono con etiquetas que apuntan a cada parte.
   Fila: varios teléfonos a la misma escala junto a una tarjeta de banco.
   three.js se descarga solo cuando hace falta. Si el navegador no puede con el 3D, queda la imagen. */
(function () {
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const foto = p => `img/${p.id}.webp`;
  let mod;
  const cargar = () => mod || (mod = import("./modelo3d.js"));
  const crea = (clase, html) => { const d = document.createElement("div"); d.className = clase; d.innerHTML = html; return d; };
  const boton = (v, t) => `<button type="button" data-vista="${v}">${t}</button>`;

  class Explorador {
    /* partes = { izq: [[clave, nombre]], der: [...] } */
    constructor({ partes, alTocar }) {
      this.alTocar = alTocar;
      const et = l => l.map(([k, n]) => `<button type="button" class="et" data-parte="${k}" aria-pressed="false"><b>${n}</b><small></small></button>`).join("");
      this.el = crea("esc3d", `<div class="lienzo"><img class="prev" alt=""><svg class="hilos" aria-hidden="true"></svg><div class="ets izq">${et(partes.izq)}</div><div class="ets der">${et(partes.der)}</div></div>
        <div class="mandos"><span class="nombre3d"></span><div class="vistas" role="group" aria-label="Vista del modelo">${boton("frente", "Frente")}${boton("atras", "Atrás")}${boton("dentro", "Por dentro")}</div><label class="doblez" hidden><span>Abrir o cerrar</span><input type="range" min="0" max="100" value="0"></label></div>`);
      const q = s => this.el.querySelector(s);
      this.caja = q(".lienzo"); this.prev = q(".prev"); this.svg = q(".hilos"); this.ets = [...this.el.querySelectorAll(".et")]; this.dob = q(".doblez input");
      this.el.addEventListener("click", ev => {
        const e = ev.target.closest(".et"), v = ev.target.closest("[data-vista]");
        if (e) this.alTocar(e.dataset.parte); else if (v) this.ver(v.dataset.vista);
      });
      this.dob.addEventListener("input", () => this.v && this.v.doblar(this.dob.value / 100));
      this.ets.forEach(e => { e.addEventListener("pointerenter", () => this.v && this.v.brillar(e.dataset.parte, 0)); e.addEventListener("pointerleave", () => this.v && this.v.brillar()); });
      cargar().then(m => {
        if (this.fin) return;
        this.v = new m.Visor(this.caja, { nombre: "Modelo 3D giratorio", alTocar: k => this.alTocar(k || "tam") });
        this.v.margen = 128; this.v.alDibujar = () => this.hilos(); this.el.classList.add("listo");
        if (this.p) { this.v.poner(this.p); this.v.v.exp = this.p.pliega ? 0 : 1; this.v.v.yaw += 1.6; this.ver(this.vista || "atras"); }
      }).catch(() => this.el.classList.add("sin3d"));
    }
    poner(p) {
      if (this.p === p) return;
      this.p = p; this.prev.src = foto(p); this.prev.alt = p.n; this.el.querySelector(".nombre3d").textContent = p.n;
      this.el.querySelector('[data-vista="dentro"]').hidden = !!p.pliega; this.el.querySelector(".doblez").hidden = !p.pliega;
      if (this.v) { this.v.poner(p); this.v.v.yaw -= 1.1; this.dob.value = 0; this.v.doblar(0); }
    }
    ver(n) { this.vista = n; if (this.v) this.v.vista(n); this.el.querySelectorAll("[data-vista]").forEach(b => b.classList.toggle("si", b.dataset.vista === n)); }
    marcar(k) { this.k = k; this.ets.forEach(e => e.setAttribute("aria-pressed", e.dataset.parte === k)); if (this.v) this.v.pedir(); }
    textos(o) { this.ets.forEach(e => { e.lastElementChild.textContent = o[e.dataset.parte] || ""; }); if (this.v) this.v.pedir(); }
    hilos() {
      this.svg.innerHTML = this.ets.map(e => {
        const [x, y] = this.v.punto(e.dataset.parte), izq = e.parentElement.classList.contains("izq"), c = e.parentElement;
        const x0 = c.offsetLeft + e.offsetLeft + (izq ? e.offsetWidth : 0), y0 = c.offsetTop + e.offsetTop + e.offsetHeight / 2;
        return `<g${e.dataset.parte === this.k ? ' class="si"' : ""}><path d="M${x0} ${y0}H${x0 + (izq ? 10 : -10)}L${x.toFixed(1)} ${y.toFixed(1)}"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.5"/></g>`;
      }).join("");
    }
    destruir() { this.fin = true; if (this.v) this.v.destruir(); this.el.remove(); }
  }

  class Fila {
    constructor({ alTocar }) {
      this.el = crea("esc3d fila", `<div class="lienzo"><div class="fotos"></div></div><div class="pies"></div><div class="mandos"><span class="nombre3d">Misma escala</span><div class="vistas" role="group" aria-label="Vista de los modelos">${boton("frente", "Frente")}${boton("atras", "Atrás")}${boton("canto", "Grosor")}</div></div>`);
      this.pies = this.el.querySelector(".pies"); this.ps = [];
      this.el.addEventListener("click", ev => { const v = ev.target.closest("[data-vista]"), b = ev.target.closest("[data-i]"); if (v) this.ver(v.dataset.vista); else if (b) alTocar(this.ps[b.dataset.i]); });
      cargar().then(m => {
        if (this.fin) return;
        this.v = new m.Visor(this.el.querySelector(".lienzo"), { nombre: "Los teléfonos a la misma escala", alTocar: (k, i) => this.ps[i] && alTocar(this.ps[i]) });
        this.v.alDibujar = () => this.pies.querySelectorAll("[data-c]").forEach(e => { e.style.left = this.v.centro(+e.dataset.c) + "px"; });
        this.el.classList.add("listo"); if (this.ps.length) { this.v.poner(this.ps, { fila: true, conTarjeta: true }); this.ver("atras"); }
      }).catch(() => this.el.classList.add("sin3d"));
    }
    poner(ps) {
      if (ps.map(p => p.id).join() === this.ps.map(p => p.id).join()) { if (this.v) this.v.pedir(); return; }
      this.ps = ps; this.el.querySelector(".fotos").innerHTML = ps.map(p => `<img src="${foto(p)}" alt="">`).join("");
      this.pies.innerHTML = ps.map((p, i) => `<button type="button" data-i="${i}" data-c="${i}" aria-label="Ver ${esc(p.n)} en 3D"><b>${esc(p.n)}</b><small>${p.mm[0]} × ${p.mm[1]} × ${p.mm[2]} mm</small></button>`).join("") + `<span data-c="${ps.length}"><b>Tarjeta de banco</b><small>85.6 × 54 mm</small></span>`;
      if (this.v) { this.v.poner(ps, { fila: true, conTarjeta: true }); this.ver("atras"); }
    }
    ver(n) { if (this.v) this.v.vista(n); this.el.querySelectorAll("[data-vista]").forEach(b => b.classList.toggle("si", b.dataset.vista === n)); }
    destruir() { this.fin = true; if (this.v) this.v.destruir(); this.el.remove(); }
  }
  window.TRES = { Explorador, Fila, foto };
})();

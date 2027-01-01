/* Pantallas de "¿Esto es una estafa?". Datos en datos.js y reglas en motor.js.
   Nada se guarda: ni el mensaje, ni las respuestas. Los enlaces pegados se pintan siempre como texto. */
(function () {
  const D = window.ED, M = window.EM, $ = s => document.querySelector(s);
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const suave = () => matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
  const lnk = f => `<a href="${f[1]}" target="_blank" rel="noopener noreferrer">${esc(f[0])}</a>`;
  const E = { tipo: "", marcadas: new Set(), nada: false, visto: false };

  let reloj;
  function avisar(t) { $("#aviso").innerHTML = `<p>${esc(t)}</p>`; clearTimeout(reloj); reloj = setTimeout(() => $("#aviso").innerHTML = "", 4000); }
  function copiar(t, ok) {
    const plan = () => { const x = document.createElement("textarea"); x.value = t; document.body.append(x); x.select(); let r = false; try { r = document.execCommand("copy"); } catch (e) {} x.remove(); avisar(r ? ok : "El navegador no permitió copiar."); };
    navigator.clipboard ? navigator.clipboard.writeText(t).then(() => avisar(ok), plan) : plan();
  }

  /* ---------- Formulario ---------- */
  $("#tipos").innerHTML = D.tipos.map(t => `<label><input type="radio" name="tipo" value="${t.id}"><span>${t.n}</span></label>`).join("");
  $("#ejemplos").innerHTML = D.ejemplos.map((e, i) => `<button type="button" class="enl" data-ej="${i}">${e.n}</button>`).join("");
  function pintarMarcas() {
    const foco = document.activeElement && document.activeElement.id, l = M.preguntas(E.tipo);
    E.marcadas.forEach(id => { if (!l.includes(id)) l.push(id); });
    $("#marcas").innerHTML = l.map(id => `<label><input type="checkbox" id="m-${id}" value="${id}"${E.marcadas.has(id) ? " checked" : ""}><span>${esc(D.senales[id].q)}</span></label>`).join("") + `<label><input type="checkbox" id="m-nada" value="nada"${E.nada ? " checked" : ""}><span>Nada de esto</span></label>`;
    if (foco && foco.startsWith("m-") && document.getElementById(foco)) document.getElementById(foco).focus();
  }
  $("#f").addEventListener("change", ev => {
    const t = ev.target;
    /* El mensaje ya se atiende al escribir. En iPhone su "change" llega al enviar, cuando el foco pasa al resultado, y lo escondía */
    if (t.id === "texto") return;
    if (t.name === "tipo") { E.tipo = t.value; pintarMarcas(); }
    else if (t.value === "nada" && t.type === "checkbox") { E.nada = t.checked; if (t.checked) E.marcadas.clear(); pintarMarcas(); }
    else if (t.type === "checkbox") { t.checked ? E.marcadas.add(t.value) : E.marcadas.delete(t.value); if (t.checked && E.nada) { E.nada = false; $("#m-nada").checked = false; } }
    if (E.visto) ocultar();
  });
  $("#texto").addEventListener("input", () => { if (E.visto) ocultar(); });
  /* Si cambian algo, el resultado anterior ya no vale */
  function ocultar() { E.visto = false; $("#res").hidden = true; $("#res").innerHTML = ""; }
  $("#ejemplos").addEventListener("click", ev => {
    const b = ev.target.closest("[data-ej]"); if (!b) return;
    const e = D.ejemplos[b.dataset.ej];
    E.marcadas.clear(); E.nada = false; E.tipo = e.tipo; $("#texto").value = e.t;
    document.querySelector(`[name=tipo][value=${e.tipo}]`).checked = true; pintarMarcas(); ver();
  });
  $("#f").addEventListener("submit", ev => { ev.preventDefault(); ver(); });

  /* ---------- Resultado ---------- */
  const ICONO = {
    claras: '<path d="M22 4h20l18 18v20L42 60H22L4 42V22z"/><path class="tr" d="M32 17v20M32 45v3"/>',
    alerta: '<path d="M32 6l29 51H3z"/><path class="tr" d="M32 24v16M32 47v3"/>',
    ninguna: '<circle cx="32" cy="32" r="28"/><path class="tr" d="M24 25c0-11 17-10 17 0 0 7-9 7-9 14M32 46v3"/>'
  };
  const TEXTO = { claras: "No contesten, no paguen y no toquen ningún enlace.", alerta: "No alcanza para decir que es una estafa. No paguen ni den datos hasta comprobarlo.", ninguna: M.FIJA };
  const AV = { ip: "Es un número en lugar de un nombre. Las empresas no mandan enlaces así.", xn: "Lleva letras especiales, que pueden parecerse a las de otra página. También pasa con la ñ y las tildes.", arroba: "Lleva una @. Lo que está antes es un adorno: cuenta lo de después.", corto: "Está acortado: no deja ver a dónde lleva.", nombre: "Una empresa no suele llamar así a su página." };
  /* Permite partir la línea en puntos y barras. Todo pasa por esc(): nunca hay una etiqueta <a>. */
  const roto = s => esc(s).replace(/([./\-?=])/g, "$1<wbr>");
  function enlace(e) {
    const l = e.avisos.map(a => AV[a]);
    if (e.imita && e.imita.n) { const m = D.marcas.find(x => x.n === e.imita.n); l.unshift(m ? `Nombra a ${m.n}, pero no es ${m.d[0]}.` : "El nombre de quien escribe va delante, donde lo puede poner cualquiera."); }
    return `<li><p class="nota">${e.correo ? "El correo sale de" : "El enlace lleva a"}</p><p class="dom">${e.delante ? `<span>${roto(e.delante)}</span>` : ""}<b>${roto(e.dominio)}</b></p>${l.length ? `<ul>${[...new Set(l)].map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : "<p>Compárenlo letra por letra con la página que ustedes usan siempre.</p>"}</li>`;
  }
  function ver() {
    const r = M.revisar({ texto: $("#texto").value, marcadas: [...E.marcadas], nada: E.nada });
    $("#falta").textContent = r.nivel === "falta" ? "Peguen el mensaje o marquen al menos una casilla. Si no pasa nada de la lista, marquen “Nada de esto”." : "";
    if (r.nivel === "falta") { ocultar(); return; }
    const num = {}; r.senales.forEach((s, i) => num[s.id] = i + 1);
    const n = id => num[id] || (id === "enlacefalso" && num.enlace) || (id === "pidecodigo" && num.codigo);
    const hay = r.marcas.length > 0, tipo = D.tipos.find(t => t.id === E.tipo);
    const pasos = tipo ? tipo.pasos : ["No contesten ni toquen los enlaces.", "Busquen ustedes el número o la página oficial y pregunten si el mensaje es de ellos.", "Cuéntenselo a alguien de confianza antes de hacer nada."];
    const fu = [...new Set(r.senales.map(s => s.s))].slice(0, 3);
    $("#res").innerHTML = `<div class="fallo ${r.nivel}"><svg viewBox="0 0 64 64" aria-hidden="true">${ICONO[r.nivel]}</svg><div><h3 id="h-res" tabindex="-1">${M.TITULO[r.nivel]}</h3><p>${TEXTO[r.nivel]}</p>${r.corto && r.nivel === "ninguna" ? "<p>El texto es muy corto. Peguen el mensaje completo si pueden.</p>" : ""}</div></div>
      <div class="cuerpo"><div>
      ${r.senales.length ? `<h4>${r.senales.length === 1 ? "La señal que vimos" : `Las ${r.senales.length} señales que vimos`}</h4><ol class="senales">${r.senales.map(s => `<li${s.f === 2 ? ' class="f"' : ""}><b>${esc(s.t)}</b><p>${esc(s.p)}</p></li>`).join("")}</ol>` : ""}
      <h4>Qué hacer ahora</h4><ul class="hacer">${pasos.map(p => `<li>${esc(p)}</li>`).join("")}</ul>
      </div><div>
      ${hay ? `<h4>Dónde lo dice</h4><div class="globo" tabindex="0" role="region" aria-label="Su mensaje con las señales marcadas">${M.trocear(r).map(x => x.id ? `<mark${D.senales[x.id].f === 2 ? ' class="f"' : ""}>${roto(x.t)}<sup>${n(x.id)}</sup></mark>` : roto(x.t)).join("")}</div>` : ""}
      ${r.enlaces.length ? `<h4>${r.enlaces.length > 1 ? "A dónde llevan los enlaces" : r.enlaces[0].correo ? "De dónde viene el correo" : "A dónde lleva el enlace"}</h4><ul class="enlaces">${r.enlaces.slice(0, 5).map(enlace).join("")}</ul>` : ""}
      </div></div>
      ${fu.length ? `<p class="nota">Según: ${fu.map(f => lnk(D.fuentes[f])).join("; ")}.</p>` : ""}
      <div class="botones"><a class="btn btn-primary" id="wa" target="_blank" rel="noopener noreferrer">Pedir opinión por WhatsApp</a><button type="button" class="b2" id="copiar">Copiar el resultado</button><button type="button" class="b2" id="otra">Revisar otro mensaje</button></div>
      <p class="nota">Al compartir va solo el resultado. El mensaje y sus enlaces no se incluyen.</p>`;
    const t = M.resumen(r); $("#wa").href = "https://wa.me/?text=" + encodeURIComponent(t);
    $("#copiar").onclick = () => copiar(t, "Resultado copiado."); $("#otra").onclick = cero;
    $("#res").hidden = false; E.visto = true;
    $("#res").scrollIntoView({ behavior: suave(), block: "start" }); $("#h-res").focus({ preventScroll: true });
  }
  function cero() {
    E.tipo = ""; E.marcadas.clear(); E.nada = false; $("#f").reset(); $("#texto").value = ""; $("#falta").textContent = ""; ocultar(); pintarMarcas();
    $("#raro").scrollIntoView({ behavior: suave() }); $("#h-raro").focus({ preventScroll: true });
  }

  /* ---------- Ya pasó ---------- */
  const zona = (navigator.languages || [navigator.language || ""]).map(l => (l.split("-")[1] || "").toUpperCase()).find(z => D.paises.some(p => p.id === z)) || "US";
  $("#caja-pais").hidden = false;
  $("#paises").innerHTML = D.paises.map(p => `<label><input type="radio" name="pais" value="${p.id}"${p.id === zona ? " checked" : ""}><span>${p.n}</span></label>`).join("");
  function pintarPais(id) {
    const p = D.paises.find(x => x.id === id);
    $("#oficiales").innerHTML = p.l.length ? `<ul class="oficial">${p.l.map(o => `<li>${o.tel ? `<a href="tel:${o.tel}">${esc(o.n)}</a>` : `<a href="${o.u}" target="_blank" rel="noopener noreferrer">${esc(o.n)}</a>`}<p>${esc(o.d)}</p></li>`).join("")}</ul>` : "<p>No tenemos un enlace oficial comprobado para su país. Vayan a la policía o a la fiscalía con las capturas, y busquen su página escribiendo ustedes la dirección.</p>";
  }
  $("#paises").addEventListener("change", ev => pintarPais(ev.target.value));

  /* El botón fijo se esconde cuando ya se ve el de arriba o la sección */
  if ("IntersectionObserver" in window) {
    const v = new Set(), o = new IntersectionObserver(l => { l.forEach(e => e.isIntersecting ? v.add(e.target) : v.delete(e.target)); $("#fijo").classList.toggle("fuera", v.size > 0); });
    o.observe($("#ya-arriba")); o.observe($("#ya"));
  }

  $("#revisado").textContent = D.revisado;
  $("#fuentes").innerHTML = Object.values(D.fuentes).map(f => `<li>${lnk(f)}</li>`).join("");
  $("#f").reset(); $("#texto").value = ""; pintarMarcas(); pintarPais(zona);

  /* Texto compartido desde otra aplicación del teléfono: lo tiene sw.js en la memoria y lo entrega una sola vez */
  if (location.hash === "#compartido") {
    history.replaceState(null, "", location.pathname);
    const quien = navigator.serviceWorker && navigator.serviceWorker.controller, canal = new MessageChannel();
    const poner = t => {
      clearTimeout(tope); canal.port1.close();
      $("#h-raro").focus({ preventScroll: true }); $("#texto").closest(".campo").scrollIntoView({ behavior: "instant" });
      if (!t) return avisar("No llegó el texto. Cópienlo y péguenlo aquí.");
      $("#texto").value = t.slice(0, 6000);
      avisar(t.length > 6000 ? "El mensaje es muy largo: se puso solo el principio." : "Aquí está el mensaje. No salió de su teléfono.");
    };
    const tope = setTimeout(poner, 3000, "");
    canal.port1.onmessage = ev => poner(String(ev.data.texto || ""));
    quien ? quien.postMessage({ que: "compartido" }, [canal.port2]) : poner("");
  }
  /* Al volver con "Atrás" el navegador puede recordar la página: se vacía */
  addEventListener("pageshow", ev => { if (ev.persisted) { E.tipo = ""; E.marcadas.clear(); E.nada = false; $("#f").reset(); $("#texto").value = ""; ocultar(); pintarMarcas(); } });
})();

/* Guarapo, el personaje del asistente: el chip del logo, con audífonos, orejas y cola.
   Es un dibujo hecho con código, sin imágenes. Los estilos y movimientos están en asistente.css.
   Estados: saluda, escucha, busca, listo (lo encontró), nada (no lo encontró) y quieto.
   No lleva atributos style: la página de estafas no los permite. */
const PINES = [[70, 58, 70, 42], [100, 58, 100, 42], [130, 58, 130, 42], [44, 92, 28, 92], [44, 148, 28, 148], [156, 92, 172, 92], [156, 148, 172, 148]];
const DIBUJO = `<g class="todo">
  <path class="cola" d="M146 160Q170 204 194 190" fill="none" stroke="#1E6BFF" stroke-width="11" stroke-linecap="round"/>
  <path class="trazo" d="M78 166v28h-9M122 166v28h9" fill="none" stroke-width="10" stroke-linecap="round"/>
  <g class="cuerpo"><g class="cabeza">
    <g class="pines" stroke-width="8" stroke-linecap="round">${PINES.map(p => `<path class="pin trazo" d="M${p[0]} ${p[1]}L${p[2]} ${p[3]}"/>`).join("")}</g>
    <g class="oreja trazo" stroke-width="6" stroke-linejoin="round"><path d="M46 66Q34 30 44 8Q70 14 84 44Z" fill="#1E6BFF"/><path d="M44 8Q26 22 24 44Q44 40 66 19Z" fill="#00142D"/><path d="M154 66Q166 30 156 8Q130 14 116 44Z" fill="#1E6BFF"/><path d="M156 8Q174 22 176 44Q156 40 134 19Z" fill="#00142D"/></g>
    <path d="M38 112C32 8 168 8 162 112" fill="none" stroke="#FF7A1A" stroke-width="11" stroke-linecap="round"/>
    <rect class="trazo" x="44" y="58" width="112" height="108" rx="28" fill="#1E6BFF" stroke-width="8"/>
    <rect x="60" y="78" width="80" height="66" rx="18" fill="#00142D"/>
    <g class="ojos"><g class="normal" fill="#EAF1FB"><ellipse cx="82" cy="104" rx="8" ry="11"/><ellipse cx="118" cy="104" rx="8" ry="11"/></g>
      <path class="feliz" d="M73 108q9-15 18 0M109 108q9-15 18 0" fill="none" stroke="#EAF1FB" stroke-width="6" stroke-linecap="round"/></g>
    <g fill="none" stroke="#FF7A1A" stroke-width="5" stroke-linecap="round"><path class="boca" d="M88 125q12 11 24 0"/><path class="boca-plana" d="M90 130h20"/><circle class="boca-o" cx="100" cy="128" r="4.5"/></g>
    <ellipse cx="100" cy="117" rx="7" ry="5" fill="#EAF1FB"/>
    <g fill="#FF7A1A" stroke="#00142D" stroke-width="4"><rect class="copa" x="28" y="98" width="20" height="38" rx="10"/><rect class="copa" x="152" y="98" width="20" height="38" rx="10"/></g>
  </g>
  <g class="brazo-i"><path class="trazo" d="M46 146q-26 6-32 26" fill="none" stroke-width="9" stroke-linecap="round"/><circle cx="14" cy="173" r="8" fill="#FF7A1A"/></g>
  <g class="brazo-d"><path class="trazo" d="M154 146q26 6 32 26" fill="none" stroke-width="9" stroke-linecap="round"/><circle cx="186" cy="173" r="8" fill="#FF7A1A"/></g>
  </g></g>`;

export function guarapo(estado = "quieto") {
  const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  s.setAttribute("viewBox", "0 0 200 220");
  s.setAttribute("class", "ch");
  s.setAttribute("aria-hidden", "true");
  s.innerHTML = DIBUJO;
  s.dataset.estado = estado;
  return s;
}
/* Pasa por «quieto» para que el movimiento empiece de nuevo aunque el estado se repita */
export function poner(s, estado) {
  s.dataset.estado = "quieto";
  void s.getBoundingClientRect();
  s.dataset.estado = estado;
}

/* Lo que dice al saludar. La clave es la carpeta o la página; "" es todo lo demás.
   Promete buscar, nunca conversar. */
const FRASES = {
  "": "¿Buscan algo? Pregúntenme.",
  "index.html": "¡Hola! ¿Les ayudo a elegir?",
  "herramientas/": "¿No saben cuál usar? Pregúntenme.",
  "televisores/": "¿No saben qué tele elegir? Pregúntenme.",
  "telefonos/": "¿No saben qué teléfono elegir? Pregúntenme.",
  "laptops/": "¿No saben qué laptop elegir? Pregúntenme.",
  "armador/": "¿Dudas con una pieza? Pregúntenme.",
  "actualizar/": "¿No saben qué pieza cambiar? Pregúntenme.",
  "estafa/": "¿Les llegó un mensaje raro? Yo les ayudo.",
  "internet/": "¿El wifi no llega al cuarto? Toquen aquí.",
  "carga/": "¿No saben qué cargador les sirve? Pregúntenme.",
  "primer-dia/": "¿Estrenaron algo? Pregúntenme qué revisar.",
  "articulos/": "¿Les quedó una duda? La busco en la página.",
  "hub/": "¿Buscan un servicio? Pregúntenme.",
  "hub/my-craft-house/": "¿Quieren stickers o una taza? Pregúntenme."
};
export function frase(pagina) {
  for (let p = pagina.replace(/^$/, "index.html"); p; p = p.replace(/[^/]*\/?$/, "")) if (FRASES[p]) return FRASES[p];
  return FRASES[""];
}

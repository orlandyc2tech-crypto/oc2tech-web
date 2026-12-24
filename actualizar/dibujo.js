/* Dibujos del equipo abierto. Se usan en laptops y cuando el navegador no puede mostrar el 3D.
   Cada pieza es un botón con data-c = id de la pieza. */
(function () {
  const pz = (c, n, d) => `<g class="pz" data-c="${c}" role="button" tabindex="0" aria-label="${n}"><title>${n}</title>${d}</g>`;
  const fan = (x, y, r) => `<circle class="m2" cx="${x}" cy="${y}" r="${r}"/>` + [0, 1, 2, 3, 4, 5, 6].map(i => `<path class="m4" transform="rotate(${i * 51.4} ${x} ${y})" d="M${x} ${y - r * .24}q${r * .5} ${-r * .1} ${r * .34} ${-r * .62}q${-r * .4} ${-r * .06} ${-r * .34} ${r * .62}z"/>`).join("") + `<circle class="m1" cx="${x}" cy="${y}" r="${r * .24}"/>`;
  const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");

  const torre = () => `<svg class="dibujo" viewBox="0 0 620 600" role="group" aria-label="PC abierto. Toquen una pieza.">
    ${pz("caja", "Gabinete", `<path class="m1 borde" d="M40 24h520q18 0 18 18v508q0 18-18 18H40q-18 0-18-18V42q0-18 18-18z"/><path class="m0" d="M44 46h468v500H44z"/><path class="m2" d="M524 46h32v500h-32z"/>${rep(3, i => `<path class="m0" d="M530 ${62 + i * 160}h20v140h-20z"/><path class="luz" d="M539 ${70 + i * 160}h3v124h-3z"/>`)}<path class="m2" d="M60 568h70v12H60zM470 568h70v12h-70z"/>`)}
    ${pz("placa", "Placa madre", `<rect class="pcb borde" x="70" y="62" width="352" height="350" rx="6"/><path class="pista" d="M96 200h60l30 30v110M400 120h-40l-26 26M96 380h210l24-24M350 392v-60l22-22v-60"/><rect class="m2" x="80" y="72" width="44" height="106" rx="3"/><rect class="m2" x="150" y="70" width="110" height="24" rx="3"/><rect class="m2" x="352" y="330" width="56" height="56" rx="4"/><rect class="m3" x="110" y="268" width="196" height="9" rx="2"/><rect class="m3" x="110" y="372" width="196" height="9" rx="2"/>`)}
    ${pz("cpu", "Procesador", `<rect class="m3 borde" x="150" y="108" width="112" height="112" rx="5"/><rect class="metal" x="164" y="122" width="84" height="84" rx="8"/>`)}
    ${pz("disipador", "Disipador", `<g class="aire"><rect class="m2 borde" x="146" y="102" width="120" height="126" rx="9"/>${fan(206, 165, 52)}</g>`)}
    ${pz("ram", "Memoria RAM", rep(4, i => `<g class="${i % 2 ? "ram-si" : "ram-no"}"><rect class="m3" x="${290 + i * 26}" y="84" width="16" height="168" rx="2"/><rect class="mod borde" x="${288 + i * 26}" y="92" width="20" height="152" rx="3"/><rect class="luz" x="${291 + i * 26}" y="96" width="3" height="144"/></g>`))}
    ${pz("gpu", "Tarjeta gráfica", `<rect class="m2 borde" x="62" y="284" width="342" height="82" rx="9"/><path class="m1" d="M74 292h318v66H74z"/>${fan(126, 325, 30)}${fan(233, 325, 30)}${fan(340, 325, 30)}<path class="luz" d="M74 287h150v3H74z"/>`)}
    ${pz("ssd", "Disco", `<rect class="mod borde" x="132" y="238" width="136" height="24" rx="3"/><rect class="m3" x="142" y="243" width="30" height="14"/><rect class="m3" x="178" y="243" width="30" height="14"/><rect class="metal" x="216" y="243" width="42" height="14"/>`)}
    ${pz("fuente", "Fuente de poder", `<rect class="m2 borde" x="62" y="436" width="196" height="100" rx="6"/><rect class="m1" x="74" y="448" width="172" height="76" rx="4"/>${rep(8, i => `<path class="m4" d="M${88 + i * 19} 460h9v52h-9z"/>`)}<path class="cable" d="M258 470h60q40 0 40-40v-46M258 490h110q46 0 46-46V330"/>`)}
  </svg>`;

  const laptop = () => `<svg class="dibujo" viewBox="0 0 620 470" role="group" aria-label="Laptop abierta por debajo. Toquen una pieza.">
    <path class="m1" d="M40 30h540q20 0 20 20v360q0 20-20 20H40q-20 0-20-20V50q0-20 20-20z"/><rect class="pcb" x="50" y="56" width="520" height="190" rx="8"/><path class="pista" d="M70 90h90l30 30v90M440 230v-70l40-40h70M250 236l30-30h90"/>
    <rect class="m2" x="150" y="272" width="320" height="136" rx="8"/>${rep(3, i => `<rect class="m1" x="${162 + i * 101}" y="284" width="94" height="112" rx="5"/>`)}<text class="txt" x="310" y="346" text-anchor="middle">Batería</text>
    ${fan(104, 118, 44)}<path class="metal" d="M148 104h170v14H148z"/>
    ${pz("cpu", "Procesador (soldado)", `<rect class="m3 borde" x="206" y="76" width="92" height="74" rx="5"/><rect class="metal" x="220" y="88" width="64" height="50" rx="4"/>`)}
    ${pz("gpu", "Gráficos", `<rect class="m3 borde" x="316" y="76" width="70" height="74" rx="5"/><rect class="metal" x="328" y="90" width="46" height="46" rx="3"/>`)}
    ${pz("ram", "Memoria RAM", rep(2, i => `<rect class="mod borde" x="408" y="${76 + i * 46}" width="146" height="38" rx="3"/>${rep(4, k => `<rect class="m3" x="${418 + k * 33}" y="${84 + i * 46}" width="24" height="22"/>`)}`))}
    ${pz("ssd", "Disco", `<rect class="mod borde" x="206" y="184" width="170" height="38" rx="3"/><rect class="m3" x="218" y="192" width="40" height="22"/><rect class="m3" x="266" y="192" width="40" height="22"/><rect class="metal" x="316" y="192" width="46" height="22"/>`)}
  </svg>`;

  window.DIBUJO = { torre, laptop };
})();

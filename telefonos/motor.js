/* Reglas del selector: qué teléfonos cumplen, cómo se ordenan y por qué. */
(function () {
  const T = window.TEL.telefonos;
  const TOPE = { 300: 300, 500: 500, 700: 700, 1000: 1000, libre: Infinity };
  const usd = n => "$" + Math.round(n).toLocaleString("en-US");
  const horas = h => { const m = Math.round(h * 60); return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")} min`; };
  const bateria = p => p.h === null ? p.he : Math.max(1, Math.min(5, 1 + (p.h - 7) / 11 * 4));

  const EXTRAS = [
    { id: "sim", n: "SIM física", d: "La tarjetita de siempre. Útil para cambiar de línea o usarlo en otro país.", ok: p => p.sim === true },
    { id: "ina", n: "Carga inalámbrica", d: "Se apoya en una base y carga.", ok: p => p.ina > 0 },
    { id: "sd", n: "Ranura microSD", d: "Para ampliar el espacio con una tarjeta.", ok: p => p.sd },
    { id: "jack", n: "Entrada de audífonos", d: "Conector clásico de 3.5 mm.", ok: p => p.jack },
    { id: "lapiz", n: "Lápiz incluido", d: "Para notas, firmas y dibujo.", ok: p => p.lapiz }
  ];

  /* Condiciones obligatorias según las respuestas. "sin" describe qué respuesta
     habría que cambiar para dejar de exigirla. */
  function condiciones(r) {
    const c = [];
    if (r.precio !== "libre") c.push({ id: "precio", t: `Precio de lista hasta ${usd(TOPE[r.precio])}`, sin: { precio: "libre" }, ok: p => p.precio <= TOPE[r.precio] });
    if (r.so !== "libre") c.push({ id: "so", t: `Que sea ${r.so}`, sin: { so: "libre" }, ok: p => p.so === r.so });
    if (r.tam === "chico") c.push({ id: "tam", t: "Pantalla de hasta 6.3 pulgadas", sin: { tam: "libre" }, ok: p => !p.pliega && p.pulg <= 6.3 });
    else if (r.tam === "grande") c.push({ id: "tam", t: "Pantalla de 6.7 pulgadas o más", sin: { tam: "libre" }, ok: p => !p.pliega && p.pulg >= 6.7 });
    else if (r.tam === "pliega") c.push({ id: "tam", t: "Que sea plegable", sin: { tam: "libre" }, ok: p => !!p.pliega });
    else c.push({ id: "rigido", t: "", fija: true, ok: p => !p.pliega });
    if (r.anos !== "0") c.push({ id: "anos", t: `${r.anos} años o más de parches de seguridad prometidos`, sin: { anos: "0" }, ok: p => p.seg >= +r.anos });
    for (const x of EXTRAS) if (r.extra.includes(x.id)) c.push({ id: x.id, t: x.n, sin: { extra: r.extra.filter(e => e !== x.id) }, ok: x.ok });
    return c;
  }

  /* Cuánto pesa cada cosa. Todas parten de 2 y suben con las respuestas. */
  function pesos(r) {
    const w = { cam: 2, video: .5, zoom: 0, bat: 2, perf: 2, anos: 2, ahorro: 2, peso: .5 };
    const mas = o => { for (const k in o) w[k] += o[k]; };
    mas({ personal: {}, trabajo: { bat: 1.5, perf: 1, anos: 2 }, fotos: { cam: 3, video: 2.5, zoom: .5 }, juegos: { perf: 5, bat: 1.5, cam: -1 }, mayor: { bat: 2, ahorro: 2, anos: 1, perf: -.5 }, hijo: { ahorro: 3, anos: 1.5, cam: -1, bat: 1 } }[r.uso]);
    mas({ basica: { cam: -1 }, fotos: { cam: 4 }, zoom: { zoom: 5, cam: 1 }, video: { video: 5, cam: .5 } }[r.cam]);
    mas({ normal: {}, larga: { bat: 5 } }[r.bat]);
    return w;
  }
  function puntos(p, r) {
    const w = pesos(r), tope = r.precio === "libre" ? 2000 : TOPE[r.precio];
    const v = { cam: p.cam / 5, video: p.video / 5, zoom: p.zoom ? .55 + p.zoom * .09 * (p.cam / 5) : 0, bat: bateria(p) / 5, perf: p.perf / 5, anos: p.seg / 7,
      ahorro: Math.max(0, 1 - .75 * Math.min(p.precio, tope * 1.4) / tope), peso: Math.max(0, Math.min(1, (260 - p.peso) / 100)) };
    let s = 0, t = 0;
    for (const k in w) { const x = Math.max(0, w[k]); s += x * v[k]; t += x; }
    return s / t;
  }

  /* Razones que salen de las respuestas y de la ficha */
  function razones(p, r) {
    const z = [p.bien];
    if (r.cam === "zoom" && p.zoom) z.push(`Teleobjetivo con ${p.zoom} aumentos ópticos. ${p.foto}`);
    else if (r.cam === "video") z.push(p.video >= 4.5 ? "Está entre los más fuertes de la lista para grabar video." : p.video >= 3.5 ? "Graba buen video para redes y familia." : "El video cumple, pero no es su punto fuerte.");
    else if (r.cam === "fotos" || r.uso === "fotos") z.push(p.foto);
    if (r.uso === "juegos") z.push(p.perf >= 4.3 ? `Procesador ${/^Gama/.test(p.chip) ? "de gama alta" : p.chip}, con potencia para juegos pesados.` : p.perf >= 2.7 ? "Corre la mayoría de los juegos bajando la calidad gráfica en los más pesados." : "Solo para juegos ligeros.");
    if (r.bat === "larga" || r.uso === "mayor" || r.uso === "trabajo") z.push(p.h ? `Duró ${horas(p.h)} en la prueba de batería de Tom's Guide.` : `Batería de ${p.mah.toLocaleString("en-US")} mAh, sin una prueba comparable a la de los demás.`);
    z.push(p.so === "iPhone" ? `Apple se compromete a un mínimo de 5 años de parches, hasta ${p.hasta} o más.` : `Parches de seguridad prometidos hasta ${p.hasta}.`);
    if (r.precio !== "libre" && TOPE[r.precio] - p.precio >= 90) z.push(`Queda ${usd(TOPE[r.precio] - p.precio)} por debajo de su tope.`);
    return [...new Set(z)];
  }

  /* Lo que ceden: los puntos débiles de la ficha más los que chocan con lo pedido */
  function peros(p, r) {
    const z = [...p.ojo];
    if (r.cam === "zoom" && !p.zoom) z.unshift("Pidieron zoom y no tiene teleobjetivo: el acercamiento es un recorte de la foto.");
    if (r.bat === "larga" && p.h && p.h < 13) z.unshift(`Pidieron batería y duró ${horas(p.h)}. En esta lista hay modelos que pasan de 15 horas.`);
    if (p.sim === false) z.push("La versión de Estados Unidos solo usa eSIM, sin tarjeta física.");
    return z;
  }

  function elegir(r) {
    const c = condiciones(r), orden = l => l.map(p => ({ p, s: puntos(p, r) })).sort((a, b) => b.s - a.s);
    const si = orden(T.filter(p => c.every(x => x.ok(p))));
    const res = { total: si.length, picks: [], ofertas: [], cambios: [] };
    if (si.length) {
      const uno = si[0].p, usados = [uno];
      res.picks.push({ rol: "El que más se ajusta", p: uno });
      const otra = si.find(x => x.p.marca !== uno.marca && x.s > si[0].s * .8) || si[1];
      if (otra) { usados.push(otra.p); res.picks.push({ rol: otra.p.marca !== uno.marca ? "Otra marca" : "Segunda opción", p: otra.p }); }
      const barata = si.find(x => !usados.includes(x.p) && x.p.precio <= Math.min(...usados.map(u => u.precio)) - 90);
      if (barata) res.picks.push({ rol: "Para gastar menos", p: barata.p });
      else { const mas = si.find(x => !usados.includes(x.p)); if (mas) res.picks.push({ rol: "Tercera opción", p: mas.p }); }
    } else {
      const menosUna = c.filter(x => !x.fija).map(x => ({ x, n: T.filter(p => c.every(y => y === x || (x.id === "tam" && y.fija) || y.ok(p))).length })).filter(o => o.n).sort((a, b) => b.n - a.n);
      res.cambios = menosUna.map(o => ({ t: o.x.t, n: o.n, sin: o.x.sin }));
      const casi = T.map(p => ({ p, f: c.filter(x => !x.ok(p)) })).filter(o => !o.f.some(x => x.fija));
      const min = Math.min(...casi.map(o => o.f.length));
      const cerca = casi.filter(o => o.f.length === min).map(o => ({ ...o, s: puntos(o.p, r) })).sort((a, b) => b.s - a.s).slice(0, 2);
      res.picks = cerca.map(o => ({ rol: "Lo más cercano", p: o.p, falla: o.f.map(x => x.t) }));
    }
    /* Modelos fuera del tope por su precio de lista, pero dentro con una rebaja vista */
    if (r.precio !== "libre") res.ofertas = T.filter(p => p.oferta && p.precio > TOPE[r.precio] && p.oferta.p <= TOPE[r.precio] && c.every(x => x.id === "precio" || x.ok(p)));
    return res;
  }

  window.MOTOR = { EXTRAS, TOPE, elegir, condiciones, puntos, razones, peros, bateria, horas, usd, tel: id => T.find(p => p.id === id) };
})();

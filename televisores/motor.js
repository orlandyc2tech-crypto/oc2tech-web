/* Reglas del selector de televisores: tamaño según la distancia, qué modelos cumplen y por qué. */
(function () {
  const T = window.TVS.televisores, P = window.TVS.paneles;
  const RAD = Math.PI / 180, ANCHO = 16 / Math.hypot(16, 9), PULG = 0.0254;
  const usd = n => "$" + Math.round(n).toLocaleString("en-US");
  const metros = d => d.toFixed(1) + " m", pies = d => (d / 0.3048).toFixed(1) + " pies";

  /* Geometría: cuánto campo visual ocupa una pantalla de s pulgadas a d metros */
  const angulo = (s, d) => 2 * Math.atan(s * PULG * ANCHO / 2 / d) / RAD;
  const pulgadas = (g, d) => 2 * d * Math.tan(g * RAD / 2) / ANCHO / PULG;
  /* Zona recomendada: de 28 a 42 grados de la vista */
  const enZona = (s, d) => { const g = angulo(s, d); return g >= 28 && g <= 42; };
  const anchoCm = s => s * ANCHO * 2.54;
  const TAMANOS = [32, 43, 50, 55, 65, 75, 85, 100];
  const clase = s => s <= 32 ? 32 : s <= 43 ? 43 : s <= 50 ? 50 : s <= 55 ? 55 : s <= 65 ? 65 : s <= 77 ? 75 : s <= 85 ? 85 : 100;

  /* Ángulo que se busca: 30° como base, 40° para sentirse dentro de la imagen */
  const META = { noticias: 30, series: 33, deportes: 35, cine: 38, juegos: 38 };
  const meta = r => Math.max(...r.uso.map(u => META[u]), 30);
  function sugerido(r) {
    const x = pulgadas(meta(r), r.d);
    let l = TAMANOS; if (r.ancho) l = l.filter(s => anchoCm(s) <= r.ancho);
    if (!l.length) l = [32];
    return l.reduce((a, b) => Math.abs(b - x) < Math.abs(a - x) ? b : a);
  }
  const tamano = r => r.tam === "auto" ? sugerido(r) : r.tam;
  function lectura(s, d) {
    const g = angulo(s, d);
    return g < 22 ? "Se ve chico: van a perder detalle." : g < 29 ? "Cómodo para ver de todo, sin efecto de cine." : g <= 41 ? "En su punto: llena la vista sin cansar." : g <= 50 ? "Muy grande. Para cine y juegos puede gustar; para noticias cansa." : "Demasiado cerca: habrá que mover los ojos y la cabeza.";
  }

  const EXTRAS = [
    { id: "dv", n: "Dolby Vision", d: "Un formato HDR que usan Netflix, Disney+ y Apple TV. Ningún Samsung lo acepta.", ok: p => p.dv },
    { id: "h4", n: "Tres o más entradas rápidas", d: "Para dos consolas y una barra de sonido sin desconectar nada.", ok: p => p.h21 >= 3 },
    { id: "nuevo", n: "Solo modelos de 2026", d: "Deja fuera los de 2025 que siguen a la venta.", ok: p => p.ano === 2026 },
    { id: "arte", n: "Que muestre cuadros apagado", d: "Diseño de marco y pantalla mate.", ok: p => !!p.arte }
  ];
  const cuesta = (p, s) => p.tam[s][1] ?? p.tam[s][0];

  function condiciones(r) {
    const c = [];
    if (r.precio !== "libre") c.push({ id: "precio", t: `Hasta ${usd(r.precio)}`, sin: { precio: "libre" }, ok: (p, s) => cuesta(p, s) <= +r.precio });
    if (r.tam !== "auto") c.push({ id: "tam", t: `Que sea de unas ${r.tam} pulgadas`, sin: { tam: "auto" }, ok: (p, s) => clase(s) === r.tam });
    if (r.ancho) c.push({ id: "ancho", t: `Que quepa en ${r.ancho} cm`, sin: { ancho: 0 }, ok: (p, s) => anchoCm(s) <= r.ancho });
    for (const x of EXTRAS) if (r.extra.includes(x.id)) c.push({ id: x.id, t: x.n, sin: { extra: r.extra.filter(e => e !== x.id) }, ok: x.ok });
    return c;
  }

  /* Cuánto pesa cada cosa según la luz, el uso y dónde se sientan */
  function pesos(r) {
    const w = { negro: 2, brillo: 1, refl: 1, lat: .6, juego: .2, mov: .6 };
    const mas = o => { for (const k in o) w[k] = Math.max(0, w[k] + o[k]); };
    mas({ oscura: { negro: 3, brillo: -.6, refl: -.8 }, lampara: { negro: 1, refl: .8 }, clara: { brillo: 2.5, refl: 2 }, frente: { brillo: 2.5, refl: 5 } }[r.luz]);
    const U = { cine: { negro: 2 }, series: { negro: .5 }, deportes: { mov: 2, lat: .8, brillo: .8 }, juegos: { juego: 4, mov: 1.5 }, noticias: { brillo: .5, refl: .5 } };
    r.uso.forEach(u => mas(U[u]));
    if (r.lado) mas({ lat: 4 });
    return w;
  }
  function calidad(p, r) {
    const w = pesos(r); let s = 0, t = 0;
    for (const k in w) { s += w[k] * (p[k] - 1) / 4; t += w[k]; }
    return s / t - (p.panel === "oled" && r.uso.includes("noticias") ? .05 : 0);
  }
  function encaje(s, r) {
    const g = angulo(s, r.d), m = r.tam === "auto" ? meta(r) : angulo(r.tam, r.d);
    return Math.max(0, 1 - Math.abs(g - m) / m * (g > m ? 1.7 : 1.35));
  }
  const total = (p, s, r) => .5 * calidad(p, r) + .32 * encaje(s, r) + .18 * (1 - Math.min(1, cuesta(p, s) / (r.precio === "libre" ? 5000 : +r.precio * 1.5)));

  /* Para cada modelo, su mejor tamaño entre los que cumplen */
  function mejores(c, r) {
    return T.map(p => Object.keys(p.tam).map(Number).filter(s => c.every(x => x.ok(p, s))).map(s => ({ p, s, v: total(p, s, r) })).sort((a, b) => b.v - a.v)[0]).filter(Boolean).sort((a, b) => b.v - a.v);
  }
  /* ¿Hay algún televisor de tamaño recomendado que cumpla con todo lo pedido? */
  const hayEnZona = r => { const c = condiciones(r); return T.some(p => Object.keys(p.tam).some(s => enZona(+s, r.d) && c.every(x => x.ok(p, +s)))); };
  function elegir(r) {
    const c = condiciones(r), si = mejores(c, r), res = { total: si.length, picks: [], cambios: [] };
    if (si.length) {
      /* Con el tamaño en automático, la primera opción sale solo de la zona recomendada, si hay alguna */
      const a = (r.tam === "auto" && mejores([...c, { ok: (p, s) => enZona(s, r.d) }], r)[0]) || si[0]; res.picks.push({ rol: "El que más se ajusta", ...a });
      /* Las alternativas no pueden quedar mucho más chicas que la primera opción */
      const digno = x => encaje(x.s, r) >= encaje(a.s, r) * .72, cerca = si.filter(digno);
      const otra = cerca.find(x => x.p.panel !== a.p.panel && x.v > a.v * .78) || cerca.find(x => x.p.marca !== a.p.marca) || si.find(x => x.p !== a.p);
      if (otra) res.picks.push({ rol: otra.p.panel !== a.p.panel ? "Otra tecnología" : otra.p.marca !== a.p.marca ? "Otra marca" : "Segunda opción", ...otra });
      const usados = res.picks.map(x => x.p), min = Math.min(...res.picks.map(x => cuesta(x.p, x.s)));
      const todos = T.filter(p => !usados.includes(p)).flatMap(p => Object.keys(p.tam).map(s => ({ p, s: +s, v: total(p, +s, r) }))).filter(x => c.every(y => y.ok(x.p, x.s)) && digno(x)).sort((x, y) => y.v - x.v);
      const barata = todos.find(x => cuesta(x.p, x.s) <= min * .85), otro = todos[0];
      if (barata) res.picks.push({ rol: "Para gastar menos", ...barata }); else if (otro) res.picks.push({ rol: "Tercera opción", ...otro });
    } else {
      res.cambios = c.map(x => ({ t: x.t, sin: x.sin, n: mejores(c.filter(y => y !== x), r).length })).filter(o => o.n).sort((a, b) => b.n - a.n);
      const todo = T.flatMap(p => Object.keys(p.tam).map(s => ({ p, s: +s, falla: c.filter(x => !x.ok(p, +s)).map(x => x.t), v: total(p, +s, r) })));
      const m = Math.min(...todo.map(x => x.falla.length));
      todo.filter(x => x.falla.length === m).sort((a, b) => b.v - a.v).forEach(x => { if (res.picks.length < 2 && !res.picks.some(y => y.p === x.p)) res.picks.push({ rol: "Lo más cercano", ...x }); });
    }
    return res;
  }

  function razones(p, s, r) {
    const z = [p.bien], g = Math.round(angulo(s, r.d));
    z.push(`${s} pulgadas a ${metros(r.d)} llenan ${g}° de su vista. ${angulo(s, r.d) < 28 ? "Queda por debajo de los 30° recomendados" + (hayEnZona(r) ? ": es más chico que lo ideal." : ", pero es lo que cabe en sus condiciones.") : enZona(s, r.d) ? "Está en la zona recomendada." : "Pasa de los 40° del cine: se siente muy grande."}`);
    if (r.luz === "oscura" && p.negro >= 4.8) z.push("A oscuras, el negro se apaga por completo.");
    if ((r.luz === "clara" || r.luz === "frente") && p.refl >= 4) z.push("Controla bien los reflejos, justo lo que pide un cuarto con ventana.");
    if (r.uso.includes("juegos") && p.h21 >= 2) z.push(`${p.h21} entradas para consola a 4K y 120 Hz${p.hz > 120 ? `, y hasta ${p.hz} Hz desde un PC compatible` : ""}.`);
    if (r.uso.includes("deportes") && p.mov >= 4.4) z.push("Responde rápido: la pelota deja poca estela.");
    if (r.lado && p.lat >= 4.4) z.push("Se ve casi igual desde los asientos de los lados.");
    return z;
  }
  function peros(p, s, r) {
    const z = [...p.ojo];
    if (r.luz === "frente" && p.refl < 3) z.unshift("Con la ventana frente a la pantalla van a ver el reflejo. Hará falta una cortina.");
    else if (r.luz === "oscura" && p.negro < 2.6) z.unshift("A oscuras notarán el negro gris.");
    if (r.lado && p.lat < 2.7) z.push("Desde los lados pierde color y contraste.");
    if (r.uso.includes("juegos") && p.h21 === 0) z.unshift("Las consolas actuales se quedan en 60 Hz en 4K.");
    if (r.uso.includes("noticias") && p.panel === "oled") z.push("Un logo fijo muchas horas al día puede dejar marca en un OLED. Alternen contenidos.");
    if (p.tam[s][1] == null) z.push("No encontramos un precio reciente: el que aparece es el de lista.");
    return [...new Set(z)];
  }
  window.MOTOR = { hayEnZona, angulo, pulgadas, anchoCm, clase, TAMANOS, meta, sugerido, tamano, lectura, EXTRAS, elegir, razones, peros, cuesta, usd, metros, pies, paneles: P, tele: id => T.find(p => p.id === id) };
})();

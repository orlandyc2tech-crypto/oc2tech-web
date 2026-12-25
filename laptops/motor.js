/* Reglas del selector: qué laptop cumple, cómo se ordenan y por qué. No toca la pantalla. */
(function () {
  const L = window.LAP.laptops;
  const TOPE = { 400: 400, 600: 600, 900: 900, 1300: 1300, libre: Infinity };
  const usd = n => "$" + Math.round(n).toLocaleString("en-US");
  const horas = h => { const m = Math.round(h * 60); return `${Math.floor(m / 60)} h${m % 60 ? ` ${String(m % 60).padStart(2, "0")} min` : ""}`; };
  const kg = p => Math.round(p.lb * 45.359) / 100;
  const ampliable = p => p.slots > 0;

  /* Mínimos por uso. Son criterios de OC²Tech y la página los enseña. RAM según el sistema. */
  const MIN = {
    estudio: { n: "estudiar", ram: { Windows: 16, macOS: 8, ChromeOS: 8 }, ssd: { Windows: 256, macOS: 256, ChromeOS: 128 }, perf: 2 },
    oficina: { n: "trabajar en oficina", ram: { Windows: 16, macOS: 16, ChromeOS: 8 }, ssd: { Windows: 256, macOS: 256, ChromeOS: 128 }, perf: 2 },
    programar: { n: "programar", ram: { Windows: 16, macOS: 16 }, ssd: { Windows: 512, macOS: 512 }, perf: 3 },
    video: { n: "editar video", ram: { Windows: 16, macOS: 16 }, ssd: { Windows: 512, macOS: 512 }, perf: 4, nits: 300 },
    juegos: { n: "jugar", ram: { Windows: 16 }, ssd: { Windows: 512 }, perf: 3, gpu: 1 },
    mayor: { n: "una persona mayor", ram: { Windows: 16, macOS: 8, ChromeOS: 8 }, ssd: { Windows: 256, macOS: 256, ChromeOS: 128 }, perf: 2, nits: 300 }
  };
  const MOCHILA = { kg: 1.8, h: 8, kgJuegos: 2 };

  function cumpleUso(p, uso) {
    const m = MIN[uso];
    return p.so in m.ram && p.ram >= m.ram[p.so] && p.ssd >= m.ssd[p.so] && p.perf >= m.perf && (!m.nits || p.nits >= m.nits) && (!m.gpu || p.gpu >= m.gpu);
  }
  /* El mínimo del uso, en palabras. so = sistema elegido o "libre" */
  function textoMin(uso, so) {
    const m = MIN[uso], ss = so !== "libre" && so in m.ram ? [so] : Object.keys(m.ram), grupos = {};
    ss.forEach(s => { const k = `${m.ram[s]} GB de RAM y ${m.ssd[s]} GB de espacio`; (grupos[k] = grupos[k] || []).push(s); });
    let t = Object.entries(grupos).map(([k, s]) => `${k}${Object.keys(m.ram).length > 1 ? ` en ${s.join(" y ")}` : ""}`).join("; ");
    if (m.gpu) t += ", con una tarjeta gráfica dedicada RTX 5050 o superior";
    if (uso === "video") t += ", procesador de nivel 4 (por ejemplo, un Ryzen 7 250 o un Core Ultra 7 355) o más";
    if (uso === "programar") t += ", procesador de nivel 3 (por ejemplo, un Snapdragon X o un Ryzen AI 5 430) o más";
    if (m.nits) t += ` y pantalla de ${m.nits} nits medidos o más`;
    return t + ".";
  }

  const EXTRAS = [
    { id: "tactil", n: "Pantalla táctil", d: "Para tocar o firmar en la pantalla.", cambio: "Renunciar a la pantalla táctil", ok: p => p.tactil },
    { id: "lector", n: "Lector de tarjetas", d: "SD o microSD, para cámaras y drones.", cambio: "Renunciar al lector de tarjetas", ok: p => !!p.lector },
    { id: "numerico", n: "Teclado numérico", d: "Para cuentas y facturas.", cambio: "Renunciar al teclado numérico", ok: p => p.num },
    { id: "ram", n: "RAM que se amplía", d: "Con ranura, no soldada.", cambio: "Renunciar a la RAM ampliable", ok: ampliable }
  ];

  /* Condiciones obligatorias según las respuestas. "sin" es la respuesta que la quita. */
  function condiciones(r) {
    const c = [{ id: "uso", t: `Lo mínimo para ${MIN[r.uso].n}`, fija: true, ok: p => cumpleUso(p, r.uso) }];
    if (r.precio !== "libre") c.push({ id: "precio", t: `Precio visto hasta ${usd(TOPE[r.precio])}`, cambio: "Subir el presupuesto", sin: { precio: "libre" }, ok: p => p.visto.p <= TOPE[r.precio] });
    if (r.so !== "libre") c.push({ id: "so", t: `Que use ${r.so}`, cambio: "Aceptar otro sistema", sin: { so: "libre" }, ok: p => p.so === r.so });
    if (r.donde === "mochila") c.push(r.uso === "juegos"
      ? { id: "donde", t: `Que pese ${MOCHILA.kgJuegos} kg o menos`, cambio: "Usarla siempre en la mesa", sin: { donde: "mesa" }, ok: p => kg(p) <= MOCHILA.kgJuegos }
      : { id: "donde", t: `Que pese ${MOCHILA.kg} kg o menos y pase de ${MOCHILA.h} horas en una prueba de batería`, cambio: "Usarla siempre en la mesa", sin: { donde: "mesa" }, ok: p => kg(p) <= MOCHILA.kg && p.h !== null && p.h >= MOCHILA.h });
    for (const x of EXTRAS) if (r.extra.includes(x.id)) c.push({ id: x.id, t: x.n, cambio: x.cambio, sin: { extra: r.extra.filter(e => e !== x.id) }, ok: x.ok });
    return c;
  }

  /* Cuánto pesa cada cosa al ordenar las que ya cumplen todo */
  function pesos(r) {
    const w = { perf: 2, gpu: 0, bat: 1.5, peso: .5, luz: 1, ahorro: 2.5, ram: 1, ssd: .5, tam: .5, ampl: .3 };
    const mas = o => { for (const k in o) w[k] += o[k]; };
    mas({ estudio: { bat: 1.5, peso: 1, ahorro: 1.5 }, oficina: { tam: .5, bat: .5 }, programar: { perf: 2.5, ram: 1.5, ssd: .5 }, video: { perf: 3, luz: 1.5, ram: 1, ssd: 1 }, juegos: { gpu: 5, perf: 1, bat: -1.5, ampl: .7 }, mayor: { ahorro: 2, luz: 1.5, tam: 2, perf: -1.2 } }[r.uso]);
    mas(r.donde === "mochila" ? { bat: 3, peso: 2.5, luz: .5, tam: -.5 } : { bat: -.5, tam: 1 });
    return w;
  }
  const lim = x => Math.max(0, Math.min(1, x));
  function puntos(p, r) {
    const w = pesos(r), tope = r.precio === "libre" ? 2000 : TOPE[r.precio];
    const basta = ["estudio", "oficina", "mayor"].includes(r.uso) ? 3.5 : 5; /* en tareas ligeras, más potencia no suma */
    const v = { perf: Math.min(1, p.perf / basta), gpu: p.gpu / 3, bat: p.h === null ? .1 : lim((p.h - 4) / 14), peso: lim((2.4 - kg(p)) / 1.4), luz: p.nits === null ? .1 : lim((p.nits - 200) / 300), ahorro: lim(1 - .75 * p.visto.p / tope), ram: lim(p.ram / 32), ssd: lim(p.ssd / 1024), tam: lim((p.pulg - 12) / 4), ampl: ampliable(p) ? 1 : 0 };
    let s = 0, t = 0;
    for (const k in w) { const x = Math.max(0, w[k]); s += x * v[k]; t += x; }
    return s / t;
  }

  /* Razones que salen de las respuestas y de la ficha */
  function razones(p, r) {
    const z = [p.bien];
    if (r.uso === "juegos") z.push(`Tarjeta gráfica ${p.gpuT}.`);
    /* La primera razón ya puede decir el peso o la batería: no se repite */
    const dura = p.h !== null && !/batería/.test(p.bien) && (p.h >= 8) ? `duró ${horas(p.h)} en la prueba de batería de ${p.prueba.m}` : "", pesa = r.donde === "mochila" && !/ kg/.test(p.bien) ? `pesa ${kg(p)} kg` : "";
    const f = [pesa, dura].filter(Boolean).join(" y "); if (f) z.push(f[0].toUpperCase() + f.slice(1) + ".");
    if (r.uso === "mayor" || r.uso === "video") z.push(`Pantalla de ${p.pulg} pulgadas con ${p.nits} nits medidos.`);
    if (["programar", "video", "oficina"].includes(r.uso)) z.push(`${p.ram} GB de RAM y ${gb(p.ssd)} de espacio, con ${p.cpu}.`);
    if (r.extra.includes("ram")) z.push(`Memoria: ${p.ramT}.`);
    if (r.extra.includes("lector")) z.push(`Trae lector ${p.lector}.`);
    if (r.precio !== "libre" && TOPE[r.precio] - p.visto.p >= 50) z.push(`Queda ${usd(TOPE[r.precio] - p.visto.p)} por debajo de su tope.`);
    return [...new Set(z)];
  }
  const gb = n => n >= 1024 ? n / 1024 + " TB" : n + " GB";

  /* Puntos débiles de la ficha más los que chocan con lo pedido */
  function peros(p, r) {
    const z = [...p.ojo];
    if (p.ram <= 8 && !ampliable(p)) z.unshift(`Los ${p.ram} GB de RAM van soldados: no se pueden ampliar nunca.`);
    else if (r && r.extra.includes("ram") === false && !ampliable(p) && r.uso === "programar") z.push(`Los ${p.ram} GB de RAM van soldados. Si usan máquinas virtuales, compren desde el inicio la versión con más.`);
    if (r && r.uso === "juegos") z.push("Para jugar hay que tenerla enchufada: con batería baja la potencia.");
    if (p.h === null) z.push("No encontramos una prueba de batería en horas: sin dato.");
    if (p.nota) z.push(p.nota);
    return z;
  }

  function elegir(r) {
    const c = condiciones(r), si = L.filter(p => c.every(x => x.ok(p))).map(p => ({ p, s: puntos(p, r) })).sort((a, b) => b.s - a.s || a.p.visto.p - b.p.visto.p);
    const res = { total: si.length, picks: [], cambios: [], usada: false, imposible: "" };
    if (si.length) {
      const uno = si[0].p, u = [uno]; res.picks.push({ rol: "La que más les conviene", p: uno });
      const otra = si.find(x => x.p.marca !== uno.marca) || si[1];
      if (otra) { u.push(otra.p); res.picks.push({ rol: otra.p.marca !== uno.marca ? "Otra marca" : "Segunda opción", p: otra.p }); }
      const barata = si.find(x => !u.includes(x.p) && x.p.visto.p <= Math.min(...u.map(q => q.visto.p)) - 40), mas = barata || si.find(x => !u.includes(x.p));
      if (mas) res.picks.push({ rol: barata ? "Para gastar menos" : "Tercera opción", p: mas.p });
      return res;
    }
    /* Nada cumple: qué respuesta conviene cambiar. Primero una sola; si no alcanza, dos. */
    const q = c.filter(x => !x.fija), sin = f => L.filter(p => c.every(y => f.includes(y) || y.ok(p)));
    const opcion = f => { const l = sin(f); if (!l.length) return null; const m = l.reduce((a, b) => a.visto.p < b.visto.p ? a : b), pr = f.some(x => x.id === "precio");
      const sig = pr ? Object.keys(TOPE).filter(k => k !== "libre").map(Number).sort((a, b) => a - b).find(k => k >= m.visto.p) : 0;
      let ex = null; const cam = {}; f.forEach(x => { if (x.sin.extra) ex = (ex || r.extra).filter(e => e !== x.id); else Object.assign(cam, x.id === "precio" ? { precio: sig ? String(sig) : "libre" } : x.sin); }); if (ex) cam.extra = ex;
      return { t: f.map(x => x.id === "precio" ? (sig ? `Subir el presupuesto a ${usd(sig)}` : "Quitar el tope de precio") : x.cambio).map((t, i) => i ? t[0].toLowerCase() + t.slice(1) : t).join(" y "), desde: m, sin: cam, dos: f.length > 1, pr }; };
    let l = q.map(x => opcion([x])).filter(Boolean);
    if (!l.length) { for (let i = 0; i < q.length; i++) for (let j = i + 1; j < q.length; j++) l.push(opcion([q[i], q[j]])); l = l.filter(Boolean); }
    if (!l.length) { const o = opcion(q); if (o) l = [o]; }
    res.cambios = l.map(o => ({ ...o, n: elegir({ ...r, ...o.sin }).total })).sort((a, b) => b.n - a.n).slice(0, 4);
    if (r.so !== "libre" && !(r.so in MIN[r.uso].ram)) res.imposible = `Para ${MIN[r.uso].n} no recomendamos ${r.so}: ${r.uso === "juegos" ? "los juegos de PC piden Windows y una tarjeta gráfica dedicada" : "los programas principales de ese trabajo son para Windows o macOS"}.`;
    else res.usada = r.precio !== "libre";
    return res;
  }

  window.MOTOR = { MIN, MOCHILA, EXTRAS, TOPE, elegir, condiciones, cumpleUso, textoMin, puntos, razones, peros, horas, usd, kg, gb, ampliable, lap: id => L.find(p => p.id === id) };
})();

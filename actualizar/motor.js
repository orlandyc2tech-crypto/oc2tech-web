/* Motor de "¿Qué actualizo primero?". No toca la pantalla: recibe las respuestas
   y devuelve el estado de cada pieza, el límite del equipo y las mejoras ordenadas. */
(function () {
  const A = window.ACT, CAT = window.OC2.piezas;
  const de = (l, id) => l.find(x => x.id === id);
  const RES = ["1080p", "1440p", "4K"];
  const USOS = {
    juegos:   { n: "Jugar", pesos: { fps: 4, mem: 1.8, fluidez: 1.2, espacio: .4, soporte: .3 }, ram: [16, 32] },
    stream:   { n: "Jugar y transmitir", pesos: { fps: 3, multi: 1, mem: 1.6, fluidez: 1, espacio: .4, soporte: .3 }, ram: [32, 32], multi: 24 },
    personal: { n: "Uso personal y estudio", pesos: { agil: 1.2, mem: 1.5, fluidez: 2, espacio: .3, soporte: .6 }, ram: [16, 16] },
    negocio:  { n: "Negocio y oficina", pesos: { agil: 1.2, mem: 1.5, fluidez: 2, espacio: .3, soporte: 1 }, ram: [16, 16] },
    creacion: { n: "Crear contenido", pesos: { multi: 2, acel: 1.6, mem: 2, fluidez: 1.3, espacio: .6, soporte: .3 }, ram: [32, 32], multi: 40, acel: [60, 8] },
    codigo:   { n: "Programar", pesos: { multi: 2.4, mem: 2.4, fluidez: 1.6, espacio: .3, soporte: .4 }, ram: [32, 32], multi: 35 },
    ia:       { n: "IA local", pesos: { acel: 4, mem: 1.5, multi: .3, fluidez: .8, espacio: .5, soporte: .3 }, ram: [32, 64], multi: 20, acel: [100, 16] },
    cad:      { n: "3D, CAD y render", pesos: { acel: 2, multi: 2, mem: 1.6, fluidez: 1, espacio: .4, soporte: .3 }, ram: [32, 64], multi: 45, acel: [90, 12] }
  };
  /* Lo que más molesta sube el peso de la parte que lo causa */
  const MOLESTA = {
    arranque: { n: "Tarda en encender o abrir programas", d: { fluidez: 1.5 } },
    pestanas: { n: "Se frena con muchas cosas abiertas", d: { mem: 1.5 } },
    fps:      { n: "Los juegos van lentos", d: { fps: 1.5 }, uso: ["juegos", "stream"] },
    tirones:  { n: "Los juegos dan tirones", d: { fps: .7, mem: .9 }, uso: ["juegos", "stream"] },
    exportar: { n: "Exportar, compilar o renderizar tarda", d: { multi: 1.2, acel: .5 }, uso: ["creacion", "codigo", "cad", "stream", "ia"] },
    espacio:  { n: "Me quedo sin espacio", d: { espacio: 1.6 } },
    apaga:    { n: "Se apaga o se reinicia solo", d: {} },
    calor:    { n: "Hace mucho ruido o se calienta", d: {} }
  };
  const UMBRAL = .04;

  const precioDe = (id, propios) => {
    if (propios && propios[id] > 0) return { bajo: propios[id], alto: propios[id], medio: propios[id], propio: 1 };
    const p = A.precios[id];
    return p ? { bajo: p[0], alto: p[1], medio: (p[0] + p[1]) / 2, fecha: p[2], fuente: p[3], est: p[4] } : null;
  };

  /* Pieza por id, busque donde busque: catálogo del armador o piezas propias */
  function pieza(id) {
    for (const k in A.extra) { const p = de(A.extra[k], id); if (p) return { ...p, cat: k }; }
    for (const k in CAT) { const p = de(CAT[k], id); if (p) return { ...p, cat: k }; }
    return null;
  }

  /* Respuestas -> equipo */
  function equipo(r) {
    const lap = r.tipo === "laptop";
    const c = lap ? de(A.laptops, r.lap) : de(A.cpus, r.cpu);
    const tipos = lap ? c.ram : A.socket[c.s].ram;
    const g = lap ? (r.lapgpu === "si" ? { id: "lap", n: "Gráfica dedicada de la laptop", f: [45, 30, 12], v: 6, w: 0 } : null) : de(A.gpus, r.gpu);
    return {
      tipo: r.tipo, lap, cpu: c, gpu: g || igpu(c), tieneGpu: !!g,
      gb: +r.ram, mod: +r.ram <= 4 ? "1" : r.mod, tram: tipos.includes(r.tram) ? r.tram : tipos[0],
      disco: r.disco, lleno: r.lleno === "si",
      w: r.fuente === "?" ? null : +r.fuente, edad: r.edad, chip: r.chip
    };
  }
  const igpu = c => ({ id: "igpu", n: "Gráficos integrados", f: [c.ig || 5, (c.ig || 5) * .62, (c.ig || 5) * .3], v: 0, w: 0, mk: "" });

  /* Cuadros por segundo que permite cada parte, en juegos exigentes y calidad ultra.
     Para el procesador: 2 cuadros por punto de índice. Se contrastó con el 5800X3D (145 en
     Tom's Hardware), el 7700K (78 en TechSpot) y la RTX 5090 a 1080p (204 en Tom's Hardware). */
  function limites(E, r, comp) {
    const i = RES.indexOf(r.res);
    let cpu = E.cpu.g * (comp ? 3 : 2), gpu = E.gpu.f[i] * (comp ? 3 : 1);
    if (E.mod === "1") cpu *= .88;
    if (E.gb < 16 && !comp) cpu *= .9;
    if (E.gpu.x8 && E.gpu.v <= 8 && E.cpu.pcie <= 3) gpu *= E.cpu.pcie < 3 ? .8 : .9;
    const fps = Math.pow(Math.pow(cpu, -6) + Math.pow(gpu, -6), -1 / 6);
    return { cpu, gpu, fps };
  }
  const meta = (r, comp) => comp ? +r.hz : { 60: 60, 144: 90, 240: 120 }[r.hz];

  /* Qué frena en cada tipo de juego que marcaron. El panel, el estado de las piezas y los
     textos salen de aquí: si algo dice por su cuenta qué frena, acaba contradiciendo al resto.
     frena: "nada" si las dos piezas llegan al objetivo; "ambos" si no llegan y van a la par. */
  const LLEGA = .95;
  function frenos(E, r) {
    if (!USOS[r.uso].pesos.fps) return [];
    return (r.juego === "ambos" ? [false, true] : [r.juego === "competitivos"]).map(comp => {
      const L = limites(E, r, comp), m = meta(r, comp), c = L.cpu >= m * LLEGA, g = L.gpu >= m * LLEGA;
      const frena = c && g ? "nada" : c ? "gpu" : g ? "cpu" : Math.abs(L.cpu - L.gpu) / Math.max(L.cpu, L.gpu) < .12 ? "ambos" : L.cpu < L.gpu ? "cpu" : "gpu";
      return { ...L, comp, meta: m, frena, justo: frena === "nada" && L.fps < m * LLEGA };
    });
  }
  const FRENA = { cpu: "frena el procesador", gpu: "frena la gráfica", ambos: "frenan por igual el procesador y la gráfica", nada: "nada frena por debajo del objetivo" };
  /* Una frase con lo que frena. Por ejemplo: "en juegos exigentes frena la gráfica; en competitivos, frena el procesador" */
  function resumen(l) {
    if (l.length === 2 && l[0].frena !== l[1].frena) return `en juegos exigentes ${FRENA[l[0].frena]}; en competitivos, ${FRENA[l[1].frena]}`;
    return `${l.length === 2 ? "en los dos tipos de juego" : "en sus juegos"} ${FRENA[l[0].frena]}`;
  }
  const mayus = t => t.replace(/^./, c => c.toUpperCase());

  const cumple = (x, m) => x < m ? .9 * x / m : .9 + .1 * Math.min(1, (x / m - 1) / .5);

  function vramOk(v, r) {
    const pide = { "1080p": 8, "1440p": 12, "4K": 16 }[r.res];
    return v >= pide ? 1 : v >= pide * .66 ? .93 : v >= pide * .5 ? .84 : .74;
  }

  /* Qué tan bien cubre el equipo cada necesidad, de 0 a 1 */
  function partes(E, r) {
    const U = USOS[r.uso], s = {};
    s.fluidez = { hdd: .08, sata: .93, nvme: 1 }[E.disco];
    const [min, ideal] = U.ram, q = E.gb / min;
    s.mem = E.gb >= ideal ? 1 : q >= 1 ? .93 : q >= .75 ? .76 : q >= .5 ? (min > 16 ? .55 : .38) : q >= .25 ? (min > 16 ? .25 : .06) : .03;
    if (E.mod === "1" && U.pesos.fps) s.mem -= .1;
    s.espacio = E.lleno ? .15 : 1;
    s.soporte = E.cpu.w11 ? 1 : .3;
    s.agil = Math.min(1, Math.pow(E.cpu.g / 30, .8));
    if (U.multi) s.multi = Math.min(1, Math.pow(E.cpu.m / U.multi, .7));
    if (U.acel) {
      const [f, v] = U.acel;
      s.acel = Math.min(1, Math.pow(E.gpu.f[0] / f, .6)) * (E.gpu.v >= v ? 1 : E.gpu.v >= v / 2 ? .75 : .5) * (r.uso !== "creacion" && E.gpu.mk !== "NVIDIA" ? .75 : 1);
    }
    if (U.pesos.fps) {
      const una = comp => cumple(limites(E, r, comp).fps, meta(r, comp)) * (comp ? 1 : vramOk(E.gpu.v, r));
      s.fps = r.juego === "pesados" ? una(false) : r.juego === "competitivos" ? una(true) : (una(false) + una(true)) / 2;
    }
    return s;
  }
  function pesos(r) {
    const w = { ...USOS[r.uso].pesos };
    for (const m of r.molesta) for (const k in (MOLESTA[m] || { d: {} }).d) if (w[k]) w[k] += MOLESTA[m].d[k];
    return w;
  }
  function nota(E, r) {
    const s = partes(E, r), w = pesos(r);
    let a = 0, t = 0;
    for (const k in w) { a += w[k] * s[k]; t += w[k]; }
    return a / t;
  }

  /* ---------- Mejoras posibles ---------- */
  const clonar = E => ({ ...E });
  const m2 = E => E.lap ? E.cpu.nvme : E.cpu.a >= 2017 && E.cpu.s !== "AM3+";

  function opcSsd(E) {
    const z = [];
    const pon = (id, disco) => z.push({ cats: ["ssd"], ids: [id], tras: { ...clonar(E), disco, lleno: false } });
    if (E.disco === "hdd") {
      if (!E.lleno) pon("sata500", "sata");
      pon("sata1t", "sata");
      if (m2(E)) { pon("nv31t", "nvme"); pon("nv32t", "nvme"); }
    } else if (E.lleno) {
      const d = E.disco;
      if (!E.lap) { pon("sata1t", d); pon("sata2t", d); }
      if (m2(E)) { pon("nv31t", E.lap ? "nvme" : d); pon("nv32t", E.lap ? "nvme" : d); } else if (E.lap) pon("sata1t", "sata");
    }
    return z;
  }
  const KITS = { DDR3: ["k16d3"], DDR4: ["vulcan16d4", "lpx32d4", "k64d4"], DDR5: ["fury16d5", "flare32d5", "veng64d5"] };
  const LAPK = { DDR3: ["s16d3"], DDR4: ["s16d4", "s32d4"], DDR5: ["s16d5", "s32d5"] };
  function opcRam(E) {
    const z = [];
    if (E.lap) {
      for (const id of LAPK[E.tram]) if (pieza(id).gb > E.gb) z.push({ cats: ["ram"], ids: [id], tras: { ...clonar(E), gb: pieza(id).gb, mod: "2" } });
      return z;
    }
    if (E.mod === "1") {
      const par = { DDR4: { 8: "m8d4", 16: "m16d4" }, DDR5: { 16: "m16d5" } }[E.tram];
      if (par && par[E.gb]) z.push({ cats: ["ram"], ids: [par[E.gb]], suma: 1, tras: { ...clonar(E), gb: E.gb * 2, mod: "2" } });
    }
    for (const id of KITS[E.tram]) if (pieza(id).gb > E.gb) z.push({ cats: ["ram"], ids: [id], tras: { ...clonar(E), gb: pieza(id).gb, mod: "2" } });
    return z;
  }
  const FUENTES = [["rm750e", 750], ["rm850e", 850], ["rm1000e", 1000]];
  function opcGpu(E, r) {
    if (E.lap) return [];
    const z = [], base = E.gpu.f[0];
    for (const g of [...A.extra.gpu, ...CAT.gpu]) {
      const d = de(A.gpus, g.id);
      if (!d || !A.precios[g.id] || d.f[0] <= base * 1.2) continue;
      if (E.tipo === "slim" && g.id !== "rtx3050lp") continue;
      if (E.tipo === "marca" && g.w > 75 && !(E.w >= g.psu)) continue;
      const ids = [g.id]; let motivo = "";
      if (E.tipo === "torre" && g.w > 75) {
        motivo = E.w === null ? "duda" : E.w < g.psu ? "corta" : E.edad === "vieja" ? "vieja" : "";
        if (motivo) ids.push(FUENTES.find(f => f[1] >= g.psu)[0]);
      }
      const tras = { ...clonar(E), gpu: d, tieneGpu: true };
      if (ids[1]) { tras.w = pieza(ids[1]).w; tras.edad = "nueva"; }
      z.push({ cats: ids[1] ? ["gpu", "fuente"] : ["gpu"], ids, motivo, tras });
    }
    return z;
  }
  function opcCpu(E) {
    if (E.lap || E.tipo === "slim") return [];
    const z = [];
    for (const p of [...A.extra.cpu, ...CAT.cpu]) {
      const d = de(A.cpus, p.id);
      if (p.socket !== E.cpu.s || !d || !A.precios[p.id] || (d.g <= E.cpu.g * 1.08 && d.m <= E.cpu.m * 1.15)) continue;
      if (!E.tieneGpu && !d.ig) continue;
      if (E.chip === "A320" && p.id === "r75800x3d") continue;
      if (E.tipo === "marca" && p.w > 100) continue;
      const ids = [p.id];
      if (p.stock !== 1 && p.w > 80) ids.push("pa120se");
      z.push({ cats: ids[1] ? ["cpu", "disipador"] : ["cpu"], ids, tras: { ...clonar(E), cpu: d, gpu: E.tieneGpu ? E.gpu : igpu(d) } });
    }
    return z;
  }
  function opcBase(E, r) {
    if (E.tipo !== "torre" || E.cpu.s === "AM5") return [];
    const z = [], pesado = ["creacion", "cad", "codigo", "ia", "stream"].includes(r.uso);
    for (const id of ["r59600x", "r79700x", "r79800x3d", ...(pesado ? ["r99900x"] : [])]) {
      const d = de(A.cpus, id);
      if (d.g <= E.cpu.g * 1.2 && d.m <= E.cpu.m * 1.3) continue;
      const rams = E.tram === "DDR5" && E.gb >= 16 ? [null] : KITS.DDR5.filter(k => pieza(k).gb >= Math.min(E.gb, 32));
      for (const k of rams) z.push({ cats: ["cpu", "placa", ...(k ? ["ram"] : []), "disipador"], base: 1, ids: [id, "b650mhdv", ...(k ? [k] : []), "pa120se"],
        tras: { ...clonar(E), cpu: d, chip: "B650", tram: "DDR5", gb: k ? pieza(k).gb : E.gb, mod: "2", gpu: E.tieneGpu ? E.gpu : igpu(d) } });
    }
    return z;
  }

  function costo(ids, propios) {
    const t = { bajo: 0, alto: 0, medio: 0, est: 0 };
    for (const id of ids) { const p = precioDe(id, propios); t.bajo += p.bajo; t.alto += p.alto; t.medio += p.medio; if (p.est) t.est = 1; }
    return t;
  }
  function opciones(E, r) {
    const n0 = nota(E, r), ssd = opcSsd(E), ram = opcRam(E), gpu = USOS[r.uso].pesos.fps || USOS[r.uso].pesos.acel ? opcGpu(E, r) : [], cpu = opcCpu(E), base = opcBase(E, r);
    const z = [...ssd, ...ram, ...gpu, ...cpu, ...base];
    /* Procesador y gráfica juntos, por si cada uno por separado queda frenado por el otro */
    if (gpu.length) for (const c of [...cpu, ...base]) for (const g of gpu)
      z.push({ cats: [...new Set([...c.cats, ...g.cats])], ids: [...c.ids, ...g.ids], base: c.base, motivo: g.motivo, doble: 1, tras: { ...c.tras, gpu: g.tras.gpu, tieneGpu: true, w: g.tras.w, edad: g.tras.edad } });
    for (const o of z) {
      o.clave = o.ids.join("+");
      o.costo = costo(o.ids, r.precios);
      o.gana = nota(o.tras, r) - n0;
      /* Un disco duro como disco principal o muy poca RAM frenan todo lo demás */
      const urge = (o.cats[0] === "ssd" && E.disco === "hdd") ? 1.7 : (o.cats[0] === "ram" && E.gb <= 8 && !o.base) ? 1.4 : 1;
      o.valor = o.gana * urge * (o.doble ? .9 : 1) / Math.pow(o.costo.medio + 90, .55);
    }
    return z.filter(o => o.gana > .004).sort((a, b) => b.valor - a.valor);
  }
  const vale = o => o.gana >= UMBRAL;

  /* ---------- Resultado ---------- */
  function analizar(r) {
    const E = equipo(r), tope = +r.presup, lista = opciones(E, r), pasos = [];
    let e = E, queda = tope;
    /* No se vuelve a cambiar una pieza que se acaba de comprar */
    const ya = new Set(), libre = o => !o.cats.some(c => ya.has(c) && c !== "fuente" && c !== "disipador");
    for (let i = 0; i < 3; i++) {
      const o = (i ? opciones(e, r) : lista).find(o => vale(o) && libre(o) && o.costo.medio <= queda);
      if (!o) break;
      o.antes = e; o.previos = i > 0; o.rival = rival(o, i ? opciones(e, r) : lista, queda, ya); pasos.push(o); e = o.tras; queda -= o.costo.medio; o.cats.forEach(c => ya.add(c));
    }
    const resto = opciones(e, r).filter(o => vale(o) && libre(o) && (!pasos.length || o.costo.medio <= Math.max(tope, 600) * 1.5));
    const luego = resto[0] ? { ...resto[0], antes: e, previos: pasos.length > 0, rival: rival(resto[0], resto, Infinity, ya) } : null;
    const mejor = pasos[0] || null;
    return {
      E, nota: Math.round(nota(E, r) * 100), notaTras: Math.round(nota(e, r) * 100), pasos, luego, queda, final: e,
      veredicto: mejor ? "mejora" : luego ? "ahorrar" : "nada",
      alternativas: mejor || luego ? alternativas(lista, mejor || luego) : [],
      estados: estados(E, r), frenos: frenos(E, r),
      gratis: gratis(E, r), avisos: E.lap ? [] : baseVieja(E, r)
    };
  }
  /* Si se recomienda el procesador, qué pasa con la gráfica, y al revés. Sirve para explicar
     por qué no se empieza por la otra. */
  function rival(o, lista, queda, ya) {
    const k = o.cats[0] === "cpu" ? "gpu" : o.cats[0] === "gpu" ? "cpu" : "";
    if (!k || o.doble) return null;
    if (ya.has(k)) return { ya: 1 };
    const m = lista.filter(x => x.cats[0] === k && !x.doble && vale(x));
    if (!m.length) return { nada: 1 };
    const barata = m.reduce((a, x) => x.costo.medio < a.costo.medio ? x : a);
    return barata.costo.medio <= queda ? { cabe: 1 } : { desde: barata.costo.medio, con: barata.base ? ", con su placa," : barata.cats.includes("fuente") ? ", con la fuente que pide," : "" };
  }
  function alternativas(lista, o) {
    const m = lista.filter(x => x.cats[0] === o.cats[0] && !!x.base === !!o.base && !!x.doble === !!o.doble && x.clave !== o.clave && vale(x));
    const menos = m.filter(x => x.costo.medio < o.costo.medio * .93)[0];
    const mas = m.filter(x => x.costo.medio > o.costo.medio * 1.07 && x.gana > o.gana * 1.04)[0];
    return [menos && { ...menos, rol: "Gastar menos" }, mas && { ...mas, rol: "Llegar más lejos" }].filter(Boolean);
  }

  /* Color y explicación de cada pieza. nivel: mal, regular, bien, duda */
  function estados(E, r) {
    const s = partes(E, r), U = USOS[r.uso], z = {}, di = (c, nivel, t) => { z[c] = { nivel, t }; };
    const sal = E.lap ? "" : A.socket[E.cpu.s].fut;
    const juega = !!U.pesos.fps, F = frenos(E, r);
    const semaforo = (v, a, b) => v >= a ? "bien" : v >= b ? "regular" : "mal";
    const n = Math.round, PEOR = ["bien", "regular", "mal"], OTRA = { cpu: "la gráfica", gpu: "el procesador" };
    /* Procesador o gráfica en juegos: se queda con el peor nivel de los tipos de juego que marcaron */
    const enJuegos = k => {
      const x = F.map(f => {
        const v = f[k] / f.meta, mia = f.frena === k || f.frena === "ambos", pct = `se queda en ${n(v * 100)} % del objetivo`;
        let nivel = semaforo(v, LLEGA, .75);
        if (nivel === "mal" && !mia) nivel = "regular";
        return { nivel, t: v >= LLEGA ? "alcanza el objetivo" : f.frena === "ambos" ? `${pct} y frena a la par que ${OTRA[k]}` : mia ? `${pct} y es lo que frena` : `${pct}, pero ${OTRA[k]} frena antes` };
      });
      const nivel = PEOR[Math.max(...x.map(y => PEOR.indexOf(y.nivel)))];
      const t = x.length === 1 ? x[0].t : x[0].t === x[1].t ? `en los dos tipos de juego ${x[0].t}` : `en juegos exigentes ${x[0].t}; en competitivos ${x[1].t}`;
      return { nivel, t: mayus(t) + "." };
    };

    /* Procesador */
    let c = "bien", t = "";
    if (juega) {
      ({ nivel: c, t } = enJuegos("cpu"));
    }
    if (U.multi) {
      const k = semaforo(s.multi, .85, .6);
      if (!juega) { c = k; t = { bien: "Tiene núcleos suficientes para este trabajo.", regular: "Cumple, aunque los trabajos largos tardan más de lo necesario.", mal: "Se queda corto cuando el programa usa todos los núcleos." }[k]; }
      else if (k === "mal") { c = k; t += " Para transmitir también se queda corto: le faltan núcleos."; }
    }
    if (!juega && !U.multi) { c = semaforo(s.agil, .9, .62); t = { bien: "Le sobra para este uso.", regular: "Cumple, sin mucho margen.", mal: "Ya se queda corto incluso en tareas básicas." }[c]; }
    if (!E.cpu.w11) { if (c === "bien") c = "regular"; t += " No está en la lista de procesadores de Windows 11. Con Windows 10, los parches de seguridad ampliados llegan hasta el 12 de octubre de 2027."; }
    if (E.lap) t += " En una laptop va soldado y no se cambia.";
    di("cpu", c, t);

    /* Gráfica */
    if (juega) {
      let g; ({ nivel: g, t } = enJuegos("gpu"));
      if (E.gpu.v && vramOk(E.gpu.v, r) < .9) { if (g === "bien") g = "regular"; t += ` Sus ${E.gpu.v} GB de VRAM son pocos para juegos nuevos en ${r.res}.`; }
      if (E.gpu.x8 && E.gpu.v <= 8 && E.cpu.pcie <= 3) t += ` Usa 8 carriles y este equipo trabaja en PCIe ${E.cpu.pcie}.0, así que pierde rendimiento cuando se llena su memoria.`;
      z.gpu = { nivel: g, t };
    } else if (U.acel) {
      const g = semaforo(s.acel, .85, .5);
      di("gpu", g, { bien: "Acelera bien estos programas.", regular: `Ayuda, pero ${E.gpu.v ? `sus ${E.gpu.v} GB de VRAM o su potencia` : "su potencia"} limitan los proyectos grandes.`, mal: E.tieneGpu ? "Se queda corta en potencia o en memoria de video." : "Los gráficos integrados casi no aceleran este trabajo." }[g]);
    } else di("gpu", "bien", "Para este uso no hace falta más. Gastar aquí no cambiaría nada.");
    if (E.lap) z.gpu.t += " En una laptop no se puede cambiar.";
    if (E.gpu.viejo) z.gpu.t += " Nvidia dejó de sacar controladores optimizados para ella en octubre de 2025 y solo mantiene parches de seguridad hasta octubre de 2028.";

    /* RAM */
    const [min, ideal] = U.ram;
    c = E.gb >= min ? "bien" : E.gb >= min * .5 && E.gb > 8 ? "regular" : "mal";
    t = E.gb >= ideal ? "Suficiente para este uso. Más memoria no aceleraría nada." : E.gb >= min ? `Cumple. Pasar a ${ideal} GB solo se nota en casos puntuales.` : `Para este uso conviene tener ${min} GB. Cuando la memoria se llena, el equipo usa el disco y se frena.`;
    if (E.mod === "1" && !E.lap) { if (c === "bien") c = juega ? "regular" : "bien"; t += juega ? " Con un solo módulo se pierde el doble canal: TechSpot midió un 12 % menos en juegos a 1080p con un Ryzen 7 9700X." : " Tienen un solo módulo. Si algún día agregan otro igual, activan el doble canal."; }
    di("ram", c, t);

    /* Disco */
    if (E.disco === "hdd") di("ssd", "mal", "El sistema arranca desde un disco duro. En una prueba de PCWorld, Cyberpunk 2077 cargó en 63 segundos desde disco duro y en 6 desde un SSD.");
    else if (E.lleno) di("ssd", "regular", "La velocidad está bien. Lo que falta es espacio, y un SSD casi lleno escribe más lento.");
    else di("ssd", "bien", E.disco === "sata" ? "Un SSD SATA ya elimina la mayor parte de la espera. Pasar a NVMe se nota al copiar archivos grandes, poco en lo demás." : "Es NVMe. Cambiarlo por uno más rápido casi no se nota en el uso diario.");

    if (E.lap) return z;
    /* Placa */
    const viva = E.cpu.s === "AM5", cerrada = ["AM3+", "LGA1155", "LGA1150"].includes(E.cpu.s);
    di("placa", viva ? "bien" : cerrada ? "mal" : "regular", `Zócalo ${E.cpu.s}, memoria ${E.tram}. ${sal}`);
    if (!viva && !cerrada && z.cpu.nivel === "bien") z.placa.nivel = "bien";
    /* Fuente */
    if (r.molesta.includes("apaga")) di("fuente", "mal", "Si el equipo se apaga bajo carga, es una de las dos primeras sospechosas, junto con la temperatura.");
    else if (E.w === null) di("fuente", "duda", "Busquen la etiqueta en el costado de la fuente: el número junto a la W es la potencia. Hace falta antes de comprar una gráfica.");
    else if (E.edad === "vieja") di("fuente", "regular", "Tiene más de diez años, la garantía más larga habitual en fuentes. No urge, pero cámbienla si van a poner una gráfica nueva.");
    else di("fuente", "bien", `${E.w} W. Sirve para lo que hay montado. El límite aparece al elegir una gráfica más potente.`);
    /* Refrigeración y gabinete */
    di("disipador", r.molesta.includes("calor") || r.molesta.includes("apaga") ? "regular" : "bien", r.molesta.includes("calor") ? "Límpienlo antes de comprar nada. El polvo y la pasta térmica seca explican buena parte del ruido." : "Solo se cambia si montan un procesador que consuma más.");
    di("caja", E.tipo === "slim" ? "regular" : "bien", E.tipo === "slim" ? "Un gabinete delgado solo acepta tarjetas de perfil bajo, y eso limita mucho la gráfica." : "No afecta el rendimiento mientras entre aire. Midan el espacio antes de comprar una gráfica.");
    return z;
  }

  function gratis(E, r) {
    const z = [], juega = !!USOS[r.uso].pesos.fps;
    const di = (id, t, d) => z.push({ id, t, d });
    if (r.molesta.includes("apaga")) di("apaga", "Midan la temperatura antes de gastar", "Con HWiNFO, que es gratis, miren los grados del procesador y de la gráfica mientras juegan o trabajan. Si se apaga cerca de los 95 o 100 °C, es calor. Si se apaga sin calentarse, sospechen de la fuente.");
    if (r.molesta.includes("calor") || r.molesta.includes("apaga")) di("limpia", "Limpien el polvo y cambien la pasta térmica", "Equipo apagado y desconectado. Aire comprimido en filtros y disipadores, sujetando los ventiladores para que no giren. Un tubo de pasta cuesta menos de 10 dólares.");
    if (juega && !E.lap && E.tieneGpu) di("cable", "Revisen dónde está conectado el monitor", "El cable va en la tarjeta gráfica, no en la placa madre. Conectado a la placa, los juegos pueden terminar corriendo en los gráficos integrados.");
    if (juega && +r.hz > 60) di("hz", "Confirmen la frecuencia del monitor", `En Windows: Configuración, Sistema, Pantalla, Pantalla avanzada. Muchos monitores de ${r.hz} Hz se quedan en 60 desde el primer día.`);
    if (!E.lap && E.tipo === "torre" && E.tram !== "DDR3") di("xmp", `Activen ${E.cpu.s.startsWith("AM") ? "EXPO o XMP" : "XMP"} en el BIOS`, "Sin ese perfil, la memoria trabaja por debajo de la velocidad que pagaron. Se ve en el Administrador de tareas, pestaña Rendimiento, Memoria.");
    if (juega && !E.lap && E.mod !== "1" && E.tipo !== "slim") di("ranuras", "Comprueben las ranuras de la RAM", "Con dos módulos y cuatro ranuras, casi siempre van en la segunda y la cuarta contando desde el procesador. En ranuras equivocadas se pierde el doble canal.");
    if (juega) di("escala", "Prueben el reescalado antes de cambiar la gráfica", "FSR, XeSS o DLSS en modo Calidad dibujan el juego a menor resolución y lo reconstruyen. Solo ayuda cuando la gráfica es la que frena.");
    if (r.molesta.includes("arranque") || r.molesta.includes("pestanas") || !juega) di("inicio", "Quiten programas del arranque", "Administrador de tareas, pestaña Aplicaciones de arranque. Deshabiliten lo que no usen a diario.");
    if (E.lleno) di("espacio", "Liberen espacio con el Sensor de almacenamiento", "Configuración, Sistema, Almacenamiento. Dejen libre entre el 10 y el 20 % del disco.");
    return z.slice(0, 5);
  }
  function baseVieja(E, r) {
    const z = [];
    if (["AM3+", "LGA1155", "LGA1150"].includes(E.cpu.s) && !["personal", "negocio"].includes(r.uso))
      z.push("La base de este equipo (procesador, placa y memoria DDR3) tiene más de diez años. Compren para él solo lo que puedan pasar después a un PC nuevo: un SSD, una fuente o una gráfica.");
    if (E.tipo === "marca") z.push("Es un equipo de marca. Dell, HP y Lenovo usan a veces fuentes y placas con conectores propios, así que solo se sugieren piezas que no dependan de cambiarlas.");
    if (E.tipo === "slim") z.push("En un equipo delgado solo caben tarjetas de perfil bajo que se alimentan de la ranura, sin cable. Por eso la lista de gráficas es tan corta.");
    return z;
  }

  /* Condiciones de compatibilidad que hay que revisar antes de pagar */
  function revisar(o, E) {
    const z = [], T = o.tras, tiene = c => o.cats.includes(c), P = o.ids.map(pieza);
    const cpu = P.find(p => p.cat === "cpu"), gpu = P.find(p => p.cat === "gpu"), ram = P.find(p => p.cat === "ram"), ssd = P.find(p => p.cat === "ssd");
    if (gpu) {
      if (gpu.mm) z.push(`Midan el gabinete: la tarjeta de referencia mide ${gpu.mm} mm de largo.${gpu.id === "rtx3050lp" ? " Confirmen que traiga el soporte corto para perfil bajo." : ""}`);
      if (gpu.w <= 75) z.push("Se alimenta de la ranura, sin cable de la fuente.");
      else if (gpu.h) z.push(`Usa el conector 12V-2x6. ${tiene("fuente") ? "La fuente de la lista ya lo trae." : gpu.adapt ? `Si su fuente no lo tiene, el adaptador de la tarjeta ocupa ${gpu.adapt} cables PCIe de 8 pines.` : "Si su fuente no lo tiene, confirmen con el fabricante cuántos cables PCIe de 8 pines ocupa el adaptador."}`);
      else z.push(`Necesita ${gpu.p8 === 1 ? "un cable PCIe de 8 pines" : gpu.p8 + " cables PCIe de 8 pines"} de la fuente. No es el mismo cable del procesador.`);
      if (o.motivo === "corta") z.push(`Su fuente actual da ${E.w} W y el fabricante pide ${gpu.psu} W. Por eso va una fuente en la lista.`);
      if (o.motivo === "duda") z.push(`No sabemos la potencia de su fuente. Si la etiqueta marca ${gpu.psu} W o más y no pasa de diez años, quiten la fuente de la lista y ahorran esa parte.`);
      if (o.motivo === "vieja") z.push(`Su fuente llega a los vatios que pide la tarjeta, pero pasa de los diez años. Conviene cambiarla junto con la gráfica.`);
      if (T.gpu.x8 && T.gpu.v <= 8 && T.cpu.pcie <= 3) z.push("Su placa usa PCIe 3.0 y esta tarjeta trabaja con 8 carriles. En juegos que llenan sus 8 GB, TechSpot midió caídas de más del 25 % en una tarjeta de este tipo. Bajar las texturas lo evita casi siempre.");
      if (E.cpu.a <= 2013 && !o.base) z.push("En placas de esa época hace falta un BIOS con modo UEFI para que la tarjeta dé imagen. Revísenlo en la página del fabricante.");
    }
    if (cpu && !o.base) {
      if (cpu.socket === "AM4") z.push(E.chip === "?" ? "Busquen el modelo de su placa y confirmen en la página del fabricante que su BIOS acepta este procesador." : ["A320", "B350", "X370", "B450", "X470"].includes(E.chip) ? `Las placas ${E.chip} salieron antes que este procesador. Actualicen el BIOS con el procesador viejo todavía puesto.` : "Actualicen el BIOS antes de cambiar el procesador.");
      if (cpu.socket === "LGA1700") z.push("Intel pide actualizar el BIOS antes de montar un procesador de 14.ª generación. Esa actualización incluye también la corrección de voltaje para los modelos que se volvían inestables.");
      if (cpu.socket === "LGA1700" && ["H610", "?"].includes(E.chip) && cpu.w > 150) z.push("Las placas H610 suelen traer reguladores básicos. Con un procesador de este consumo, confirmen que el fabricante lo tenga en su lista.");
      if (cpu.socket === "AM5" || cpu.socket === "LGA1851") z.push("Actualicen el BIOS antes de cambiar el procesador.");
    }
    if (tiene("disipador")) z.push("El disipador de la lista mide 155 mm de alto. Si el suyo ya aguanta el consumo del procesador nuevo, no lo compren.");
    if (o.base) {
      z.push("Se conservan el gabinete, el disco y la fuente, si está en buen estado. La placa es micro-ATX y entra en gabinetes ATX.");
      z.push("La placa de la lista no trae Wi-Fi. Si no usan cable de red, busquen una B650 o B850 con Wi-Fi.");
      z.push("Al cambiar la placa, Windows puede pedir que lo activen de nuevo. Vinculen antes la licencia a su cuenta de Microsoft.");
    }
    if (ram && !o.base) {
      if (ram.lap) z.push(`Abran la ficha de su modelo antes de pagar: algunas laptops traen la memoria soldada y no se puede ampliar. Tiene que ser ${ram.tipo} SO-DIMM.`);
      else if (o.suma) z.push("Compren un módulo de la misma velocidad que el que tienen. Si es del mismo modelo, mejor.");
      else z.push(`Tiene que ser ${ram.tipo}: los otros tipos no entran en la ranura. Lo más estable es quitar los módulos viejos y dejar solo el kit nuevo.`);
    }
    if (ssd) {
      if (ssd.bus === "sata") z.push(E.lap ? "Confirmen que su laptop tenga bahía de 2.5 pulgadas. Las más delgadas no la traen." : "Necesita un cable SATA de datos y uno libre de la fuente. El cable de datos casi nunca viene con el disco.");
      else z.push("Confirmen que la placa tenga una ranura M.2 NVMe libre. En una ranura Gen3 funciona, a menor velocidad.");
      if (E.disco === "hdd") z.push("Clonen el sistema con el programa del fabricante o instalen Windows desde cero. El disco viejo queda para archivos.");
    }
    return z;
  }

  /* Cuánto cambian los juegos. En competitivos solo hay porcentaje: los cuadros varían mucho entre títulos */
  function efecto(a, b) {
    const x = a.map((f, i) => {
      const p = Math.round((b[i].fps / f.fps - 1) * 100);
      return p < 3 ? "" : f.comp ? `los competitivos suben cerca de un ${p} %` : `los exigentes pasan de unos ${Math.round(f.fps)} a ${Math.round(b[i].fps)} fps`;
    }).filter(Boolean);
    return x.length ? mayus(x.join(" y ")) + ". " : "";
  }
  /* Por qué esta pieza, sea o no la que frena */
  function razon(o, r, a) {
    const E = o.antes, T = o.tras, c = o.cats[0], otra = c === "cpu" ? "gpu" : "cpu", V = o.rival || {}, z = [];
    const mia = a.filter(f => f.frena === c || f.frena === "ambos"), ajena = a.filter(f => f.frena === otra);
    const ESTA = c === "cpu" ? "el procesador" : "la gráfica", OTRA = c === "cpu" ? "la gráfica" : "el procesador";
    const va = `${ajena.length < a.length ? "" : "aun así "}${o.previos ? "ahora toca" : "va primero"} ${ESTA}`;
    if (mia.length && !ajena.length) z.push(`Por eso ${o.previos ? "ahora toca" : "conviene empezar por"} ${ESTA}.`);
    else if (ajena.length) {
      const una = c === "cpu" ? "una gráfica" : "un procesador";
      z.push(V.ya ? `${mayus(OTRA)} ya entra en un paso anterior, así que ahora toca ${ESTA}.`
        : V.nada ? `${mayus(va)}: no hay ${una} de reemplazo que mejore lo suficiente este equipo.`
        : V.desde ? `${mayus(va)}: ${una} que mejore lo suficiente${V.con} cuesta desde unos $${(Math.ceil(V.desde / 10) * 10).toLocaleString("en-US")} y no entra en el presupuesto${o.previos ? " que queda" : ""}.`
        : `${mayus(va)}: por lo que cuesta, mejora más que cambiar ${OTRA}.`);
    } else z.push(`Cambiar ${ESTA} no es urgente, pero da margen.`);
    /* Otras ventajas que pesan en la cuenta */
    if (c === "gpu" && vramOk(T.gpu.v, r) > vramOk(E.gpu.v, r)) z.push(E.gpu.v ? `La memoria de video pasa de ${E.gpu.v} a ${T.gpu.v} GB, que ayuda con los juegos nuevos en ${r.res}.` : `Trae ${T.gpu.v} GB de memoria de video propia.`);
    if (c === "cpu" && E.gpu.x8 && E.gpu.v <= 8 && E.cpu.pcie <= 3 && T.cpu.pcie > 3) z.push(`El procesador actual deja la gráfica en PCIe ${E.cpu.pcie}.0, y ella usa solo 8 carriles. El nuevo admite PCIe ${T.cpu.pcie}.0${o.base ? "" : ", si la placa también"}.`);
    if (c === "cpu" && USOS[r.uso].multi && T.cpu.m > E.cpu.m * 1.15) z.push(`Para transmitir, con todos los núcleos rinde ${(T.cpu.m / E.cpu.m).toFixed(1)} veces lo que rinde el actual, según nuestro índice.`);
    if (c === "cpu" && !E.cpu.w11 && T.cpu.w11) z.push("El equipo queda dentro de la lista de Windows 11.");
    return z.join(" ");
  }
  /* Procesador y gráfica en la misma compra: qué pasaría cambiando solo una */
  function juntos(o, r) {
    const E = o.antes, T = o.tras, g = frenos({ ...T, cpu: E.cpu, gb: E.gb, mod: E.mod }, r), c = frenos({ ...T, gpu: E.gpu }, r);
    if (g.some(f => f.frena === "cpu" || f.frena === "ambos")) return `Si cambian solo la gráfica, ${resumen(g)}. Por eso van juntos.`;
    if (c.some(f => f.frena === "gpu" || f.frena === "ambos")) return `Si cambian solo el procesador, ${resumen(c)}. Por eso van juntos.`;
    return "Comprar las dos piezas a la vez mejora más, por lo que cuesta, que cualquiera por separado.";
  }
  /* Texto cuando no conviene comprar nada */
  function porqueNada(D, r) {
    const N = { cpu: "el procesador", gpu: "la tarjeta gráfica", ram: "la memoria RAM", ssd: "el disco", placa: "la placa madre", fuente: "la fuente" };
    const flojos = Object.keys(D.estados).filter(c => D.estados[c].nivel === "mal" && N[c]).map(c => N[c]), falta = D.frenos.some(f => f.frena !== "nada");
    const juegos = falta ? ` ${mayus(resumen(D.frenos))}.` : "";
    if (flojos.length) return { corto: "Ninguna pieza suelta resuelve lo que le falta", t: [`Lo flojo de este equipo es ${flojos.join(" y ")}, pero no hay una pieza a la venta que lo resuelva sin cambiar el equipo completo.${juegos}`, "Guarden ese dinero para un equipo nuevo."] };
    return falta ? { corto: "Ninguna pieza lo mejora lo suficiente", t: [`El equipo queda por debajo del objetivo que marcaron.${juegos} Aun así, ninguna pieza compatible lo mejora lo suficiente como para pagarla.`], guarda: 1 }
      : { corto: "El equipo ya cubre lo que piden", t: ["Su equipo ya cubre lo que piden. Cambiar una pieza costaría dinero y casi no se notaría."], guarda: 1 };
  }

  /* Frase principal: por qué esta mejora y no otra. La primera frase se usa sola en "El orden completo" */
  function porque(o, r) {
    const E = o.antes, T = o.tras, U = USOS[r.uso], z = [];
    const c = o.cats[0];
    if (c === "ssd") z.push(E.disco === "hdd" ? `El disco duro es lo que más demora el arranque, los programas y las cargas. Un SSD acorta esas esperas sin tocar otra pieza.${U.pesos.fps ? " No sube los cuadros por segundo." : ""}` : "La velocidad actual está bien. Aquí se compra espacio, y se puede agregar como segundo disco sin reinstalar nada.");
    if (c === "ram") z.push(o.suma ? `Con un segundo módulo igual pasan de ${E.gb} a ${T.gb} GB y activan el doble canal. Es la forma más barata de ampliar.` : `De ${E.gb} a ${T.gb} GB. Con la memoria llena, Windows mueve datos al disco, y eso se siente como tirones o ventanas que tardan en responder.`);
    if ((c === "gpu" || c === "cpu") && U.pesos.fps) {
      const a = frenos(E, r), b = frenos(T, r);
      z.push(`${o.previos ? "Con lo anterior ya montado, " + resumen(a) : mayus(resumen(a))}. ${o.doble ? juntos(o, r) : razon(o, r, a)}`);
      z.push(`${efecto(a, b)}Después del cambio, ${resumen(b)}.`);
    } else if (c === "gpu") z.push(r.uso === "ia" ? `La memoria de video decide qué modelos caben completos. Pasan a ${T.gpu.v} GB.` : `Los programas de este uso aceleran con la gráfica. Pasan a ${T.gpu.v} GB de VRAM.`);
    else if (c === "cpu") z.push(U.multi ? `En trabajos que usan todos los núcleos rinde ${(T.cpu.m / E.cpu.m).toFixed(1)} veces lo que rinde el actual, según nuestro índice.` : "El procesador actual ya frena las tareas básicas, y el equipo queda dentro de la lista de Windows 11.");
    if (o.base) z.push(`Obliga a cambiar también placa${o.cats.includes("ram") ? " y memoria" : ""}, porque el zócalo ${E.cpu.s} no tiene un procesador nuevo que resuelva esto. AMD prometió procesadores para AM5 hasta 2029.`);
    return z;
  }

  window.ACTMOTOR = { analizar, equipo, limites, meta, frenos, resumen, porqueNada, partes, opciones, revisar, porque, pieza, precioDe, costo, USOS, MOLESTA, RES };
})();

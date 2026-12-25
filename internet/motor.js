/* Reglas de "¿Por qué va lento mi internet?". No toca la pantalla: recibe datos y devuelve datos. */
window.INM = (function () {
  const D = window.IND, U = D.umbral;
  const n1 = x => x == null ? "" : (Math.round(x * 10) / 10).toLocaleString("en-US");
  const pct = (a, b) => Math.round(a / b * 100);

  /* "1.000", "93,5" o "1,000" escritos a mano. Devuelve null si no hay un número útil. */
  function numero(t) {
    let s = String(t == null ? "" : t).replace(/[^\d.,]/g, "");
    if (/^\d{1,3}([.,]\d{3})+$/.test(s)) s = s.replace(/[.,]/g, "");
    else if (/,.*\./.test(s)) s = s.replace(/,/g, "");
    else s = s.replace(",", ".");
    const v = parseFloat(s); return s !== "" && isFinite(v) && v >= 0 && v <= 100000 ? v : null;
  }

  /* ---------- Diagnóstico ---------- */
  /* r = { sintomas: [], equipos, cuando, plan, cable, cerca, lejos, ping, pingUso, necesita }
     plan y mediciones en Mbps, o null. Devuelve { estado, causas, faltan, tramo }.
     Cada causa: { id, t, tramo, porque, pasos: { gratis, barato, comprar }, f, firme, leve } */
  function diagnosticar(r) {
    const P = r.plan || null, C = r.cable, N = r.cerca, F = r.lejos, S = r.sintomas || [], causas = [];
    const hay = v => v != null, uno = r.equipos === "uno", noche = r.cuando === "noche";
    const wifiMax = Math.max(hay(N) ? N : -1, hay(F) ? F : -1);
    const poner = (id, x) => causas.push({ id, firme: true, leve: false, ...x });
    const faltan = D.medidas.map(m => m[0]).filter(k => !hay(r[k]));

    /* Todo en cero: no es lentitud, es que no pasa nada */
    const medidas = [C, N, F].filter(hay), nada = medidas.length > 0 && !medidas.some(v => v > 0);
    if (nada) poner("sinred", { t: "No está pasando internet", tramo: uno ? "equipo" : "compania", firme: medidas.length > 1,
      porque: `${medidas.length > 1 ? "Todas las mediciones dan" : "La medición da"} 0 Mbps. Eso no es lentitud: es una conexión cortada.`,
      pasos: { gratis: [uno ? "Comprueben que ese equipo esté conectado a su red y repitan la medición." : "Desconecten el módem y el router, esperen 30 segundos y enciéndanlos.", "Abran una página en otro equipo. Si abre, el problema es del primero.", "Si no abre en ninguno, llamen a la compañía y pregunten si hay una avería."], barato: [], comprar: ["No compren nada por esto."] }, f: ["windows"] });

    /* 1. El cable: puerto lento, línea o equipo conectado */
    const cableBajo = hay(C) && P && C < U.linea * P;
    const cableMenosQueWifi = hay(C) && wifiMax > 0 && C < U.linea * wifiMax;
    const en = q => hay(C) && C >= q[0] && C < q[1];
    let lineaBien = P ? (hay(C) && C >= U.linea * P) || wifiMax >= U.linea * P : null;
    if (en(U.puerto100) && (cableBajo || cableMenosQueWifi || !P)) {
      const seguro = cableBajo || cableMenosQueWifi;
      poner("puerto", { t: "Un cable o un puerto que se queda en 100 Mbps", tramo: "router", firme: seguro,
        porque: seguro ? `Por cable marca ${n1(C)} Mbps${P ? ` y pagan ${n1(P)}` : ""}. Un enlace de 100 Mbps da justo eso en una prueba: entre 90 y 95.` : `Por cable marca ${n1(C)} Mbps, lo que da un enlace de 100. Si su plan es de 100, está bien. Si pagan más, el freno es el cable o el puerto.`,
        pasos: { gratis: ["Desconecten el cable y vuelvan a conectarlo en los dos extremos, hasta que haga clic.", "Prueben otro puerto del router y repitan la medición.", "Midan con otro equipo, por si el puerto lento es el de la computadora."], barato: ["Cambien el cable por uno Cat 6. Con un solo par dañado, el enlace baja de 1,000 a 100."], comprar: ["Si con otro cable sigue igual, busquen “puertos gigabit” en la ficha del router. Si no los tiene, ahí está el límite."] }, f: ["intel", "puerto"] });
    } else if (en(U.puerto1000) && cableBajo) {
      poner("gigabit", { t: "El puerto es de 1,000 Mbps y el plan es más rápido", tramo: "router", leve: true,
        porque: `Marca ${n1(C)} Mbps, casi todo lo que cabe por un puerto de 1,000. Pagan ${n1(P)}.`,
        pasos: { gratis: ["Con esa velocidad no van a notar lentitud. Un plan de 1,000 daría lo mismo en ese equipo."], barato: [], comprar: ["Pasar de ahí exige un puerto de 2.5 Gbps en el router y en la computadora. Para navegar, ver videos o jugar no hace falta."] }, f: ["puerto"] });
    } else if (cableMenosQueWifi && (!P || lineaBien)) {
      poner("cable", { t: "El cable o el equipo donde midieron", tramo: "router",
        porque: `Por cable marca ${n1(C)} Mbps y por Wi-Fi llegan ${n1(wifiMax)}. La línea trae más de lo que pasa por ese cable.`,
        pasos: { gratis: ["Prueben otro puerto del router.", "Repitan la medición por cable con otro equipo."], barato: ["Cambien el cable por uno Cat 6."], comprar: [] }, f: ["intel"] });
    } else if (cableBajo) {
      poner("compania", { t: "La compañía, el módem o el router", tramo: "compania",
        porque: `Pagan ${n1(P)} Mbps y por cable llegan ${n1(C)}: el ${pct(C, P)}%. Con cable, el Wi-Fi no tiene la culpa.`,
        pasos: { gratis: ["Desconecten el módem y el router, esperen 30 segundos y enciéndanlos. Midan otra vez a los pocos minutos.", "Paren las descargas y repitan 3 veces.", "Si sigue por debajo del 80%, llamen a la compañía con la medición en la mano. Abajo pueden copiar el resumen."], barato: ["Antes de llamar, repitan con otro cable de red."], comprar: ["No compren un router todavía. Si el problema está en la línea, el nuevo dará lo mismo."] }, f: ["windows", "intel"] });
    }

    /* 2. Wi-Fi al lado del router */
    const cercaMal = hay(N) && hay(C) && N < U.mitad * C;
    if (cercaMal) poner("banda", { t: "El Wi-Fi, aun al lado del router", tramo: "router", leve: N >= U.basta,
      porque: `Con cable llegan ${n1(C)} Mbps y al lado del router ${n1(N)}: el ${pct(N, C)}%. ` + (hay(F) && F > 2 * N ? `Pero donde falla marcaron ${n1(F)}, más que al lado. Una de las dos no cuadra: repítanlas antes de cambiar nada.` : "A esa distancia no hay paredes que culpar."),
      pasos: { gratis: ["Conéctense a la red de 5 GHz. Si el router muestra dos nombres, suele ser el que termina en 5G. No tiene relación con el 5G del teléfono.", "Midan con otro teléfono o laptop. Si ese da más, el límite es del primer equipo.", "Actualicen el router desde su aplicación."], barato: [],
        comprar: ["Un router nuevo solo si varios equipos recientes marcan poco en 5 GHz y al lado."] }, f: ["bandas", "apple"] });

    /* 3. Distancia */
    const lejosMal = hay(F) && (hay(N) ? F < U.mitad * N : hay(C) && F < U.mitad * C);
    if (lejosMal) poner("cobertura", { t: hay(N) ? "La señal no llega bien hasta ahí" : "El Wi-Fi, y casi seguro la distancia", tramo: "distancia", leve: F >= U.basta, firme: hay(N),
      porque: hay(N) ? `Al lado del router hay ${n1(N)} Mbps y donde falla quedan ${n1(F)}: el ${pct(F, N)}%. Lo que cambia entre los dos sitios es la distancia y las paredes.` : `Con cable llegan ${n1(C)} Mbps y donde falla ${n1(F)}. Midan también al lado del router para descartarlo a él.`,
      pasos: { gratis: ["Muevan el router hacia el centro de la casa, en alto y a la vista. Dentro de un mueble o en el piso pierde alcance.", "Prueben los lugares en la casa de arriba antes de mover nada.", "En ese cuarto, comparen la red de 2.4 GHz con la de 5. La de 2.4 es más lenta, pero atraviesa mejor las paredes."],
        barato: ["Si ahí hay una PC, una tele o una consola fija, llévenle un cable de red."],
        comprar: ["Primera opción: un punto de acceso conectado por cable al router.", "Segunda: un sistema de malla, con cada punto a no más de 2 cuartos del siguiente.", "Al final, un repetidor. Uno de una sola banda puede dejar la velocidad en la mitad."] }, f: ["google", "xfinity", "bandas", "tplink"] });

    /* 4. Sin cable no se puede separar la línea del Wi-Fi */
    const cercaBajo = hay(N) && !hay(C) && P && N < U.linea * P && !lineaBien;
    if (cercaBajo) poner("separar", { t: "La línea o el Wi-Fi: falta la medición por cable", tramo: "router", firme: false,
      porque: `Pagan ${n1(P)} Mbps y al lado del router llegan ${n1(N)}: el ${pct(N, P)}%. Sin medir por cable no se sabe cuál de los dos frena.`,
      pasos: { gratis: ["Conecten una laptop o una consola con cable y midan. Si da más del 80% de lo que pagan, el freno es el Wi-Fi. Si no, es la línea.", "Pasen el teléfono a la red de 5 GHz y repitan al lado del router."], barato: ["Un cable de red. Si no tienen, pidan uno prestado: es para una sola prueba."], comprar: [] }, f: ["bandas"] });

    /* 5. Solo de noche */
    if (noche) poner("noche", { t: "Demasiada gente conectada a la misma hora", tramo: "compania", firme: false,
      porque: "Solo falla de noche. Entre las 7 y las 11 PM es cuando más se usa internet, y los vecinos con cable coaxial comparten parte de la línea.",
      pasos: { gratis: ["Midan por cable a las 10 AM y otra vez a las 9 PM. Anoten las dos.", "Si por cable baja de noche, es la línea: llamen con las dos mediciones.", "Si por cable no baja, la saturación está en el Wi-Fi: pasen a la red de 5 GHz.", "Dejen las descargas grandes para la madrugada."], barato: [], comprar: ["No compren nada por esto. Un router nuevo no descongestiona la línea."] }, f: ["epb", "engadget"] });

    /* 6. Un solo equipo */
    if (uno && !nada) poner("equipo", { t: "Ese equipo, no la red", tramo: "equipo", firme: !causas.some(c => c.firme),
      porque: causas.some(c => ["compania", "puerto", "cable"].includes(c.id)) ? "Los demás equipos van bien, así que este necesita su propia revisión, aparte de lo que marca el cable." : "Los demás funcionan bien con la misma conexión. Eso deja fuera a la compañía y, casi siempre, al router.",
      pasos: { gratis: ["Actualicen el equipo y reinícienlo.", "Olviden la red y vuelvan a conectarse. En Windows: Configuración, Red e Internet, Wi-Fi, Administrar redes conocidas.", "Pongan otro equipo en el mismo lugar. Si también va mal, es el lugar.", "Apaguen la VPN y las descargas en segundo plano para la prueba."], barato: ["Si es una PC, una tele o una consola fija, conéctenla con cable."], comprar: [] }, f: ["windows"] });

    /* 7. Retraso con la red ocupada */
    const sube = hay(r.ping) && hay(r.pingUso) ? r.pingUso - r.ping : null, juegos = S.includes("juegos");
    const graves = causas.filter(c => c.firme && !c.leve).length;
    if (sube != null && sube >= U.pingSube || sube == null && juegos && !graves)
      poner("retraso", { t: "Retraso cuando la red está ocupada", tramo: "router", firme: sube != null,
        porque: sube != null ? `El ping pasa de ${n1(r.ping)} a ${n1(r.pingUso)} ms cuando hay una descarga. ${sube >= U.pingGrave ? "Una diferencia de 100 ms o más delata una mala conexión." : "Los datos del juego hacen fila detrás de la descarga."}` : "Los juegos gastan pocos Mbps, pero no toleran esperas. Cuando alguien descarga, sus datos hacen fila.",
        pasos: { gratis: [sube == null ? "Midan el ping dos veces en speed.cloudflare.com: con la red libre y con una descarga en marcha. Escriban los dos números arriba." : "Paren las descargas y las copias en la nube mientras juegan.", "Conecten la consola o la PC con cable.", "Busquen en el router una opción llamada SQM, QoS o control de ancho de banda. Limiten la velocidad al 95% de la que miden."], barato: ["Un cable de red largo, si el router queda lejos."], comprar: ["Un router con SQM, solo si el suyo no lo tiene y el ping sigue subiendo por cable."] }, f: ["cloudflare", "acm", "nintendo"] });
    else if (sube != null && juegos && !graves)
      poner("servidor", { t: "El juego o su servidor", tramo: "compania", firme: false,
        porque: `El ping apenas cambia con una descarga en marcha: de ${n1(r.ping)} a ${n1(r.pingUso)} ms. La red de la casa aguanta.`,
        pasos: { gratis: ["En el juego, elijan el servidor o la región más cercana.", "Jueguen un rato con cable. Si mejora, era el Wi-Fi.", "Prueben otro juego. Si ese va bien, el problema está en el primero."], barato: [], comprar: ["No compren nada por esto."] }, f: ["cloudflare"] });

    /* 8. Lo que las pruebas de velocidad no ven, y el plan */
    const medido = [C, N, F].some(hay);
    const bastaPlan = r.necesita > 0 ? P && P < r.necesita : P && P < U.planBajo && (S.includes("lento") || S.includes("video"));
    if (P && lineaBien && bastaPlan) poner("plan", { t: "El plan se queda corto", tramo: "compania",
      porque: r.necesita > 0 ? `La línea entrega lo contratado, ${n1(P)} Mbps, pero lo que usan a la vez suma ${n1(r.necesita)}.` : `La línea entrega lo contratado. Pero ${n1(P)} Mbps no alcanzan para un video de Disney+ en 4K, que pide ${U.planBajo}.`,
      pasos: { gratis: ["Bajen la calidad del video a 1080p: pide 5 Mbps.", "Pongan las descargas a una hora en que nadie esté viendo nada.", "Sumen abajo lo que usan a la vez."], barato: ["Pregunten a la compañía cuánto cuesta el plan siguiente. No hace falta el más alto."], comprar: ["No compren un router. No puede dar más de lo que trae la línea."] }, f: ["disney"] });
    if (S.includes("corta") && !causas.some(c => c.firme && !c.leve)) poner("cortes", { t: "Cortes, que una prueba de velocidad no ve", tramo: "router", firme: false,
      porque: medido ? "Las mediciones no explican los cortes. Una prueba dura segundos y el corte ocurre en otro momento." : "Un corte se busca de otra manera: hay que saber si también le pasa al cable.",
      pasos: { gratis: ["Cuando se corte, miren un equipo conectado por cable. Si también se cayó, es la línea o el módem.", "Si el cable sigue bien, es el Wi-Fi: acerquen el equipo o muevan el router.", "Anoten la hora de cada corte durante 2 días. La compañía va a pedirla.", "Reinicien el módem y el router: 30 segundos desconectados."], barato: ["Cambien el cable entre el módem y el router."], comprar: ["Todavía nada. Primero hay que saber de qué lado está el corte."] }, f: ["windows"] });

    /* Orden: lo medido antes que lo supuesto, y lo que frena antes que lo leve */
    const ORDEN = ["sinred", "puerto", "cable", "compania", "cobertura", "banda", "retraso", "plan", "equipo", "noche", "separar", "servidor", "cortes", "gigabit"];
    const peso = c => (c.firme ? 0 : 100) + (c.leve ? 50 : 0) + ORDEN.indexOf(c.id);
    causas.sort((a, b) => peso(a) - peso(b));
    causas.forEach(c => {
      if (!c.leve || c.id === "gigabit") return;
      const v = c.id === "banda" ? N : F;
      c.pasos = { ...c.pasos, comprar: [`No compren nada por esto. ${n1(v)} Mbps alcanzan para ${Math.floor(v / U.planBajo)} videos 4K de Disney+ a la vez.`] };
    });

    /* El recorrido de la señal: "mal" donde está la causa, "bien" solo donde una medición lo respalda */
    const con = t => causas.filter(c => c.tramo === t), ok = {
      compania: !!lineaBien && C !== 0,
      router: N > 0 && !cercaMal && (hay(C) ? N >= U.mitad * C : !!P && N >= U.linea * P),
      distancia: F > 0 && !lejosMal && hay(N),
      equipo: r.equipos === "todos"
    };
    const camino = ["compania", "router", "distancia", "equipo"].map((t, i) => {
      const l = con(t); return { id: t, v: causas[0] && causas[0].tramo === t ? "mal" : l.some(c => !c.leve) ? "duda" : ok[t] ? "bien" : "", mbps: [C, N, F, null][i] };
    });

    let estado = "causas";
    if (!causas.length) estado = medido && (lineaBien || (!P && hay(C) && hay(N))) ? (faltan.length ? "parcial" : "bien") : "medir";
    const listo = S.length > 0 && !!r.equipos && !!r.cuando;
    return { listo, estado, causas, faltan, lineaBien, camino };
  }

  /* Por qué se empieza por la primera cuando hay dos o más */
  function primero(d) {
    if (d.causas.length < 2) return "";
    const [a, b] = d.causas;
    if (a.firme && !b.firme) return a.id === "equipo" ? "Empiecen por la primera: es la que mejor encaja con lo que contaron." : "Empiecen por la primera: sale de sus mediciones. La otra sale de lo que contaron.";
    if (!a.leve && b.leve) return "Empiecen por la primera: es la que frena. La otra apenas se nota.";
    const T = ["compania", "router", "distancia", "equipo"];
    if (T.indexOf(a.tramo) < T.indexOf(b.tramo)) return "Empiecen por la primera: está antes en el camino y afecta a todo lo que viene después.";
    return "Empiecen por la primera: es la que más pistas tiene a favor. Repitan las mediciones antes de pasar a la otra.";
  }

  function resumen(r, d) {
    const L = ["Diagnóstico de internet, oc2techhub.com/internet"];
    const nom = (l, k) => (l.find(x => x[0] === k) || [])[1];
    if (r.sintomas.length) L.push("Qué pasa: " + r.sintomas.map(s => nom(D.sintomas, s).toLowerCase()).join(", ") + ".");
    if (r.equipos && r.cuando) L.push(`${nom(D.equipos, r.equipos)}, ${nom(D.cuando, r.cuando).toLowerCase()}.`);
    L.push("Contratado: " + (r.plan ? n1(r.plan) + " Mbps" : "sin dato"));
    D.medidas.forEach(([k, n]) => L.push(`${n}: ${r[k] == null ? "sin dato" : n1(r[k]) + " Mbps" + (r.plan ? ` (${pct(r[k], r.plan)}%)` : "")}`));
    if (r.ping != null && r.pingUso != null) L.push(`Ping: ${n1(r.ping)} ms libre, ${n1(r.pingUso)} ms con descarga`);
    if (d.causas.length) L.push("Causa más probable: " + d.causas[0].t + ".", "Primer paso: " + d.causas[0].pasos.gratis[0]);
    else if (d.estado === "bien") L.push("Todo da lo esperado. No hay nada que comprar.");
    return L.join("\n");
  }

  /* ---------- Paredes, en dB ---------- */
  /* Lámina de material según UIT-R P.2040-4: absorción dentro y reflexión en las dos caras.
     Se suman potencias, no fases: en una casa real las reflexiones no coinciden. */
  function lamina([mat, d], f) {
    const [e, c, k] = D.materiales[mat], ei = 17.98 * c * Math.pow(f, k) / f, m = Math.hypot(e, ei);
    const nr = Math.sqrt((m + e) / 2), ni = Math.sqrt((m - e) / 2);
    const R = ((1 - nr) ** 2 + ni * ni) / ((1 + nr) ** 2 + ni * ni), A = Math.exp(-4 * Math.PI * f / .299792 * ni * d);
    return -10 * Math.log10((1 - R) ** 2 * A / (1 - (R * A) ** 2));
  }
  const capas = (l, f) => l.reduce((s, x) => s + lamina(x, f), 0);
  const pared = (tipo, banda) => capas(D.paredes[tipo].capas, D.bandas[banda].f);
  const entrepiso = (tipo, banda) => capas(D.entrepisos[D.paredes[tipo].piso].capas, D.bandas[banda].f);

  /* ---------- Cobertura ---------- */
  /* c = { pisos, cuartos, tam, pared, banda }. Puntos: { x, y, p } en metros, con p = 0 o 1. */
  function casa(c) {
    const { w, d } = D.tamanos[c.tam];
    return { w, d, pisos: c.pisos, muros: D.planos[c.cuartos].map(m => [m[0] * w, m[1] * d, m[2] * w, m[3] * d, m[4]]), db: pared(c.pared, c.banda), dbPiso: entrepiso(c.pared, c.banda), base: D.bandas[c.banda].base };
  }
  function cruces(k, a, b) {
    /* Muros en línea que se tocan en una esquina cuentan una sola vez, por eso el extremo final queda fuera */
    let n = 0;
    for (const m of k.muros) {
      if (m[0] === m[2]) { if ((a.x - m[0]) * (b.x - m[0]) < 0) { const y = a.y + (b.y - a.y) * (m[0] - a.x) / (b.x - a.x); if (y >= m[1] && y < m[3]) n++; } }
      else if ((a.y - m[1]) * (b.y - m[1]) < 0) { const x = a.x + (b.x - a.x) * (m[1] - a.y) / (b.y - a.y); if (x >= m[0] && x < m[2]) n++; }
    }
    return n;
  }
  function senal(k, a, b) {
    const m = Math.max(1, Math.hypot(a.x - b.x, a.y - b.y, (a.p - b.p) * 2.8));
    return D.emision - D.reserva - (k.base + 20 * Math.log10(m) + cruces(k, a, b) * k.db + Math.abs(a.p - b.p) * k.dbPiso);
  }
  const nivel = s => s >= D.bien ? 2 : s >= D.justo ? 1 : 0;
  function mapa(k, r, p, nx, ny) {
    const o = new Float32Array(nx * ny);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) o[j * nx + i] = senal(k, r, { x: (i + .5) / nx * k.w, y: (j + .5) / ny * k.d, p });
    return o;
  }
  /* Parte de la casa con buena señal, de 0 a 100 */
  function cubre(k, r, nx = 36, ny = 26) {
    let b = 0, s = 0; for (let p = 0; p < k.pisos; p++) for (const v of mapa(k, r, p, nx, ny)) { if (v >= D.bien) b++; s += v; }
    const t = nx * ny * k.pisos; return { bien: Math.round(b / t * 100), exacto: b / t, media: s / t };
  }
  const libre = (k, x, y) => x > .5 && y > .5 && x < k.w - .5 && y < k.d - .5 && k.muros.every(m => m[0] === m[2] ? Math.abs(x - m[0]) > .35 || y < m[1] - .3 || y > m[3] + .3 : Math.abs(y - m[1]) > .35 || x < m[0] - .3 || x > m[2] + .3);
  /* Mejor lugar: primero que el punto que falla suba de color, después más casa cubierta */
  function mejor(k, falla) {
    let g = null;
    for (let p = 0; p < k.pisos; p++) for (let j = 1; j < 14; j++) for (let i = 1; i < 20; i++) {
      const r = { x: i / 20 * k.w, y: j / 14 * k.d, p }; if (!libre(k, r.x, r.y)) continue;
      const c = cubre(k, r, 18, 13), v = nivel(senal(k, r, falla)) * 1000 + c.exacto * 100 + c.media * .1;
      if (!g || v > g.v) g = { v, r };
    }
    return g.r;
  }

  /* ---------- Extras ---------- */
  function suma(q) { let b = 0, s = 0; D.usos.forEach(u => { const n = q[u.id] || 0; b += n * u.b; s += n * u.s; }); return { b: Math.round(b * 10) / 10, s: Math.round(s * 10) / 10 }; }
  function tiempo(seg) {
    if (!isFinite(seg)) return ""; if (seg < 60) return Math.max(1, Math.round(seg)) + " s";
    const m = Math.round(seg / 60); if (m < 60) return m + " min"; const h = Math.floor(m / 60), q = m % 60;
    return h < 48 ? h + " h" + (q ? " " + q + " min" : "") : Math.round(h / 24) + " días";
  }
  const MBs = m => m / 8, descarga = (gb, mbps) => tiempo(gb * 1000 / MBs(mbps));

  return { numero, n1, pct, diagnosticar, primero, resumen, pared, entrepiso, casa, cruces, senal, nivel, mapa, cubre, mejor, libre, suma, MBs, descarga };
})();

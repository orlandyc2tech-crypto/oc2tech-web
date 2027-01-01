/* Reglas de compatibilidad y sugerencias. No toca la pantalla: solo recibe
   una lista de piezas y devuelve avisos, consumo o una lista sugerida. */
(function () {
  const D = window.OC2;
  const FF = { ATX: "ATX", mATX: "micro-ATX", ITX: "mini-ITX" };
  const LUGAR = { techo: "arriba", frente: "al frente", lateral: "en el lateral", atras: "atrás", abajo: "abajo", algun: "en este gabinete, donde indique su manual" };
  /* D.mias: piezas que agregó el visitante (propias.js). Nunca entran en las sugerencias. */
  const pieza = (cat, id) => D.piezas[cat].find(p => p.id === id) || ((D.mias && D.mias[cat]) || []).find(p => p.id === id) || null;
  const SUYA = { cpu: "su procesador", placa: "su placa madre", ram: "su memoria", gpu: "su tarjeta gráfica", ssd: "su SSD", ssd2: "su segundo disco", caja: "su gabinete", disipador: "su disipador", fuente: "su fuente", vent: "sus ventiladores" };

  /* ids -> objetos. Una lista guardada es {cpu:"r55600", placa:"...", ...} */
  function abrir(lista) {
    const b = {};
    for (const c of D.categorias) if (lista[c.id]) { const p = pieza(c.id, lista[c.id]); if (p) b[c.id] = p; }
    return b;
  }

  /* Consumo estimado: máximos del procesador y la gráfica, más 75 W para el resto. */
  function consumo(b) {
    const cpu = b.cpu ? b.cpu.w || 0 : 0, gpu = b.gpu ? b.gpu.w || 0 : 0;
    if (!cpu && !gpu) return { total: 0, sugerida: 0, cpu, gpu, resto: 0 };
    const total = cpu + gpu + 75;
    let sugerida = Math.max(b.gpu ? b.gpu.psu || 0 : 0, Math.ceil(total * 1.2 / 50) * 50, 450);
    return { total, sugerida, cpu, gpu, resto: 75 };
  }

  const lugaresRad = (caja, mm) => Object.keys(caja.rad || {}).filter(k => caja.rad[k].includes(mm));

  /* Devuelve [{nivel, cats, texto}]. nivel: "error" no funciona o no cabe,
     "aviso" funciona con una condición, "nota" dato útil. */
  function revisar(lista) {
    const b = abrir(lista), r = [];
    const di = (nivel, cats, texto) => r.push({ nivel, cats, texto });
    const { cpu, placa, ram, gpu, ssd, ssd2, caja, disipador: cool, fuente, monitor, so, vent } = b;

    if (cpu && placa) {
      if (cpu.socket !== placa.socket)
        di("error", ["cpu", "placa"], `El procesador usa el zócalo ${cpu.socket} y la placa madre tiene ${placa.socket}. No encaja.`);
      else {
        const con = placa.flash ? "Esta placa permite hacerlo con una memoria USB, sin procesador instalado." : "Consulten en la tienda si ya viene actualizada.";
        const nuevo = cpu.fam === "9850X3D" || cpu.fam === "7500X3D" || (placa.chip === "B650" && cpu.fam === "9000");
        if (nuevo) di("aviso", ["cpu", "placa"], `Este procesador salió después que la placa, así que puede necesitar un BIOS más reciente. ${con}`);
        if (cpu.fam === "200P") di("aviso", ["cpu", "placa"], `Los Core Ultra 200S Plus pueden necesitar un BIOS reciente en las placas de la serie 800. ${con}`);
        if (placa.socket === "AM4" && (cpu.fam === "5000G" || cpu.x3d)) di("nota", ["cpu", "placa"], `Si la placa lleva tiempo en el almacén, revisen la versión del BIOS. ${con}`);
        if (cpu.fam === "8000") di("nota", ["cpu", "placa"], "Los Ryzen 8000G no ofrecen PCIe Gen5: la ranura M.2 principal trabaja a velocidad Gen4.");
      }
    }
    if (cpu && ram && !cpu.ram.includes(ram.tipo))
      di("error", ["cpu", "ram"], `El procesador trabaja con ${cpu.ram.join(" o ")} y este kit es ${ram.tipo}.`);
    if (placa && ram) {
      if (placa.ram !== ram.tipo) di("error", ["placa", "ram"], `La placa usa ${placa.ram} y este kit es ${ram.tipo}. No entra en la ranura.`);
      else {
        if (ram.mod > placa.slots) di("error", ["placa", "ram"], `El kit trae ${ram.mod} módulos y la placa tiene ${placa.slots} ranuras.`);
        if (ram.gb > placa.max) di("error", ["placa", "ram"], `La placa admite hasta ${placa.max} GB.`);
      }
    }
    if (cpu && !cpu.igpu && !gpu)
      di("error", ["cpu", "gpu"], "Este procesador no trae gráficos integrados. Sin una tarjeta gráfica no habrá imagen.");
    if (cpu && gpu && cpu.fam === "5000G")
      di("nota", ["cpu", "gpu"], "El 5600GT limita la tarjeta gráfica a PCIe Gen3. Si van a comprar gráfica, el Ryzen 5 5600 es mejor base.");

    if (placa && caja && !caja.ff.includes(placa.ff))
      di("error", ["placa", "caja"], `La placa es ${FF[placa.ff]} y el gabinete acepta ${caja.ff.map(f => FF[f]).join(", ")}.`);
    if (gpu && caja) {
      if (gpu.mm > caja.gpu) di("error", ["gpu", "caja"], `La tarjeta mide ${gpu.mm} mm y el gabinete acepta ${caja.gpu} mm.`);
      else if (caja.gpuComodo && gpu.mm > caja.gpuComodo) di("aviso", ["gpu", "caja"], `La tarjeta mide ${gpu.mm} mm. Cabe, pero pasa de los ${caja.gpuComodo} mm que quedan libres antes del soporte frontal.`);
      else if (caja.gpu - gpu.mm < 15) di("aviso", ["gpu", "caja"], `Sobran ${caja.gpu - gpu.mm} mm entre la tarjeta y el límite del gabinete. Entra justa.`);
    }
    if (cool && cpu) {
      if (cool.incluido) {
        if (cpu.stock === 0) di("error", ["disipador", "cpu"], `El ${corto(cpu.n)} se vende sin disipador. Hay que comprar uno.`);
        else if (cpu.stock === "?") di("aviso", ["disipador", "cpu"], "No está confirmado que todas las versiones de este procesador traigan disipador. Miren el contenido de la caja en la tienda.");
        else if (cpu.w > cool.cap) di("aviso", ["disipador", "cpu"], `El disipador incluido alcanza para uso normal. Con carga larga, este procesador llega a ${cpu.w} W y hará más ruido o bajará su velocidad.`);
      } else if (cpu.w > cool.cap)
        di("aviso", ["disipador", "cpu"], `El procesador llega a ${cpu.w} W y estimamos que este disipador rinde bien hasta unos ${cool.cap} W. Funciona, con más ruido y menos velocidad sostenida.`);
    }
    if (cool && caja) {
      if (cool.alt && cool.alt > caja.alt) di("error", ["disipador", "caja"], `El disipador mide ${cool.alt} mm de alto y el gabinete acepta ${caja.alt} mm.`);
      else if (cool.alt && !cool.incluido && caja.alt - cool.alt < 3) di("aviso", ["disipador", "caja"], `El disipador entra con ${caja.alt - cool.alt} mm de margen.`);
      if (cool.rad && caja.rad) {
        const l = lugaresRad(caja, cool.rad);
        if (!l.length) di("error", ["disipador", "caja"], `El gabinete no tiene lugar para un radiador de ${cool.rad} mm.`);
        else {
          if (l.length === 1 && l[0] === "frente") di("aviso", ["disipador", "caja", "gpu"], `El radiador de ${cool.rad} mm solo cabe al frente y le quita espacio a la tarjeta gráfica. Midan antes de comprar.`);
          else di("nota", ["disipador", "caja"], `El radiador de ${cool.rad} mm cabe ${l.map(x => LUGAR[x]).join(" o ")}.`);
          if (caja.tam === "ITX") di("aviso", ["disipador", "caja"], "En un gabinete tan pequeño, comparen el grosor del radiador con sus ventiladores contra el espacio que indica el manual.");
        }
      }
    }
    if (fuente && caja) {
      if (caja.psu && !caja.psu.includes(fuente.ff)) {
        if (fuente.ff === "SFX") di("aviso", ["fuente", "caja"], "Es una fuente SFX en un gabinete ATX. Hace falta un adaptador de montaje, que a veces se vende aparte.");
        else di("error", ["fuente", "caja"], `El gabinete solo acepta fuentes ${caja.psu.join(" o ")} y esta es ${fuente.ff}.`);
      }
      if (fuente.mm > caja.psuMm) di("error", ["fuente", "caja"], `La fuente mide ${fuente.mm} mm y el gabinete acepta ${caja.psuMm} mm.`);
    }
    if (fuente && (cpu || gpu)) {
      const c = consumo(b);
      if (fuente.w < c.total) di("error", ["fuente", "gpu", "cpu"], `El equipo puede pedir unos ${c.total} W y la fuente entrega ${fuente.w} W.`);
      else if (gpu && fuente.w < gpu.psu) di("aviso", ["fuente", "gpu"], `El fabricante de la tarjeta pide una fuente de ${gpu.psu} W y esta es de ${fuente.w} W.`);
      else if (fuente.w < c.total * 1.2) di("aviso", ["fuente", "gpu", "cpu"], `La fuente queda justa: ${fuente.w} W para un consumo estimado de ${c.total} W. Conviene dejar un 20 % de margen.`);
    }
    if (fuente && gpu) {
      if (gpu.h && fuente.h === 0) {
        if (!gpu.adapt) { /* la ficha del fabricante no dice qué adaptador trae */
          if (fuente.p8 === 0) di("error", ["fuente", "gpu"], "La tarjeta usa el conector 12V-2x6. La fuente no lo trae ni tiene cables de 8 pines para un adaptador.");
          else di("aviso", ["fuente", "gpu"], `La tarjeta usa el conector 12V-2x6 y la fuente no lo trae. No tenemos el dato de cuántos cables de 8 pines ocupa su adaptador${fuente.p8 ? `, y esta fuente tiene ${fuente.p8}` : ""}. Confírmenlo con el fabricante o escojan una fuente con ese conector.`);
        }
        else if (fuente.p8 === undefined) di("aviso", ["fuente", "gpu"], `La tarjeta usa el conector 12V-2x6 y la fuente no lo trae. Miren si tiene ${gpu.adapt} cables de 8 pines libres para el adaptador.`);
        else if (fuente.p8 >= gpu.adapt) di("aviso", ["fuente", "gpu"], `La tarjeta usa el conector 12V-2x6 y la fuente no lo trae. Habría que usar el adaptador de la tarjeta, que ocupa ${gpu.adapt} cables de 8 pines.`);
        else di("error", ["fuente", "gpu"], `La tarjeta usa el conector 12V-2x6. La fuente no lo trae ni tiene los ${gpu.adapt} cables de 8 pines que pide el adaptador.`);
      }
      if (gpu.p8 && fuente.p8 !== undefined) {
        const hay = fuente.p8 + (fuente.p8a || 0);
        if (gpu.p8 > hay) di("error", ["fuente", "gpu"], `La tarjeta pide ${gpu.p8} conectores de 8 pines y la fuente tiene ${hay}.`);
        else if (gpu.p8 > fuente.p8) di("nota", ["fuente", "gpu"], "Para completar los conectores de 8 pines hay que usar el cable adaptador que viene con la fuente.");
      }
    }
    const nvme = [ssd, ssd2].filter(x => x && x.gen);
    if (placa && nvme.length > placa.m2.length) di("error", ["ssd2", "placa"], `La placa tiene ${placa.m2.length === 1 ? "1 ranura" : placa.m2.length + " ranuras"} M.2.`);
    if (placa && ssd && ssd.gen === 5 && ((!placa.propia && !placa.m2.includes(5)) || (cpu && cpu.fam === "8000")))
      di("aviso", ["ssd", "placa"], "El SSD es Gen5 y este equipo lo hará trabajar a Gen4. Funciona, pero pagan por velocidad que no van a usar.");
    if (caja && ssd2 && !ssd2.gen && !ssd2.sata && caja.bah === 0) di("error", ["ssd2", "caja"], "El gabinete no tiene bahía para discos de 3.5 pulgadas.");
    if (placa && !placa.wifi) di("nota", ["placa"], "La placa no trae Wi-Fi. Hay que conectar el equipo por cable o agregar un adaptador.");
    if (caja && caja.fans === 0 && !caja.sinFan && !vent) di("aviso", ["caja", "vent"], "Este gabinete se vende sin ventiladores en su versión básica. Agréguenlos a la lista.");
    if (caja && vent && caja.tam === "ITX" && vent.mm === 140) di("aviso", ["caja", "vent"], "En un gabinete de este tamaño, los ventiladores de 120 mm son la opción segura.");
    if (gpu && monitor && monitor.hz > 60) {
      const o = { "1080p": 1, "1440p": 2, "4K": 3 };
      if (o[monitor.res] > o[gpu.res]) di("aviso", ["gpu", "monitor"], `El monitor es ${monitor.res} y esta gráfica rinde mejor en ${gpu.res}. En juegos pesados habrá que bajar la calidad o usar reescalado.`);
    }
    if (!gpu && cpu && cpu.igpu && monitor && monitor.hz > 60) di("nota", ["cpu", "monitor"], "Con gráficos integrados, un monitor de alta frecuencia solo se aprovecha en el escritorio y en juegos muy ligeros.");
    if (so && so.id === "linux") di("nota", ["so"], "En Linux, varios juegos con sistema antitrampas y programas como Photoshop no funcionan. Revisen los que usan a diario.");
    for (const c in b) if (b[c].falta && b[c].falta.length) di("aviso", [c], `De ${SUYA[c]} falta ${b[c].falta.join(", ").replace(/, ([^,]*)$/, " y $1")}. Esa parte no la pudimos revisar.`);
    if (cool && cool.propia && cpu) di("nota", ["disipador", "cpu"], "No sabemos cuánto calor saca su disipador ni si trae el soporte para este zócalo. Confírmenlo en la ficha del fabricante.");
    return r;
  }

  const corto = n => n.replace(/^(AMD|Intel|NVIDIA) /, "");

  /* Qué impediría elegir esta pieza con lo que ya hay en la lista. */
  function choques(lista, cat, id) {
    return revisar({ ...lista, [cat]: id }).filter(x => x.nivel === "error" && x.cats.includes(cat)
      /* Elegir primero un procesador sin gráficos integrados es válido: la gráfica viene después. */
      && !(cat === "cpu" && x.cats[1] === "gpu" && !lista.gpu));
  }

  /* ---------- Sugerencias por perfil ---------- */
  const USOS = [
    { id: "juegos", n: "Jugar", d: "Juegos en el PC", res: 1 },
    { id: "personal", n: "Uso personal y estudio", d: "Navegar, clases, documentos y películas" },
    { id: "negocio", n: "Negocio y oficina", d: "Facturación, hojas de cálculo, videollamadas y punto de venta" },
    { id: "creacion", n: "Crear contenido", d: "Edición de video, fotografía y diseño" },
    { id: "stream", n: "Jugar y transmitir", d: "Directos y grabación mientras juegan", res: 1 },
    { id: "codigo", n: "Programar", d: "Desarrollo, contenedores y máquinas virtuales" },
    { id: "ia", n: "IA local", d: "Modelos de lenguaje e imágenes en su propio equipo" },
    { id: "cad", n: "3D, CAD y render", d: "Blender, arquitectura e ingeniería" }
  ];
  /* Índice 0, 1, 2 = ahorro, equilibrado, alto */
  const CPU = {
    juegos: { AMD: ["r55600", "r57500x3d", "r79800x3d"], Intel: ["i514400f", "u5250kp", "u7270kp"] },
    stream: { AMD: ["r57600x", "r79700x", "r79800x3d"], Intel: ["i514400f", "u5250kp", "u7270kp"] },
    personal: { AMD: ["r55600gt", "r58600g", "r79700x"], Intel: ["u5225", "u5225", "u5250kp"] },
    negocio: { AMD: ["r55600gt", "r58600g", "r79700x"], Intel: ["u5225", "u5225", "u5250kp"] },
    codigo: { AMD: ["r59600x", "r79700x", "r99900x"], Intel: ["u5225", "u5250kp", "u7270kp"] },
    creacion: { AMD: ["r57600x", "r99900x", "r99950x3d"], Intel: ["u5250kp", "u7270kp", "u7270kp"] },
    ia: { AMD: ["r57600x", "r79700x", "r99950x3d"], Intel: ["u5250kp", "u5250kp", "u7270kp"] },
    cad: { AMD: ["r79700x", "r99900x", "r99950x3d"], Intel: ["u5250kp", "u7270kp", "u7270kp"] }
  };
  const GPUJ = { "1080p": ["rtx5060", "rx9060xt", "rtx5070"], "1440p": ["rx9060xt", "rx9070", "rtx5070ti"], "4K": ["rx9070xt", "rtx5070ti", "rtx5080"] };
  const GPUS = { "1080p": ["rtx5060", "rtx5060ti", "rtx5070"], "1440p": ["rtx5060ti", "rtx5070", "rtx5070ti"], "4K": ["rtx5070ti", "rtx5080", "rtx5090"] };
  const GPU = { creacion: ["rtx5060ti", "rtx5070ti", "rtx5080"], ia: ["rtx5060ti", "rtx5070ti", "rtx5090"], cad: ["rtx5060ti", "rtx5070ti", "rtx5080"], personal: [], negocio: [], codigo: [] };
  const RAMGB = { juegos: [16, 32, 32], stream: [32, 32, 64], personal: [16, 16, 32], negocio: [16, 16, 32], codigo: [32, 32, 64], creacion: [32, 64, 64], ia: [32, 64, 128], cad: [32, 64, 128] };
  const SSD = { base: ["nv31t", "sn71001t", "sn71002t"], grande: ["nv32t", "sn71002t", "s990pro2t"] };

  function sugerir(r) {
    const n = +r.costo, L = {}, razones = [];
    const por = (cat, t) => razones.push({ cat, t });
    const marca = r.marca === "Intel" ? "Intel" : "AMD";
    const juega = r.uso === "juegos" || r.uso === "stream";

    let cpu = CPU[r.uso][marca][n];
    if (r.tam === "ITX") cpu = { r55600: "r57600x", r55600gt: "r58600g", i514400f: "u5250kp" }[cpu] || cpu;
    L.cpu = cpu;
    let gpu = r.uso === "juegos" ? GPUJ[r.res][n] : r.uso === "stream" ? GPUS[r.res][n] : GPU[r.uso][n];
    if (gpu === "rtx5090" && r.tam === "ITX") gpu = "rtx5080";
    if (gpu) L.gpu = gpu;

    /* Prueba los candidatos en orden y se queda con el primero sin errores ni avisos. */
    const elegir = (cat, ids) => {
      const malos = id => revisar({ ...L, [cat]: id }).filter(x => x.cats.includes(cat) && !(cat === "caja" && x.cats.includes("vent")) && !/BIOS/.test(x.texto));
      const ok = ids.find(id => !malos(id).some(x => x.nivel !== "nota")) || ids.find(id => !malos(id).some(x => x.nivel === "error"));
      if (ok) L[cat] = ok;
    };
    const orden = (cat, f) => D.piezas[cat].filter(f || (() => true)).sort((a, b) => a.costo - b.costo).map(p => p.id);

    const c = pieza("cpu", cpu);
    const placas = D.piezas.placa.filter(p => p.socket === c.socket && (r.wifi !== "si" || p.wifi) &&
      (r.tam === "ITX" ? p.ff === "ITX" : p.ff !== "ITX" && (r.tam !== "mATX" || p.ff === "mATX")));
    const lista = placas.length ? placas : D.piezas.placa.filter(p => p.socket === c.socket && p.ff !== "ITX");
    const deseo = n === 0 ? 1 : n === 1 ? 2 : c.w >= 200 ? 5 : 3;
    lista.sort((a, b) => Math.abs(a.costo - deseo) - Math.abs(b.costo - deseo) || a.costo - b.costo);
    L.placa = lista[0].id;

    const gb = Math.max(RAMGB[r.uso][n], juega && r.res === "4K" ? 32 : 0), tipo = pieza("placa", L.placa).ram;
    const kits = D.piezas.ram.filter(k => k.tipo === tipo && k.gb >= Math.min(gb, tipo === "DDR4" ? 32 : 128)).sort((a, b) => a.gb - b.gb || (n === 2 ? b.costo - a.costo : a.costo - b.costo));
    L.ram = kits[0].id;
    L.ssd = (["personal", "negocio", "codigo"].includes(r.uso) ? SSD.base : (juega && n === 0) ? ["nv31t"] : SSD.grande)[(juega && n === 0) ? 0 : n];

    const cajas = r.tam === "ITX" ? ["nr200pv2", "terra"] : r.tam === "mATX" ? (n ? ["a3matx", "q300lv2"] : ["q300lv2", "a3matx"])
      : [["montechxr", "air903"], ["air903", "montechxr", "frame4000d"], ["lancool217", "h9flow", "frame4000d"]][n];
    elegir("caja", cajas);
    const frios = r.tam === "ITX" ? (c.w > 125 ? ["lf240", "axp90"] : ["axp90", "lf240"]) :
      c.w > 200 ? ["lf360", "nhd15g2", "lf240"] :
      n === 0 ? ["stock", "assassinx", "pa120se", "lf240"] : ["pa120se", "ps120se", "assassinx", "lf240"];
    elegir("disipador", c.stock === 1 && c.w <= 90 ? ["stock", ...frios] : frios.filter(x => x !== "stock"));
    const fp = D.piezas.fuente.filter(f => (r.tam === "ITX") === (f.ff === "SFX") && (n === 0 || f.ef !== "Bronze" || !L.gpu));
    elegir("fuente", fp.sort((a, b) => a.w - b.w || a.costo - b.costo).map(f => f.id));
    const cj = pieza("caja", L.caja);
    if (cj && cj.fans === 0 && !cj.sinFan) L.vent = "p12x5";
    L.so = r.uso === "negocio" ? "w11pro" : "w11home";
    if (r.uso === "negocio" || (r.uso === "creacion" && cj.bah)) L.ssd2 = r.uso === "negocio" && !cj.bah ? "x2nv31t" : "x2barra4t";
    if (juega) L.monitor = { "1080p": "m1080", "1440p": n === 2 ? "m1440oled" : "m1440", "4K": n === 2 ? "m4koled" : "m4k" }[r.res];

    /* Explicación */
    const b = abrir(L), nom = USOS.find(u => u.id === r.uso).n.replace(/^[A-Z](?=[a-záéíóú])/, x => x.toLowerCase()); /* «IA» y «CAD» quedan en mayúsculas */
    por("cpu", {
      juegos: b.cpu.x3d ? "En juegos la caché pesa más que la cantidad de núcleos, y los X3D llevan 96 MB o más." : `Alcanza para acompañar a esta gráfica en ${r.res}. En juegos, el dinero adicional rinde más en la tarjeta que en el procesador.`,
      stream: "La codificación del directo la hace la tarjeta gráfica (NVENC). El procesador queda libre para el juego y los programas de escena.",
      personal: "Trae gráficos integrados. Para navegar, estudiar y ver video no hace falta pagar una tarjeta aparte.",
      negocio: "Trae gráficos integrados y consume poco. Menos piezas significa menos cosas que fallen.",
      codigo: "Los núcleos adicionales acortan las compilaciones y permiten tener varias máquinas virtuales abiertas.",
      creacion: "La exportación y las vistas previas aprovechan todos los núcleos.",
      ia: "En IA local manda la tarjeta gráfica. El procesador solo tiene que alimentarla de datos.",
      cad: "El modelado pide frecuencia alta y el render final pide núcleos. Este reparte bien ambas cosas."
    }[r.uso]);
    if (b.gpu) por("gpu", r.uso === "ia" ? `Sus ${b.gpu.vram} GB de VRAM deciden qué modelos caben completos. Es NVIDIA porque CUDA sigue siendo el entorno con más programas compatibles.`
      : juega ? `Dimensionada para ${r.res}. Tiene ${b.gpu.vram} GB de VRAM${b.gpu.vram <= 8 ? ", el límite más probable en los juegos nuevos" : ""}.`
      : `Es NVIDIA porque varios programas de edición y render aceleran con CUDA u OptiX. Sus ${b.gpu.vram} GB de VRAM dan margen a proyectos grandes.`);
    else por("gpu", "No va tarjeta gráfica: los gráficos integrados bastan para este uso. Si cambian de idea, el gabinete tiene espacio.");
    por("placa", `Tiene el zócalo ${b.placa.socket}, memoria ${b.placa.ram}, ${b.placa.m2.length} ranuras M.2 y ${b.placa.wifi || "conexión por cable"}.${b.placa.socket === "AM4" || b.placa.socket === "LGA1700" ? " La plataforma no recibirá procesadores nuevos. Es el precio de gastar menos hoy." : ""}`);
    por("ram", `${b.ram.gb} GB en dos módulos, para activar el doble canal. ${b.ram.gb === 16 ? "Es el mínimo razonable y se elige por el precio actual de la memoria." : "Cantidad pensada para " + nom + "."}`);
    por("ssd", `${b.ssd.tb} TB Gen${b.ssd.gen}. ${b.ssd.tb === 1 ? "Alcanza para el sistema y los programas principales." : "Los proyectos y los juegos actuales llenan 1 TB con facilidad."}`);
    por("caja", `Acepta tarjetas de hasta ${b.caja.gpu} mm y disipadores de hasta ${b.caja.alt} mm. ${b.caja.fans ? "Incluye " + b.caja.fans + (b.caja.fans === 1 ? " ventilador." : " ventiladores.") : "Viene sin ventiladores, por eso van en la lista."}`);
    if (b.disipador) por("disipador", b.disipador.incluido ? "Viene en la caja del procesador y basta para su consumo." : `El procesador llega a ${b.cpu.w} W. Este disipador lo cubre según nuestra estimación.`);
    if (b.fuente) por("fuente", `${b.fuente.w} W para un consumo máximo estimado de ${consumo(b).total} W${b.gpu ? ` y una gráfica cuyo fabricante pide ${b.gpu.psu} W` : ""}.`);
    if (b.ssd2) por("ssd2", r.uso === "negocio" ? "Disco para copias de seguridad. Guarden además una copia fuera del equipo." : "Disco para archivar proyectos terminados y dejar libre el SSD.");
    if (b.so && r.uso === "negocio") por("so", "La versión Pro agrega BitLocker y permite entrar al equipo por Escritorio remoto.");
    return { lista: L, razones };
  }

  window.MOTOR = { pieza, abrir, consumo, revisar, choques, sugerir, lugaresRad, corto, USOS, FF };
})();

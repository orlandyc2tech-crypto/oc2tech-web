/* Piezas que no están en el catálogo y agrega el visitante ("La mía no está en la lista").
   Se guardan los datos tal como los escribió; armar() los convierte en una pieza con los
   mismos campos de piezas.js. Todo lo que entra se valida aquí, también lo que llega en un
   enlace compartido. Un dato vacío queda sin revisar y motor.js lo dice. */
(function () {
  const D = window.OC2;
  const SI = [["", "No lo sé"], ["1", "Sí"], ["0", "No"]];
  const ZOCALOS = { AM4: ["DDR4"], AM5: ["DDR5"], LGA1700: ["DDR4", "DDR5"], LGA1851: ["DDR5"] };
  const zoc = Object.keys(ZOCALOS).map(z => [z, z]);
  /* k: clave, t: pregunta, u: unidad, min y max: número válido, op: opciones, falta: dato que se deja de revisar si queda vacío */
  const CAMPOS = {
    cpu: [
      { k: "soc", t: "Zócalo", op: zoc, req: 1 },
      { k: "igpu", t: "¿Trae gráficos integrados?", op: [["1", "Sí"], ["0", "No"]], req: 1 },
      { k: "stock", t: "¿Incluye disipador?", op: SI },
      { k: "w", t: "Consumo máximo", u: "W", min: 10, max: 500, falta: "el consumo" }],
    placa: [
      { k: "soc", t: "Zócalo", op: zoc, req: 1 },
      { k: "ff", t: "Tamaño", op: [["ATX", "ATX"], ["mATX", "micro-ATX"], ["ITX", "mini-ITX"]], req: 1 },
      { k: "ram", t: "Tipo de RAM", op: [["DDR4", "DDR4"], ["DDR5", "DDR5"]], req: 1 },
      { k: "slots", t: "Ranuras de RAM", op: [["4", "4"], ["2", "2"]], req: 1 },
      { k: "m2", t: "Ranuras M.2", op: [["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"], ["5", "5"]], req: 1 },
      { k: "wifi", t: "¿Trae Wi-Fi?", op: [["1", "Sí"], ["0", "No"]], req: 1 }],
    ram: [
      { k: "tipo", t: "Tipo", op: [["DDR5", "DDR5"], ["DDR4", "DDR4"]], req: 1 },
      { k: "gb", t: "Capacidad total", u: "GB", min: 4, max: 512, req: 1 },
      { k: "mod", t: "Módulos", op: [["2", "2"], ["1", "1"], ["4", "4"]], req: 1 },
      { k: "mhz", t: "Velocidad", u: "MT/s", min: 1600, max: 12000 }],
    gpu: [
      { k: "vram", t: "Memoria de video", u: "GB", min: 1, max: 128 },
      { k: "mm", t: "Largo", u: "mm", min: 100, max: 450, falta: "el largo" },
      { k: "w", t: "Consumo", u: "W", min: 20, max: 1000, falta: "el consumo" },
      { k: "psu", t: "Fuente que pide el fabricante", u: "W", min: 200, max: 2000 },
      { k: "con", t: "Conector de energía", op: [["", "No lo sé"], ["h", "12V-2x6 (16 pines)"], ["1", "1 de 8 pines"], ["2", "2 de 8 pines"], ["3", "3 de 8 pines"], ["0", "No lleva"]], falta: "el conector de energía" }],
    ssd: [
      { k: "tb", t: "Capacidad", u: "TB", min: .1, max: 32, req: 1 },
      { k: "gen", t: "Interfaz", op: [["4", "PCIe Gen4"], ["5", "PCIe Gen5"], ["3", "PCIe Gen3"]], req: 1 }],
    ssd2: [
      { k: "tb", t: "Capacidad", u: "TB", min: .1, max: 64, req: 1 },
      { k: "tipo", t: "Tipo", op: [["nvme", "M.2 NVMe"], ["hdd", "Disco duro de 3.5 pulgadas"], ["sata", "SSD SATA de 2.5 pulgadas"]], req: 1 }],
    caja: [
      { k: "ff", t: "Placa más grande que acepta", op: [["ATX", "ATX"], ["mATX", "micro-ATX"], ["ITX", "mini-ITX"]], req: 1 },
      { k: "gpu", t: "Largo máximo de tarjeta gráfica", u: "mm", min: 100, max: 600, falta: "el largo máximo de tarjeta gráfica" },
      { k: "alt", t: "Altura máxima del disipador", u: "mm", min: 30, max: 250, falta: "la altura máxima del disipador" },
      { k: "psu", t: "Fuente que acepta", op: [["", "No lo sé"], ["ATX", "ATX"], ["SFX", "Solo SFX"]], falta: "el formato de la fuente" },
      { k: "rad", t: "Radiador más grande", op: [["", "No lo sé"], ["0", "Ninguno"], ["120", "120 mm"], ["240", "240 mm"], ["360", "360 mm"]], falta: "los radiadores que acepta" },
      { k: "fans", t: "Ventiladores incluidos", op: [["", "No lo sé"], ["0", "Ninguno"], ["1", "1"], ["2", "2"], ["3", "3"], ["4", "4 o más"]] }],
    disipador: [
      { k: "tipo", t: "Tipo", op: [["aire", "Aire"], ["liquido", "Líquido"]], req: 1 },
      { k: "alt", t: "Altura, si es de aire", u: "mm", min: 20, max: 220 },
      { k: "rad", t: "Radiador, si es líquido", op: [["", "No lo sé"], ["120", "120 mm"], ["240", "240 mm"], ["360", "360 mm"]] }],
    fuente: [
      { k: "w", t: "Potencia", u: "W", min: 200, max: 3000, req: 1 },
      { k: "ff", t: "Formato", op: [["ATX", "ATX"], ["SFX", "SFX"]], req: 1 },
      { k: "mm", t: "Largo", u: "mm", min: 80, max: 300, falta: "el largo" },
      { k: "h", t: "¿Trae conector 12V-2x6?", op: SI, falta: "si trae conector 12V-2x6" },
      { k: "p8", t: "Conectores PCIe de 8 pines", op: [["", "No lo sé"], ["0", "0"], ["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"], ["5", "5 o más"]], falta: "los conectores de 8 pines" }],
    vent: [
      { k: "cant", t: "Cantidad", u: "", min: 1, max: 12, req: 1 },
      { k: "mm", t: "Tamaño", op: [["120", "120 mm"], ["140", "140 mm"]], req: 1 }]
  };
  const HOLGURA = { n: 80, total: 30 };

  /* Devuelve los datos limpios, o null si falta el nombre o un dato obligatorio */
  function limpiar(c, x) {
    if (!Object.hasOwn(CAMPOS, c) || !x || typeof x !== "object") return null;
    const n = String(x.n || "").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, HOLGURA.n), r = { n };
    if (!n) return null;
    for (const q of CAMPOS[c]) {
      let v = x[q.k] === undefined || x[q.k] === null ? "" : String(x[q.k]).trim();
      if (q.op) { if (!q.op.some(o => o[0] === v)) v = ""; }
      else { v = v.replace(",", "."); const f = v === "" ? NaN : Number(v); v = f >= q.min && f <= q.max ? String(q.k === "tb" ? f : Math.round(f)) : ""; }
      if (v !== "") r[q.k] = v; else if (q.req) return null;
    }
    if (x.tengo) r.tengo = 1;
    return r;
  }
  /* Mismo dato, mismo id: así un enlace compartido no crea copias */
  function clave(c, r) { let h = 5381, g = 52711; for (const l of c + JSON.stringify(r)) { const k = l.codePointAt(0); h = (h * 33 ^ k) >>> 0; g = (g * 31 + k) >>> 0; } return "mia" + h.toString(36) + g.toString(36); }

  function armar(c, x) {
    const r = limpiar(c, x); if (!r) return null;
    const num = k => r[k] === undefined ? undefined : +r[k], p = { id: clave(c, r), n: r.n, costo: 0, generico: 1, propia: 1, tengo: r.tengo, crudo: r };
    p.falta = CAMPOS[c].filter(q => q.falta && r[q.k] === undefined).map(q => q.falta);
    if (c === "cpu") Object.assign(p, { socket: r.soc, ram: ZOCALOS[r.soc], igpu: r.igpu === "1" ? "Sí" : 0, stock: r.stock === undefined ? "?" : +r.stock, w: num("w") });
    if (c === "placa") Object.assign(p, { socket: r.soc, ff: r.ff, ram: r.ram, slots: +r.slots, m2: Array(+r.m2).fill("?"), wifi: r.wifi === "1" ? "Sí" : 0 });
    if (c === "ram") Object.assign(p, { tipo: r.tipo, gb: +r.gb, mod: +r.mod, mhz: num("mhz") });
    if (c === "gpu") Object.assign(p, { vram: num("vram"), mm: num("mm"), w: num("w"), psu: num("psu") }, r.con === "h" ? { h: 1, adapt: (num("w") || 300) > 450 ? 4 : (num("w") || 300) > 300 ? 3 : 2 } : r.con === undefined ? {} : { h: 0, p8: +r.con });
    if (c === "ssd") Object.assign(p, { tb: +r.tb, gen: +r.gen, tipo: "M.2 NVMe" });
    if (c === "ssd2") Object.assign(p, { tb: +r.tb }, r.tipo === "nvme" ? { gen: 4, tipo: "M.2 NVMe" } : r.tipo === "sata" ? { sata: 1, tipo: "SSD SATA de 2.5\"" } : { tipo: "Disco duro SATA" });
    if (c === "caja") {
      const t = ["ATX", "mATX", "ITX"], rad = num("rad");
      Object.assign(p, { tam: r.ff, ff: t.slice(t.indexOf(r.ff)), gpu: num("gpu"), alt: num("alt"), psu: r.psu ? [r.psu] : undefined, rad: rad === undefined ? undefined : { algun: [120, 240, 360].filter(m => m <= rad) }, fans: num("fans") });
    }
    if (c === "disipador") {
      if (r.tipo === "aire") { Object.assign(p, { tipo: "Aire", alt: num("alt") }); if (!p.alt) p.falta.push("la altura"); }
      else { Object.assign(p, { tipo: "Líquido", rad: num("rad") }); if (!p.rad) p.falta.push("el tamaño del radiador"); }
    }
    if (c === "fuente") Object.assign(p, { w: +r.w, ff: r.ff, mm: num("mm"), h: num("h"), p8: num("p8") });
    if (c === "vent") Object.assign(p, { cant: +r.cant, mm: +r.mm });
    return p;
  }

  /* Datos típicos del modelo, para no empezar de cero. El largo y el nombre cambian en cada versión. */
  function desde(c, p) {
    const s = v => v === undefined ? "" : String(v);
    return ({
      gpu: () => ({ vram: s(p.vram), w: s(p.w), psu: s(p.psu), con: p.h ? "h" : s(p.p8) }),
      placa: () => ({ soc: p.socket, ram: p.ram }),
      ram: () => ({ tipo: p.tipo, gb: s(p.gb), mod: s(p.mod), mhz: s(p.mhz) }),
      ssd: () => ({ tb: s(p.tb), gen: s(p.gen) }),
      ssd2: () => ({ tb: s(p.tb), tipo: p.gen ? "nvme" : "hdd" }),
      fuente: () => ({ w: s(p.w), ff: p.ff })
    }[c] || (() => ({})))();
  }

  /* Para el dibujo en 3D hace falta una medida aunque no la sepan. Solo se usa para dibujar. */
  function para3d(c, p) {
    if (!p || !p.propia) return p;
    const o = { ...p };
    if (c === "caja") return { ...D.piezas.caja.find(x => x.id === { ATX: "h5flow", mATX: "a3matx", ITX: "nr200pv2" }[p.tam]), rad: p.rad && p.rad.algun.length ? { techo: p.rad.algun } : { techo: [120, 240, 360] } };
    if (c === "gpu") { o.mm = o.mm || 270; o.chip = "Gráfica"; o.marca = "?"; o.fans = o.mm > 285 ? 3 : 2; }
    if (c === "cpu") o.n = "Procesador " + p.socket;
    if (c === "placa") { o.n = p.socket; o.chip = " "; o.sata = 4; }
    if (c === "ram") o.mhz = o.mhz || (p.tipo === "DDR4" ? 3200 : 6000);
    if (c === "disipador") { if (p.tipo === "Aire") { o.alt = p.alt || 150; o.fans = o.alt < 80 ? 2 : 1; if (o.alt < 80) o.n = "AXP90"; } else o.rad = p.rad || 240; }
    if (c === "fuente") { o.n = "FUENTE"; o.mm = p.mm || (p.ff === "SFX" ? 100 : 140); o.ef = ""; }
    return o;
  }

  /* Enlaces: base64 que se puede pegar en una dirección */
  function empacar(o) { return btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
  function abrir(t) { try { if (t.length > 6000) return {}; const o = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.replace(/-/g, "+").replace(/_/g, "/")), x => x.charCodeAt(0)))); return o && typeof o === "object" ? o : {}; } catch (e) { return {}; } }

  D.mias = {};
  window.PROPIAS = { CAMPOS, MAX: HOLGURA.total, armar, desde, para3d, empacar, abrir };
})();

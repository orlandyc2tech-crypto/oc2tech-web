/* Reglas de "Primer día". No toca la pantalla: recibe respuestas y devuelve datos. */
window.PDM = (function () {
  const D = window.PD;

  /* ---------- La lista ---------- */
  /* r = { equipos: [], tv, consola, telefono } */
  function camino(v, r) {
    if (!v.ruta) return null;
    if (Array.isArray(v.ruta)) return v.ruta;
    return v.ruta[(r.equipos.includes("tv") && r.tv) || ""] || v.ruta[""];
  }
  function nota(v, r) {
    if (!v.nota) return "";
    if (v.notaDe) return r.equipos.includes(v.notaDe) ? v.nota[""] : "";
    return (r.equipos.includes("tv") && v.nota[r.tv]) || "";
  }
  /* Grupos por equipo. Una revisión que sirve para varios sale una sola vez, en el primero. */
  function lista(r) {
    const vistos = new Set(), grupos = [];
    const poner = (id, n, l) => { if (l.length) grupos.push({ id, n, l }); };
    const toca = v => !v.si || v.de.some(e => r.equipos.includes(e) && r[e] === v.si);
    const item = v => { vistos.add(v.id); return { ...v, camino: camino(v, r), aparte: nota(v, r), para: v.de.filter(e => r.equipos.includes(e)) }; };
    D.equipos.filter(e => r.equipos.includes(e.id)).forEach(e => {
      const l = D.revisiones.filter(v => !v.ultimo && !vistos.has(v.id) && v.de.includes(e.id) && toca(v)).map(item);
      l.sort((a, b) => !!b.clave - !!a.clave);
      poner(e.id, e.n, l);
    });
    if (r.equipos.length) poner("todos", r.equipos.length > 1 ? "Para todos" : "Antes de botar la caja", D.revisiones.filter(v => v.ultimo).map(item));
    return grupos;
  }
  const faltan = r => r.equipos.filter(e => D.preguntas[e] && !r[e]);
  function avance(r, hechas) {
    const ids = lista(r).flatMap(g => g.l.map(v => v.id));
    return { hechas: ids.filter(i => hechas.includes(i)).length, total: ids.length };
  }

  /* ---------- Hz de la pantalla ---------- */
  /* t = marcas de tiempo de requestAnimationFrame, en ms.
     La mediana dice cuánto dura un cuadro normal; el promedio de los que se le parecen
     corrige los navegadores que redondean la hora a 1 ms. */
  function medirHz(t) {
    const d = t.slice(1).map((x, i) => x - t[i]).filter(x => x > 0).sort((a, b) => a - b);
    if (d.length < 20) return { ok: false };
    const med = d[Math.floor(d.length / 2)], margen = Math.max(1.05, med * .2);
    const buenos = d.filter(x => Math.abs(x - med) <= margen);
    const real = 1000 / (buenos.reduce((a, b) => a + b, 0) / buenos.length);
    const cerca = D.hz.reduce((a, b) => Math.abs(b - real) < Math.abs(a - real) ? b : a);
    return { ok: buenos.length / d.length >= .7, real, hz: Math.abs(cerca - real) / cerca <= .04 ? cerca : Math.round(real) };
  }

  /* ---------- Fecha para devolver ---------- */
  /* Los días se cuentan en UTC para que el cambio de hora no mueva la fecha. */
  const DIA = 864e5;
  const aNum = s => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ""); if (!m) return NaN; const n = Date.UTC(+m[1], m[2] - 1, +m[3]); return aISO(n) === s ? n / DIA : NaN; };
  function aISO(ms) { return new Date(ms).toISOString().slice(0, 10); }
  const deNum = n => aISO(n * DIA);
  const hoy = (f = new Date()) => deNum(Date.UTC(f.getFullYear(), f.getMonth(), f.getDate()) / DIA);
  const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const SEMANA = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  const larga = s => { const f = new Date(aNum(s) * DIA); return `${SEMANA[f.getUTCDay()]} ${f.getUTCDate()} de ${MESES[f.getUTCMonth()]} de ${f.getUTCFullYear()}`; };

  /* p = { tienda, tipo, socio, dia, limite }. Devuelve { estado, ... }:
     falta: faltan respuestas. futuro: la compra no ha ocurrido. fuera: la regla no cubre ese día.
     manual: hay que escribir la fecha del recibo. listo: hay fecha. */
  function plazo(p, ahora = hoy()) {
    const cerrar = (limite, manual) => {
      const quedan = aNum(limite) - aNum(ahora);
      let aviso = null;
      if (quedan >= 0) { const tres = aNum(limite) - 3; aviso = tres > aNum(ahora) ? deNum(tres) : limite; }
      return { estado: "listo", limite, quedan, aviso, antes: aviso ? aNum(limite) - aNum(aviso) : 0, manual: !!manual };
    };
    if (!p.tienda) return { estado: "falta" };
    const t = D.tiendas[p.tienda];
    const aMano = estado => isNaN(aNum(p.limite)) ? { estado } : cerrar(p.limite, true);
    if (!t) return aMano("manual");
    const tipo = t.tipos.find(x => x.id === p.tipo), dia = aNum(p.dia);
    if (!tipo || isNaN(dia)) return { estado: "falta" };
    if (dia > aNum(ahora)) return { estado: "futuro" };
    if (dia < aNum(t.desde) || dia > aNum(t.hasta)) return aMano("fuera");
    const regla = p.socio && tipo.socio ? tipo.socio.find(s => dia <= aNum(s.hasta)).regla : tipo.regla;
    return cerrar(regla.fija || deNum(dia + regla.dias - 1));
  }

  /* Recordatorio de calendario: evento de un día entero con aviso a las 9 de la mañana */
  function ics(r, tienda, sello = new Date()) {
    const c = s => s.replace(/-/g, ""), lim = c(r.limite), dia = c(r.aviso), sig = c(deNum(aNum(r.aviso) + 1));
    const esc = s => s.replace(/([\\;,])/g, "\\$1");
    const doblar = l => { const o = []; let s = "", n = 0; for (const ch of l) { const b = new TextEncoder().encode(ch).length; if (n + b > 73) { o.push(s); s = " "; n = 1; } s += ch; n += b; } o.push(s); return o.join("\r\n"); };
    const titulo = r.antes ? `Quedan ${r.antes} días para devolver` : "Hoy vence el plazo para devolver";
    return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//OC2Tech//Primer dia//ES", "CALSCALE:GREGORIAN", "BEGIN:VEVENT",
      `UID:devolver-${lim}-${dia}@oc2techhub.com`, `DTSTAMP:${sello.toISOString().replace(/[-:]|\.\d+/g, "")}`,
      `DTSTART;VALUE=DATE:${dia}`, `DTEND;VALUE=DATE:${sig}`,
      `SUMMARY:${esc(titulo + (tienda ? ` (${tienda})` : ""))}`,
      `DESCRIPTION:${esc(`Fecha límite: ${larga(r.limite)}. Confírmenla en el recibo. Lista de revisión: https://oc2techhub.com/primer-dia/`)}`,
      "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:Plazo para devolver", "TRIGGER:PT9H", "END:VALARM", "END:VEVENT", "END:VCALENDAR", ""].map(doblar).join("\r\n");
  }

  /* ---------- Texto para copiar y compartir ---------- */
  function texto(r, hechas, p) {
    const o = ["Primer día: qué revisar"];
    lista(r).forEach(g => { o.push("", g.n + ":"); g.l.forEach(v => o.push(`${hechas.includes(v.id) ? "✅" : "⬜"} ${v.t}${v.camino ? ` (${v.camino.join(" > ")})` : ""}`)); });
    if (p && p.estado === "listo") o.push("", `Fecha límite para devolver: ${larga(p.limite)}`);
    o.push("", "Háganla con sus equipos: https://oc2techhub.com/primer-dia/");
    return o.join("\n");
  }

  return { lista, faltan, avance, medirHz, plazo, ics, texto, larga, hoy, aNum, deNum };
})();

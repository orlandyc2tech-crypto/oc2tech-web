/* Busca una pregunta en el índice. No toca la pantalla ni se conecta a nada.
   preparar(indice) devuelve contestar(pregunta), que responde:
     { propia: true } si preguntan quién contesta o solo saludan, o
     { herramienta: { u, h, t, c } | null, trozos: [{ u, h, t, pagina, tipo, fecha, texto }] }
   contestar.sugerir(texto) sirve mientras se escribe y devuelve { herramientas, articulos, otras }, listas de { u, h, t, pagina, tipo, c }.
   Si las dos partes vienen vacías, el tema no está publicado. Nunca arma frases propias. */
import { SINONIMOS, VACIAS, REGLAS, COMPRAR, IDENTIDAD, SIN_PUBLICAR } from "./datos.js";

const sinAcentos = t => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
/* Nombres que se escriben de varias maneras pasan a una sola */
const JUNTAR = [
  [/\busb[\s-]?c\b|\btipo c\b/g, "usbc"], [/\b(wi[\s-]?ff?i|wi[\s-]?fy|guifi|waifi)\b/g, "wifi"], [/\be[\s-]?sim\b/g, "esim"], [/\bplay\s?station\s?(\d)\b|\bplay\s?(\d)\b|\bps\s(\d)\b/g, (m, a, b, c) => "ps" + (a || b || c)],
  [/\bq\b|\bqe\b|\bke\b/g, "que"], [/\bpal\b/g, "para el"], [/\bkiero\b/g, "quiero"], [/\bmuxo\b/g, "mucho"], [/\bbale\b/g, "vale"], [/\b(dura|aguanta|rinde) (la |su )?bateria\b/g, "bateria"], [/\by(am(?:o|an|aron|ada|adas)|eg(?:o|a|an))\b/g, "ll$1"], [/\bseri(?:es|e|s)\s([xs])\b/g, "series$1"], [/\be[\s-]marker\b/g, "emarker"], [/\bs\.\s?(\d{4})\b/g, "s$1"], [/\bs\s(2\d)\b/g, "s$1"],
  [/\b(rtx|gtx|rx|arc|iphone|galaxy|pixel|windows|ryzen|win|moto|switch|macbook|hdmi|ddr)(\d)/g, "$1 $2"], [/\bwin (1[01])\b/g, "windows $1"], [/\b(nueva|proxima) xbox\b|\bxbox (nueva|proxima)\b/g, "project helix"], [/\bburn[\s-]in\b/g, "quemado"],
  [/(\d)\s?(ghz|hz|gb|tb|mbps|gbps|w|pulgadas|dolares)\b/g, "$1 $2"], [/(\d{4})(ti|xt|x3d|x)\b/g, "$1 $2"], [/(\d),(\d{3})\b/g, "$1$2"], [/\bnits?\b/g, "nits"], [/\bgama (baja|media|alta)\b/g, "gama$1"], [/\bvale la pena\b/g, "conviene"], [/\bpc[\s-]gamer\b/g, "pc gamer"]
];
const llano = t => JUNTAR.reduce((x, [a, b]) => x.replace(a, b), sinAcentos(t));
const partir = t => llano(t).match(/[a-z0-9ñ]+(?:\.\d+)*\+?/g) || [];
/* Raíz corta: quita plurales y la última vocal, para que "teclados" encuentre "teclado" */
const raiz = p => { if (/\d/.test(p) || p.length < 5) return p.length === 4 && p.endsWith("s") && !p.endsWith("ss") ? p.slice(0, 3) : p; return p.replace(/(ciones|cion)$/, "c").replace(/(aron|ieron|ando|iendo|amos|emos|adas?|ados?|idas?|idos?|ar|er|ir|an|en)$/, "").replace(/(es|os|as|s)$/, "").replace(/[aeo]$/, ""); };
const conNumero = p => /\d/.test(p);

const PRECIO = raiz("precio"), VARIANTE = /^(ti|xt|pro|ultra|max|plus|fe|xl|air|super)$/, APARTE = /^(por que|que es|que son|como|cuando|donde|cuanto|cuanta)\b/, COMPRO = /\b(compro|comprar|compra|recomiend\w*|mejor|mejores)\b/;
const VACIA = new Set(VACIAS.map(raiz).concat(VACIAS));
const GRUPO = new Map();
SINONIMOS.forEach(l => { const g = [...new Set(l.split(" ").map(raiz))]; g.forEach(r => GRUPO.set(r, [...new Set([...(GRUPO.get(r) || []), ...g])])); });

/* Letras de diferencia entre dos palabras, contando un cambio de orden como una sola */
function distancia(a, b, tope) {
  if (Math.abs(a.length - b.length) > tope) return 9;
  let x = [], y = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    const z = [i];
    for (let j = 1; j <= b.length; j++) {
      z[j] = Math.min(y[j] + 1, z[j - 1] + 1, y[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) z[j] = Math.min(z[j], x[j - 2] + 1);
    }
    x = y; y = z;
  }
  return y[b.length];
}

export function preparar(indice) {
  /* Índice por raíz: en qué trozos sale y con cuánto peso */
  const N = indice.trozos.length, donde = new Map(), largo = [], titulo = [], delSitio = indice.paginas.map(p => new Set(partir(p.t).map(raiz))), propio = [], monto = [], corrido = [], palabras = new Map();
  const PESO = [[1, 4], [3, 1]]; /* campo del trozo, peso: título y texto */
  indice.trozos.forEach((t, i) => {
    let n = 0;
    const sumar = (texto, peso) => partir(texto).forEach(p => {
      const r = raiz(p); if (!conNumero(p) && p.length > 4) palabras.set(p, (palabras.get(p) || 0) + 1);
      if (!donde.has(r)) donde.set(r, new Map());
      const m = donde.get(r); m.set(i, (m.get(i) || 0) + peso); n += peso === 1 ? 1 : 0;
    });
    /* El título de un artículo vale menos que el de una sección: lo comparten varios trozos */
    const pg = indice.paginas[t[0]], general = pg.t === t[1]; PESO.forEach(([c, p]) => sumar(t[c], c === 1 && general ? 1.5 : p)); if (!general) sumar(pg.t, .9);
    propio[i] = general ? .3 : 1;
    monto[i] = /\$\d|\d dolares/.test(sinAcentos(t[3]));
    if (monto[i] && !(donde.get(PRECIO) || new Map()).has(i)) { if (!donde.has(PRECIO)) donde.set(PRECIO, new Map()); donde.get(PRECIO).set(i, 1); }
    titulo[i] = new Set(partir(t[1]).filter(p => !VACIA.has(p)).map(raiz)); corrido[i] = ` ${partir(t[1]).join(" ")} | ${partir(t[3]).join(" ")} `;
    largo[i] = n + 12;
  });
  const media = largo.reduce((a, b) => a + b, 0) / N, idf = r => { const d = donde.get(r); return Math.log(1 + (N - (d ? d.size : 0) + .5) / ((d ? d.size : 0) + .5)); }, TOPE = Math.log(1 + N);
  const conocidas = new Set([...palabras.keys(), ...SINONIMOS.flatMap(l => l.split(" ")).filter(p => p.length > 4), ...REGLAS.flatMap(r => r.si.source.match(/[a-z]{5,}/g) || [])]);
  const activas = new Set(indice.paginas.map(p => p.u));

  /* Arregla faltas de escritura con las palabras que sí existen en el sitio */
  function corregir(p) {
    if (conNumero(p) || p.length < 5 || conocidas.has(p) || donde.has(raiz(p)) || GRUPO.has(raiz(p)) || VACIA.has(p)) return p;
    const tope = p.length > 7 ? 2 : 1; let mejor = p, d = tope + 1, usos = 0;
    for (const c of conocidas) { if (c[0] !== p[0]) continue; const x = distancia(p, c, tope); if (x < d || (x === d && x <= tope && (palabras.get(c) || 0) > usos)) { d = x; mejor = c; usos = palabras.get(c) || 0; } }
    return mejor;
  }

  function regla(frase) {
    for (const r of REGLAS) if (activas.has(r.u) && r.si.test(frase) && !(r.no && r.no.test(frase)) && (!r.compra || (COMPRAR.test(frase) && !APARTE.test(frase)))) return r;
    return null;
  }

  function buscar(ps) {
    /* Medidas y dinero ayudan, pero no obligan: "tele de 55 pulgadas" */
    const blando = i => /^(pulgadas|dolares|gb|tb|hz|ghz|mbps|gbps|megas|anos|w|metros|euros|pesos)$/.test(ps[i + 1] || "") || /^\d+k$/.test(ps[i]);
    let quiere = []; const visto = new Set(), juntas = [], frase = ps.join(" ");
    ps.forEach((p, i) => {
      const r = raiz(p), fijo = conNumero(p) && !blando(i);
      /* "iphone 17" y "s26 ultra" se buscan juntos: un 16 suelto no es un iPhone 16 */
      if (fijo && ps[i - 1] && !VACIA.has(ps[i - 1]) && !conNumero(ps[i - 1]) && !VARIANTE.test(ps[i - 1]) && !(GRUPO.get(raiz(ps[i - 1])) || []).includes(PRECIO)) juntas.push(`${ps[i - 1]} ${p}`);
      if (p === "air" && ps[i - 1] === "iphone") juntas.push("iphone air"); /* un MacBook Air no lo contesta */
      if (fijo && VARIANTE.test(ps[i + 1] || "")) juntas.push(`${p} ${ps[i + 1]}`);
      if (VACIA.has(p) || visto.has(r) || (p.length < 2 && !fijo)) return;
      visto.add(r); quiere.push({ r, alt: GRUPO.get(r) || [r], fijo });
    });
    /* Si preguntan un precio, el trozo tiene que traer uno. La palabra en sí no puntúa */
    const cuesta = quiere.some(q => q.alt.includes(PRECIO)); if (cuesta && quiere.length > 1) quiere = quiere.filter(q => !q.alt.includes(PRECIO));
    if (!quiere.length) return [];
    const nota = new Map(), total = quiere.reduce((s, q) => { const hay = q.alt.filter(a => donde.has(a)); return s + (q.peso = hay.length ? Math.max(1.6, Math.min(...hay.map(idf))) : TOPE); }, 0);
    for (const q of quiere) {
      const suma = new Map();
      for (const a of q.alt) for (const [i, f] of donde.get(a) || []) suma.set(i, Math.max(suma.get(i) || 0, a === q.r ? f : f * .85));
      for (const [i, f] of suma) {
        const x = nota.get(i) || { s: 0, c: 0, n: 0, fijos: 0, tit: 0 }; x.s += q.peso * f * 2.2 / (f + 1.2 * (.4 + .6 * largo[i] / media)); x.c += q.peso; x.n++; if (q.fijo) x.fijos++; if (q.alt.some(a => titulo[i].has(a))) x.tit++; q.pocos = suma.size <= 8; nota.set(i, x);
      }
    }
    const fijos = quiere.filter(q => q.fijo).length, define = /^que (es|son|significa)\b/.test(frase), compro = COMPRO.test(frase);
    let l = [...nota].filter(([i, x]) => x.fijos === fijos && juntas.every(j => corrido[i].includes(` ${j} `)) && (!cuesta || donde.get(PRECIO).has(i)));
    /* Si el modelo está en algún título, los trozos que solo lo mencionan sobran */
    if (juntas.length) { const t = l.filter(([i]) => juntas.every(j => corrido[i].split("|")[0].includes(` ${j} `))); if (t.length) l = t; }
    /* Con una sola palabra, o si preguntan qué comprar, tiene que ser el tema del trozo */
    l = l.filter(([, x]) => (quiere.length > 1 && !compro) || x.tit || (!compro && quiere[0].pocos));
    return l.map(([i, x]) => ({ i, s: x.s * (.15 + .85 * (x.c / total) ** 2) * (1 + propio[i] * x.tit / Math.max(1, titulo[i].size) + .4 * quiere.filter(q => q.alt.some(a => delSitio[indice.trozos[i][0]].has(a))).length / quiere.length) * (juntas.some(j => corrido[i].includes(` ${j} `) && new RegExp(`\\([^)]*${j.split(" ")[1]}`).test(llano(indice.trozos[i][1]))) ? .6 : 1) * (cuesta ? monto[i] ? 1.6 : .6 : 1) * (define && indice.trozos[i][4] ? .3 : 1), c: x.c / total, n: x.n, tit: x.tit, de: quiere.length, fijos })).sort((a, b) => b.s - a.s);
  }

  /* De una ficha con muchas líneas, las 2 primeras y las que tienen que ver con la pregunta */
  function recortar(texto, titulo, ps) {
    const l = texto.split("\n"); if (l.length < 6) return texto;
    const nombre = new Set(partir(titulo).map(raiz)), busca = ps.filter(p => !VACIA.has(p) && !nombre.has(raiz(p))).flatMap(p => GRUPO.get(raiz(p)) || [raiz(p)]);
    const va = l.map(x => partir(x).filter(p => busca.includes(raiz(p))).length > 0), con = l.filter((x, i) => va[i]);
    return (con.length ? [...con.slice(0, 4), ...l.filter((x, i) => !va[i]).slice(0, 1)] : l.slice(0, 5)).join("\n");
  }
  const dar = (i, ps) => { const [p, t, h, x] = indice.trozos[i], pg = indice.paginas[p]; return { u: pg.u, h, t, pagina: pg.t, tipo: pg.k, fecha: pg.f, texto: recortar(x, t, ps) }; };

  function contestar(pregunta) {
    const ps = partir(String(pregunta).slice(0, 400)).map(corregir).flatMap(p => p.split(" ")), frase = ps.join(" ");
    if (IDENTIDAD.test(frase)) return { propia: true, herramienta: null, trozos: [] };
    const r = regla(frase);
    if (!r && SIN_PUBLICAR.test(frase)) return { herramienta: null, trozos: [] };
    const l = buscar(ps), alto = l.length ? l[0].s : 0;
    /* Hace falta cubrir casi toda la pregunta. Con herramienta a mano, se exige más. */
    const pasa = x => x.c >= (r ? .8 : .63) && x.n >= Math.min(2, x.de) && x.s >= alto * .6;
    let ok = l.filter(pasa);
    if (r) ok = ok.filter(x => {
      const t = indice.trozos[x.i], parte = x.tit / x.de;
      if (t[4] && !x.fijos && !(x.tit > 1 && parte > .6)) return false;
      return x.de > 1 || !r.compra ? indice.paginas[t[0]].u === r.u || parte > .5 || (r.compra && x.tit > 0) : false;
    });
    if (r && r.trozo) { const i = indice.trozos.findIndex(t => t[1] === r.trozo); if (i >= 0) ok = [{ i }]; }
    const pg = r && indice.paginas.find(p => p.u === r.u);
    return { herramienta: pg ? { u: pg.u, h: r.h || "", t: pg.t, c: pg.c, tipo: pg.k } : null, trozos: ok.slice(0, 3).map(x => dar(x.i, ps)) };
  }

  /* Mientras se escribe: la última palabra puede estar a medias, así que se prueba también con las que empiezan igual */
  const titulos = indice.paginas.map(p => partir(p.t)), todas = new Set([...conocidas, ...titulos.flat()]);
  contestar.sugerir = texto => {
    const ps = partir(String(texto).slice(0, 200)), ultima = ps.pop(), antes = ps.map(corregir).flatMap(p => p.split(" ")), notas = new Map();
    const vacio = { herramientas: [], articulos: [], otras: [] };
    if (!ultima || (ultima.length < 2 && !antes.length)) return vacio;
    const usos = p => palabras.get(p) || 0, empiezan = VACIA.has(ultima) ? [] : [...todas].filter(p => p !== ultima && p.startsWith(ultima)).sort((a, b) => usos(b) - usos(a)).slice(0, 5);
    const conoce = conNumero(ultima) || VACIA.has(ultima) || donde.has(raiz(ultima)) || GRUPO.has(raiz(ultima));
    const finales = conoce || empiezan.length ? [...(conoce ? [ultima] : []), ...empiezan] : corregir(ultima).split(" ").slice(0, 1);
    const anotar = (n, s, i) => { const x = notas.get(n); if (!x) notas.set(n, { s, i }); else { if (x.i === undefined) x.i = i; x.s = Math.max(x.s, s); } };
    /* Nombre de la página: lo que se busca más a menudo */
    const claves = [...antes, ultima].filter(p => !VACIA.has(p)), base = 100;
    if (claves.length) titulos.forEach((t, n) => { const de = f => claves.every(c => t.some(p => p.startsWith(f(c)))), h = indice.paginas[n].k === "herramienta" ? 1 : 0; if (de(c => c)) anotar(n, base * 2 + h); else if (de(c => raiz(c).length > 2 ? raiz(c) : c)) anotar(n, base * 1.2 + h); });
    finales.forEach((f, k) => {
      const frase = [...antes, f], r = regla(frase.join(" ")), l = buscar(frase), alto = l.length ? l[0].s : 0;
      if (r) anotar(indice.paginas.findIndex(p => p.u === r.u), base * 1.5 - k);
      l.filter(x => x.c >= .63 && x.n >= Math.min(2, x.de) && x.s >= alto * .35).forEach(x => anotar(indice.trozos[x.i][0], Math.min(base, x.s) * (conoce && !k ? 1 : .8), x.i));
    });
    for (const [n, x] of [...notas].sort((a, b) => b[1].s - a[1].s)) {
      const p = indice.paginas[n], t = x.i === undefined || x.s > base ? null : indice.trozos[x.i];
      vacio[p.k === "herramienta" ? "herramientas" : p.k === "articulo" ? "articulos" : "otras"].push({ u: p.u, h: t ? t[2] : "", t: t ? t[1] : p.t, pagina: p.t, tipo: p.k, c: p.c });
    }
    return { herramientas: vacio.herramientas.slice(0, 4), articulos: vacio.articulos.slice(0, 5), otras: vacio.otras.slice(0, 2) };
  };
  return contestar;
}

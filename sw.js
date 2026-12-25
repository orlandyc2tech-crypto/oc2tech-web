/* Modo sin conexión de la aplicación de OC²Tech. Cómo funciona: app/LEEME.md

   PARA APAGARLO: cambiar true por false en la línea de abajo y publicar.
   Cada equipo borra su copia la próxima vez que abra la página con internet, y todo vuelve a funcionar
   como una página normal. No borrar este archivo: aun apagado, es lo que impide que un mensaje
   compartido desde otra aplicación salga del teléfono. */
const SIN_CONEXION = true;

const LISTA = "/app/lista.json", ESTADO = "/app/estado-de-la-copia", AVISO = "/app/sin-conexion.html", RECIBIR = "/estafa/recibir";
const CAJA = "oc2-copia-", ESPERA = 10000;

addEventListener("install", () => skipWaiting());
addEventListener("activate", ev => ev.waitUntil((async () => { if (!SIN_CONEXION) await borrar(); await clients.claim(); })()));
const borrar = async menos => { for (const n of await caches.keys()) if (n.startsWith(CAJA) && n !== menos) await caches.delete(n); };

/* ---------- La copia: una caja completa y coherente, nunca mitad vieja y mitad nueva ---------- */
/* Una caja sin ESTADO está a medio bajar y no se usa */
async function copia() {
  if (!SIN_CONEXION) return null;
  let mejor = null;
  for (const nombre of await caches.keys()) {
    if (!nombre.startsWith(CAJA)) continue;
    const caja = await caches.open(nombre), r = await caja.match(ESTADO);
    if (r) { const estado = await r.json(); if (!mejor || estado.fecha > mejor.estado.fecha) mejor = { nombre, caja, estado }; }
  }
  return mejor;
}
const huella = async b => [...new Uint8Array(await crypto.subtle.digest("SHA-256", b))].slice(0, 8).map(x => x.toString(16).padStart(2, "0")).join("");
const anotar = (caja, version, archivos) => caja.put(ESTADO, new Response(JSON.stringify({ version, archivos, fecha: Date.now() })));

let enMarcha = null;
const ponerAlDia = ahorro => enMarcha ||= bajar(ahorro).finally(() => { enMarcha = null; });
/* Compara la lista publicada con la copia y baja solo lo que cambió. ahorro: no empieza una copia, pero mantiene la que haya */
async function bajar(ahorro) {
  const r = await fetch(LISTA, { cache: "no-cache" });
  if (!r.ok) throw new Error("lista " + r.status);
  const { version, archivos } = await r.json(), vieja = await copia(), tengo = vieja ? vieja.estado.archivos : {};
  if (!vieja && ahorro) return version;
  const todos = Object.keys(archivos);
  if (vieja && vieja.estado.version === version && todos.every(u => tengo[u] === archivos[u])) { await anotar(vieja.caja, version, tengo); return version; }
  const nombre = CAJA + version, caja = await caches.open(nombre), cola = [...todos], puestos = {};
  let error = null;
  const obrero = async () => {
    while (cola.length && !error) {
      const u = cola.shift();
      try {
        const previo = await caja.match(u), h = previo && previo.headers.get("x-huella");
        if (h === archivos[u]) { puestos[u] = h; continue; }
        const igual = tengo[u] === archivos[u] && await vieja.caja.match(u);
        if (igual) { await caja.put(u, igual); puestos[u] = tengo[u]; continue; }
        const f = await fetch(u, { cache: "no-cache" });
        if (!f.ok) throw new Error(`${u} ${f.status}`);
        const b = await f.arrayBuffer();
        /* Se anota la huella de lo que llegó: si no era lo de la lista, la próxima vez se vuelve a pedir */
        puestos[u] = await huella(b);
        await caja.put(u, new Response(b, { headers: { "content-type": f.headers.get("content-type") || "application/octet-stream", "x-huella": puestos[u] } }));
      } catch (e) { error = e; }
    }
  };
  await Promise.all(Array.from({ length: 6 }, obrero));
  if (error) throw error;
  await anotar(caja, version, puestos);
  await borrar(nombre);
  return version;
}

/* ---------- Pedidos: primero internet, siempre preguntando si hay algo más nuevo ---------- */
const conCopia = new Set(); /* pestañas abiertas desde la copia: todo lo suyo sale de la copia */
const conPrisa = p => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error("La conexión no responde")), ESPERA))]);
const limpia = r => r.replace(/index\.html$/, "");

addEventListener("fetch", ev => {
  const q = ev.request, u = new URL(q.url);
  if (u.origin !== location.origin) return;
  if (q.method === "POST" && u.pathname === RECIBIR) { ev.respondWith(recibir(ev)); return; }
  if (!SIN_CONEXION || q.method !== "GET" || q.headers.has("range") || u.pathname === "/sw.js") return;
  ev.respondWith(q.mode === "navigate" ? pagina(ev, q, u) : archivo(ev, q, u));
});

async function pagina(ev, q, u) {
  const c = await copia(), ruta = limpia(u.pathname), mia = c && await c.caja.match(ruta);
  let r, error;
  try { const p = fetch(q, { cache: "no-cache" }); r = await (mia ? conPrisa(p) : p); } catch (e) { error = e; }
  if (r && (r.status < 500 || !mia)) return r;
  const id = ev.resultingClientId;
  if (mia) {
    if (id) conCopia.add(id);
    const fecha = new Date(c.estado.fecha).toISOString();
    return new Response((await mia.text()).replace("<html ", `<html data-copia="${fecha}" `), { headers: { "content-type": "text/html; charset=utf-8" } });
  }
  if (c && c.estado.archivos[ruta + "/"]) return Response.redirect(ruta + "/" + u.search, 302);
  const aviso = c && await c.caja.match(AVISO);
  if (!aviso) throw error;
  if (id) conCopia.add(id);
  return aviso;
}

async function archivo(ev, q, u) {
  const c = await copia();
  if (!c) return fetch(q);
  /* Fuera de la lista (artículos, hub) no se toca nada. La tarjeta grande se cambia por la mediana si no hay internet */
  const mia = await c.caja.match(u.pathname) || (u.pathname.endsWith(".webp") && await c.caja.match(u.pathname.replace(/\.webp$/, "-640.webp")));
  if (!mia) return fetch(q);
  if (conCopia.has(ev.clientId)) return mia;
  try { const r = await conPrisa(fetch(q, { cache: "no-cache" })); if (r.status < 500) return r; } catch { /* sin internet */ }
  const quien = ev.clientId && await clients.get(ev.clientId);
  if (quien) quien.postMessage({ copia: new Date(c.estado.fecha).toISOString() });
  return mia;
}

/* ---------- Texto compartido desde otra aplicación ---------- */
/* Se queda en la memoria, un minuto como máximo, hasta que estafa/ lo recoge. No se guarda ni se envía. */
let recibido = "", soltar = () => {};
async function recibir(ev) {
  let partes = [];
  try { const d = await ev.request.formData(); partes = ["title", "text", "url"].map(k => String(d.get(k) || "").trim()).filter(Boolean); } catch { /* llegó vacío */ }
  /* Hay aplicaciones que repiten el enlace o el asunto dentro del texto */
  const texto = partes.filter((p, i) => !partes.some((o, j) => j !== i && o.includes(p) && (o.length > p.length || j < i))).join("\n");
  soltar();
  recibido = texto;
  ev.waitUntil(new Promise(ok => { const r = setTimeout(() => soltar(), 60000); soltar = () => { clearTimeout(r); recibido = ""; soltar = () => {}; ok(); }; }));
  return Response.redirect("/estafa/#compartido", 303);
}

addEventListener("message", ev => {
  const { que, ahorro } = ev.data || {}, puerto = ev.ports[0];
  if (que === "compartido" && puerto) { puerto.postMessage({ texto: recibido }); soltar(); }
  if (que === "preparar" && SIN_CONEXION) ev.waitUntil(ponerAlDia(ahorro).then(version => puerto && puerto.postMessage({ version }), () => { /* se reintenta en la próxima visita */ }));
});

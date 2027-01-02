/* Compara los selectores antes y después de cambiar un catálogo.
   Antes de tocar nada:   node datos/probar-motores.mjs guardar /tmp/antes.json
   Después de los cambios: node datos/probar-motores.mjs comparar /tmp/antes.json
   Una herramienta falla si una primera opción incumple lo pedido, si en
   "¿Qué actualizo primero?" el texto y el panel se contradicen, o si la primera
   opción cambia en más del 20 % de los casos. Termina con error si alguna falla. */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const RAIZ = fileURLToPath(new URL("../", import.meta.url));
const LIMITE = .2;

function abrir(...archivos) {
  const w = {}; w.window = w;
  const c = vm.createContext(w);
  for (const a of archivos) vm.runInContext(readFileSync(RAIZ + a, "utf8"), c, { filename: a });
  return w;
}
/* Todas las combinaciones de un objeto de listas */
const cruzar = o => Object.entries(o).reduce((l, [k, v]) => l.flatMap(r => v.map(x => ({ ...r, [k]: x }))), [{}]);
const extras = M => [[], ...M.EXTRAS.map(x => [x.id])];

const PRUEBAS = {
  televisores() {
    const w = abrir("televisores/catalogo.js", "televisores/motor.js"), M = w.MOTOR;
    const casos = cruzar({ d: [1.5, 2.1, 2.7, 3.5, 4.5], lado: [false, true], luz: ["oscura", "lampara", "clara", "frente"], uso: [["series"], ["cine"], ["deportes"], ["juegos"], ["noticias"]],
      precio: ["300", "500", "800", "1200", "2000", "libre"], tam: ["auto", 55, 75], ancho: [0, 120], extra: extras(M) });
    return casos.map(r => { const s = M.elegir(r), a = s.picks[0]; return caso(r, a && a.p.id, !s.total || cumpleTele(M, a, r)); });
  },
  telefonos() {
    const w = abrir("telefonos/catalogo.js", "telefonos/motor.js"), M = w.MOTOR;
    const casos = cruzar({ uso: ["personal", "trabajo", "fotos", "juegos", "mayor", "hijo"], precio: ["300", "500", "700", "1000", "libre"], so: ["libre", "iPhone", "Android"],
      tam: ["libre", "chico", "grande", "pliega"], cam: ["basica", "fotos", "zoom", "video"], bat: ["normal", "larga"], anos: ["0", "5", "7"], extra: extras(M) });
    return casos.map(r => { const s = M.elegir(r), a = s.picks[0]; return caso(r, a && a.p.id, !s.total || (a.p.precio <= M.TOPE[r.precio] && (r.so === "libre" || a.p.so === r.so) && a.p.seg >= +r.anos && M.condiciones(r).every(c => c.ok(a.p)))); });
  },
  laptops() {
    const w = abrir("laptops/datos.js", "laptops/motor.js"), M = w.MOTOR;
    const ids = M.EXTRAS.map(x => x.id), todos = ids.reduce((l, id) => l.concat(l.map(x => [...x, id])), [[]]);
    const casos = cruzar({ uso: Object.keys(M.MIN), precio: ["400", "600", "900", "1300", "libre"], donde: ["mesa", "mochila"], so: ["libre", "Windows", "macOS", "ChromeOS"], extra: todos });
    return casos.map(r => { const s = M.elegir(r), a = s.picks[0]; return caso(r, a && a.p.id, !s.total || (a.p.visto.p <= M.TOPE[r.precio] && M.cumpleUso(a.p, r.uso) && M.condiciones(r).every(c => c.ok(a.p)))); });
  },
  armador() {
    const w = abrir("armador/piezas.js", "armador/motor.js"), M = w.MOTOR;
    const casos = cruzar({ uso: M.USOS.map(u => u.id), res: ["1080p", "1440p", "4K"], costo: ["0", "1", "2"], tam: ["libre", "mATX", "ITX"], wifi: ["si", "no"], marca: ["libre", "AMD", "Intel"] });
    return casos.map(r => { const l = M.sugerir(r).lista; return caso(r, Object.values(l).join("+"), !M.revisar(l).some(x => x.nivel === "error") && Object.keys(l).every(k => M.pieza(k, l[k]))); });
  },
  /* Mensajes escritos para la prueba, con empresas reales solo para comparar sus enlaces. Los normales no deben dar alarma */
  estafa() {
    const w = { URL }; w.window = w; const c = vm.createContext(w);
    for (const a of ["estafa/datos.js", "estafa/motor.js"]) vm.runInContext(readFileSync(RAIZ + a, "utf8"), c, { filename: a });
    const l = [
      ["E-ZPass: you have an unpaid toll of $6.99. Pay now to avoid late fees https://ezpass-toll.example", "peaje"],
      ["Tiene un peaje pendiente de $4.15, pague hoy para evitar recargos", "peaje"],
      ["Entre a https://www.paypa1.com/login", "enlacefalso"], ["Su pedido: https://amaz0n.com/x", "enlacefalso"],
      ["Mi mentora te enseña. Deposita 200 y en una semana retiras 2000", "ganancia"],
      ["Invierte 100 dólares hoy y recibe 900 mañana", "ganancia"],
      ["Mamá, perdí el celular, este es mi número nuevo. Necesito que me transfieras 300 dólares hoy", "familiar"],
      ["SunPass: su recarga de $10 fue aprobada. Gracias.", ""], ["El peaje de la autopista cuesta 3 dólares", ""],
      ["Depósito de $500 recibido. Saldo: $1,200", ""], ["Su pedido de Amazon llega hoy. Sígalo en https://www.amazon.com/orders", ""],
      ["Le habla el presidente de la FTC. Hay un fraude en su cuenta: ponga todo su dinero en una caja de zapatos y mándela por correo para protegerlo", "efectivo"],
      ["Banco Ceiba: puede retirar o depositar efectivo en la caja de su sucursal. Mande a un familiar si no puede ir", ""],
      ["Ayude a las familias del incendio. Done hoy, solo aceptamos tarjetas de regalo o bitcoin", "donacion"],
      ["Gracias por su donación de $25. Le enviamos el recibo por correo. Puede donar otra vez en nuestra página con tarjeta o cheque", ""],
      ["Su recibo de luz de $120.50 vence el 5 de enero", ""], ["Cita con el dentista mañana a las 9. Responda C para confirmar.", ""]
    ];
    return l.map(([t, id]) => { const ids = w.EM.revisar({ texto: t, marcadas: [], nada: false }).senales.map(s => s.id); return caso(t, ids[0], id ? ids.includes(id) : !ids.length, "salió: " + (ids.join(", ") || "nada")); });
  },
  internet() {
    const w = abrir("internet/datos.js", "internet/motor.js"), M = w.INM;
    const casos = cruzar({ sintomas: [["lento"], ["corta"], ["juegos"], ["lento", "corta", "juegos", "video"]], equipos: ["todos", "uno"], cuando: ["siempre", "noche"], plan: [null, 100, 1000], cable: [null, 0, 93, 100, 940], cerca: [null, 0, 20, 90, 500], lejos: [null, 0, 5, 300] });
    return casos.map(r => { const d = M.diagnosticar(r), medido = [r.cable, r.cerca, r.lejos].some(v => v != null), t = M.primero(d), mal = d.camino.filter(x => x.v === "mal").length;
      return caso(r, d.causas[0] ? d.causas[0].id : d.estado, !d.camino.some(x => x.v === "bien" && x.mbps === 0) && (medido || !t.includes("sale de sus mediciones")) && mal === (d.causas.length ? 1 : 0) && d.causas.every(c => c.t && c.porque && !/undefined|NaN|null/.test(c.porque))); });
  },
  actualizar() {
    const w = abrir("armador/piezas.js", "actualizar/datos.js", "actualizar/motor.js"), M = w.ACTMOTOR, A = w.ACT;
    const cada = (l, n) => l.filter((x, i) => i % n === 0).map(x => x.id);
    const base = { mod: "2", tram: "", lleno: "no", fuente: "550", edad: "media", chip: "?", juego: "pesados", hz: "60", molesta: [], precios: {}, lap: "lap20", lapgpu: "no" };
    const casos = cruzar({ tipo: ["torre"], cpu: cada(A.cpus, 7), gpu: ["igpu", ...cada(A.gpus, 9)], ram: ["8", "16", "32"], disco: ["hdd", "sata"], uso: Object.keys(M.USOS), res: ["1080p", "4K"], presup: [100, 500, 1200] })
      .concat(cruzar({ tipo: ["laptop"], cpu: [A.cpus[0].id], gpu: ["igpu"], lap: A.laptops.map(l => l.id), ram: ["8", "16"], disco: ["hdd", "sata", "nvme"], uso: Object.keys(M.USOS), res: ["1080p"], presup: [100, 500, 1200] }));
    /* Juegos: aquí es donde el texto y el panel se contradijeron el 24 dic 2026 */
    const ids = [...new Set([...cada(A.cpus, 9), "r52600", "r54500"])], gs = [...new Set(["igpu", ...cada(A.gpus, 14), "rtx3060", "rtx5060"])];
    casos.push(...cruzar({ tipo: ["torre"], cpu: ids, gpu: gs, ram: ["8", "16"], mod: ["1", "2"], disco: ["sata"], uso: ["juegos", "stream"], juego: ["pesados", "competitivos", "ambos"], hz: ["60", "144", "240"], res: M.RES, presup: [250, 900] }));
    casos.push(...cruzar({ tipo: ["marca", "slim", "laptop"], cpu: cada(A.cpus, 9), gpu: ["igpu", "rtx3060"], lap: cada(A.laptops, 2), lapgpu: ["si", "no"], ram: ["16"], disco: ["nvme"], uso: ["juegos"], juego: ["pesados", "competitivos", "ambos"], hz: ["60", "144"], res: ["1080p"], presup: [250, 2500] }));
    return casos.map(x => {
      const r = { ...base, ...x }, d = M.analizar(r), g = d.pasos.reduce((t, p) => t + p.costo.medio, 0), choque = contradice(M, r, d);
      return caso(x, d.pasos[0] ? d.pasos[0].clave : d.veredicto, g <= r.presup && d.pasos.every(p => Number.isFinite(p.costo.medio)) && !choque, choque);
    });
  }
};
const caso = (r, id, bien, nota) => ({ k: JSON.stringify(r), id: id || "ninguna", bien: !!bien, nota });

/* "¿Qué actualizo primero?": lee lo que dicen el panel, el estado de las piezas y el texto, y lo
   compara con los límites en cuadros por segundo. Toda frase que hable de frenar tiene que
   entenderse aquí: una frase nueva que no encaje cuenta como fallo. Devuelve el choque o "". */
function contradice(M, r, d) {
  if (!M.USOS[r.uso].pesos.fps) return "";
  const tipos = { pesados: ["exigentes"], competitivos: ["competitivos"], ambos: ["exigentes", "competitivos"] }[r.juego];
  const real = E => Object.fromEntries(tipos.map(t => {
    const L = M.limites(E, r, t === "competitivos"), m = M.meta(r, t === "competitivos") * .95, c = L.cpu < m, g = L.gpu < m;
    return [t, !c && !g ? "nada" : c && !g ? "cpu" : g && !c ? "gpu" : Math.abs(L.cpu - L.gpu) / Math.max(L.cpu, L.gpu) < .12 ? "ambos" : L.cpu < L.gpu ? "cpu" : "gpu"];
  }));
  const quien = t => /nada frena/.test(t) ? "nada" : /frenan por igual/.test(t) ? "ambos" : /frena el procesador/.test(t) ? "cpu" : /frena la gráfica/.test(t) ? "gpu" : "?";
  const leer = t => {
    const m = t.match(/en juegos exigentes (.*?); en competitivos,? (.*)/i);
    if (m) return { exigentes: quien(m[1]), competitivos: quien(m[2]) };
    if (!/en (los dos tipos de juego|sus juegos) /i.test(t) || /en los dos/i.test(t) !== (tipos.length === 2)) return {};
    return Object.fromEntries(tipos.map(x => [x, quien(t)]));
  };
  const igual = (a, b) => tipos.every(t => a[t] === b[t]) && Object.keys(a).length === tipos.length;
  const frases = t => t.split(/(?<=\.) (?=[A-ZÁÉÍÓÚÑ])/).filter(f => /fren/.test(f));
  const hoy = real(d.E);

  if (!igual(leer(M.resumen(d.frenos)), hoy)) return "panel: " + M.resumen(d.frenos);
  for (const [k, otra] of [["cpu", "gpu"], ["gpu", "cpu"]]) {
    const { nivel, t } = d.estados[k], culpable = tipos.some(x => [k, "ambos"].includes(hoy[x]));
    if (/es lo que frena|frena a la par/.test(t) !== culpable) return `${k}: ${t}`;
    if (/frena antes/.test(t) && !tipos.some(x => hoy[x] === otra)) return `${k}: ${t}`;
    if (frases(t).some(x => !/es lo que frena|frena a la par|frena antes/.test(x))) return `${k}, frase sin prueba: ${t}`;
    if (nivel === "mal" && !culpable && !/le faltan núcleos/.test(t)) return `${k} en rojo sin frenar: ${t}`;
    if (nivel === "bien" && culpable) return `${k} en verde y frena: ${t}`;
  }
  for (const o of [...d.pasos, d.luego].filter(Boolean)) {
    const t = M.porque(o, r).join(" "), k = o.cats[0], antes = real(o.antes), f = frases(t);
    if (/undefined|NaN|null|Infinity/.test(t)) return "texto roto: " + t;
    if (!["cpu", "gpu"].includes(k)) { if (f.length) return `${k}, frase sin prueba: ${t}`; continue; }
    if (f.length < 2) return "no dice qué frena: " + t;
    for (const x of f) {
      const E = /^Después del cambio/.test(x) ? o.tras
        : /^Si cambian solo la gráfica/.test(x) ? { ...o.tras, cpu: o.antes.cpu, gb: o.antes.gb, mod: o.antes.mod }
        : /^Si cambian solo el procesador/.test(x) ? { ...o.tras, gpu: o.antes.gpu }
        : /^(Con lo anterior|En )/.test(x) ? o.antes : null;
      if (!E || !igual(leer(x), real(E))) return "texto: " + x;
    }
    const suya = tipos.some(x => [k, "ambos"].includes(antes[x])), ajena = tipos.some(x => antes[x] === (k === "cpu" ? "gpu" : "cpu"));
    if (!o.doble && /Por eso/.test(t) && (!suya || ajena)) return "culpa a la pieza que recomienda: " + t;
    if (/no es urgente/.test(t) && (suya || ajena)) return "resta urgencia a lo que frena: " + t;
  }
  if (d.veredicto === "nada") {
    const t = M.porqueNada(d, r).t.join(" "), falta = tipos.some(x => hoy[x] !== "nada");
    if (/ya cubre lo que piden/.test(t) && falta) return "nada: " + t;
    if (falta && !frases(t).some(x => igual(leer(x), hoy))) return "nada: " + t;
  }
  return "";
}
function cumpleTele(M, { p, s }, r) {
  return (r.precio === "libre" || M.cuesta(p, s) <= +r.precio) && (r.tam === "auto" || M.clase(s) === r.tam) && (!r.ancho || M.anchoCm(s) <= r.ancho) && M.EXTRAS.every(x => !r.extra.includes(x.id) || x.ok(p));
}

const [orden, archivo] = process.argv.slice(2);
if (!["guardar", "comparar"].includes(orden) || !archivo) { console.error("Uso: node datos/probar-motores.mjs guardar|comparar archivo.json"); process.exit(2); }
const antes = orden === "comparar" ? JSON.parse(readFileSync(archivo, "utf8")) : null, foto = {};
let fallas = 0;
for (const [n, f] of Object.entries(PRUEBAS)) {
  const l = f(), malos = l.filter(c => !c.bien);
  foto[n] = Object.fromEntries(l.map(c => [c.k, c.id]));
  let t = `${n}: ${l.length} casos, ${malos.length} incumplen`, mal = malos.length > 0;
  if (antes && antes[n]) { /* una herramienta recién añadida no tiene con qué compararse */
    const a = antes[n], comunes = l.filter(c => c.k in a), otros = comunes.filter(c => a[c.k] !== c.id), p = comunes.length ? otros.length / comunes.length : 1;
    t += `, cambia la primera opción en ${(p * 100).toFixed(1)} %`;
    if (p > LIMITE) mal = true;
  }
  if (mal) fallas++;
  console.log(`${mal ? "FALLA" : "bien "} ${t}`);
  malos.slice(0, 3).forEach(c => console.log(`      ${c.id} ${c.k}${c.nota ? "\n        " + c.nota : ""}`));
}
if (orden === "guardar") writeFileSync(archivo, JSON.stringify(foto));
process.exit(fallas ? 1 : 0);

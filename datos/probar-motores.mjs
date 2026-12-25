/* Compara los selectores antes y después de cambiar un catálogo.
   Antes de tocar nada:   node datos/probar-motores.mjs guardar /tmp/antes.json
   Después de los cambios: node datos/probar-motores.mjs comparar /tmp/antes.json
   Una herramienta falla si una primera opción incumple lo pedido o si la primera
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
    return casos.map(x => { const r = { ...base, ...x }, d = M.analizar(r), g = d.pasos.reduce((t, p) => t + p.costo.medio, 0); return caso(x, d.pasos[0] ? d.pasos[0].clave : d.veredicto, g <= r.presup && d.pasos.every(p => Number.isFinite(p.costo.medio))); });
  }
};
const caso = (r, id, bien) => ({ k: JSON.stringify(r), id: id || "ninguna", bien: !!bien });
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
  malos.slice(0, 3).forEach(c => console.log(`      ${c.id} ${c.k}`));
}
if (orden === "guardar") writeFileSync(archivo, JSON.stringify(foto));
process.exit(fallas ? 1 : 0);

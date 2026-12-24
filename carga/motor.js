/* Reglas de "¿Por qué carga lento?". No toca la pantalla: recibe respuestas y devuelve datos.
   La cadena es cargador, cable (o base) y equipo. Manda el eslabón más débil. */
window.CDM = (function () {
  const D = window.CD, C = D.comun;
  const num = v => String(Math.round(v * 10) / 10);
  const vat = v => num(v) + " W";
  const TIPO = { telefono: "teléfono", tableta: "tableta", laptop: "laptop", consola: "consola", audifonos: "audífonos" };

  /* r = { tipo, equipo, wEquipo, puerto: "a"|"c", w: número|"nose", sistema: "si"|"no"|"nose", cable, gbps, base, situ: [], peligro: [] } */
  function equipo(r) {
    if (r.equipo === "otro") return { id: "otro", tipo: r.tipo, marca: "", n: "Su " + (TIPO[r.tipo] || "equipo"), w: r.wEquipo || null, clase: "max", sis: "pd", ina: null, poco: r.tipo === "audifonos" ? 1 : 0, f: [] };
    return D.equipos.find(e => e.id === r.equipo && e.tipo === r.tipo) || null;
  }
  const cable = r => D.cables.find(c => c.id === r.cable) || null;

  /* Solo los cables que entran en ese puerto y en ese equipo */
  function cables(r) {
    const e = equipo(r);
    return D.cables.filter(c => (!r.puerto || c.de.includes(r.puerto)) && (c.id !== "magsafe3" || (e && e.magsafe)) && (c.id !== "ina" || (e && e.ina !== 0 && ["telefono", "audifonos"].includes(e.tipo))));
  }

  /* La pregunta sobre el sistema de carga sale solo cuando cambia el resultado */
  function preguntaSistema(r) {
    const e = equipo(r); if (!e || !r.puerto || r.cable === "ina" || e.poco) return null;
    const alto = r.w === "nose" || !r.w || r.w > C.pd;
    if (r.puerto === "c") {
      if (e.sis === "pps" && alto) return { n: "¿La etiqueta dice PPS?", d: "También vale un rango con guion, como 3.3-21 V.", ops: [["si", "Sí"], ["no", "No"], ["nose", "No sé"]] };
      if (e.sis === "turbo" && alto) return { n: "¿Es un TurboPower de Motorola?", d: "Lo dice en el cuerpo del cargador.", ops: [["si", "Sí"], ["no", "No"], ["nose", "No sé"]] };
      return null;
    }
    if (r.w !== "nose" && r.w <= C.usba) return null;
    if (e.marca === "Samsung") return { n: "¿Dice Adaptive Fast Charging o 9 V?", d: "Es la carga rápida antigua de Samsung.", ops: [["si", "Sí"], ["no", "No"], ["nose", "No sé"]] };
    if (e.marca === "Apple" && e.tipo !== "laptop") return { n: "¿El cargador es de Apple?", d: "Los de iPad con USB-A daban 10 o 12 W.", ops: [["si", "Sí"], ["no", "No"], ["nose", "No sé"]] };
    return null;
  }

  function faltan(r) {
    const e = equipo(r), f = [];
    if (!e) f.push("equipo");
    if (!r.puerto || !r.w) f.push("cargador");
    if (!cables(r).some(c => c.id === r.cable) || (r.cable === "ina" && !r.base && !(e && e.poco))) f.push("cable");
    return f;
  }

  /* ---------- Lo que da cada eslabón ---------- */
  /* v = vatios (null: no se sabe). menos: es un tope que no se alcanza. mas: puede dar algo más. alt: lo que daría si se confirma la duda */
  function daCargador(r, e) {
    const w = r.w === "nose" ? null : r.w, q = preguntaSistema(r), s = q ? r.sistema || "nose" : "si";
    if (r.puerto === "a") {
      const techo = e.marca === "Samsung" && q && s === "si" ? C.usbaSamsung : e.marca === "Apple" && q && s === "si" ? C.usbaApple : C.usba;
      const v = Math.min(w === null ? techo : w, techo);
      const alt = q && s === "nose" ? Math.min(w === null ? 99 : w, e.marca === "Samsung" ? C.usbaSamsung : C.usbaApple) : null;
      return { v, alt: alt > v ? alt : null, por: v < w || w === null || (v === techo && e.w > techo) ? "usba" : "vatios", mas: e.sis === "turbo" };
    }
    if (w === null) return { v: null, por: "nose" };
    if ((e.sis === "pps" || e.sis === "turbo") && w > C.pd && s !== "si") return { v: C.pd, alt: s === "nose" ? w : null, por: e.sis, mas: e.sis === "turbo" };
    return { v: w, por: "vatios" };
  }
  function daCable(r, e) {
    const c = cable(r);
    if (e.c5 === "si" && !c.a5) return { v: Math.min(c.v, C.sin5), por: c.id === "ac" ? "usba" : "cinco" };
    return { v: c.v, por: "vatios" };
  }
  /* Sin cable: el adaptador tiene que dar más de lo que llega al teléfono */
  function sinCable(r, e) {
    const w = r.w === "nose" ? null : r.w, pd = r.puerto === "c";
    const base = r.base === "qi" ? { v: C.qi, mas: true, por: "qi" } : { v: Number(r.base), por: "vatios" };
    let car;
    if (w === null) car = { v: null, por: "nose" };
    else if (r.base === "qi") car = w >= 10 ? { v: base.v, mas: true, por: "vatios" } : { v: C.qi, menos: true, por: "adaptador" };
    else if (r.base === "25" && pd && w >= (e.adapt || 30)) car = { v: 25, por: "vatios" };
    else if (pd && w >= 20) car = { v: 15, por: r.base === "25" ? "adaptador" : "vatios" };
    else car = { v: 15, menos: true, por: "adaptador" };
    return [car, base];
  }

  /* ---------- Diagnóstico ---------- */
  function cadena(r) {
    const e = equipo(r), ina = r.cable === "ina";
    const [car, cab] = ina ? sinCable(r, e) : [daCargador(r, e), daCable(r, e)];
    const eq = { v: ina ? e.ina : e.w };
    const todos = [["cargador", car], ["cable", cab], ["equipo", eq]].filter(x => x[1].v !== null && x[1].v !== undefined);
    const tope = Math.min(...todos.map(x => x[1].v)), en = todos.filter(x => x[1].v === tope);
    /* Un "menos de 15" pesa más que un 15 justo */
    const menos = en.some(x => x[1].menos);
    const frenan = eq.v === null || eq.v === undefined ? [] : en.filter(x => x[0] !== "equipo" && !(x[0] === "cable" && r.cable === "ac") && (x[1].v < eq.v || x[1].menos)).map(x => x[0]); /* con USB-A manda el puerto del cargador, no el cable */
    const sabe = car.v !== null;
    const mas = !menos && (en.some(x => x[1].mas) || (!ina && e.clase === "trae" && en.some(x => x[0] === "equipo") && car.v > tope && cab.v > tope));
    return { e, ina, car, cab, eq, frenan, esperada: sabe ? { v: tope, menos, mas } : null, topeConocido: tope };
  }
  const di = p => !p ? "Sin dato" : (p.menos ? "Menos de " : "") + vat(p.v) + (p.mas ? " o más" : "");

  /* Compra que hace falta para llegar al máximo */
  function buscar(e) {
    const w = e.compra || e.w, cab = e.w > 100 ? "cc240" : e.w > 60 || e.c5 === "si" ? "cc100" : "cc60";
    const sis = e.sis === "pps" ? " con PPS" : " con USB Power Delivery";
    return { w, cab, cargador: e.sis === "turbo" ? `Un cargador TurboPower de Motorola de ${vat(w)} o más, con USB-C` : `Un cargador USB-C de ${vat(w)} o más,${sis}`, cable: cab === "cc60" ? "Un cable C a C que diga 60 W" : cab === "cc100" ? "Un cable C a C que diga 100 W o 240 W" : "Un cable C a C que diga 240 W" };
  }

  function diagnosticar(r) {
    if (r.peligro && r.peligro.length) return { estado: "peligro" };
    const f = faltan(r); if (f.length) return { estado: "faltan", faltan: f };
    const k = cadena(r), { e, ina, car, cab, eq, frenan, esperada } = k, situ = r.situ || [], c = cable(r);
    const fu = new Set(e.f), notas = [], gratis = [], compras = [];
    let nivel, titulo, texto;

    /* Nivel */
    const alterna = car.alt && Math.min(car.alt, cab.v, eq.v === null ? 999 : eq.v) > (esperada ? esperada.v : 0) ? Math.min(car.alt, cab.v, eq.v === null ? 999 : eq.v) : null;
    if (e.poco) nivel = eq.v && esperada && esperada.v < eq.v && !ina ? "frena" : "nada";
    else if (!esperada) nivel = frenan.length ? "frena" : "duda";
    else if (eq.v === null) nivel = "sindato";
    else if (e.min && !ina && esperada.v < e.min) nivel = "insuficiente";
    else if (alterna && frenan.includes("cargador")) nivel = "duda";
    else if (!frenan.length) nivel = "nada";
    else nivel = !esperada.menos && esperada.v / eq.v >= .85 ? "leve" : "frena";

    /* Título y explicación */
    const quien = { cargador: r.puerto === "a" && !ina ? "el cargador USB-A" : ina ? "el adaptador de pared" : "el cargador", cable: ina ? "la base" : "el cable" };
    const razon = {
      cargador: () => {
        if (ina) return car.menos ? `Un adaptador así no le da a la base lo que necesita${r.base === "qi" ? "" : " (20 W o más, por USB-C)"}.` : `Para que esa base llegue a 25 W, el ${e.n} necesita un adaptador de ${vat(e.adapt || 30)} o más.`;
        if (car.por === "usba") { fu.add("plugable"); if (e.marca === "Samsung") fu.add("samsung-tipos");
          return `El puerto rectangular USB-A no usa los sistemas rápidos actuales. ${car.v === C.usba ? "Lo normal es que quede en 7.5 W (5 V y 1.5 A)." : `Con ${e.marca} llega a ${vat(car.v)}.`}${e.sis === "turbo" ? " Un TurboPower antiguo puede dar más, pero Motorola no publica cuánto con este modelo." : ""}`; }
        if (car.por === "pps") { fu.add(e.marca === "Samsung" ? "aa-samsung" : "aa-pd"); return `Su equipo necesita PPS para cargar a toda velocidad. Sin PPS, los dos bajan a un modo común de hasta ${vat(C.pd)}, aunque la etiqueta diga ${vat(r.w)}.`; }
        if (car.por === "turbo") { fu.add("aa-pd"); return `Motorola solo promete ${vat(e.w)} con su cargador TurboPower. Con otro, lo común son unos ${vat(C.pd)}. Puede dar más, pero la marca no publica cuánto.`; }
        return `El cargador da ${vat(car.v)} y su equipo ${e.clase === "pide" ? "pide un cargador de" : "acepta"} ${vat(eq.v)}.`;
      },
      cable: () => {
        if (ina) return r.base === "qi" ? "Una base Qi sin imanes garantiza 5 W. Algunas llegan a más con ciertos teléfonos." : `La base da ${vat(cab.v)} y su equipo admite ${vat(eq.v)} sin cable.`;
        if (cab.por === "cinco") return `Samsung pide un cable de 5 A para los ${vat(e.w)}. Con uno normal, el siguiente modo es de ${vat(C.sin5)}.`;
        fu.add("acroname"); return `Un cable C a C normal llega a 60 W. Para más necesita un chip interno, el e-marker, que avisa de que aguanta 5 A.`;
      }
    };
    const lista = frenan.slice(), mayus = t => t[0].toUpperCase() + t.slice(1);
    if (nivel === "nada") {
      titulo = e.poco ? "Cualquier cargador en buen estado sirve" : ina ? "Nada frena esta carga sin cable" : "Nada frena la carga";
      texto = e.poco ? (e.w ? "Estos audífonos piden muy poca potencia. Uno más grande no los carga más rápido." : "Estos audífonos piden muy poca potencia. Uno más grande no los carga más rápido. La marca no publica los vatios: sin dato oficial.")
        : ina ? `Su equipo recibe todo lo que admite sin cable: ${vat(eq.v)}.` : e.clase === "pide" ? "Su equipo tiene el cargador que pide la marca y un cable que lo aguanta." : e.clase === "medido" ? "Su equipo recibe lo máximo que se le ha medido." : e.clase === "trae" ? "Tienen la misma potencia que el cargador de la marca, o más." : "El cargador y el cable dan todo lo que su equipo acepta.";
      const causa = situ.includes("ochenta") ? "Pasó del 80%. Es normal que baje" : situ.includes("caliente") ? "El calor es lo que frena" : situ.includes("otros") ? "Prueben con un solo aparato" : situ.includes("usando") ? "La cadena está bien. El uso resta" : "";
      if (causa) titulo = causa;
    } else if (nivel === "leve") { titulo = "Están casi al máximo"; texto = lista.map(x => razon[x]()).join(" ") + " La diferencia apenas se nota."; }
    else if (nivel === "duda" && !esperada) { titulo = "Falta un dato del cargador"; texto = `Sin los vatios de la etiqueta no se puede decir quién frena.${cab.v < (eq.v || 0) ? "" : ` El cable admite ${vat(cab.v)}, suficiente para su equipo.`}`; if (eq.v === null) texto = "Sin los vatios de la etiqueta no se puede decir quién frena."; }
    else if (nivel === "duda") { titulo = r.puerto === "a" ? "El cargador USB-A es el que frena" : e.sis === "pps" ? "Todo depende de si tiene PPS" : "Todo depende de si es TurboPower";
      texto = r.puerto === "a" ? razon.cargador() : e.sis === "pps" ? `Con PPS pueden esperar ${vat(alterna)}. Sin PPS, hasta ${vat(C.pd)}.` : `Si es TurboPower, pueden esperar ${vat(alterna)}. Si no, unos ${vat(C.pd)}.`;
      if (e.sis === "pps" && r.puerto === "c") fu.add(e.marca === "Samsung" ? "aa-samsung" : "aa-pd"); if (e.sis === "turbo") fu.add("aa-pd"); }
    else if (nivel === "sindato") { titulo = "Falta lo que acepta su equipo"; texto = `${ina ? "Entre el adaptador y la base" : "Entre el cargador y el cable"} pueden pasar ${di(esperada).toLowerCase().replace(/ w/g, " W")}. Si su equipo acepta menos, manda el equipo. Búsquenlo en su ficha oficial.`; if (car.por === "usba") texto += " " + razon.cargador(); }
    else {
      titulo = lista.length > 1 ? `Frenan ${quien.cargador} y ${quien.cable}` : `${mayus(quien[lista[0]])} es ${lista[0] === "cable" && ina ? "la" : "el"} que frena`;
      texto = lista.map(x => razon[x]()).join(" ");
      if (nivel === "insuficiente") texto += ` La marca pide al menos ${vat(e.min)}. Con menos, puede cargar muy lento o perder batería mientras la usan.`;
    }

    /* Primero lo gratis */
    const paso = (t, d) => gratis.push({ t, d });
    if (situ.includes("ochenta")) { paso("Esperen, no es una avería", "Desde el 80% la carga baja a propósito para cuidar la batería. Para comparar cargadores, midan por debajo de ese punto."); fu.add("apple-litio"); }
    if (situ.includes("caliente")) { paso("Déjenlo enfriar", "Sáquenlo del sol y quítenle la funda. Con calor, el equipo baja la potencia o para de cargar. No lo metan en la nevera."); fu.add("apple-calor"); }
    if (situ.includes("otros")) paso("Desconecten el otro aparato", "Muchos cargadores reparten los vatios entre sus puertos. El número de esta página vale para un solo aparato conectado.");
    if (situ.includes("usando")) { paso("Apaguen la pantalla mientras carga", "Parte de la energía se gasta en el uso y además lo calienta."); fu.add(e.marca === "Samsung" ? "samsung-rapida" : "google-carga"); }
    if (!e.poco) {
      if (nivel === "duda" && r.puerto === "c") paso(!esperada ? "Lean la etiqueta del cargador" : e.sis === "pps" ? "Busquen PPS en la letra pequeña" : "Busquen el nombre TurboPower", !esperada ? "Busquen la línea Salida u Output. Si solo dice voltios y amperios, multiplíquenlos." : e.sis === "pps" ? "Puede decir PPS o un rango como 3.3-11 V o 3.3-21 V. Con una foto y el zoom se lee mejor." : "Está en el cuerpo del cargador, junto al logo de Motorola.");
      if (ina && e.w && (!esperada || e.w > esperada.v)) paso("Usen un cable cuando tengan prisa", e.clase === "pide" ? `Para la carga rápida por cable, ${e.marca} pide un cargador de ${vat(e.w)}.` : `Con cable y el cargador adecuado, llega a ${vat(e.w)}.`);
      if (!ina && frenan.includes("cable")) paso("Prueben un cable que ya tengan", "El de una laptop potente suele aguantar más.");
      else if (!ina && frenan.includes("cargador") && nivel !== "leve" && nivel !== "duda") paso("Prueben un cargador que ya tengan", `${e.tipo === "laptop" ? "El de otra laptop USB-C" : "El de una laptop USB-C"} puede servir${e.sis === "pps" ? " si dice PPS" : e.sis === "turbo" ? ", aunque Motorola solo promete el máximo con TurboPower" : ""}${r.puerto === "a" ? ", con un cable C a C" : ""}. Su equipo toma solo lo que necesita.`);
      if (e.marca === "Samsung" && e.tipo === "telefono" && nivel !== "leve") { paso("Revisen que la carga rápida esté activada", ina ? "En Configuración, Batería, ajustes de carga, Carga inalámbrica rápida." : "En Configuración, Batería, ajustes de carga, Carga rápida."); fu.add("samsung-rapida"); }
      if (nivel === "nada" && !situ.length) paso(ina ? "Si aun así va lento, céntrenlo en la base" : "Si aun así va lento, revisen el puerto", ina ? "Quiten la funda si es gruesa y busquen el centro. Mal alineado, carga menos y se calienta." : "El cable tiene que entrar hasta el fondo y sin moverse. Después prueben otro cable igual: también se gastan.");
    } else if (nivel === "nada" && !situ.length) ina ? paso("Si aun así va lento, céntrenlo en la base", "Mal alineado, carga menos y se calienta.") : paso("Si aun así va lento, revisen el puerto", "El conector tiene que entrar hasta el fondo. Después prueben otro cable.");

    /* Después, lo que cuesta. El cable suele costar menos que el cargador */
    if (["frena", "insuficiente"].includes(nivel)) {
      if (e.poco) compras.push({ t: `Un cargador USB de ${vat(e.w)} o más`, d: "Es de los más pequeños. No hace falta uno rápido." });
      else if (ina && !esperada) compras.push({ t: `Una base Qi2 de ${eq.v > 15 ? 25 : 15} W`, d: "La actual queda corta con cualquier adaptador." });
      else if (ina) {
        const quiere = eq.v > 15 ? "25" : "15", nec = quiere === "25" ? e.adapt || 30 : 20, r2 = { ...r, w: Math.max(r.w, nec), puerto: "c" }, r3 = { ...r, base: quiere };
        const a = cadena(r2).esperada, b = cadena(r3).esperada, ab = cadena({ ...r2, base: quiere }).esperada, sube = p => p.v > esperada.v || (esperada.menos && !p.menos);
        const P = { cargador: { t: `Un adaptador USB-C de ${vat(nec)} o más`, p: a }, cable: { t: `Una base Qi2 de ${quiere} W`, p: b } };
        const uno = ["cargador", "cable"].find(x => sube(P[x].p) && P[x].p.v >= ab.v);
        if (uno) compras.push({ t: P[uno].t, d: `Con eso, hasta ${vat(P[uno].p.v)} sin cable.` });
        else compras.push({ t: `${P.cargador.t} y una base Qi2 de ${quiere} W`, d: `Hacen falta los dos para llegar a ${vat(ab.v)} sin cable.` });
      } else {
        const b = buscar(e), rCab = { ...r, cable: b.cab }, rCar = { ...r, puerto: "c", w: Math.max(r.w === "nose" ? 0 : r.w, b.w), sistema: "si" };
        const meta = cadena({ ...rCar, cable: b.cab }).esperada, fin = `Con eso, ${e.clase === "pide" ? "la cadena cumple lo que pide la marca" : `hasta ${di(meta)}`}.`;
        if (r.puerto === "a") compras.push({ t: `${b.cargador}, y ${b.cable[0].toLowerCase()}${b.cable.slice(1)}`, d: "El cable actual no entra en un cargador USB-C, así que hacen falta los dos. " + fin });
        else if (r.w === "nose") compras.push({ t: b.cable, d: `Con el actual no pasará de ${vat(cab.v)}, sea cual sea el cargador.` });
        else {
          const faltaCab = cab.v < e.w, faltaCar = car.v < e.w, conCab = cadena(rCab).esperada, conCar = cadena(rCar).esperada;
          const soloCar = faltaCar && conCar.v > esperada.v, soloCab = faltaCab && conCab.v > esperada.v, junto = `${b.cargador}, y ${b.cable[0].toLowerCase()}${b.cable.slice(1)}`;
          if (faltaCar && faltaCab && !soloCar && !soloCab) compras.push({ t: junto, d: "Por separado no mejoran nada: hacen falta los dos. " + fin });
          else if (soloCab) compras.push({ t: b.cable, d: conCab.v >= meta.v ? fin : `Con eso, hasta ${di(conCab)}.` });
          else if (soloCar) {
            compras.push({ t: b.cargador, d: conCar.v >= meta.v ? fin : `Con eso, hasta ${di(conCar)}.` });
            /* El cable nuevo solo se propone si añade una diferencia que se note */
            if (faltaCab && conCar.v / meta.v < .85) compras.push({ t: b.cable, d: "Solo sirve junto con el cargador nuevo. Con los dos, " + (e.clase === "pide" ? "la cadena cumple lo que pide la marca." : `hasta ${di(meta)}.`) });
          }
        }
      }
    }
    if (nivel === "duda" && r.puerto === "a") { const b = buscar(e); compras.push({ t: `${b.cargador}, y ${b.cable[0].toLowerCase()}${b.cable.slice(1)}`, d: "El cable actual no entra en un cargador USB-C, así que hacen falta los dos." }); }
    else if (nivel === "duda" && esperada && r.puerto === "c") compras.push({ t: buscar(e).cargador, d: e.sis === "pps" ? "Solo si el suyo no tiene PPS." : "Solo si el suyo no es TurboPower." });
    const noCompren = nivel === "nada" || nivel === "leve";

    /* Notas */
    if (!ina && e.nota) notas.push(e.nota);
    if (!ina && e.c5 === "duda" && !c.a5 && c.id !== "ac") { notas.push(`Samsung vende su cargador de 45 W con un cable de 5 A y no aclara si uno de 60 W basta para el ${e.n}. Si no ven “Carga superrápida 2.0” al conectar, prueben uno de 100 W o 240 W.`); fu.add("samsung-45"); }
    if (!ina && c.id === "cc") { notas.push("Los 60 W de un cable sin marca valen si cumple la norma. Por fuera no se puede comprobar."); fu.add("usbif"); }
    if (!ina && e.avs && r.puerto === "c" && r.w !== "nose" && r.w >= e.w) { notas.push("Según Android Authority, los iPhone recientes usan un sistema llamado AVS para su carga más rápida. Un cargador antiguo, o de otra marca, puede no tenerlo aunque sume los vatios."); fu.add("aa-pd"); }
    if (ina && !e.poco) { notas.push("Sin cable siempre se pierde energía en forma de calor."); fu.add("belkin"); if (r.base === "qi") fu.add("microchip"); if (e.marca === "Samsung") notas.push("Las cifras sin cable de Samsung son con su propia base rápida. Con otras puede ser menos."); if (e.ina === null && !e.poco) notas.push("Su equipo tiene que ser compatible con carga inalámbrica."); }
    if (e.id === "otro" && !e.poco && !ina) notas.push("Algunas marcas usan un sistema propio. Si el cargador no lo comparte, la potencia puede ser menor que la de aquí.");
    if (r.puerto === "c" && !ina && r.w !== "nose" && e.w && r.w > e.w * 1.3 && !e.poco) notas.push(`Un cargador de ${vat(r.w)} no daña su equipo: toma solo lo que necesita.`);
    const prueba = !ina && nivel === "nada" && e.prueba && !situ.length ? `Según ${e.marca}, con el cargador que pide: ${e.prueba}, partiendo de la batería vacía.` : "";

    return { estado: "listo", nivel, titulo, texto, esperada, alterna: nivel === "duda" ? alterna : null, frenan: nivel === "nada" || nivel === "leve" ? [] : frenan, cadena: { cargador: car, cable: cab, equipo: eq }, equipo: e, cable: c, ina, gratis, compras, noCompren, notas, prueba, datos: datos(r), fuentes: [...fu] };
  }

  /* ---------- Datos: otra cosa distinta de la carga ---------- */
  function datos(r) {
    if (r.cable === "ina") return { nada: "Una base inalámbrica no copia archivos." };
    if (r.cable === "magsafe3") return { nada: "El MagSafe 3 solo carga. No copia archivos." };
    const g = Number(r.gbps) || .48, seg = Math.round(800 / g), m = Math.floor(seg / 60), s = seg % 60;
    return { gbps: g, supuesto: !r.gbps, vel: g < 1 ? "480 Mbps" : g + " Gbps", tiempo: (m ? m + " min" : "") + (m && s ? " " : "") + (s ? s + " s" : "") };
  }

  /* Texto para copiar o compartir */
  function texto(r) {
    const x = diagnosticar(r);
    if (x.estado === "peligro") return "Dejen de usar y de cargar el equipo. No lo pinchen. Llévenlo a un punto de servicio o de reciclaje.\n\noc2techhub.com/carga";
    if (x.estado !== "listo") return "";
    const l = [`¿Por qué carga lento? ${x.equipo.n}`, "", x.titulo + ".", x.texto];
    if (x.esperada && !x.equipo.poco) l.push("", `Potencia que se puede esperar: ${x.alterna ? `${di(x.esperada)} o ${vat(x.alterna)}, según el cargador` : di(x.esperada)}`);
    if (x.gratis.length) l.push("", "Gratis:", ...x.gratis.map(p => "- " + p.t + ". " + p.d));
    if (x.compras.length) l.push("", "Si quieren comprar:", ...x.compras.map(p => "- " + p.t + ". " + p.d)); else if (x.noCompren) l.push("", "No compren nada.");
    return l.concat("", "oc2techhub.com/carga").join("\n");
  }

  const vxa = (v, a) => { const p = Number(v) * Number(a); return p > 0 && p <= 300 ? Math.round(p * 10) / 10 : null; };
  return { equipo, cable, cables, preguntaSistema, faltan, cadena, diagnosticar, datos, texto, vat, di, vxa };
})();

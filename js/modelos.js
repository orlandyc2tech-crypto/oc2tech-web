// Modelos 3D interactivos. El HTML trae los nombres y textos de cada pieza
// (botones con data-pieza); aquí solo está la geometría y la interacción.
// three.js se descarga cuando el modelo se acerca a la pantalla.

const quieto = matchMedia('(prefers-reduced-motion: reduce)');
const NARANJA = 0xff7a1a;

/* ---------- utilidades de dibujo ---------- */

function azar(semilla) {
  let s = semilla;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

function lienzo(w, h, pintar) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  pintar(c.getContext('2d'), w, h);
  return c;
}

function crearTaller(T) {
  const taller = {
    mat(color, rough = 0.5, metal = 0, extra = {}) {
      return new T.MeshPhysicalMaterial({ color, roughness: rough, metalness: metal, ...extra });
    },
    caja(w, h, d, material, radio = 0.04) {
      const r = Math.min(radio, w / 2.01, h / 2.01, d / 2.01);
      const g = r > 0.004 ? new T.RoundedBoxGeometry(w, h, d, 3, r) : new T.BoxGeometry(w, h, d);
      return new T.Mesh(g, material);
    },
    en(malla, x, y, z) {
      malla.position.set(x, y, z);
      return malla;
    },
    textura(w, h, pintar) {
      const t = new T.CanvasTexture(lienzo(w, h, pintar));
      t.colorSpace = T.SRGBColorSpace;
      t.anisotropy = 8;
      return t;
    },
    // Lámina con una imagen encima, para rotular chips y tapas
    rotulo(w, h, pintar, escala = 160) {
      const t = taller.textura(Math.round(w * escala), Math.round(h * escala), pintar);
      return new T.Mesh(
        new T.PlaneGeometry(w, h),
        new T.MeshPhysicalMaterial({ map: t, transparent: true, roughness: 0.6, metalness: 0.1, polygonOffset: true, polygonOffsetFactor: -2 })
      );
    },
    pildora(w, h) {
      const s = new T.Shape();
      const r = h / 2;
      const x = w / 2 - r;
      s.moveTo(-x, -r);
      s.lineTo(x, -r);
      s.absarc(x, 0, r, -Math.PI / 2, Math.PI / 2, false);
      s.lineTo(-x, r);
      s.absarc(-x, 0, r, Math.PI / 2, (3 * Math.PI) / 2, false);
      return s;
    },
    extruir(forma, fondo, material, bisel = 0.02) {
      const g = new T.ExtrudeGeometry(forma, {
        depth: fondo - bisel * 2,
        bevelEnabled: bisel > 0,
        bevelSize: bisel,
        bevelThickness: bisel,
        bevelSegments: 3,
        curveSegments: 28,
      });
      g.translate(0, 0, -(fondo - bisel * 2) / 2);
      return new T.Mesh(g, material);
    },
    chip(w, h, d, lineas, color = 0x15181d) {
      const g = new T.Group();
      g.add(taller.caja(w, h, d, taller.mat(color, 0.55, 0.15), 0.025));
      const texto = taller.rotulo(w * 0.86, h * 0.86, (c, cw, ch) => {
        c.fillStyle = 'rgba(214,224,238,.78)';
        const alto = Math.min(ch / (lineas.length + 0.7), cw / 5.2);
        c.font = `600 ${alto * 0.78}px "IBM Plex Sans", sans-serif`;
        lineas.forEach((l, i) => c.fillText(l, cw * 0.06, alto * (i + 1), cw * 0.88));
        c.beginPath();
        c.arc(cw * 0.92, ch * 0.9, Math.max(3, cw * 0.03), 0, 7);
        c.fill();
      });
      texto.position.z = d / 2 + 0.002;
      g.add(texto);
      return g;
    },
  };
  return taller;
}

function pintarPlaca(c, w, h, { fondo = '#0b1a16', pista = '#1d4a3d', semilla = 7, n = 150 } = {}) {
  const r = azar(semilla);
  c.fillStyle = fondo;
  c.fillRect(0, 0, w, h);
  c.strokeStyle = pista;
  c.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    c.lineWidth = r() < 0.15 ? h * 0.012 : h * 0.005;
    let x = r() * w;
    let y = r() * h;
    c.beginPath();
    c.moveTo(x, y);
    for (let k = 0; k < 4; k++) {
      const largo = (0.05 + r() * 0.22) * h;
      const a = Math.round(r() * 8) * (Math.PI / 4);
      x += Math.cos(a) * largo;
      y += Math.sin(a) * largo;
      c.lineTo(x, y);
    }
    c.stroke();
    c.fillStyle = '#b9924a';
    c.beginPath();
    c.arc(x, y, h * 0.008, 0, 7);
    c.fill();
  }
}

/* ---------- escenas ---------- */
/* Cada escena devuelve: tam [ancho, alto], vista [giro, altura], y piezas.
   Una pieza: { grupo, separar: [x, y, z], vista: [giro, altura], cerca } */

const ESCENAS = {
  ram(T, t) {
    const L = 13.3;
    const A = 3.1;
    const zPlaca = 0.12;
    const muescaX = 0.45;
    const placa = new T.Group();

    const s = new T.Shape();
    s.moveTo(-L / 2, -A / 2);
    s.lineTo(muescaX - 0.12, -A / 2);
    s.lineTo(muescaX - 0.12, -A / 2 + 0.36);
    s.absarc(muescaX, -A / 2 + 0.36, 0.12, Math.PI, 0, true);
    s.lineTo(muescaX + 0.12, -A / 2);
    s.lineTo(L / 2, -A / 2);
    s.lineTo(L / 2, -0.35);
    s.absarc(L / 2, -0.15, 0.2, -Math.PI / 2, Math.PI / 2, true);
    s.lineTo(L / 2, A / 2);
    s.lineTo(-L / 2, A / 2);
    s.lineTo(-L / 2, 0.05);
    s.absarc(-L / 2, -0.15, 0.2, Math.PI / 2, -Math.PI / 2, true);
    const g = new T.ExtrudeGeometry(s, { depth: zPlaca, bevelEnabled: false, curveSegments: 16 });
    g.translate(0, 0, -zPlaca / 2);
    const pos = g.attributes.position;
    const uv = g.attributes.uv;
    for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / L + 0.5, pos.getY(i) / A + 0.5);
    const mapa = t.textura(2048, 480, (c, w, h) => pintarPlaca(c, w, h, { n: 420, semilla: 11 }));
    placa.add(new T.Mesh(g, [t.mat(0xffffff, 0.42, 0.1, { map: mapa, clearcoat: 0.5 }), t.mat(0x24463c, 0.7)]));

    const contactos = new T.Group();
    const oro = t.mat(0xe2b04a, 0.28, 1);
    const pin = new T.InstancedMesh(new T.BoxGeometry(0.058, 0.3, 0.012), oro, 288);
    const m = new T.Matrix4();
    let k = 0;
    for (const lado of [1, -1]) {
      for (let i = 0; i < 144; i++) {
        let x = -L / 2 + 0.28 + i * 0.0862;
        if (x > muescaX - 0.2) x += 0.42;
        m.makeTranslation(x, -A / 2 + 0.2, lado * (zPlaca / 2 + 0.006));
        pin.setMatrixAt(k++, m);
      }
    }
    contactos.add(pin);

    const dram = new T.Group();
    const xs = [-5.75, -4.45, -3.15, -1.85, 1.85, 3.15, 4.45, 5.75];
    xs.forEach((x) => dram.add(t.en(t.chip(1.0, 1.25, 0.12, ['DDR5', '16 Gb', 'x8']), x, 0.12, zPlaca / 2 + 0.06)));

    const pmic = new T.Group();
    pmic.add(t.en(t.chip(0.5, 0.5, 0.1, ['PMIC'], 0x20242c), 0, 0.55, zPlaca / 2 + 0.05));
    [-0.62, 0.62].forEach((x) => {
      pmic.add(t.en(t.caja(0.42, 0.42, 0.22, t.mat(0x5b6069, 0.5, 0.5), 0.05), x, 0.62, zPlaca / 2 + 0.11));
    });
    for (let i = 0; i < 6; i++) pmic.add(t.en(t.caja(0.12, 0.2, 0.09, t.mat(0xb58f62, 0.5, 0.2), 0.02), -0.5 + i * 0.2, 1.12, zPlaca / 2 + 0.045));

    const spd = new T.Group();
    spd.add(t.en(t.chip(0.34, 0.26, 0.08, ['SPD'], 0x20242c), 0.02, -0.25, zPlaca / 2 + 0.04));

    const res = new T.InstancedMesh(new T.BoxGeometry(0.09, 0.05, 0.04), t.mat(0x9aa3ad, 0.4, 0.4), 80);
    k = 0;
    xs.forEach((x) => {
      for (let i = 0; i < 10; i++) {
        m.makeTranslation(x - 0.42 + i * 0.094, -0.78, zPlaca / 2 + 0.02);
        res.setMatrixAt(k++, m);
      }
    });
    placa.add(res);

    // Disipador: dos tapas de aluminio y una barra de luz
    const tapa = new T.Shape();
    const h0 = -0.98;
    tapa.moveTo(-L / 2 + 0.06, h0);
    tapa.lineTo(L / 2 - 0.06, h0);
    tapa.lineTo(L / 2 - 0.06, 1.45);
    tapa.lineTo(2.6, 1.45);
    tapa.lineTo(2.1, 1.85);
    tapa.lineTo(-4.6, 1.85);
    tapa.lineTo(-5.1, 1.45);
    tapa.lineTo(-L / 2 + 0.06, 1.45);
    const alu = t.mat(0x1c2b45, 0.32, 0.85, { clearcoat: 0.3 });
    const disipador = new T.Group();
    const frente = new T.Group();
    frente.add(t.extruir(tapa, 0.12, alu, 0.03));
    for (let i = 0; i < 7; i++) {
      const raya = t.caja(0.07, 1.9, 0.05, t.mat(i === 0 ? NARANJA : 0x2f4670, 0.35, 0.7), 0.02);
      raya.rotation.z = -0.5;
      frente.add(t.en(raya, 3.0 + i * 0.36, 0.2, 0.07));
    }
    const marca = t.rotulo(4.6, 1.2, (c, w, h) => {
      c.fillStyle = '#EAF1FB';
      c.font = `700 ${h * 0.74}px Outfit, sans-serif`;
      c.textBaseline = 'middle';
      c.fillText('OC²Tech', 0, h * 0.5);
      c.fillStyle = '#FF9440';
      c.font = `600 ${h * 0.24}px "IBM Plex Sans", sans-serif`;
      c.fillText('DDR5', w * 0.8, h * 0.32);
      c.fillText('6000', w * 0.8, h * 0.62);
    });
    frente.add(t.en(marca, -2.9, 0.25, 0.066));
    const atras = new T.Mesh(frente.children[0].geometry, alu);
    const luz = t.caja(6.9, 0.3, 0.3, new T.MeshStandardMaterial({
      emissive: 0xffffff,
      emissiveIntensity: 1.1,
      color: 0x222222,
      roughness: 0.4,
      emissiveMap: t.textura(512, 8, (c, w, h) => {
        const gr = c.createLinearGradient(0, 0, w, 0);
        ['#ff7a1a', '#ff3d6e', '#7a4dff', '#2f7bff', '#19c8ff'].forEach((q, i) => gr.addColorStop(i / 4, q));
        c.fillStyle = gr;
        c.fillRect(0, 0, w, h);
      }),
    }), 0.1);
    disipador.add(frente, atras, t.en(luz, -1.25, 1.78, 0));

    return {
      tam: [14.4, 4.6],
      vista: [0.42, 1.28],
      animar(x) {
        frente.position.set(0, x * 2.7, 0.36 + x * 1.9);
        atras.position.set(0, x * 0.6, -0.3 - x * 2.0);
        luz.position.y = 1.78 + x * 0.4;
      },
      tamSeparado: [15.6, 8.2],
      centroSeparado: [0, 1.2, 0],
      piezas: {
        disipador: { grupo: disipador, vista: [0.35, 1.25] },
        dram: { grupo: dram, oculta: ['disipador'], vista: [0.12, 1.4], separa: true, cerca: 1.02 },
        pmic: { grupo: pmic, oculta: ['disipador'], vista: [0.05, 1.35], separa: true, cerca: 0.42, mira: [0, 0.4, 0] },
        spd: { grupo: spd, oculta: ['disipador'], vista: [-0.1, 1.4], separa: true, cerca: 0.36, mira: [0, -0.2, 0] },
        contactos: { grupo: contactos, vista: [0.2, 1.75], cerca: 0.75, mira: [0, -1, 0] },
        placa: { grupo: placa, oculta: ['disipador'], vista: [-0.4, 1.3], separa: true },
      },
    };
  },

  usbc(T, t) {
    const metal = t.mat(0xc9d2de, 0.22, 1, { side: T.DoubleSide });
    const negro = t.mat(0x14171c, 0.6);
    const tubo = (w, h, grueso, largo, material) => {
      const s = t.pildora(w, h);
      s.holes.push(new T.Path(t.pildora(w - grueso * 2, h - grueso * 2).getPoints(28)));
      return t.extruir(s, largo, material, 0.03);
    };

    const carcasa = new T.Group();
    carcasa.add(tubo(9.4, 3.6, 0.28, 7.4, metal));

    const lengueta = new T.Group();
    lengueta.add(t.en(t.caja(7.1, 0.72, 5.4, negro, 0.16), 0, 0, 0.6));
    lengueta.add(t.en(t.extruir(t.pildora(8.6, 2.8), 1.2, t.mat(0x1b1f26, 0.7), 0.03), 0, 0, -2.6));

    const usb2 = new T.Group();
    const alta = new T.Group();
    const energia = new T.Group();
    const control = new T.Group();
    const A = ['e', 'a', 'a', 'e', 'c', 'u', 'u', 'c', 'e', 'a', 'a', 'e'];
    const grupo = { e: energia, a: alta, u: usb2, c: control };
    const oros = { e: 0, a: 0, u: 0, c: 0 };
    for (const q in oros) oros[q] = t.mat(0xe8b64f, 0.25, 1);
    [1, -1].forEach((lado) => {
      A.forEach((q, i) => {
        const largo = q === 'e' ? 4.4 : 3.9;
        grupo[q].add(t.en(t.caja(0.3, 0.09, largo, oros[q], 0.04), (i - 5.5) * 0.53, lado * 0.38, 3.2 - largo / 2));
      });
    });

    const cable = new T.Group();
    cable.add(t.en(tubo(8.7, 2.9, 0.26, 6.4, metal.clone()), 0, 0, 0));
    const goma = t.pildora(12, 6);
    cable.add(t.en(t.extruir(goma, 10.5, t.mat(0x1d2430, 0.62), 0.5), 0, 0, 7.6));
    cable.add(t.en(t.caja(3.4, 0.06, 4.2, t.mat(NARANJA, 0.5), 0.03), 0, 3.02, 7.6));
    const curva = new T.CatmullRomCurve3([[0, 0, 12.6], [0, 0, 16], [1.5, -0.6, 20], [6, -1.6, 25], [13, -2, 28]].map((p) => new T.Vector3(...p)));
    cable.add(new T.Mesh(new T.TubeGeometry(curva, 60, 1.55, 20), t.mat(0x1d2430, 0.7)));

    return {
      tam: [22, 14],
      tamSeparado: [25, 17],
      vista: [1.02, 1.08],
      centro: [0, -0.4, 5.5],
      animar(x) {
        carcasa.position.z = -x * 6.2;
        cable.position.z = 9.5 + x * 1.6;
      },
      abierto: true,
      piezas: {
        usb2: { grupo: usb2, oculta: ['cable'], vista: [0.15, 0.62], separa: true, cerca: 0.42, mira: [0, 0, 1.2] },
        alta: { grupo: alta, oculta: ['cable'], vista: [-0.3, 0.7], separa: true, cerca: 0.42, mira: [0, 0, 1.2] },
        energia: { grupo: energia, oculta: ['cable'], vista: [0.35, 0.7], separa: true, cerca: 0.42, mira: [0, 0, 1.2] },
        control: { grupo: control, oculta: ['cable'], vista: [0, 0.6], separa: true, cerca: 0.42, mira: [0, 0, 1.2] },
        carcasa: { grupo: carcasa, vista: [0.7, 1.1] },
        cable: { grupo: cable, vista: [-0.7, 1.05] },
        lengueta: { grupo: lengueta, oculta: ['cable'], vista: [0.5, 0.9], separa: true, cerca: 0.5, mira: [0, 0, 0] },
      },
    };
  },

  cable(T, t, variante) {
    const rapido = variante !== 'usb2';
    const cil = (r, largo, material, tapas = true) => {
      const g = new T.CylinderGeometry(r, r, largo, 40, 1, !tapas);
      g.rotateZ(Math.PI / 2);
      return new T.Mesh(g, material);
    };
    const funda = new T.Group();
    const R = rapido ? 2.6 : 1.75;
    funda.add(t.en(cil(R, 9, t.mat(0x1d2430, 0.7)), -5.5, 0, 0));
    const malla = new T.Group();
    const trenza = t.textura(256, 256, (c, w) => {
      c.fillStyle = '#7f8a99';
      c.fillRect(0, 0, w, w);
      c.lineWidth = 9;
      for (let i = -w; i < w * 2; i += 22) {
        c.strokeStyle = '#d6dde8';
        c.beginPath();
        c.moveTo(i, 0);
        c.lineTo(i + w, w);
        c.stroke();
        c.strokeStyle = '#aab5c4';
        c.beginPath();
        c.moveTo(i, w);
        c.lineTo(i + w, 0);
        c.stroke();
      }
    });
    trenza.wrapS = trenza.wrapT = T.RepeatWrapping;
    trenza.repeat.set(5, 1.4);
    malla.add(t.en(cil(R - 0.22, 2.6, t.mat(0xffffff, 0.35, 0.9, { map: trenza })), 0.1, 0, 0));

    const cobre = t.mat(0xd9803f, 0.3, 1);
    const hilo = (g, y, z, r, color, largo = 6) => {
      g.add(t.en(cil(r, largo, t.mat(color, 0.45)), 1 + largo / 2, y, z));
      g.add(t.en(cil(r * 0.6, 0.9, cobre), 1.4 + largo, y, z));
    };
    const energia = new T.Group();
    hilo(energia, 0.62 * (rapido ? 1 : 0.95), 0, 0.44, 0xd8372f, 5.2);
    hilo(energia, -0.62 * (rapido ? 1 : 0.95), 0, 0.44, 0x2a2f38, 5.2);
    const usb2 = new T.Group();
    hilo(usb2, 0, rapido ? 0.68 : 0.72, 0.24, 0x35b45a, 6.2);
    hilo(usb2, 0.05, rapido ? 1.2 : 1.24, 0.24, 0xe9edf3, 6.2);
    const control = new T.Group();
    hilo(control, 0.05, -0.75, 0.22, 0x4d8dff, 5.6);
    const alta = new T.Group();
    if (rapido) {
      hilo(control, 0.35, -1.25, 0.2, 0xb48cff, 5.4);
      hilo(control, -0.35, -1.25, 0.2, 0xffd166, 5.4);
      const lamina = t.mat(0xbcc6d4, 0.3, 0.95);
      [[1.62, 0.85], [1.62, -0.85], [-1.62, 0.85], [-1.62, -0.85]].forEach(([y, z], i) => {
        const col = [[0x19a7ff, 0xe9edf3], [0xff7a1a, 0xe9edf3], [0x9b5cff, 0xe9edf3], [0xff4f8b, 0xe9edf3]][i];
        const forro = cil(0.5, 3.2, lamina);
        forro.scale.z = 1.25;
        alta.add(t.en(forro, 2.4, y, z));
        hilo(alta, y, z - 0.27, 0.23, col[0], 6.6);
        hilo(alta, y, z + 0.27, 0.23, col[1], 6.6);
      });
    }
    const piezas = {
      usb2: { grupo: usb2, vista: [0.55, 1.2], cerca: 0.75, mira: [3.6, 0, 0] },
      energia: { grupo: energia, vista: [0.7, 1.1], cerca: 0.75, mira: [3.6, 0, 0] },
      control: { grupo: control, vista: [2.5, 1.2], cerca: 0.75, mira: [3.6, 0, 0] },
      malla: { grupo: malla, vista: [0.2, 1.2], cerca: 0.8 },
      funda: { grupo: funda, vista: [-0.4, 1.2] },
    };
    if (rapido) piezas.alta = { grupo: alta, vista: [0.9, 0.9], cerca: 0.75, mira: [3.6, 0, 0] };
    return { tam: [19.5, 7], vista: [0.6, 1.12], centro: [-0.9, 0, 0], piezas };
  },

  oled(T, t, variante = 'qd') {
    const nx = 3;
    const nz = 2;
    const P = 3;
    const W = nx * P;
    const D = nz * P;
    const RGB = { r: 0xff3b33, g: 0x2fd35f, b: 0x3b7bff, w: 0xffffff };
    // Subpíxeles dentro de un píxel de 3 x 3: [color, x, z, ancho, fondo]
    const mapas = {
      qd: [['g', 0, -0.72, 2.1, 1.05], ['r', -0.72, 0.68, 1.15, 1.25], ['b', 0.72, 0.68, 1.1, 1.25]],
      woled: [['r', -1.02, 0, 0.52, 2.5], ['w', -0.34, 0, 0.52, 2.5], ['b', 0.34, 0, 0.52, 2.5], ['g', 1.02, 0, 0.52, 2.5]],
      franjas: [['r', -0.92, 0, 0.72, 2.5], ['g', 0, 0, 0.72, 2.5], ['b', 0.92, 0, 0.72, 2.5]],
    };
    const sub = mapas[variante];
    const base = new T.Group();
    base.add(t.caja(W + 0.5, 0.35, D + 0.5, t.mat(0x223049, 0.5, 0.3), 0.08));
    const pistas = t.rotulo(W + 0.3, D + 0.3, (c, w, h) => {
      pintarPlaca(c, w, h, { fondo: '#16243c', pista: '#4a6ea8', semilla: 23, n: 70 });
      c.strokeStyle = '#7aa0dc';
      c.lineWidth = 5;
      for (let i = 0; i <= nx; i++) c.strokeRect((i * w) / nx, 0, 0.1, h);
      for (let j = 0; j <= nz; j++) c.strokeRect(0, (j * h) / nz, w, 0.1);
    }, 90);
    pistas.rotation.x = -Math.PI / 2;
    pistas.position.y = 0.18;
    base.add(pistas);

    const emisor = new T.Group();
    const color = new T.Group();
    const luz = new T.Group();
    const vidrio = new T.Group();
    const azul = variante === 'qd';
    const matE = new T.MeshStandardMaterial({ color: 0x111111, emissive: azul ? 0x2a55ff : 0xfff3dc, emissiveIntensity: azul ? 2 : 1.25, roughness: 0.4 });
    const matC = {};
    const haz = {};
    for (const q in RGB) {
      matC[q] = new T.MeshPhysicalMaterial({ color: RGB[q], emissive: RGB[q], emissiveIntensity: 0.55, transparent: true, opacity: 0.92, roughness: 0.25 });
      haz[q] = new T.MeshBasicMaterial({ color: RGB[q], transparent: true, opacity: 0.17, blending: T.AdditiveBlending, depthWrite: false });
    }
    const hazE = new T.MeshBasicMaterial({ color: azul ? 0x3d6bff : 0xffe9c4, transparent: true, opacity: 0.14, blending: T.AdditiveBlending, depthWrite: false });
    const marco = t.caja(W + 0.5, 0.12, D + 0.5, t.mat(0x0d1626, 0.6), 0.05);
    color.add(marco);
    const hacesBajos = [];
    const hacesAltos = [];
    for (let i = 0; i < nx; i++) {
      for (let j = 0; j < nz; j++) {
        const cx = (i - (nx - 1) / 2) * P;
        const cz = (j - (nz - 1) / 2) * P;
        for (const [q, x, z, w, d] of sub) {
          emisor.add(t.en(t.caja(w, 0.16, d, matE, 0.05), cx + x, 0, cz + z));
          color.add(t.en(t.caja(w, 0.24, d, matC[q], 0.06), cx + x, 0.05, cz + z));
          const g = new T.BoxGeometry(w * 0.92, 1, d * 0.92);
          g.translate(0, 0.5, 0);
          const a = t.en(new T.Mesh(g, hazE), cx + x, 0, cz + z);
          const b = t.en(new T.Mesh(g, haz[q]), cx + x, 0, cz + z);
          hacesBajos.push(a);
          hacesAltos.push(b);
          luz.add(a, b);
        }
      }
    }
    vidrio.add(t.caja(W + 0.5, 0.3, D + 0.5, new T.MeshPhysicalMaterial({
      color: 0xcfe2ff, transparent: true, opacity: 0.2, roughness: 0.04, metalness: 0, clearcoat: 1, side: T.DoubleSide,
    }), 0.1));

    return {
      tam: [11.5, 7.5],
      tamSeparado: [12.5, 11],
      vista: [0.55, 1.02],
      abierto: true,
      sinToque: [luz],
      animar(x) {
        const e = 0.35 + x * 1.9;
        const c = e + 0.3 + x * 2.3;
        const v = c + 0.4 + x * 2.2;
        const medio = v / 2;
        base.position.y = -medio;
        emisor.position.y = e - medio;
        color.position.y = c - medio;
        vidrio.position.y = v - medio;
        hacesBajos.forEach((h) => { h.position.y = e - medio; h.scale.y = Math.max(0.01, c - e); });
        hacesAltos.forEach((h) => { h.position.y = c - medio + 0.15; h.scale.y = Math.max(0.01, v - c + 1.2 * x); });
      },
      piezas: {
        vidrio: { grupo: vidrio, vista: [0.5, 0.9] },
        color: { grupo: color, vista: [0.35, 0.8], separa: true },
        emisor: { grupo: emisor, vista: [0.6, 1.05], separa: true },
        base: { grupo: base, vista: [0.6, 1.1], separa: true },
      },
    };
  },

  chips(T, t) {
    const E = 0.3; // unidades por milímetro
    const dado = (lado, unidades, columnas, parte, semilla) => {
      const g = new T.Group();
      const L = lado * E;
      const cuerpo = t.caja(L, 0.28, L, t.mat(0x1a2b52, 0.18, 0.9, { iridescence: 1, iridescenceIOR: 1.8, iridescenceThicknessMaximum: 520 }), 0.03);
      g.add(cuerpo);
      const r = azar(semilla);
      const zonaU = L * parte;
      if (unidades) {
        const filas = Math.ceil(unidades / columnas);
        const pw = (L * 0.92) / columnas;
        const pd = (zonaU * 0.94) / filas;
        const inst = new T.InstancedMesh(new T.BoxGeometry(pw * 0.8, 0.07, pd * 0.8), t.mat(0x7fb2ff, 0.2, 0.75, { iridescence: 0.8 }), unidades);
        const m = new T.Matrix4();
        for (let i = 0; i < unidades; i++) {
          m.makeTranslation(-L * 0.46 + pw * ((i % columnas) + 0.5), 0.16, -L * 0.46 + pd * (Math.floor(i / columnas) + 0.5));
          inst.setMatrixAt(i, m);
        }
        g.add(inst);
      }
      const desde = -L * 0.46 + (unidades ? zonaU : 0);
      const alto = L * 0.46 - desde;
      let x = -L * 0.46;
      while (x < L * 0.4) {
        const w = Math.min(L * (0.12 + r() * 0.16), L * 0.46 - x);
        const corte = 0.3 + r() * 0.4;
        [[0, corte], [corte, 1]].forEach(([p, q]) => {
          const b = t.caja(w * 0.9, 0.05, alto * (q - p) * 0.88, t.mat([0xc9a25a, 0x4f7fd6, 0x8a6bd1, 0x3fa39a][Math.floor(r() * 4)], 0.25, 0.8), 0.01);
          g.add(t.en(b, x + w / 2, 0.15, desde + alto * ((p + q) / 2)));
        });
        x += w;
      }
      return g;
    };
    const sustrato = (w, d) => {
      const g = new T.Group();
      g.add(t.caja(w, 0.35, d, t.mat(0x1c5a44, 0.55, 0.1), 0.08));
      const c = t.rotulo(w * 0.98, d * 0.98, (x, a, b) => pintarPlaca(x, a, b, { fondo: '#17503c', pista: '#2f8a69', semilla: Math.round(w * 9), n: 160 }), 60);
      c.rotation.x = -Math.PI / 2;
      c.position.y = 0.18;
      g.add(c);
      const cap = new T.InstancedMesh(new T.BoxGeometry(0.28, 0.16, 0.16), t.mat(0xb79a72, 0.5, 0.3), 36);
      const m = new T.Matrix4();
      for (let i = 0; i < 36; i++) {
        const lado = i % 2 ? 1 : -1;
        m.makeTranslation(-w * 0.42 + Math.floor(i / 2) * ((w * 0.84) / 17), 0.25, lado * d * 0.44);
        cap.setMatrixAt(i, m);
      }
      g.add(cap);
      return g;
    };
    const l1 = Math.sqrt(280);
    const l2 = Math.sqrt(264);
    const l3 = Math.sqrt(144);
    const base = new T.Group();
    base.add(t.en(sustrato(8.2, 8.2), -5.6, 0, 0), t.en(sustrato(11.4, 8.2), 5.1, 0, 0));
    const orion = new T.Group();
    orion.add(t.en(dado(l1, 54, 9, 0.62, 5), -5.6, 0.34, 0));
    const grafica = new T.Group();
    grafica.add(t.en(dado(l2, 68, 10, 0.74, 9), 5.1 - 2.05, 0.34, 0));
    const soc = new T.Group();
    soc.add(t.en(dado(l3, 0, 1, 0, 31), 5.1 - 2.05 + (l2 * E) / 2 + (l3 * E) / 2 + 0.22, 0.34, 0));
    return {
      tam: [21.5, 9.6],
      vista: [0.28, 0.82],
      animar(x) {
        orion.position.y = grafica.position.y = soc.position.y = x * 1.5;
      },
      piezas: {
        orion: { grupo: orion, vista: [0.2, 0.62], cerca: 0.52, mira: [-5.6, 0.3, 0] },
        grafica: { grupo: grafica, vista: [-0.15, 0.62], cerca: 0.52, mira: [3.4, 0.3, 0] },
        soc: { grupo: soc, vista: [-0.35, 0.65], cerca: 0.5, mira: [6.6, 0.3, 0] },
        base: { grupo: base, vista: [0.3, 0.95] },
      },
    };
  },

  telefono(T, t) {
    const W = 7.2;
    const H = 15;
    const redondo = (w, h, r) => {
      const s = new T.Shape();
      const x = -w / 2;
      const y = -h / 2;
      s.moveTo(x + r, y);
      s.lineTo(x + w - r, y);
      s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0);
      s.lineTo(x + w, y + h - r);
      s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2);
      s.lineTo(x + r, y + h);
      s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
      s.lineTo(x, y + r);
      s.absarc(x + r, y + r, r, Math.PI, 1.5 * Math.PI);
      return s;
    };
    const pantalla = new T.Group();
    pantalla.add(t.extruir(redondo(W, H, 1), 0.16, t.mat(0x07090d, 0.08, 0.2, { clearcoat: 1 }), 0.03));
    const imagen = t.rotulo(W - 0.35, H - 0.35, (c, w, h) => {
      const r = 84;
      c.beginPath();
      c.roundRect(0, 0, w, h, r);
      c.clip();
      const g = c.createLinearGradient(0, 0, w, h);
      ['#071a3c', '#0b54d6', '#ff7a1a'].forEach((q, i) => g.addColorStop(i / 2, q));
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      c.fillStyle = 'rgba(255,255,255,.96)';
      c.font = `600 ${w * 0.27}px Outfit, sans-serif`;
      c.textAlign = 'center';
      c.fillText('11:00', w / 2, h * 0.24);
      c.font = `500 ${w * 0.06}px "IBM Plex Sans", sans-serif`;
      c.fillText('OC²Tech', w / 2, h * 0.29);
      c.fillStyle = 'rgba(255,255,255,.2)';
      for (let i = 0; i < 12; i++) {
        c.beginPath();
        c.roundRect(w * (0.09 + (i % 4) * 0.215), h * (0.62 + Math.floor(i / 4) * 0.105), w * 0.17, w * 0.17, w * 0.045);
        c.fill();
      }
      c.fillStyle = '#05070a';
      c.beginPath();
      c.arc(w / 2, h * 0.035, w * 0.03, 0, 7);
      c.fill();
    }, 90);
    imagen.material.emissive = new T.Color(0xffffff);
    imagen.material.emissiveMap = imagen.material.map;
    imagen.material.emissiveIntensity = 0.55;
    pantalla.add(t.en(imagen, 0, 0, 0.085));

    const marco = new T.Group();
    const aro = redondo(W + 0.14, H + 0.14, 1.06);
    aro.holes.push(new T.Path(redondo(W - 0.4, H - 0.4, 0.85).getPoints(12)));
    marco.add(t.extruir(aro, 0.62, t.mat(0x8f9bb0, 0.25, 0.95), 0.06));
    marco.add(t.en(t.extruir(redondo(W - 0.4, H - 0.4, 0.85), 0.05, t.mat(0x39445a, 0.5, 0.7), 0), 0, 0, 0.12));
    marco.add(t.en(t.caja(0.14, 1.5, 0.22, t.mat(0x8f9bb0, 0.25, 0.95), 0.06), W / 2 + 0.12, 2.6, 0));

    const bateria = new T.Group();
    bateria.add(t.caja(5.2, 7.4, 0.4, t.mat(0x20262f, 0.45, 0.3), 0.14));
    bateria.add(t.en(t.rotulo(4.4, 6.4, (c, w, h) => {
      c.fillStyle = 'rgba(234,241,251,.85)';
      c.font = `700 ${w * 0.2}px Outfit, sans-serif`;
      c.fillText('Batería', 0, h * 0.14);
      c.font = `500 ${w * 0.09}px "IBM Plex Sans", sans-serif`;
      c.fillText('Li-ion', 0, h * 0.24);
      c.strokeStyle = 'rgba(234,241,251,.4)';
      c.lineWidth = 3;
      for (let i = 0; i < 4; i++) c.strokeRect(0, h * (0.62 + i * 0.09), w * (0.9 - i * 0.13), 0.1);
    }, 80), 0, 0, -0.205));
    bateria.children[1].rotation.y = Math.PI;
    bateria.position.set(0, -2.1, 0);

    const placa = new T.Group();
    placa.add(t.en(t.caja(6.2, 4.4, 0.12, t.mat(0x10352a, 0.5, 0.1), 0.05), 0, 4.6, 0));
    const cara = t.rotulo(6.1, 4.3, (c, w, h) => pintarPlaca(c, w, h, { fondo: '#0f3529', pista: '#2b7a5e', semilla: 41, n: 170 }), 90);
    cara.rotation.y = Math.PI;
    placa.add(t.en(cara, 0, 4.6, -0.065));
    const alReves = (g, x, y) => {
      g.rotation.y = Math.PI;
      return t.en(g, x, y, -0.14);
    };
    const procesador = new T.Group();
    procesador.add(alReves(t.chip(1.5, 1.5, 0.16, ['SoC', 'CPU + GPU'], 0x20304f), -1.0, 4.0));
    const memoria = new T.Group();
    memoria.add(alReves(t.chip(1.5, 1.25, 0.16, ['RAM', 'LPDDR']), -1.0, 5.75));
    memoria.add(alReves(t.chip(1.25, 1.5, 0.16, ['Flash', 'NAND']), -2.42, 4.2));

    const camaras = new T.Group();
    const lente = (x, y, r) => {
      const g = new T.Group();
      const c = (ra, l, m, z) => {
        const cg = new T.CylinderGeometry(ra, ra, l, 40);
        cg.rotateX(Math.PI / 2);
        return t.en(new T.Mesh(cg, m), 0, 0, z);
      };
      g.add(t.caja(r * 2.1, r * 2.1, 0.42, t.mat(0x181c23, 0.5, 0.4), 0.08));
      g.add(c(r, 0.34, t.mat(0x596377, 0.25, 0.95), -0.3));
      g.add(c(r * 0.82, 0.36, t.mat(0x05070c, 0.06, 0.1, { clearcoat: 1 }), -0.31));
      g.add(c(r * 0.42, 0.37, t.mat(0x1b3fa0, 0.05, 0.5, { clearcoat: 1, iridescence: 1 }), -0.312));
      return t.en(g, x, y, -0.05);
    };
    camaras.add(lente(2.2, 5.9, 0.72), lente(2.2, 3.95, 0.72));

    const tapa = new T.Group();
    const fondo = redondo(W, H, 1);
    [[2.2, 5.9], [2.2, 3.95]].forEach(([x, y]) => fondo.holes.push(new T.Path().absarc(x, y, 0.8, 0, Math.PI * 2, true)));
    tapa.add(t.extruir(fondo, 0.14, t.mat(0x0b3f9e, 0.28, 0.35, { clearcoat: 0.8 }), 0.03));
    const logo = t.rotulo(3.6, 0.9, (c, w, h) => {
      c.fillStyle = 'rgba(234,241,251,.9)';
      c.font = `700 ${h * 0.8}px Outfit, sans-serif`;
      c.textAlign = 'center';
      c.fillText('OC²Tech', w / 2, h * 0.75);
    });
    logo.rotation.y = Math.PI;
    tapa.add(t.en(logo, 0, -4.2, -0.075));

    return {
      tam: [9.5, 15.6],
      tamSeparado: [16, 16.4],
      vista: [Math.PI + 1.0, 1.35],
      abierto: true,
      animar(x) {
        pantalla.position.z = 0.34 + x * 4.2;
        marco.position.z = x * 2.1;
        bateria.position.z = -0.02 - x * 0.5;
        const p = -0.02 - x * 1.0;
        [placa, procesador, memoria].forEach((g) => { g.position.z = p; });
        camaras.position.z = 0.05 - x * 2.2;
        tapa.position.z = -0.34 - x * 4.4;
      },
      piezas: {
        memoria: { grupo: memoria, oculta: ['tapa', 'camaras'], vista: [Math.PI + 0.45, 1.25], separa: true, cerca: 0.42, mira: [-1.6, 4.9, -1] },
        procesador: { grupo: procesador, oculta: ['tapa', 'camaras'], vista: [Math.PI + 0.3, 1.3], separa: true, cerca: 0.42, mira: [-1.2, 4.4, -1] },
        camaras: { grupo: camaras, oculta: ['tapa'], vista: [Math.PI + 0.7, 1.3], separa: true, cerca: 0.55, mira: [1.6, 4.6, -1.4] },
        bateria: { grupo: bateria, oculta: ['tapa'], vista: [Math.PI + 0.7, 1.4], separa: true, cerca: 0.85 },
        pantalla: { grupo: pantalla, vista: [0.6, 1.4] },
        marco: { grupo: marco, vista: [0.9, 1.35], separa: true },
        placa: { grupo: placa, oculta: ['tapa'], vista: [Math.PI + 0.4, 1.2], separa: true, cerca: 0.6, mira: [0, 4, -1] },
        tapa: { grupo: tapa, vista: [Math.PI + 0.5, 1.4] },
      },
    };
  },
};

/* ---------- visor ---------- */

function crearVisor(T, figura, caja) {
  const reducido = quieto.matches;
  const lienzoGL = document.createElement('canvas');
  lienzoGL.setAttribute('role', 'img');
  lienzoGL.setAttribute('aria-label', caja.dataset.alt || 'Modelo en 3D');
  const render = new T.WebGLRenderer({ canvas: lienzoGL, antialias: true, alpha: true });
  render.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  render.toneMapping = T.NeutralToneMapping;
  render.toneMappingExposure = 0.95;
  caja.append(lienzoGL);

  const escena = new T.Scene();
  const pm = new T.PMREMGenerator(render);
  escena.environment = pm.fromScene(new T.RoomEnvironment(), 0.04).texture;
  escena.environmentIntensity = 0.62;
  pm.dispose();
  const sol = new T.DirectionalLight(0xffffff, 2.1);
  const contra = new T.DirectionalLight(0x4d8dff, 1.8);
  const calida = new T.DirectionalLight(0xff9440, 0.9);
  const camara = new T.PerspectiveCamera(28, 1, 0.1, 400);
  // Las luces van con la cámara para que la cara visible nunca quede a oscuras
  sol.position.set(-6, 9, 10);
  contra.position.set(12, 4, -6);
  calida.position.set(-12, -3, 2);
  camara.add(sol, contra, calida, sol.target, contra.target, calida.target);
  [sol, contra, calida].forEach((l) => l.target.position.set(0, 0, -10));
  escena.add(camara);

  const control = new T.OrbitControls(camara, lienzoGL);
  control.enablePan = false;
  control.enableZoom = false;
  control.enableDamping = !reducido;
  control.rotateSpeed = 0.75;
  control.autoRotateSpeed = 0.9;
  control.minPolarAngle = 0.25;
  control.maxPolarAngle = 2.3;
  lienzoGL.style.touchAction = 'pan-y';

  const taller = crearTaller(T);
  const v = { modelo: null, elegida: null, x: 0, xMeta: 0, visible: false, sucio: 3, giro: !reducido };
  let vuelo = null;
  let raiz = null;

  const distancia = (cerca = 1) => {
    const [w0, h0] = v.modelo.tam;
    const [w1, h1] = v.modelo.tamSeparado || v.modelo.tam;
    const w = w0 + (w1 - w0) * v.xMeta;
    const h = h0 + (h1 - h0) * v.xMeta;
    const tan = Math.tan((camara.fov * Math.PI) / 360);
    return Math.max(h / 2 / tan, w / 2 / (tan * camara.aspect)) * 1.08 * Math.max(cerca, camara.aspect < 1.2 ? cerca * 1.1 : cerca);
  };

  function volar(vista, cerca, mira, seco) {
    const s = new T.Spherical().setFromVector3(camara.position.clone().sub(control.target));
    let giro = vista[0];
    while (giro - s.theta > Math.PI) giro -= Math.PI * 2;
    while (giro - s.theta < -Math.PI) giro += Math.PI * 2;
    const fin = { theta: giro, phi: vista[1], r: distancia(cerca), mira: new T.Vector3(...(mira || (v.xMeta && v.modelo.centroSeparado) || v.modelo.centro || [0, 0, 0])) };
    vuelo = { ini: { theta: s.theta, phi: s.phi, r: s.radius, mira: control.target.clone() }, fin, p: seco || reducido ? 1 : 0 };
    v.sucio = 3;
  }

  function materiales(grupo, f) {
    grupo.traverse((o) => {
      if (o.isMesh) (Array.isArray(o.material) ? o.material : [o.material]).forEach((q) => f(q));
    });
  }

  function resaltar() {
    const fuera = v.modelo.piezas[v.elegida]?.oculta || [];
    for (const [id, p] of Object.entries(v.modelo.piezas)) {
      p.grupo.visible = !fuera.includes(id);
      const on = id === v.elegida;
      const off = v.elegida && !on;
      materiales(p.grupo, (q) => {
        if (q.isMeshBasicMaterial) return;
        const b = (q.userData.b ||= { color: q.color.clone(), emi: q.emissive.clone(), int: q.emissiveIntensity });
        q.color.copy(b.color).multiplyScalar(off ? 0.32 : 1);
        q.emissive.copy(b.emi);
        q.emissiveIntensity = b.int * (off ? 0.4 : 1);
        if (on && b.emi.getHex() === 0) {
          q.emissive.setHex(NARANJA);
          q.emissiveIntensity = 0.34;
        }
      });
    }
    v.sucio = 3;
  }

  const api = {
    v,
    cargar(nombre, variante) {
      if (raiz) {
        escena.remove(raiz);
        raiz.traverse((o) => {
          if (!o.isMesh) return;
          o.geometry.dispose();
          (Array.isArray(o.material) ? o.material : [o.material]).forEach((q) => {
            q.map?.dispose();
            q.emissiveMap?.dispose();
            q.dispose();
          });
        });
      }
      const mismo = v.nombre === nombre;
      v.nombre = nombre;
      v.modelo = ESCENAS[nombre](T, taller, variante);
      raiz = new T.Group();
      for (const [id, p] of Object.entries(v.modelo.piezas)) {
        // Las piezas de una misma escena no comparten material: así se resalta solo una
        const copias = new Map();
        p.grupo.traverse((o) => {
          o.userData.pieza = id;
          if (!o.isMesh || v.modelo.compartido) return;
          const una = (q) => copias.get(q) || copias.set(q, q.clone()).get(q);
          o.material = Array.isArray(o.material) ? o.material.map(una) : una(o.material);
        });
        raiz.add(p.grupo);
      }
      v.modelo.sinToque?.forEach((g) => raiz.add(g));
      escena.add(raiz);
      if (!mismo) {
        v.x = v.xMeta = v.modelo.abierto ? 1 : 0;
        v.elegida = null;
      } else if (v.elegida && !v.modelo.piezas[v.elegida]) v.elegida = null;
      v.modelo.animar?.(v.x);
      if (!mismo) {
        const r = distancia();
        control.target.set(...(v.modelo.centro || [0, 0, 0]));
        camara.position.setFromSphericalCoords(r, v.modelo.vista[1], v.modelo.vista[0]).add(control.target);
      }
      resaltar();
    },
    elegir(id) {
      v.elegida = id;
      const p = id && v.modelo.piezas[id];
      if (p?.separa) v.xMeta = 1;
      v.giro = false;
      resaltar();
      if (p) volar(p.vista, p.cerca || 1, p.mira);
      else volar(v.modelo.vista, 1);
    },
    separar(si) {
      v.xMeta = si ? 1 : 0;
      v.elegida = null;
      resaltar();
      volar(v.modelo.vista, 1);
    },
    medir() {
      const { clientWidth: w, clientHeight: h } = caja;
      if (!w || !h) return;
      render.setSize(w, h, false);
      camara.aspect = w / h;
      camara.updateProjectionMatrix();
      if (v.modelo) {
        const p = v.elegida && v.modelo.piezas[v.elegida];
        volar(p ? p.vista : v.modelo.vista, p?.cerca || 1, p?.mira, true);
      }
    },
    cuadro(ms = 16) {
      const dt = Math.min(ms, 60) / 1000;
      let vivo = false;
      if (Math.abs(v.xMeta - v.x) > 0.0005) {
        v.x = reducido ? v.xMeta : v.x + (v.xMeta - v.x) * (1 - Math.exp(-dt * 5));
        if (Math.abs(v.xMeta - v.x) <= 0.0005) v.x = v.xMeta;
        v.modelo.animar?.(v.x);
        vivo = true;
      }
      if (vuelo) {
        vuelo.p = Math.min(1, vuelo.p + dt / 0.9);
        const e = 1 - (1 - vuelo.p) ** 3;
        const { ini, fin } = vuelo;
        const mez = (a, b) => a + (b - a) * e;
        control.target.lerpVectors(ini.mira, fin.mira, e);
        camara.position.setFromSphericalCoords(mez(ini.r, fin.r), mez(ini.phi, fin.phi), mez(ini.theta, fin.theta)).add(control.target);
        if (vuelo.p >= 1) vuelo = null;
        vivo = true;
      }
      control.autoRotate = v.giro && !vuelo;
      if (control.update(dt)) vivo = true;
      if (vivo) v.sucio = 2;
      if (v.sucio > 0) {
        v.sucio--;
        render.render(escena, camara);
      }
    },
  };

  control.addEventListener('start', () => { v.giro = false; vuelo = null; });
  control.addEventListener('change', () => { v.sucio = 2; });

  // Un toque elige la pieza; un arrastre solo gira
  const rayo = new T.Raycaster();
  const buscar = (e) => {
    const r = lienzoGL.getBoundingClientRect();
    rayo.setFromCamera(new T.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), camara);
    const golpe = rayo.intersectObjects(Object.values(v.modelo.piezas).filter((p) => p.grupo.visible).map((p) => p.grupo), true);
    return golpe[0]?.object.userData.pieza || null;
  };
  let abajo = null;
  lienzoGL.addEventListener('pointerdown', (e) => { abajo = [e.clientX, e.clientY, e.timeStamp]; });
  lienzoGL.addEventListener('pointerup', (e) => {
    if (!abajo || Math.hypot(e.clientX - abajo[0], e.clientY - abajo[1]) > 7 || e.timeStamp - abajo[2] > 600) return;
    const id = buscar(e);
    if (id) figura.dispatchEvent(new CustomEvent('pieza', { detail: id }));
  });
  lienzoGL.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse' && !e.buttons) lienzoGL.style.cursor = buscar(e) ? 'pointer' : 'grab';
  });

  new ResizeObserver(() => { api.medir(); api.cuadro(); }).observe(caja);
  let antes = 0;
  const bucle = (ahora) => {
    if (!v.visible) return;
    api.cuadro(ahora - antes);
    antes = ahora;
    requestAnimationFrame(bucle);
  };
  new IntersectionObserver(([e]) => {
    const estaba = v.visible;
    v.visible = e.isIntersecting;
    if (v.visible && !estaba) {
      v.sucio = 3;
      requestAnimationFrame((a) => { antes = a; bucle(a); });
    }
  }).observe(caja);
  return api;
}

/* ---------- unión con el HTML ---------- */

let motor;
const cargarMotor = () => (motor ||= import('../lib/three/three-oc2.min.js'));

function preparar(figura) {
  const caja = figura.querySelector('.modelo-escena');
  const texto = figura.querySelector('.modelo-texto');
  const separar = figura.querySelector('.modelo-separar');
  let visor = null;
  let pedido = null;

  const fichas = () => [...figura.querySelectorAll('.modelo-ficha:not([hidden]) [data-pieza]')];
  const ficha = () => figura.querySelector('.modelo-ficha:not([hidden])');

  function pintarTexto(id) {
    for (const b of figura.querySelectorAll('[data-pieza]')) b.setAttribute('aria-pressed', String(b.dataset.pieza === id && b.closest('.modelo-ficha') === ficha()));
    const b = fichas().find((q) => q.dataset.pieza === id);
    texto.innerHTML = '';
    if (b) {
      const n = document.createElement('strong');
      n.textContent = `${b.textContent.trim()}.`;
      texto.append(n, ' ', b.dataset.texto);
    } else texto.textContent = ficha().dataset.texto;
    if (separar && visor) {
      separar.hidden = !visor.v.modelo.animar;
      separar.setAttribute('aria-pressed', String(visor.v.xMeta === 1));
      separar.textContent = visor.v.xMeta === 1 ? 'Unir piezas' : 'Separar piezas';
    }
  }

  function elegir(id) {
    if (!visor) {
      pedido = id;
      arrancar();
      return pintarTexto(id);
    }
    const nuevo = visor.v.elegida === id ? null : id;
    if (nuevo && !fichas().some((b) => b.dataset.pieza === nuevo)) return;
    visor.elegir(nuevo);
    pintarTexto(nuevo);
  }

  function cambiar(b) {
    for (const q of figura.querySelectorAll('[data-escena]')) q.setAttribute('aria-pressed', String(q === b));
    for (const f of figura.querySelectorAll('.modelo-ficha')) f.hidden = f.dataset.de ? !f.dataset.de.split(' ').includes(b.dataset.ficha || b.dataset.variante || b.dataset.escena) : false;
    figura.dataset.modelo = b.dataset.escena;
    figura.dataset.variante = b.dataset.variante || '';
    if (visor) {
      visor.cargar(b.dataset.escena, b.dataset.variante);
      visor.cuadro();
    } else arrancar();
    pintarTexto(visor?.v.elegida || null);
  }

  let arrancando;
  function arrancar() {
    return (arrancando ||= (async () => {
      try {
        const T = await cargarMotor();
        await document.fonts?.ready;
        visor = crearVisor(T, figura, caja);
        visor.cargar(figura.dataset.modelo, figura.dataset.variante);
        visor.medir();
        visor.cuadro();
        visor.cuadro();
        figura.classList.add('listo');
        figura.visor = visor;
        pintarTexto(null);
        if (pedido) elegir(pedido);
      } catch (error) {
        // Sin WebGL queda la imagen fija y los botones siguen mostrando su texto
        console.warn('No se pudo iniciar el modelo 3D', error);
        figura.classList.add('fijo');
        elegir = pintarTexto;
        if (separar) separar.hidden = true;
      }
    })());
  }

  figura.addEventListener('click', (e) => {
    const p = e.target.closest('[data-pieza]');
    const s = e.target.closest('[data-escena]');
    if (p) elegir(p.dataset.pieza);
    else if (s) cambiar(s);
    else if (e.target.closest('.modelo-separar') && visor) {
      visor.separar(visor.v.xMeta !== 1);
      pintarTexto(null);
    }
  });
  figura.addEventListener('pieza', (e) => elegir(e.detail));
  pintarTexto(null);
  new IntersectionObserver(([e], o) => {
    if (!e.isIntersecting) return;
    o.disconnect();
    arrancar();
  }, { rootMargin: '500px' }).observe(caja);
}

document.querySelectorAll('.modelo').forEach(preparar);

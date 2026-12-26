// Gráficas, calculadoras y filtros de la página. Cada bloque se activa solo si
// existe en el HTML; sin JavaScript queda el contenido fijo que trae la página.

const $ = (s, d = document) => d.querySelector(s);
const $$ = (s, d = document) => [...d.querySelectorAll(s)];
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const dolar = (n, dec = 2) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
const num = (n, dec = 0) => n.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
const el = (html) => {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
};
const activar = (grupo, b) => grupo.forEach((q) => q.setAttribute('aria-pressed', String(q === b)));

/* ---------- videos: el reproductor se carga al tocar ---------- */

$$('.video').forEach((b) => b.addEventListener('click', () => {
  const f = document.createElement('iframe');
  f.src = `https://www.youtube-nocookie.com/embed/${b.dataset.yt}?autoplay=1&rel=0`;
  f.title = b.dataset.titulo || 'Video de OC²Tech';
  f.allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen';
  f.referrerPolicy = 'strict-origin-when-cross-origin';
  f.allowFullscreen = true;
  f.className = 'video-marco';
  b.replaceWith(f);
  f.focus();
}));

/* ---------- filtros de la portada ---------- */

const filtros = $$('.filtros button');
filtros.forEach((b) => b.addEventListener('click', () => {
  activar(filtros, b);
  $$('.cards [data-tema]').forEach((c) => { c.hidden = b.dataset.filtro !== 'todos' && c.dataset.tema !== b.dataset.filtro; });
}));

/* El menú de la cabecera lleva directo a una categoría: #articulos-hardware */
const categoria = () => {
  const b = filtros.find((q) => location.hash === `#articulos-${q.dataset.filtro}`);
  if (b) b.click();
  return b && document.getElementById('articulos');
};
addEventListener('hashchange', () => categoria()?.scrollIntoView());

/* ---------- bloques por artículo ---------- */

const BLOQUES = {
  precios(caja) {
    const D5 = [112, 112, 112, 118, 117, 120, 122, 123, 127, 178, 298, 433, 491, 522, 522, 526, 536, 544, 574, 596, 624, 657, 682];
    const D4 = [69, 69, 69, 74, 71, 81, 98, 103, 108, 124, 164, 207, 262, 287, 290, 291, 293, 291, 284, 282, 283, 291, 292];
    const M = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
    const mes = (i) => `${M[i % 12]} de ${2025 + Math.floor(i / 12)}`;
    const n = D5.length;
    let sel = n - 1;
    caja.innerHTML = `<p class="lectura" aria-live="polite"></p>
      <div class="linea" tabindex="0" role="slider" aria-label="Mes de la gráfica" aria-valuemin="1" aria-valuemax="${n}"></div>
      <p class="ayuda">Deslicen el dedo por la gráfica para ver cada mes.</p>
      <details><summary>Ver los datos en una tabla</summary><div class="tabla"><table><thead><tr><th>Mes</th><th>DDR5-6000</th><th>DDR4-3200</th></tr></thead><tbody>${D5.map((v, i) => `<tr><td>${mes(i)}</td><td>$${v}</td><td>$${D4[i]}</td></tr>`).join('')}</tbody></table></div></details>`;
    const zona = $('.linea', caja);
    const lectura = $('.lectura', caja);
    const H = 250;
    const m = { t: 12, r: 12, b: 28, l: 44 };
    let X;
    const Y = (v) => m.t + (H - m.t - m.b) * (1 - v / 700);
    function dibujar() {
      const w = zona.clientWidth;
      if (!w) return;
      X = (i) => m.l + ((w - m.l - m.r) * i) / (n - 1);
      const traza = (s) => s.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join('');
      const ticks = [[0, 'ene 25'], [6, 'jul 25'], [12, 'ene 26'], [18, 'jul 26']].filter(([i]) => w > 340 || i !== 6);
      zona.innerHTML = `<svg width="${w}" height="${H}" viewBox="0 0 ${w} ${H}" aria-hidden="true">
        ${[0, 200, 400, 600].map((v) => `<line class="g-red" x1="${m.l}" x2="${w - m.r}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${m.l - 8}" y="${Y(v) + 4}" text-anchor="end">$${v}</text>`).join('')}
        ${ticks.map(([i, t]) => `<text x="${X(i)}" y="${H - 6}" text-anchor="${i ? 'middle' : 'start'}">${t}</text>`).join('')}
        <line class="g-cruz" y1="${m.t}" y2="${H - m.b}"/>
        <path class="g-a" d="${traza(D4)}"/><path class="g-b" d="${traza(D5)}"/>
        <circle class="p-a" r="5"/><circle class="p-b" r="5"/></svg>`;
      marcar(sel);
    }
    function marcar(i) {
      sel = Math.max(0, Math.min(n - 1, i));
      const x = X(sel);
      const c = $('.g-cruz', zona);
      c.setAttribute('x1', x);
      c.setAttribute('x2', x);
      [['.p-a', D4], ['.p-b', D5]].forEach(([q, s]) => {
        $(q, zona).setAttribute('cx', x);
        $(q, zona).setAttribute('cy', Y(s[sel]));
      });
      const t = mes(sel);
      zona.setAttribute('aria-valuenow', sel + 1);
      zona.setAttribute('aria-valuetext', `${t}: DDR5 ${D5[sel]} dólares, DDR4 ${D4[sel]} dólares`);
      lectura.innerHTML = `<b>${t[0].toUpperCase() + t.slice(1)}</b> <span><i class="k-b"></i>DDR5-6000 <b>$${D5[sel]}</b></span> <span><i class="k-a"></i>DDR4-3200 <b>$${D4[sel]}</b></span>`;
    }
    const mover = (e) => {
      const r = zona.getBoundingClientRect();
      marcar(Math.round(((e.clientX - r.left - m.l) / (r.width - m.l - m.r)) * (n - 1)));
    };
    zona.addEventListener('pointermove', mover);
    zona.addEventListener('pointerdown', mover);
    zona.addEventListener('keydown', (e) => {
      const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, Home: -n, End: n }[e.key];
      if (!d) return;
      e.preventDefault();
      marcar(sel + d);
    });
    new ResizeObserver(dibujar).observe(zona);
  },

  latencia(caja) {
    const kits = [['DDR5-6000 CL30', 6000, 30], ['DDR5-6000 CL36', 6000, 36], ['DDR4-3200 CL16', 3200, 16]];
    caja.innerHTML = `<div class="controles">
        <label>Velocidad (MT/s)<select name="v">${[2666, 3200, 3600, 4800, 5200, 5600, 6000, 6400, 7200, 8000].map((v) => `<option${v === 5600 ? ' selected' : ''}>${v}</option>`).join('')}</select></label>
        <label>CL <output>36</output><input type="range" name="c" min="14" max="50" value="36"></label>
      </div><p class="resultado" aria-live="polite"></p><div class="barras"></div>`;
    const v = $('select', caja);
    const c = $('input', caja);
    const ver = () => {
      const ns = (cl, mt) => (cl * 2000) / mt;
      const mio = ns(+c.value, +v.value);
      $('output', caja).textContent = c.value;
      $('.resultado', caja).innerHTML = `<b>${num(mio, 1)} ns</b> de latencia real con ${c.value} × 2,000 ÷ ${num(+v.value)}`;
      const filas = [['Su memoria', mio, true], ...kits.map(([t, mt, cl]) => [t, ns(cl, mt)])];
      const max = Math.max(...filas.map((f) => f[1]));
      $('.barras', caja).innerHTML = filas.map(([t, n, r]) => `<div class="hbar${r ? ' real' : ''}"><span>${t}</span><b>${num(n, 1)} ns</b><i style="width:${(n / max) * 100}%"></i></div>`).join('');
    };
    caja.addEventListener('input', ver);
    ver();
  },

  consolas(caja) {
    const PS = 79.99;
    const GP = 9.99 * 12;
    const L = [['PS5 digital', 599.99, PS], ['Xbox Series S, 512 GB', 499.99, GP], ['PS5 con lector', 649.99, PS], ['Xbox Series S, 1 TB', 599.99, GP], ['Xbox Series X digital', 749.99, GP], ['PS5 Pro', 899.99, PS], ['Xbox Series X con lector', 799.99, GP]];
    caja.innerHTML = `<div class="controles">
        <label>Tiempo de uso <output></output><input type="range" min="1" max="6" value="3"></label>
        <fieldset><legend>Qué van a jugar</legend><div class="opciones"><button type="button" data-s="1" aria-pressed="true">Juegos de pago en línea</button><button type="button" data-s="0" aria-pressed="false">Gratuitos o sin conexión</button></div></fieldset>
      </div><p class="resultado" aria-live="polite"></p>
      <p class="legend"><span><i class="k-a"></i>Consola</span><span><i class="k-b"></i>Suscripción</span></p><div class="barras"></div>`;
    const barras = $('.barras', caja);
    const filas = L.map(([t]) => barras.appendChild(el(`<div class="hbar"><span>${t}</span><b></b><span class="stack"><i class="k-a"></i><i class="k-b"></i></span></div>`)));
    const botones = $$('button', caja);
    let sub = 1;
    function ver() {
      const a = +$('input', caja).value;
      $('output', caja).textContent = a === 1 ? '1 año' : `${a} años`;
      const T = L.map(([t, p, s], i) => ({ t, p, s: s * a * sub, total: p + s * a * sub, f: filas[i] }));
      const max = 799.99 + GP * 6;
      const antes = new Map(filas.map((f) => [f, f.offsetTop]));
      T.sort((x, y) => x.total - y.total).forEach((o) => {
        $('b', o.f).textContent = dolar(o.total);
        const [i, j] = $$('.stack i', o.f);
        i.style.width = `${(o.p / max) * 100}%`;
        j.style.width = `${(o.s / max) * 100}%`;
        j.hidden = !o.s;
        barras.append(o.f);
      });
      if (!quieto) {
        filas.forEach((f) => {
          const d = antes.get(f) - f.offsetTop;
          if (d) f.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 350, easing: 'ease-out' });
        });
      }
      $('.resultado', caja).innerHTML = `La más barata: <b>${T[0].t}</b>, ${dolar(T[1].total - T[0].total)} menos que ${T[1].t}.`;
    }
    $('input', caja).addEventListener('input', ver);
    botones.forEach((b) => b.addEventListener('click', () => { sub = +b.dataset.s; activar(botones, b); ver(); }));
    ver();
  },

  lupa(caja) {
    // Posición y tamaño de cada subpíxel dentro de un píxel de 1 x 1
    const PANEL = {
      rgb: ['Franjas RGB', [['r', 0.04, 0.05, 0.27, 0.9], ['g', 0.365, 0.05, 0.27, 0.9], ['b', 0.69, 0.05, 0.27, 0.9]]],
      woled: ['WOLED', [['r', 0.03, 0.05, 0.2, 0.9], ['w', 0.275, 0.05, 0.2, 0.9], ['b', 0.52, 0.05, 0.2, 0.9], ['g', 0.765, 0.05, 0.2, 0.9]]],
      qd: ['QD-OLED', [['g', 0.14, 0.05, 0.72, 0.38], ['r', 0.05, 0.52, 0.42, 0.42], ['b', 0.54, 0.52, 0.4, 0.42]]],
    };
    caja.innerHTML = `<div class="controles">
        <fieldset><legend>Panel</legend><div class="opciones">${Object.entries(PANEL).map(([k, [t]], i) => `<button type="button" data-p="${k}" aria-pressed="${!i}">${t}</button>`).join('')}</div></fieldset>
        <fieldset><legend>Resolución en 27 pulgadas</legend><div class="opciones"><button type="button" data-d="1" aria-pressed="true">1440p</button><button type="button" data-d="1.5" aria-pressed="false">4K</button></div></fieldset>
        <label>Letras de prueba<input type="text" maxlength="3" value="Rmi" autocomplete="off" spellcheck="false"></label>
      </div>
      <canvas class="lupa" role="img" aria-label="Letras ampliadas hasta ver cada subpíxel"></canvas>
      <div class="lejos"><canvas></canvas><p>Lo mismo desde más lejos: el ojo mezcla los subpíxeles y queda el borde de color.</p></div>`;
    const grande = $('.lupa', caja);
    const lejos = $('.lejos canvas', caja);
    const bp = $$('[data-p]', caja);
    const bd = $$('[data-d]', caja);
    let panel = 'rgb';
    let dens = 1;
    function ver() {
      const cols = Math.round(30 * dens);
      const filas = Math.round(17 * dens);
      const ss = 12;
      const t = document.createElement('canvas');
      t.width = cols * ss;
      t.height = filas * ss;
      const c = t.getContext('2d', { willReadFrequently: true });
      c.fillStyle = '#fff';
      c.fillRect(0, 0, t.width, t.height);
      c.fillStyle = '#000';
      c.font = `400 ${14.5 * dens * ss}px "Segoe UI", Roboto, Arial, sans-serif`;
      c.textAlign = 'center';
      c.fillText($('input[type=text]', caja).value || 'Rmi', t.width / 2, filas * ss * 0.8, t.width * 0.96);
      const px = c.getImageData(0, 0, t.width, t.height).data;
      // Suavizado al estilo ClearType: cada color toma la muestra del tercio donde supone que está
      const muestra = (x, y, tercio) => {
        const desde = Math.round((x + (tercio - 1) / 3) * ss);
        let s = 0;
        for (let j = 0; j < ss; j += 2) {
          for (let i = 0; i < ss; i++) {
            const a = Math.max(0, Math.min(t.width - 1, desde + i));
            s += px[((y * ss + j) * t.width + a) * 4];
          }
        }
        return s / (ss * (ss / 2)) / 255;
      };
      const P = Math.max(10, Math.floor((720 * 1.6) / cols));
      grande.width = cols * P;
      grande.height = filas * P;
      const g = grande.getContext('2d');
      g.fillStyle = '#05070b';
      g.fillRect(0, 0, grande.width, grande.height);
      const base = { r: [255, 52, 44], g: [40, 226, 92], b: [56, 108, 255], w: [255, 255, 255] };
      const focos = [];
      for (let y = 0; y < filas; y++) {
        for (let x = 0; x < cols; x++) {
          const v = { r: muestra(x, y, 0), g: muestra(x, y, 1), b: muestra(x, y, 2) };
          v.w = panel === 'woled' ? Math.min(v.r, v.g, v.b) : 0;
          for (const [q, a, b, w, h] of PANEL[panel][1]) {
            // En WOLED el blanco cubre lo común y los colores ponen solo lo que falta
            const n = panel === 'woled' && q !== 'w' ? v[q] - v.w : v[q];
            const k = n ** 0.8;
            focos.push([q, x + a, y + b, w, h, n]);
            g.fillStyle = `rgb(${base[q].map((n) => Math.round(n * k)).join()})`;
            g.fillRect((x + a) * P, (y + b) * P, w * P, h * P);
          }
        }
      }
      // Vista a distancia: se promedia la luz en ventanas del tamaño exacto de un píxel
      const R = 6;
      const W = cols * R;
      const H = filas * R;
      const luz = [0, 1, 2].map((k) => {
        let m = new Float32Array(W * H);
        focos.forEach(([q, x, y, w, h, v]) => {
          const n = (q === 'w' ? 1 : +(q === 'rgb'[k])) * v;
          if (!n) return;
          for (let j = Math.round(y * R); j < Math.round((y + h) * R); j++) {
            for (let i = Math.round(x * R); i < Math.round((x + w) * R); i++) m[j * W + i] += n;
          }
        });
        [1, W].forEach((d) => {
          const o = new Float32Array(W * H);
          for (let i = 0; i < o.length; i++) {
            let t2 = 0;
            for (let z = -R / 2; z < R / 2; z++) t2 += m[Math.max(0, Math.min(o.length - 1, i + z * d))];
            o[i] = t2 / R;
          }
          m = o;
        });
        return m;
      });
      lejos.width = W;
      lejos.height = H;
      const l = lejos.getContext('2d');
      const im = l.createImageData(W, H);
      const blanco = luz.map((m) => m[Math.floor(R * 2.5) * W + Math.floor(R * 2.5)] || 1);
      const borde = (i) => i % W < R || i % W >= W - R || i < W * R || i >= W * (H - R);
      for (let i = 0; i < W * H; i++) {
        for (let k = 0; k < 3; k++) im.data[i * 4 + k] = borde(i) ? 255 : 255 * Math.min(1, luz[k][i] / blanco[k]) ** 0.8;
        im.data[i * 4 + 3] = 255;
      }
      l.putImageData(im, 0, 0);
    }
    bp.forEach((b) => b.addEventListener('click', () => { panel = b.dataset.p; activar(bp, b); ver(); }));
    bd.forEach((b) => b.addEventListener('click', () => { dens = +b.dataset.d; activar(bd, b); ver(); }));
    $('input[type=text]', caja).addEventListener('input', ver);
    ver();
  },

  copia(caja) {
    const CAB = [['USB 2.0, 480 Mbps', 0.48], ['USB 5 Gbps', 5], ['USB 10 Gbps', 10], ['USB 20 Gbps', 20], ['USB4, 40 Gbps', 40], ['USB4, 80 Gbps', 80]];
    const ARCH = [['Fotos del viaje', 5], ['Película 4K', 60], ['Copia de 100 GB', 100], ['Juego grande', 150], ['Disco de 1 TB', 1000]];
    caja.innerHTML = `<div class="controles"><fieldset><legend>Qué van a copiar</legend><div class="opciones">${ARCH.map(([t, g]) => `<button type="button" data-g="${g}" aria-pressed="${g === 100}">${t}</button>`).join('')}</div></fieldset>
        <label>Tamaño <output></output><input type="range" min="0" max="100" value="67"></label></div>
      <div class="barras">${CAB.map(([t], i) => `<div class="hbar${i ? '' : ' real'}"><span>${t}</span><b></b><span class="pista"><i></i></span></div>`).join('')}</div>
      <button type="button" class="btn btn-primary carrera">Empezar la copia</button><p class="resultado" aria-live="polite"></p>`;
    const botones = $$('[data-g]', caja);
    const r = $('input', caja);
    const filas = $$('.hbar', caja);
    const go = $('.carrera', caja);
    const aGB = (p) => 1 * 1000 ** (p / 100);
    const tiempo = (t, s = t < 10 ? t : Math.round(t)) => (s < 1 ? 'menos de 1 s' : s < 60 ? `${num(s, s < 10 ? 1 : 0)} s` : s < 3600 ? `${Math.floor(s / 60)} min ${Math.floor(s % 60)} s` : `${Math.floor(s / 3600)} h ${Math.floor((s % 3600) / 60)} min`);
    let gb = 100;
    let anim = 0;
    const seg = (v) => (gb * 8) / v;
    function ver() {
      cancelAnimationFrame(anim);
      go.textContent = 'Empezar la copia';
      $('output', caja).textContent = gb >= 1000 ? '1 TB' : `${num(gb)} GB`;
      filas.forEach((f, i) => { $('b', f).textContent = tiempo(seg(CAB[i][1])); $('i', f).style.width = '0'; });
      $('.resultado', caja).textContent = '';
    }
    r.addEventListener('input', () => { gb = Math.round(aGB(+r.value)); activar(botones, botones.find((b) => +b.dataset.g === gb)); ver(); });
    botones.forEach((b) => b.addEventListener('click', () => { gb = +b.dataset.g; r.value = (Math.log(gb) / Math.log(1000)) * 100; activar(botones, b); ver(); }));
    go.addEventListener('click', () => {
      cancelAnimationFrame(anim);
      const total = seg(CAB[0][1]);
      const dura = quieto ? 1 : 12000;
      const t0 = performance.now();
      go.textContent = 'Volver a empezar';
      const paso = (t) => {
        const s = Math.min(1, Math.max(0, t - t0) / dura) * total;
        filas.forEach((f, i) => {
          const p = Math.min(1, s / seg(CAB[i][1]));
          $('i', f).style.width = `${p * 100}%`;
          $('b', f).textContent = p === 1 ? `${tiempo(seg(CAB[i][1]))} ✓` : `${Math.floor(p * 100)}%`;
        });
        $('.resultado', caja).textContent = s < total ? `Tiempo transcurrido: ${tiempo(s)}, a ${num(total / 12)}× de velocidad` : `USB 2.0 terminó ${tiempo(total - seg(40))} después que USB4 de 40 Gbps.`;
        if (s < total) anim = requestAnimationFrame(paso);
      };
      $('.resultado', caja).setAttribute('aria-live', 'off');
      anim = requestAnimationFrame(paso);
    });
    ver();
  },

  resolucion(caja) {
    caja.innerHTML = `<div class="controles"><label>Ventaja de potencia <output></output><input type="range" min="0" max="100" step="5" value="40"></label></div>
      <p class="resultado" aria-live="polite"></p><svg class="marcos" viewBox="0 0 360 206" aria-hidden="true"><rect class="m-b"/><rect class="m-a"/><text class="t-b" x="10" y="22">Con la ventaja</text><text class="t-a s-inv" x="10"></text></svg>`;
    const ver = () => {
      const p = +$('input', caja).value;
      const k = Math.sqrt(1 + p / 100);
      $('output', caja).textContent = `${p}%`;
      $('.resultado', caja).innerHTML = `<b>${num((k - 1) * 100)}% más píxeles por lado</b>: de 2560 × 1440 a ${Math.round((2560 * k) / 2) * 2} × ${Math.round((1440 * k) / 2) * 2}.`;
      const w = 250;
      const h = (w * 9) / 16;
      const pon = (q, a, b) => { const o = $(q, caja); o.setAttribute('width', a); o.setAttribute('height', b); o.setAttribute('x', 0); o.setAttribute('y', 206 - b); };
      pon('.m-b', w * k, h * k);
      pon('.m-a', w, h);
      const tb = $('.t-b', caja);
      tb.setAttribute('y', 206 - h * k + 19);
      tb.style.visibility = h * k - h > 22 ? '' : 'hidden';
      const ta = $('.t-a', caja);
      ta.setAttribute('y', 206 - h + 24);
      ta.textContent = '2560 × 1440';
    };
    caja.addEventListener('input', ver);
    ver();
  },

  windows(caja) {
    const V = {
      '26H2': ['KB5135566', 'Compilación 26300.10248. Reciben los parches y, por etapas, el buscador y la ventana Ejecutar nuevos.', 'Abran Windows Update y busquen actualizaciones.'],
      '25H2': ['KB5135566', 'Compilación 26200.10248. Reciben lo mismo que la 26H2 en esta ronda.', 'Abran Windows Update y busquen actualizaciones.'],
      '26H1': ['KB5135564', 'Es una rama aparte, con su propia actualización.', 'Abran Windows Update. No busquen la KB5135566: no es la suya.'],
      '24H2 Home o Pro': ['Sin parche este mes', 'Estas ediciones ya no reciben actualizaciones de seguridad.', 'Pasen a 25H2 o a una versión posterior desde Windows Update.'],
      '24H2 Enterprise o Education': ['Sigue con soporte', 'Estas dos ediciones todavía reciben parches.', 'Consulten con quien administra el equipo antes de cambiar de versión.'],
    };
    caja.innerHTML = `<div class="opciones">${Object.keys(V).map((k) => `<button type="button" aria-pressed="false">${k}</button>`).join('')}</div><div class="ficha" aria-live="polite"><p>Elijan la versión que muestra <kbd>winver</kbd>.</p></div>`;
    const b = $$('button', caja);
    b.forEach((q) => q.addEventListener('click', () => {
      activar(b, q);
      const [t, d, h] = V[q.textContent];
      $('.ficha', caja).innerHTML = `<p><b class="grande">${t}</b></p><p>${d}</p><p><b>Qué hacer:</b> ${h}</p>`;
    }));
  },

  presupuesto(caja) {
    caja.innerHTML = `<div class="controles"><label>Costo total de los componentes <output></output><input type="range" min="60" max="250" step="5" value="120"></label></div>
      <p class="legend"><span><i class="k-b"></i>Memoria</span><span><i class="k-n"></i>Pantalla, cámaras, batería, procesador y lo demás</span></p><div class="barras"></div><p class="resultado" aria-live="polite"></p>`;
    const ver = () => {
      const t = +$('input', caja).value;
      $('output', caja).textContent = dolar(t, 0);
      const fila = (n, p) => `<div class="hbar"><span>${n}: quedan</span><b>${dolar(t * (1 - p), 0)}</b><span class="stack"><i class="k-b" style="width:${p * 100}%"></i><i class="k-n" style="width:${(1 - p) * 100}%"></i></span></div>`;
      $('.barras', caja).innerHTML = fila('Antes del alza', 0.2) + fila('Noviembre de 2026', 0.54);
      $('.resultado', caja).innerHTML = `Con el mismo presupuesto, el fabricante pierde <b>${dolar(t * 0.34, 0)}</b> para todo lo que no es memoria.`;
    };
    caja.addEventListener('input', ver);
    ver();
  },
};

$$('[data-bloque]').forEach((c) => BLOQUES[c.dataset.bloque]?.(c));

// Los bloques de arriba cambian de altura al activarse: se vuelve a la sección pedida en el enlace
if (location.hash.length > 1) {
  const destino = categoria() || document.getElementById(decodeURIComponent(location.hash.slice(1)));
  let tocado = false;
  ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach((e) => addEventListener(e, () => { tocado = true; }, { once: true, passive: true }));
  const ir = () => { if (!tocado) destino?.scrollIntoView({ behavior: 'instant' }); };
  ir();
  document.fonts?.ready.then(() => requestAnimationFrame(() => requestAnimationFrame(ir)));
  if (document.readyState !== 'complete') addEventListener('load', () => setTimeout(ir, 60), { once: true });
}
